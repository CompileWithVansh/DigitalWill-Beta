from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, ForeignKey, Enum
from sqlalchemy.orm import relationship as db_relationship
from sqlalchemy.sql import func
import enum

from app.core.database import Base


class PingFrequency(str, enum.Enum):
    THREE_MONTHS = "3_months"
    SIX_MONTHS = "6_months"
    TWELVE_MONTHS = "12_months"


class WillStatus(str, enum.Enum):
    IDLE = "idle"
    PING_SENT = "ping_sent"
    ALERT_SENT = "alert_sent"
    VOTING = "voting"
    EXECUTING = "executing"
    ABORTED = "aborted"
    COMPLETED = "completed"


class AssetType(str, enum.Enum):
    SOCIAL_MEDIA = "social_media"
    EMAIL = "email"
    CRYPTO_WALLET = "crypto_wallet"
    DIGITAL_WALLET = "digital_wallet"
    CLOUD_STORAGE = "cloud_storage"
    SUBSCRIPTION = "subscription"
    OTHER = "other"


class AssetAction(str, enum.Enum):
    DELETE = "delete"
    TRANSFER = "transfer"
    MEMORIALIZE = "memorialize"
    ARCHIVE = "archive"
    NOTIFY = "notify"


class VaultItemType(str, enum.Enum):
    FAREWELL_LETTER = "farewell_letter"
    PASSWORD = "password"
    DOCUMENT = "document"
    NOTE = "note"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String, nullable=False)
    hashed_password = Column(String, nullable=False)
    phone = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)
    ping_frequency = Column(Enum(PingFrequency), default=PingFrequency.SIX_MONTHS)
    will_status = Column(Enum(WillStatus), default=WillStatus.IDLE)
    abort_code = Column(String, nullable=True)
    last_active = Column(DateTime(timezone=True), server_default=func.now())
    next_ping_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    assets = db_relationship("DigitalAsset", back_populates="owner", cascade="all, delete")
    vault_items = db_relationship("VaultItem", back_populates="owner", cascade="all, delete")
    contacts = db_relationship("TrustedContact", back_populates="owner", cascade="all, delete")
    rules = db_relationship("Rule", back_populates="owner", cascade="all, delete")
    ping_logs = db_relationship("PingLog", back_populates="user", cascade="all, delete")


class DigitalAsset(Base):
    __tablename__ = "digital_assets"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)
    platform = Column(String, nullable=False)
    asset_type = Column(Enum(AssetType), nullable=False)
    username = Column(String, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    owner = db_relationship("User", back_populates="assets")
    rules = db_relationship("Rule", back_populates="asset", cascade="all, delete")


class Rule(Base):
    __tablename__ = "rules"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    asset_id = Column(Integer, ForeignKey("digital_assets.id"), nullable=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    action = Column(Enum(AssetAction), nullable=False)
    nominee_contact_id = Column(Integer, ForeignKey("trusted_contacts.id"), nullable=True)
    execution_day = Column(Integer, default=1)  # Day in staged execution
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    owner = db_relationship("User", back_populates="rules")
    asset = db_relationship("DigitalAsset", back_populates="rules")
    nominee = db_relationship("TrustedContact")


class VaultItem(Base):
    __tablename__ = "vault_items"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    item_type = Column(Enum(VaultItemType), nullable=False)
    encrypted_content = Column(Text, nullable=False)  # AES-256 encrypted
    recipient_contact_id = Column(Integer, ForeignKey("trusted_contacts.id"), nullable=True)
    delivery_day = Column(Integer, default=1)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    owner = db_relationship("User", back_populates="vault_items")
    recipient = db_relationship("TrustedContact")


class TrustedContact(Base):
    __tablename__ = "trusted_contacts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)
    email = Column(String, nullable=False)
    phone = Column(String, nullable=True)
    relationship = Column(String, nullable=True)
    consent_given = Column(Boolean, default=False)
    consent_token = Column(String, nullable=True)
    vote = Column(String, nullable=True)  # "confirm" | "deny" | None
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    owner = db_relationship("User", back_populates="contacts")


class PingLog(Base):
    __tablename__ = "ping_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    sent_at = Column(DateTime(timezone=True), server_default=func.now())
    channel = Column(String, nullable=False)  # email | sms | whatsapp
    responded = Column(Boolean, default=False)
    responded_at = Column(DateTime(timezone=True), nullable=True)

    user = db_relationship("User", back_populates="ping_logs")


class ActivityLog(Base):
    """Tracks user activity for anomaly detection and audit trail."""
    __tablename__ = "activity_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    action = Column(String, nullable=False)  # login, asset_created, rule_updated, vault_accessed, etc.
    details = Column(Text, nullable=True)
    ip_address = Column(String, nullable=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())

    user = db_relationship("User")
