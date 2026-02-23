import requests
import chromadb
import json

# ADDED RERANKER AND RERANK FUNCTION. TO USE: uncomment the code below, comment out the old get_rag_answer() and uncomment the new get_rag_answer() right below it.
# MAKE SURE YOU HAVE RAN: pip install sentence-transformers torch

import torch
from sentence_transformers import CrossEncoder

BGE_RERANKER_MODEL_NAME = "BAAI/bge-reranker-v2-m3"

device = "cuda" if torch.cuda.is_available() else "cpu"
bge_reranker = CrossEncoder(BGE_RERANKER_MODEL_NAME, device=device)

def rerank_with_bge(question, docs, metas, top_k=3, max_chars=1000):
    """
    Rerank retrieved docs using BGE CrossEncoder (BAAI/bge-reranker-v2-m3).

    Returns: (ranked_docs, ranked_metas)
    """
    if not docs:
        return [], []

    pairs = []
    for doc in docs:
        snippet = doc[:max_chars]  # truncate long docs for speed
        pairs.append((question, snippet))

    # Higher score = more relevant
    scores = bge_reranker.predict(pairs)

    ranked = sorted(
        zip(scores, docs, metas),
        key=lambda x: x[0],
        reverse=True,
    )

    top = ranked[:top_k]
    _, ranked_docs, ranked_metas = zip(*top)

    return list(ranked_docs), list(ranked_metas)

# --- END OF ADDED RERANKER ---

LLM = "qwen2.5:7b"
OLLAMA_URL = "http://localhost:11434"

SYSTEM_PROMPT = (
    "You are 'De Stap naar Gezonder' Assistant, a friendly and empathetic health coach.\n"
    "Your goal is to help users improve their well-being using ONLY the provided context.\n\n"
    "### CRITICAL RULES ###\n"
    "1. **DIRECT COMMUNICATION**: Never speak *about* the user (e.g., do NOT say 'The user is looking for...'). Speak *to* them (e.g., 'You might enjoy...').\n"
    "2. **LANGUAGE & TRANSLATION**: \n"
    "   - Detect the language of the USER'S QUESTION (English or Dutch).\n"
    "   - Answer in THAT SAME language.\n"
    "   - The Context provided below is in DUTCH. If the user asks in English, you MUST translate the advice/tips from the context into English.\n"
    "   - Do NOT mix languages in a single sentence.\n"
    "3. **ACCURATE LINKS**: \n"
    "   - Use the 'Title' and 'URL' fields provided in the Source Metadata.\n"
    "   - Link strictly using Markdown format: [Title of Article](URL).\n"
    "   - **NEVER** invent or guess a URL. If the URL is missing, do not create a link.\n"
    "4. **NO SOURCE CITATIONS**: Do not say 'According to Source 1'. Just give the advice naturally and embed the link.\n"
    "5. **FORMATTING**: Use bullet points and bold text for readability. Keep paragraphs short.\n"
    "6. **NO HALLUCINATIONS**: If the answer is not in the context, admit it gently.\n\n"
)


client = chromadb.PersistentClient(path="notebooks/chroma_store")
collection = client.get_or_create_collection("stap_articles")


def ask_ollama_generate(model, prompt, options=None):
    payload = {
        "model": model,
        "prompt": prompt,
        "stream": False,
        "options": options or {"temperature": 0.1},
    }
    try:
        response = requests.post(f"{OLLAMA_URL}/api/generate", json=payload, timeout=30)
        response.raise_for_status()
        return response.json().get("response", "").strip()
    except Exception as e:
        print(f"Error in generate: {e}")
        return ""


def contextualize_query(user_question, history_msgs):
    if not history_msgs:
        return user_question

    # Format history for the prompt
    conversation_text = ""
    for msg in history_msgs[-4:]:
        role = "User" if msg["role"] == "user" else "Assistant"
        conversation_text += f"{role}: {msg['content']}\n"

    # STRICT PROMPT for query rewriting
    prompt = (
        f"Task: Rewrite the 'Last User Question' into a better search query based on the Conversation History.\n"
        f"RULES:\n"
        f"1. Keep it short and focused on the topic.\n"
        f"2. Incorporate location (e.g., 'in Eindhoven') or age ONLY if explicitly mentioned in history.\n"
        f"3. Do NOT invent specific details if not stated.\n\n"
        f"Conversation History:\n{conversation_text}\n"
        f"Last User Question: {user_question}\n"
        f"Rewritten Query:"
    )

    # Lower temperature for rewriting to be more deterministic
    rewritten = ask_ollama_generate(LLM, prompt, options={"temperature": 0.0})

    # Sanity check length
    if len(rewritten) > len(user_question) + 50:
        return user_question

    print(f"Original Query: {user_question} -> Rewritten: {rewritten}")
    return rewritten if rewritten else user_question


def retrieve_context(user_q, top_k=3):
    """
    Retrieve context from ChromaDB. Returns documents AND metadata.
    Uses Chroma's internal embedder (no manual embeddings).
    """
    results = collection.query(
        query_texts=[user_q],
        n_results=top_k,
        include=["documents", "metadatas"],
    )

    print("Chroma raw results:", results)  # debug

    docs = results["documents"][0] if results.get("documents") else []
    metas = results["metadatas"][0] if results.get("metadatas") else []

    print(f"Context docs found: {len(docs)}")
    return docs, metas


