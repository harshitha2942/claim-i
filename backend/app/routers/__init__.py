"""
ClaimSense AI - API Routers
"""
from app.routers.claims import router as claims_router
from app.routers.policies import router as policies_router
from app.routers.reviews import router as reviews_router
from app.routers.investigations import router as investigations_router

__all__ = ["claims_router", "policies_router", "reviews_router", "investigations_router"]
