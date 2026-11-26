"""
ClaimSense AI - LLM & RAG Pydantic Schemas
Validates structured responses, embeddings, citations, and groundings from LLM services.
"""
from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field


class GroundedCitation(BaseModel):
    source_document: str = Field(..., description="Name of the source document or policy file")
    page_number: int = Field(..., description="1-indexed page number where the evidence is found")
    clause_id: Optional[str] = Field(None, description="Clause or section identifier (e.g., SEC-3.1)")
    clause_title: Optional[str] = Field(None, description="Title of the clause or section header")
    matched_text: str = Field(..., description="Exact textual excerpt supporting the answer")
    relevance_score: float = Field(0.0, description="Vector cosine similarity or relevance score (0.0 to 1.0)")


class RAGQueryRequest(BaseModel):
    query: str = Field(..., description="Natural language inquiry or policy question")
    policy_id: Optional[str] = Field(None, description="Scope query to a specific policy ID")
    claim_id: Optional[str] = Field(None, description="Scope query to a specific claim ID")
    user_id: Optional[str] = Field(None, description="Current authenticated user ID for access control")
    user_role: Optional[str] = Field("customer", description="Role of the requesting user (customer, hospital, insurance)")
    top_k: int = Field(4, description="Number of document chunks to retrieve")


class RAGQueryResponse(BaseModel):
    query: str
    answer: str
    citations: List[GroundedCitation] = Field(default_factory=list)
    confidence_score: float = 0.90
    provider_used: str = "openai"
    model_used: str = "gpt-4o-mini"
    chunks_retrieved_count: int = 0
    latency_ms: float = 0.0
    is_grounded_in_evidence: bool = True
    provider_status_note: Optional[str] = None


class ClaimExplanationRequest(BaseModel):
    claim_id: str
    user_id: Optional[str] = None
    user_role: Optional[str] = "insurance"


class ClaimExplanationResponse(BaseModel):
    claim_id: str
    claim_number: Optional[str] = None
    summary: str
    verification_findings_explanation: str
    flagged_issues_analysis: str
    policy_clauses_applied: List[str] = Field(default_factory=list)
    missing_documents_advice: Optional[str] = None
    financial_deductions_rationale: str
    recommended_next_steps: str
    citations: List[GroundedCitation] = Field(default_factory=list)
    verified_facts: Dict[str, Any] = Field(default_factory=dict)
    uncertain_or_flagged: List[str] = Field(default_factory=list)
    provider_used: str = "openai"
    model_used: str = "gpt-4o-mini"
    latency_ms: float = 0.0
