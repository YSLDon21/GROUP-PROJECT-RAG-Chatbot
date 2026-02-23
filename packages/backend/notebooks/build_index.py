import csv
from pathlib import Path
import chromadb

# Paths / config
BASE_DIR = Path(__file__).resolve().parent.parent  # backend/
DATA_CSV = BASE_DIR / "data" / "clean_data.csv"  # backend/data/clean_data.csv
CHROMA_PATH = BASE_DIR / "notebooks" / "chroma_store"
COLLECTION_NAME = "stap_articles"

CONTENT_FIELD = "content"

client = chromadb.PersistentClient(path=str(CHROMA_PATH))

try:
    client.delete_collection(COLLECTION_NAME)
except ValueError:
    print(f"Creating collection '{COLLECTION_NAME}'.")

collection = client.create_collection(
    COLLECTION_NAME,
    metadata={"hnsw:space": "cosine"},
)

print("Loading data from:", DATA_CSV)

ids = []
docs = []
metas = []

with DATA_CSV.open(newline="", encoding="utf-8") as f:
    reader = csv.DictReader(f)

    for i, row in enumerate(reader):
        content = (row.get(CONTENT_FIELD) or "").strip()
        if not content:
            continue

        ids.append(f"doc-{i}")
        docs.append(content)

        metas.append(
            {
                "Title": row.get("Title", "") or row.get("title", "") or "",
                "Permalink": row.get("Permalink", "") or row.get("url", "") or "",
                "Gemeente": row.get("Gemeente", "") or row.get("gemeente", "") or "",
            }
        )

print("Adding", len(docs), "documents to Chroma...")
collection.add(ids=ids, documents=docs, metadatas=metas)
print("Done. Total docs in collection:", collection.count())
