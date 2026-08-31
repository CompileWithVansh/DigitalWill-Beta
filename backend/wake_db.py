"""
wake_db.py — attempt to wake/reach the Neon database with retries.

Neon serverless compute resumes on first connection. A cold endpoint can
also briefly fail DNS. This retries the actual DB connection (not just DNS)
a few times with backoff, which is the path that triggers a resume.

Run:  python wake_db.py
"""
import logging
import socket
import time

logging.basicConfig(level=logging.INFO, format="%(levelname)-7s | %(message)s")
log = logging.getLogger("wake")


def main() -> int:
    from app.core.config import settings
    from sqlalchemy import create_engine, text

    # Pull host out of the URL just for diagnostics.
    url = settings.DATABASE_URL
    host = url.split("@")[-1].split("/")[0].split(":")[0] if "@" in url else "?"
    log.info("Target host: %s", host)

    # 1) Raw DNS attempt (fast, informative)
    for attempt in range(1, 4):
        try:
            infos = socket.getaddrinfo(host, 5432)
            log.info("DNS OK on attempt %d: %s", attempt, infos[0][4][0])
            break
        except Exception as e:
            log.warning("DNS attempt %d failed: %s", attempt, e)
            time.sleep(3)
    else:
        log.error("DNS never resolved. Endpoint is suspended or deleted on Neon's side.")
        # still try a connection in case DNS is cached elsewhere
        pass

    # 2) Actual connection attempts (this is what wakes Neon)
    engine = create_engine(
        settings.DATABASE_URL,
        connect_args={"sslmode": "require", "connect_timeout": 10},
        pool_pre_ping=True,
    )
    for attempt in range(1, 6):
        try:
            with engine.connect() as conn:
                v = conn.execute(text("SELECT 1")).scalar()
                log.info("DB CONNECTED on attempt %d (SELECT 1 -> %s)", attempt, v)
                return 0
        except Exception as e:
            log.warning("Connect attempt %d failed: %s", attempt, str(e).splitlines()[0])
            time.sleep(5)

    log.error("Could not reach the database after retries.")
    log.error("This requires resuming the project in the Neon console — it cannot")
    log.error("be done from here without console access.")
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
