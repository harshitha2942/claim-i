"""
ClaimSense AI - FastAPI Backend Application Entrypoint
Provides endpoints for AI processing, policy RAG, claim verification, reports, and workflow.
"""
import logging
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.routers.claims import router as claims_router
from app.routers.policies import router as policies_router
from app.routers.reviews import router as reviews_router
from app.routers.investigations import router as investigations_router
from app.services.supabase_service import supabase_service
from app.services.vector_store import vector_store

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("claimsense.main")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="AI-Powered Healthcare Insurance Claim Assessment & Verification Engine"
)

# CORS Configuration for Next.js Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
        "*"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register Routers
app.include_router(claims_router, prefix=settings.API_V1_PREFIX)
app.include_router(policies_router, prefix=settings.API_V1_PREFIX)
app.include_router(reviews_router, prefix=settings.API_V1_PREFIX)
app.include_router(investigations_router, prefix=settings.API_V1_PREFIX)


@app.on_event("startup")
async def startup_event():
    logger.info(f"=== {settings.PROJECT_NAME} v{settings.VERSION} Starting ===")
    logger.info(f"Supabase URL: {settings.SUPABASE_URL or 'Not Configured (Demo Mode Active)'}")
    logger.info(f"AI Provider: {settings.AI_PROVIDER}")
    logger.info(f"OpenAI API Key Configured: {'Yes' if settings.OPENAI_API_KEY else 'No (Deterministic Clinical Engine Active)'}")
    logger.info("=============================================================")


@app.get("/health")
@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "supabase_connected": supabase_service.is_connected,
        "ai_provider": settings.AI_PROVIDER,
        "openai_available": bool(settings.OPENAI_API_KEY),
        "gemini_available": bool(settings.GEMINI_API_KEY),
        "vector_records_indexed": len(vector_store.records),
        "rag_engine": "Genuine Vector RAG (1536-dim embeddings + Cosine Similarity)",
        "models": {
            "openai_chat": settings.OPENAI_MODEL,
            "gemini_chat": settings.GEMINI_MODEL,
            "embedding": settings.EMBEDDING_MODEL
        }
    }


@app.get("/")
async def root():
    return {
        "project": "ClaimSense AI Verification Engine",
        "version": settings.VERSION,
        "docs_url": "/docs",
        "endpoints": {
            "claims": f"{settings.API_V1_PREFIX}/claims",
            "policies": f"{settings.API_V1_PREFIX}/policies",
            "reviews": f"{settings.API_V1_PREFIX}/reviews",
            "investigations": f"{settings.API_V1_PREFIX}/investigations"
        }
    }


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Global exception on {request.url.path}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal error occurred during claim processing.", "error": str(exc)}
    )
