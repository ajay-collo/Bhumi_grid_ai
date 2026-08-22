"""
Devanagari OCR Engine for land record parsing (7/12 extracts and Ferfar documents).
Uses EasyOCR with Marathi (mr), Hindi (hi), and English (en) language support.
"""

import os
from typing import Dict, Any, List
import easyocr
from PIL import Image, ImageEnhance


class DevanagariOCREngine:
    def __init__(self, languages: List[str] = None, gpu: bool = False) -> None:
        """Initializes EasyOCR reader for vernacular revenue document processing."""
        if languages is None:
            languages = ["mr", "hi", "en"]
            
        print(f"[OCR INIT] Loading EasyOCR models for languages: {languages}...")
        self.reader = easyocr.Reader(languages, gpu=gpu)

    def preprocess_image(self, image_path: str) -> Image.Image:
        """Enhances image contrast and grayscale conversion to improve Devanagari character recognition."""
        img = Image.open(image_path).convert("L")
        enhancer = ImageEnhance.Contrast(img)
        return enhancer.enhance(2.0)

    def extract_text(self, image_path: str) -> Dict[str, Any]:
        """
        Extracts Devanagari and English text from a scanned document.
        Returns extracted text, line segments, and confidence scores.
        """
        if not os.path.exists(image_path):
            raise FileNotFoundError(f"Scanned image not found at path: {image_path}")

        # Perform OCR recognition
        results = self.reader.readtext(image_path)

        extracted_lines: List[str] = []
        confidences: List[float] = []

        for _, text, prob in results:
            extracted_lines.append(text)
            confidences.append(prob)

        full_text = " ".join(extracted_lines)
        avg_confidence = sum(confidences) / len(confidences) if confidences else 0.0

        return {
            "raw_text": full_text,
            "character_count": len(full_text),
            "confidence_score": round(avg_confidence, 4),
            "line_segments": extracted_lines
        }


if __name__ == "__main__":
    print("Devanagari OCR Engine initialized successfully.")
