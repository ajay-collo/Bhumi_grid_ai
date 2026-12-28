import hashlib
import re
from datetime import date

from app.farmer.constants import FARMER_ID_ALPHABET, FARMER_ID_PREFIX


def district_code(district: str) -> str:
    letters = re.sub(r"[^A-Za-z]", "", district).upper()
    if len(letters) >= 3:
        return letters[:3]
    return hashlib.sha256(district.casefold().encode("utf-8")).hexdigest()[:3].upper()


def build_farmer_id(identity_key: str, district: str, attempt: int = 0) -> str:
    year = date.today().year
    seed = f"{identity_key}:{year}:{attempt}".encode("utf-8")
    suffix_number = int.from_bytes(hashlib.sha256(seed).digest()[:8], "big")
    suffix = ""

    for _ in range(6):
        suffix = (
            FARMER_ID_ALPHABET[suffix_number % len(FARMER_ID_ALPHABET)]
            + suffix
        )
        suffix_number //= len(FARMER_ID_ALPHABET)

    return f"{FARMER_ID_PREFIX}-{district_code(district)}-{year}-{suffix}"
