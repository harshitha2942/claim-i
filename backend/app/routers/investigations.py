"""
ClaimSense AI - Investigation Desk Router
Allows insurance reviewers to manage flagged claims, inspect integrity indicators,
add investigation notes, and resolve or escalate flags.
"""
from typing import List, Optional
from fastapi import APIRouter, HTTPException
from app.models.claim_schemas import InvestigationNoteCreate
from app.services.supabase_service import supabase_service

router = APIRouter(prefix="/investigations", tags=["Investigations"])

INVESTIGATION_NOTES_STORE = {}


@router.get("/{claim_id}")
async def get_investigation_records(claim_id: str):
    """Retrieve all investigation notes, findings, and current flag status for a claim"""
    notes = INVESTIGATION_NOTES_STORE.get(claim_id, [])

    # If Supabase connected, attempt query
    if supabase_service.is_connected and supabase_service.client:
        try:
            res = supabase_service.client.table("investigation_notes").select("*").eq("claim_id", claim_id).order("created_at", desc=True).execute()
            if res.data:
                notes = res.data
        except Exception:
            pass

    return {
        "claim_id": claim_id,
        "total_notes": len(notes),
        "notes": notes
    }


@router.post("/note")
async def add_investigation_note(payload: InvestigationNoteCreate):
    """Add a professional investigation note or update investigation status"""
    claim_id = payload.claim_id
    note_id = f"inv-{claim_id[:6]}-{len(INVESTIGATION_NOTES_STORE.get(claim_id, [])) + 1}"

    record = {
        "id": note_id,
        "claim_id": claim_id,
        "investigator_name": payload.investigator_name,
        "action_type": payload.action_type,
        "finding": payload.finding,
        "status": payload.status,
    }

    if claim_id not in INVESTIGATION_NOTES_STORE:
        INVESTIGATION_NOTES_STORE[claim_id] = []
    INVESTIGATION_NOTES_STORE[claim_id].append(record)

    # Persist in Supabase
    if supabase_service.is_connected and supabase_service.client:
        try:
            supabase_service.client.table("investigation_notes").insert(record).execute()
        except Exception:
            pass

    # If status is resolved, update claim status back to Under Review
    if payload.status == "resolved":
        supabase_service.update_claim_status(claim_id, "Under Review")
        action_title = "FLAG_RESOLVED"
    else:
        action_title = "INVESTIGATION_NOTE_ADDED"

    supabase_service.log_audit(
        claim_id=claim_id,
        actor_name=payload.investigator_name,
        actor_role="insurance",
        action=action_title,
        details=f"Investigation note: {payload.finding} (Status: {payload.status})"
    )

    return {
        "status": "success",
        "note_id": note_id,
        "claim_id": claim_id,
        "investigation_status": payload.status,
        "message": f"Investigation entry recorded. Current status: {payload.status}."
    }
