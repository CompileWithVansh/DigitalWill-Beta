import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.core.database import Base, engine
from app.core.config import settings
from app.routes import auth, vault, assets, rules, contacts, will, ai, activity, dashboard, timecapsule, memories
from app.services.scheduler import start_scheduler, stop_scheduler

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-7s | %(name)s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("digitalwill")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create all tables on startup
    logger.info("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables ready.")
    start_scheduler()
    logger.info("Application started successfully.")
    yield
    stop_scheduler()
    logger.info("Application shutdown complete.")


app = FastAPI(
    title="DigitalWill API",
    description="Secure your digital legacy — API for managing digital assets, encrypted vault, trusted contacts, and automated will execution.",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs" if settings.APP_ENV != "production" else None,
    redoc_url="/redoc" if settings.APP_ENV != "production" else None,
)

# CORS — allow frontend origins
allowed_origins = [
    settings.FRONTEND_URL,
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
# In production, also allow the deployed frontend domain
if settings.APP_ENV == "production" and settings.FRONTEND_URL not in allowed_origins:
    allowed_origins.append(settings.FRONTEND_URL)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth.router)
app.include_router(dashboard.router)
app.include_router(vault.router)
app.include_router(assets.router)
app.include_router(rules.router)
app.include_router(contacts.router)
app.include_router(will.router)
app.include_router(ai.router)
app.include_router(activity.router)
app.include_router(timecapsule.router)
app.include_router(memories.router)


@app.get("/", tags=["health"])
def root():
    return {
        "application": "DigitalWill API",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
        "description": "India's first digital legacy management platform",
    }


@app.get("/health", tags=["health"])
def health():
    return {"status": "ok", "version": "1.0.0", "environment": settings.APP_ENV}
