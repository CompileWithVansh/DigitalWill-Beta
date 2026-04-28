"""
APScheduler-based ping scheduler.
Runs background jobs to send pings and escalate will execution.
"""
import logging
from datetime import datetime, timedelta
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.interval import IntervalTrigger

logger = logging.getLogger(__name__)
scheduler = BackgroundScheduler()


def start_scheduler(app=None):
    scheduler.add_job(
        check_and_send_pings,
        trigger=IntervalTrigger(hours=12),
        id="ping_check",
        replace_existing=True,
    )
    scheduler.start()
    logger.info("Scheduler started.")


def stop_scheduler():
    scheduler.shutdown()


def check_and_send_pings():
    """Check all users whose next_ping_at has passed and send pings."""
    from app.core.database import SessionLocal
    from app.models.models import User, WillStatus, PingLog
    from app.services.notifications import send_ping_email, send_sms

    db = SessionLocal()
    try:
        now = datetime.utcnow()
        users = db.query(User).filter(
            User.next_ping_at <= now,
            User.will_status == WillStatus.IDLE,
            User.is_active == True,
        ).all()

        for user in users:
            # Send email ping
            send_ping_email(user.email, user.full_name, user.abort_code or "")
            log = PingLog(user_id=user.id, channel="email")
            db.add(log)

            # Send SMS if phone available
            if user.phone:
                send_sms(user.phone, f"DigitalWill: Hi {user.full_name}, are you okay? Reply YES to confirm activity.")
                sms_log = PingLog(user_id=user.id, channel="sms")
                db.add(sms_log)

            user.will_status = WillStatus.PING_SENT
            db.commit()
            logger.info(f"Ping sent to user {user.id}")
    except Exception as e:
        logger.error(f"Scheduler error: {e}")
    finally:
        db.close()
