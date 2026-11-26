"""
ClaimSense AI - Policy & RAG Schemas
"""
from typing import Optional, List
from pydantic import BaseModel, Field


class PolicyClauseChunk(BaseModel):
    policy_id: str
    clause_id: str
    clause_title: str
    page_number: int
    content: str
    coverage_status: str = "Covered"
    limit_rule: Optional[str] = None
    embedding: Optional[List[float]] = None


class PolicyUploadRequest(BaseModel):
    policy_name: str
    insurer: str
    policy_type: str = "Comprehensive Health"
    sum_insured: float = 1000000.0
    waiting_period_general: int = 30
    ped_waiting_period_months: int = 24
    room_rent_cap_percentage: float = 1.0
    copay_percentage: float = 0.0


class PolicySearchResult(BaseModel):
    clause_id: str
    clause_title: str
    page_number: int
    content: str
    coverage_status: str
    limit_rule: Optional[str] = None
    similarity_score: float
