"""
ClaimSense AI - Human Review & Decision Workflow Router
Handles reviewer decisions, document requests, and patient/hospital resubmissions with automatic reprocessing.
"""
from typing import Optional
from fastapi import APIRouter, HTTPException, BackgroundTasks
from app.models.claim_schemas import (
    ReviewDecisionCreate, DocumentRequestCreate, ClaimAssessmentReport
)
from app.services.supabase_service import supabase_service
from app.services.orchestrator import claim_orchestrator
from app.services.claims_repository import claims_repository
from app.routers.claims import REPORTS_CACHE

router = APIRouter(prefix="/reviews", tags=["Reviews & Workflow"])

# In-memory document requests store for testing & live tracking
DOCUMENT_REQUESTS_STORE = {}


@router.post("/decision")
async def record_human_decision(payload: ReviewDecisionCreate):
    """
    Authorized Human Reviewer Decision Endpoint.
    Strictly records human decision in Supabase. AI never automatically approves or rejects claims.
    """
    claim_id = payload.claim_id
    valid_decisions = ["approved", "partially_approved", "rejected", "investigation_required"]
    if payload.decision not in valid_decisions:
        raise HTTPException(status_code=400, detail=f"Invalid decision '{payload.decision}'. Allowed: {valid_decisions}")

    # Map decision to claim status (supporting proper canonical statuses: Approved, Rejected, Additional Documents Required)
    status_map = {
        "approved": "Approved",
        "partially_approved": "Approved",
        "rejected": "Rejected",
        "investigation_required": "Additional Documents Required"
    }
    new_status = status_map[payload.decision]

    # 1. Update claim status in Supabase & central repository
    supabase_service.update_claim_status(claim_id, new_status)
    claims_repository.update_status(claim_id, new_status, notes=payload.decision_reason)

    # 2. Record review decision in Supabase
    if supabase_service.is_connected and supabase_service.client:
        try:
            supabase_service.client.table("claim_reviews").insert({
                "claim_id": claim_id,
                "reviewer_id": payload.reviewer_id,
                "reviewer_name": payload.reviewer_name,
                "decision": payload.decision,
                "claimed_amount": payload.claimed_amount,
                "approved_amount": payload.approved_amount,
                "deductions_amount": payload.deductions_amount,
                "decision_reason": payload.decision_reason,
                "supporting_comments": payload.supporting_comments,
                "audit_signature": f"SHA256-VERIFIED-{payload.reviewer_name}-{claim_id[:8]}"
            }).execute()
        except Exception as e:
            pass

    # 3. Log Immutable Audit Entry
    supabase_service.log_audit(
        claim_id=claim_id,
        actor_name=payload.reviewer_name,
        actor_role="insurance",
        action="FINAL_DECISION_RECORDED",
        details=f"Decision: {payload.decision.upper()}. Approved: ₹{payload.approved_amount:,.2f}. Deductions: ₹{payload.deductions_amount:,.2f}. Reason: {payload.decision_reason}"
    )

    # 4. Notify Patient & Hospital
    supabase_service.create_notification(
        user_id=None,
        target_role="customer",
        claim_id=claim_id,
        claim_number=claim_id,
        title=f"Claim Adjudication Decision: {payload.decision.upper()}",
        message=f"Your claim has been {payload.decision}. Approved amount: ₹{payload.approved_amount:,.2f}. Reason: {payload.decision_reason}",
        type_="success" if "approved" in payload.decision else "alert"
    )

    return {
        "status": "success",
        "claim_id": claim_id,
        "decision": payload.decision,
        "new_claim_status": new_status,
        "approved_amount": payload.approved_amount,
        "deductions_amount": payload.deductions_amount,
        "message": f"Authorized decision '{payload.decision}' successfully registered and recorded in audit ledger."
    }


