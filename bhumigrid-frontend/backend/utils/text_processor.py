import re

class DevanagariTextProcessor:
    def __init__(self):
        self.revenue_synonyms = {
            "पोटखराब": ["potkharab", "uncultivatable land"],
            "भोगवटदार": ["occupant", "landholder"],
            "फेरफार": ["mutation", "ferfar"],
            "बोजा": ["encumbrance", "bank loan entry"]
        }

    def clean_marathi_text(self, text: str) -> str:
        text = re.sub(r'[^\w\s\u0900-\u097F]', '', text)
        return text.strip()

text_processor = DevanagariTextProcessor()
