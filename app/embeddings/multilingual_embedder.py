"""
Multilingual Embedding Generator using SentenceTransformers.
Supports Devanagari (Marathi/Hindi) and English semantic vector conversions.
"""

from typing import List
import numpy as np
from sentence_transformers import SentenceTransformer


class MultilingualEmbedder:
    def __init__(self, model_name: str = "paraphrase-multilingual-MiniLM-L12-v2") -> None:
        """Initializes local HuggingFace multilingual transformer model."""
        print(f"[EMBEDDER INIT] Loading Transformer Model: {model_name}...")
        self.model = SentenceTransformer(model_name)

    def embed_query(self, text: str) -> np.ndarray:
        """Generates a 1D dense vector embedding for a citizen prompt."""
        return self.model.encode(text, convert_to_numpy=True)

    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        """Generates vector embeddings for a list of document text chunks for ChromaDB indexing."""
        embeddings = self.model.encode(texts, convert_to_numpy=True)
        return embeddings.tolist()


if __name__ == "__main__":
    embedder = MultilingualEmbedder()
    vec = embedder.embed_query("७/१२ उताऱ्यावरील पोतखराब जमीन म्हणजे काय?")
    print(f"Embedding Vector Dimension: {vec.shape}")
