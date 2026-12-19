from pathlib import Path
from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_chroma import Chroma
from langchain_ollama import OllamaEmbeddings

kb_dir = Path("./kb_data")
kb_dir.mkdir(parents=True, exist_ok=True)

docs = []

# 1. सर्व .txt फाईल्स वाचा (kb_data आणि त्यातील subfolders मधून)
for txt_file in kb_dir.rglob("*.txt"):
    loader = TextLoader(str(txt_file), encoding="utf-8")
    loaded = loader.load()
    for d in loaded:
        d.metadata["source_file"] = txt_file.name
        d.metadata["file_type"] = "txt"
    docs.extend(loaded)

# 2. सर्व .pdf फाईल्स वाचा (kb_data आणि त्यातील subfolders मधून)
for pdf_file in kb_dir.rglob("*.pdf"):
    loader = PyPDFLoader(str(pdf_file))
    loaded = loader.load()
    for d in loaded:
        d.metadata["source_file"] = pdf_file.name
        d.metadata["file_type"] = "pdf"
    docs.extend(loaded)

if not docs:
    print("Error: ./kb_data madhe ekhi .txt kinva .pdf file sapadli nahi!")
    raise SystemExit(1)

splitter = RecursiveCharacterTextSplitter(
    chunk_size=500,
    chunk_overlap=80,
)
chunks = splitter.split_documents(docs)

embeddings = OllamaEmbeddings(
    model="nomic-embed-text",
    base_url="http://127.0.0.1:11434",
)

vector_store = Chroma(
    persist_directory="./vector_db_ollama",
    embedding_function=embeddings,
    collection_name="bhumigrid_land_records",
)

vector_store.add_documents(chunks)
print("Documents loaded:", len(docs))
print("Chunks added:", len(chunks))
print("Total vectors in ChromaDB:", vector_store._collection.count())
