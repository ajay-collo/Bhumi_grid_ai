import json
import os
from pathlib import Path
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_chroma import Chroma
from langchain_ollama import OllamaEmbeddings


class RevenueVectorIngestor:
    def __init__(
        self,
        raw_data_path="backend/data/revenue_knowledge.json",
        txt_dir="kb_data",
        persist_directory="./vector_db_ollama",
        collection_name="bhumigrid_land_records",
    ):
        self.raw_data_path = raw_data_path
        self.txt_dir = txt_dir
        self.persist_directory = persist_directory
        self.collection_name = collection_name

        self.embeddings = OllamaEmbeddings(
            model="nomic-embed-text",
            base_url="http://127.0.0.1:11434",
        )
        self.vector_store = Chroma(
            persist_directory=self.persist_directory,
            embedding_function=self.embeddings,
            collection_name=self.collection_name,
        )
        self.splitter = RecursiveCharacterTextSplitter(
            chunk_size=500,
            chunk_overlap=80,
        )

    def _load_json_docs(self):
        if not os.path.exists(self.raw_data_path):
            print(f"⚠️ JSON file not found: {self.raw_data_path}")
            return []

        with open(self.raw_data_path, "r", encoding="utf-8") as f:
            data = json.load(f)

        docs = []
        items = data if isinstance(data, list) else [data]
        for idx, item in enumerate(items):
            if isinstance(item, str):
                text = item
                meta = {"source": self.raw_data_path, "index": idx}
            elif isinstance(item, dict):
                text = (
                    item.get("content")
                    or item.get("text")
                    or item.get("answer")
                    or json.dumps(item, ensure_ascii=False)
                )
                meta = {
                    "source": self.raw_data_path,
                    "title": str(item.get("title", "")),
                    "index": idx,
                }
            else:
                text = str(item)
                meta = {"source": self.raw_data_path, "index": idx}

            if text.strip():
                docs.append(Document(page_content=text.strip(), metadata=meta))
        return docs

    def _load_txt_docs(self):
        txt_path = Path(self.txt_dir)
        if not txt_path.exists():
            return []

        docs = []
        for file_path in txt_path.rglob("*.txt"):
            content = file_path.read_text(encoding="utf-8").strip()
            if content:
                docs.append(
                    Document(
                        page_content=content,
                        metadata={"source": str(file_path), "file": file_path.name},
                    )
                )
        return docs

    def process_and_index(self):
        docs = self._load_json_docs() + self._load_txt_docs()
        if not docs:
            print("❌ Error: No knowledge data found in JSON or TXT folder.")
            return False

        chunks = self.splitter.split_documents(docs)
        if not chunks:
            print("❌ Error: No chunks generated from documents.")
            return False

        self.vector_store.add_documents(chunks)
        total_count = self.vector_store._collection.count()
        print(
            f"✅ Successfully ingested {len(chunks)} chunks into '{self.collection_name}' "
            f"at '{self.persist_directory}' (Total vectors: {total_count})."
        )
        return True


if __name__ == "__main__":
    ingestor = RevenueVectorIngestor()
    ingestor.process_and_index()