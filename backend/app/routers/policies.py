"""
ClaimSense AI - Policies Router
Admin endpoints to upload policy PDFs, chunk clauses, and perform semantic RAG searches.
"""
from typing import List, Optional
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Query
from app.models.policy_schemas import PolicySearchResult
from app.models.llm_schemas import RAGQueryRequest, RAGQueryResponse
from app.services.policy_rag import policy_rag

router = APIRouter(prefix="/policies", tags=["Policies"])


@router.post("/upload")
async def upload_policy_pdf(
    policy_name: str = Form(...),
    insurer: str = Form(...),
    file: UploadFile = File(...)
):
    """Upload policy wording PDF, extract clauses, chunk, generate embeddings, and index into vector storage"""
    filename = file.filename or "policy.pdf"
    if not filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF policy documents are supported.")

    file_bytes = await file.read()
    policy_id = f"pol-{policy_name[:8].strip().lower().replace(' ', '-')}"
    chunks = policy_rag.parse_and_chunk_policy_pdf(file_bytes, policy_id=policy_id, policy_name=policy_name)

    return {
        "status": "success",
        "policy_id": policy_id,
        "policy_name": policy_name,
        "insurer": insurer,
        "filename": filename,
        "total_chunks_indexed": len(chunks),
        "message": f"Successfully parsed, embedded (1536-dim), and vector-indexed {len(chunks)} policy clauses for semantic RAG retrieval."
    }


@router.get("/search", response_model=List[PolicySearchResult])
async def search_policy_clauses(query: str, top_k: int = 5, policy_id: Optional[str] = None):
    """Semantic vector search to retrieve relevant policy clauses with page references"""
    results = policy_rag.retrieve_relevant_clauses(query, top_k=top_k, policy_id=policy_id)
    return results


@router.post("/query", response_model=RAGQueryResponse)
async def query_policy_rag(req: RAGQueryRequest):
    """
    Genuine RAG Query Endpoint:
    Generates query embedding -> Vector search in pgvector store -> Assembles context evidence -> LLM Grounded Answer.
    """
    response = policy_rag.query_rag(
        query=req.query,
        policy_id=req.policy_id,
        claim_id=req.claim_id,
        user_id=req.user_id,
        user_role=req.user_role or "insurance",
        top_k=req.top_k
    )
    return response


@router.get("/query", response_model=RAGQueryResponse)
async def query_policy_rag_get(
    query: str = Query(..., description="Question about insurance policy terms"),
    top_k: int = Query(4, description="Number of policy clauses to retrieve"),
    policy_id: Optional[str] = Query(None, description="Optional policy ID filter")
):
    """GET convenience endpoint for genuine Policy RAG queries"""
    response = policy_rag.query_rag(
        query=query,
        policy_id=policy_id,
        top_k=top_k
    )
    return response