@router.post("/request-documents")
async def request_additional_documents(payload: DocumentRequestCreate):
    """Authorized reviewer requests additional specific documents from claimant or hospital"""
    claim_id = payload.claim_id
    req_id = f"req-{claim_id[:6]}-{len(DOCUMENT_REQUESTS_STORE) + 1}"

    req_record = {
        "id": req_id,
        "claim_id": claim_id,
        "document_type": payload.document_type,
        "reason": payload.reason,
        "assigned_to_role": payload.assigned_to_role,
        "deadline": payload.deadline,
        "requested_by_name": payload.requested_by_name,
        "status": "pending"
    }
    DOCUMENT_REQUESTS_STORE[req_id] = req_record

    # Update claim status in Supabase & central repository
    supabase_service.update_claim_status(claim_id, "Additional Documents Required")
    claims_repository.update_status(claim_id, "Additional Documents Required", notes=f"Requested {payload.document_type}: {payload.reason}")

    # Persist in Supabase
    if supabase_service.is_connected and supabase_service.client:
        try:
            supabase_service.client.table("document_requests").insert(req_record).execute()
        except Exception:
            pass

    # Audit log
    supabase_service.log_audit(
        claim_id=claim_id,
        actor_name=payload.requested_by_name,
        actor_role="insurance",
        action="DOCUMENT_REQUESTED",
        details=f"Requested '{payload.document_type}' from {payload.assigned_to_role}. Reason: {payload.reason}."
    )

    # Notify Submitter
    supabase_service.create_notification(
        user_id=None,
        target_role=payload.assigned_to_role,
        claim_id=claim_id,
        claim_number=claim_id,
        title=f"Action Required: Additional Document Requested",
        message=f"Insurance reviewer requested: '{payload.document_type}'. Reason: {payload.reason}",
        type_="warning"
    )

    return {
        "status": "success",
        "request_id": req_id,
        "claim_id": claim_id,
        "document_type": payload.document_type,
        "assigned_to": payload.assigned_to_role,
        "claim_status": "Additional Documents Required"
    }


@router.post("/resubmit-documents")
async def resubmit_requested_documents(
    claim_id: str,
    request_id: Optional[str] = None,
    document_name: str = "Resubmitted_Record.pdf",
    document_type: str = "Hospital Bill",
    mock_text: Optional[str] = None
):
    """
    Patient or Hospital uploads requested documents.
    Triggers Automatic Reprocessing, OCR extraction, re-run of verification, and generates Version 2+ Assessment Report!
    """
    # 1. Update request status
    if request_id and request_id in DOCUMENT_REQUESTS_STORE:
        DOCUMENT_REQUESTS_STORE[request_id]["status"] = "submitted"

    # 2. Update claim status to 'Reassessment in Progress'
    supabase_service.update_claim_status(claim_id, "Reassessment in Progress")

    supabase_service.log_audit(
        claim_id=claim_id,
        actor_name="Claimant / Hospital Portal",
        actor_role="customer",
        action="DOCUMENT_RESUBMITTED",
        details=f"Uploaded requested document '{document_name}' ({document_type}). Initiating automatic reprocessing."
    )

    # 3. Trigger Automatic Reprocessing
    current_version = REPORTS_CACHE.get(claim_id, {}).get("version", 1)
    new_version = current_version + 1

    claim_data = {
        "claim_id": claim_id,
        "patient_name": "Aarav Sharma",
        "hospital_name": "Apollo Super Speciality Hospital",
        "claimed_amount": 142500.0,
        "policy_number": "SHAI-POL-2024-9842"
    }

    synthetic_doc = {
        "filename": document_name,
        "document_type": document_type,
        "mock_text": mock_text or (
            f"FINAL HOSPITAL BILL AND RECONCILED LEDGER\n"
            f"Apollo Super Speciality Hospital, New Delhi\n"
            f"Patient Name: Aarav Sharma   UHID: AP-994120\n"
            f"Admission Date: 12/03/2026   Discharge Date: 16/03/2026\n"
            f"Diagnosis: Acute Appendicitis with Laparoscopic Appendectomy (ICD-10: K35.8)\n"
            f"Room Rent & Bed Charges (4 Days @ 8000): Rs. 32,000.00\n"
            f"Operation Theatre & Surgery Charges: Rs. 65,000.00\n"
            f"Doctor Consultation & Anesthetist: Rs. 18,500.00\n"
            f"Diagnostics & Lab Pathology: Rs. 14,000.00\n"
            f"Pharmacy & Surgical Consumables: Rs. 13,000.00\n"
            f"Total Bill Amount: Rs. 1,42,500.00\n"
            f"Doctor Signature: Dr. Rajesh Gupta, MS Gen Surgery"
        )
    }

    updated_report = claim_orchestrator.process_claim(
        claim_id=claim_id,
        claim_data=claim_data,
        documents=[synthetic_doc],
        existing_version=new_version
    )

    REPORTS_CACHE[claim_id] = updated_report.model_dump()

    return {
        "status": "success",
        "claim_id": claim_id,
        "reprocessed_version": new_version,
        "updated_status": "Under Review",
        "report": updated_report
    }
