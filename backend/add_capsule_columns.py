"""
One-off idempotent migration: add is_delivered / delivered_at to time_capsules.

create_all() only creates missing TABLES, not missing COLUMNS on tables that
already exist. Since time_capsules already exists in the DB, we add the two
new columns here. Safe to run multiple times.

Run:  python add_capsule_columns.py
"""
import logging
from sqlalchemy import text
from app.core.database import engine

logging.basicConfig(level=logging.INFO, format="%(levelname)-7s | %(message)s")
log = logging.getLogger("migrate")

STATEMENTS = [
    "ALTER TABLE time_capsules ADD COLUMN IF NOT EXISTS is_delivered BOOLEAN DEFAULT FALSE",
    "ALTER TABLE time_capsules ADD COLUMN IF NOT EXISTS delivered_at TIMESTAMPTZ",
]


def main() -> int:
    with engine.begin() as conn:
        for stmt in STATEMENTS:
            conn.execute(text(stmt))
            log.info("OK: %s", stmt)
    log.info("Migration complete.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