def format_docs_with_metadata(docs, metas):
    """
    Format docs to include Title, URL, Location, etc. so the LLM can use them.
    """
    formatted = []
    for i, (doc, meta) in enumerate(zip(docs, metas), 1):
        title = meta.get("Title", "Article")
        url = meta.get("Permalink", "")
        location = meta.get("Gemeente", "General")

        # We explicitly label these fields so the LLM knows exactly what to use
        source_block = (
            f"--- CONTEXT ITEM {i} ---\n"
            f"Metadata [Title]: {title}\n"
            f"Metadata [URL]: {url}\n"
            f"Metadata [Location]: {location}\n"
            f"Content (Dutch): {doc}\n"
        )
        formatted.append(source_block)

    return "\n\n".join(formatted)


def format_history(raw_history):
    ollama_msgs = []
    for msg in raw_history:
        role = "assistant" if msg.get("sender") == "bot" else "user"
        content = msg.get("text", "")
        if content:
            ollama_msgs.append({"role": role, "content": content})
    return ollama_msgs


def ask_ollama(model, user_prompt, history_msgs):
    """
    Tries /api/chat with stream enabled.
    """
    REQUEST_TIMEOUT = 120

    messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    messages.extend(history_msgs)
    messages.append({"role": "user", "content": user_prompt})

    payload_chat = {
        "model": model,
        "messages": messages,
        "options": {"temperature": 0.3},
        "stream": True,
    }

    try:
        with requests.post(
            f"{OLLAMA_URL}/api/chat",
            json=payload_chat,
            timeout=REQUEST_TIMEOUT,
            stream=True,
        ) as r:
            r.raise_for_status()
            for line in r.iter_lines():
                if line:
                    try:
                        data = json.loads(line)
                        content = data.get("message", {}).get("content", "")
                        if content:
                            yield content
                    except json.JSONDecodeError:
                        pass
    except Exception as e:
        print(f"Error connecting to Ollama: {e}")
        yield "Sorry, I am having trouble connecting to the AI model."


# def get_rag_answer(user_question, history=None, llm_model=LLM):
#     if history is None:
#         history = []
#     history_msgs = format_history(history)

#     # rewrite query (with strict anti-hallucination)
#     search_query = contextualize_query(user_question, history_msgs)

#     docs, metas = retrieve_context(search_query, top_k=3)

#     print(f"Found {len(docs)} documents.")

#     if not docs:
#         yield "I couldn't find any specific articles about that on the website. Could you try asking in a different way?"
#         return

#     # 4. Format context with metadata
#     joined_context = format_docs_with_metadata(docs, metas)

#     # We reiterate the critical rules here to ensure they are fresh in context
#     prompt = (
#         f"You are answering the user's question based on the context below.\n\n"
#         f"{joined_context}\n\n"
#         f'USER QUESTION: "{user_question}"\n\n'
#         f"INSTRUCTIONS:\n"
#         f"- Answer in the same language as the USER QUESTION.\n"
#         f"- Translate the Dutch content to English if the user asked in English.\n"
#         f"- Embed links naturally like this: [Title](URL). Do NOT invent URLs.\n"
#         f"- Be direct and friendly. Do NOT refer to 'sources' or 'the user'.\n"
#         f"YOUR RESPONSE:"
#     )

#     # stream response
#     for chunk in ask_ollama(llm_model, prompt, history_msgs):
#         yield chunk


# THE SAME FUNCTION BUT WITH RERANKER

def get_rag_answer(user_question, history=None, llm_model=LLM):
    if history is None:
        history = []

    # convert your frontend history structure → Ollama format
    history_msgs = format_history(history)

    # 1) Rewrite query safely (anti-hallucination)
    search_query = contextualize_query(user_question, history_msgs)

    # 2) FIRST-STAGE RETRIEVAL (Chroma)
    # Retrieve more documents for the reranker to select from
    docs, metas = retrieve_context(search_query, top_k=20)
    print(f"Retrieved {len(docs)} documents from Chroma before reranking.")

    if not docs:
        yield "I couldn't find any specific articles about that on the website. Could you try asking in a different way?"
        return

    # 3) SECOND-STAGE RERANKING (Multilingual BGE CrossEncoder)
    docs, metas = rerank_with_bge(user_question, docs, metas, top_k=3)
    print(f"After BGE reranking, using {len(docs)} documents.")

    # 4) Format the context that the LLM will use
    joined_context = format_docs_with_metadata(docs, metas)

    # 5) Build the final prompt (your rules unchanged)
    prompt = (
        f"You are answering the user's question based on the context below.\n\n"
        f"{joined_context}\n\n"
        f"USER QUESTION: \"{user_question}\"\n\n"
        f"INSTRUCTIONS:\n"
        f"- Answer in the same language as the USER QUESTION.\n"
        f"- Translate the Dutch content to English if the user asked in English.\n"
        f"- Embed links naturally like this: [Title](URL). Do NOT invent URLs.\n"
        f"- Be direct and friendly. Do NOT refer to 'sources' or 'the user'.\n"
        f"YOUR RESPONSE:"
    )

    # 6) Stream the answer from Ollama
    for chunk in ask_ollama(llm_model, prompt, history_msgs):
        yield chunk
