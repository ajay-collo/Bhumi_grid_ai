import logging
from typing import Any


def log_event(logger: logging.Logger, level: int, event: str, **fields: Any) -> None:
    """Emit a named event with structured context for machine-readable logs."""
    logger.log(level, event, extra={"event": event, "context": fields})
