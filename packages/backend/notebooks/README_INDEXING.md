# Chatbot Indexing — Quick Start

This repo contains a **ready-to-run** script to build a FAISS index over your chunked dataset using **BGE-M3**.

## What you need
- Python 3.9+
- Internet (to download the model once)
- Your chunk file: `ready_for_chatbot_chunks.csv` (the one you already generated)
  - Must include at least: `content_chunk`, `title`, `url`
  - Optional but recommended: `lang` (default assumed `"nl"` if missing)

## 1) Install dependencies
```bash
pip install --upgrade pip
pip install sentence-transformers faiss-cpu pandas pyarrow tqdm
```

## 2) Run the indexer
```bash
python build_index.py   --chunks_csv ready_for_chatbot_chunks.csv   --out_index index_bge_m3.faiss   --out_meta chunks_metadata.parquet
```

### Optional flags
- `--lang-default nl` → if your file has no `lang` column, sets one.
- `--batch-size 64` → tune for your machine
- `--model BAAI/bge-m3` → change embedding model if needed

## 3) What you get
- `index_bge_m3.faiss` — FAISS index (cosine similarity via inner product)
- `chunks_metadata.parquet` — same ordering as FAISS, so row i ↔ vector i
- `index_report.json` — quick stats (rows, avg words, dims, etc.)

## 4) Querying (example)
```python
import faiss, pandas as pd
from sentence_transformers import SentenceTransformer

index = faiss.read_index("index_bge_m3.faiss")
meta = pd.read_parquet("chunks_metadata.parquet")
model = SentenceTransformer("BAAI/bge-m3")

def search(q, k=12, lang="nl", threshold=0.30):
    q = f"Represent this sentence for searching relevant passages: {q}"
    qv = model.encode([q], normalize_embeddings=True).astype("float32")
    D, I = index.search(qv, k*3)
    hits = meta.iloc[I[0]].copy()
    hits["score"] = D[0]
    if "lang" in hits.columns and lang:
        hits = hits[hits["lang"] == lang]
    hits = hits.sort_values("score", ascending=False)
    return hits[hits.score >= threshold].head(k)[["title","url","content_chunk","score"]]
```

## Notes
- **BGE-M3 is an embedding model**, not the LLM. Use it for retrieval; then pass the top chunks to your LLM for answer generation.
- Everything is **multilingual-ready**. If later you add English rows (`lang="en"`), just re-run the indexer (or embed only new rows).
