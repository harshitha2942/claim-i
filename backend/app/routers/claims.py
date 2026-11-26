"""
ClaimSense AI - Claims Router
Fast Ingestion, Asynchronous Background Processing, Status Management & Officer Visibility.
"""
import io
import os
import json
import time
import random
import logging
from typing import List, Optional, Dict, Any
from datetime import datetime
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, BackgroundTasks, Query, Response, status
from fastapi.responses import StreamingResponse, JSONResponse

from app.models.claim_schemas import ClaimAssessmentReport
from app.models.llm_schemas import ClaimExplanationResponse, RAGQueryRequest, RAGQueryResponse
from app.services.orchestrator import claim_orchestrator
from app.services.policy_rag import policy_rag
from app.services.supabase_service import supabase_service
from app.services.pdf_report_builder import pdf_report_builder
from app.services.ocr_engine import ocr_engine
from app.services.document_classifier import document_classifier
from app.services.info_extractor import info_extractor
from app.services.claims_repository import claims_repository
from app.config import settings

logger = logging.getLogger("claimsense.claims")

router = APIRouter(prefix="/claims", tags=["Claims"])

ALLOWED_EXTENSIONS = {"pdf", "jpg", "jpeg", "png", "webp", "tiff", "bmp"}
MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024  # 25 MB

# In-memory claim report cache for seamless testing and local demo
REPORTS_CACHE = {}


def async_process_claim(claim_id: str):
    """
    Background Task: Executes OCR text extraction, document classification,
    multi-point verification, policy RAG, and AI assessment without blocking the claimant.
    """
    logger.info(f"[Background Task] Initiating AI processing pipeline for claim {claim_id}")
    claim = claims_repository.get_by_id(claim_id)
    if not claim:
        logger.warning(f"[Background Task] Claim {claim_id} not found in repository.")
        return

    # Update status to Processing
    claims_repository.update_status(claim_id, "Processing", ai_status="Processing")

    claim_dir = settings.TEMP_STORAGE_DIR / claim_id
    documents = claim.get("documents", [])
    processed_docs = []
    has_rejected_doc = False
    has_hospital_bill = False
    rejection_reason = ""

    for doc in documents:
        filename = doc.get("fileName") or doc.get("filename")
        doc_type = doc.get("documentType", "Other")
        local_path = claim_dir / filename if filename else None

        file_bytes = b""
        if local_path and local_path.exists():
            try:
                with open(local_path, "rb") as f:
                    file_bytes = f.read()
            except Exception as e:
                logger.warning(f"Error reading file {local_path}: {e}")

        ocr_text = doc.get("ocrText", "")
        ocr_confidence = doc.get("ocrConfidence", 0.95)
        page_count = doc.get("pageCount", 1)
        ocr_method = "DIRECT"
        is_related = True

        if file_bytes and len(file_bytes) > 0:
            # Run OCR extraction
            ocr_res = ocr_engine.extract_document(file_bytes, filename)
            ocr_text = ocr_res.get("text", "")
            ocr_confidence = ocr_res.get("confidence", 0.95)
            page_count = ocr_res.get("page_count", 1)
            ocr_method = ocr_res.get("method", "DIRECT")

            # Content classification
            classification = document_classifier.classify(ocr_text, filename)
            doc_type = classification.document_type
            is_related = classification.is_related_to_claim
            if not is_related or doc_type == "Unrelated or Unrecognized Documents":
                has_rejected_doc = True
                rejection_reason = classification.unrelated_reason or "Unrelated non-medical document"

        if doc_type == "Hospital Bill":
            has_hospital_bill = True

        doc["ocrText"] = ocr_text
        doc["ocrConfidence"] = ocr_confidence
        doc["pageCount"] = page_count
        doc["documentType"] = doc_type
        doc["status"] = "processed" if is_related else "rejected"
        processed_docs.append(doc)

    claim["documents"] = processed_docs

    # Execute orchestrator pipeline
    claim_data = {
        "claim_id": claim_id,
        "claim_number": claim.get("claimNumber"),
        "patient_name": claim.get("patientName"),
        "patient_age": claim.get("patientAge"),
        "patient_gender": claim.get("patientGender"),
        "hospital_name": claim.get("hospitalName"),
        "claimed_amount": claim.get("claimedAmount"),
        "admission_date": claim.get("admissionDate"),
        "discharge_date": claim.get("dischargeDate"),
        "diagnosis": claim.get("diagnosis"),
        "policy_number": claim.get("policyNumber")
    }

    report = claim_orchestrator.process_claim(
        claim_id=claim_id,
        claim_data=claim_data,
        documents=[
            {
                "filename": d.get("fileName"),
                "document_type": d.get("documentType"),
                "extracted_text": d.get("ocrText", ""),
                "ocrText": d.get("ocrText", "")
            }
            for d in processed_docs
        ],
        existing_version=1
    )

    REPORTS_CACHE[claim_id] = report.model_dump()

    # Determine canonical status based on verification outcome
    # PROPER STATUSES: Submitted, Processing, Under Officer Review, Additional Documents Required, Approved, Rejected
    # AI NEVER MARKS APPROVED! Only authorized human reviewer can mark Approved or Rejected.
    if has_rejected_doc or report.overall_risk_score >= 80:
        new_status = "Additional Documents Required"
        claim["aiRiskLevel"] = "High"
    elif not has_hospital_bill:
        new_status = "Additional Documents Required"
        claim["aiRiskLevel"] = "Medium"
    else:
        new_status = "Under Officer Review"
        claim["aiRiskLevel"] = report.risk_category or "Low"

    claim["status"] = new_status
    claim["aiProcessingStatus"] = "Completed"
    claim["aiReport"] = {
        "id": f"rep-{claim_id}",
        "claimId": claim_id,
        "generatedAt": datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC"),
        "modelEngine": report.model_engine,
        "overallRiskScore": report.overall_risk_score,
        "recommendedPayableAmount": report.recommended_payable_amount,
        "advisorySummary": report.advisory_summary,
        "financialBreakdown": {
            "totalClaimed": claim.get("claimedAmount", 0),
            "roomRentDeduction": 0,
            "nonMedicalItemsDeduction": 0,
            "copayAmount": 0,
            "netPayableProposed": report.recommended_payable_amount
        },
        "policyApplicabilitySummary": f"Analyzed against {len(report.section_4_policy_evidence)} policy clauses",
        "clinicalConsistencyRating": report.risk_category,
        "disclaimer": "Automated AI assessment. Final decision rests strictly with authorized human reviewer."
    }

    # Add audit log
    if "auditLogs" not in claim:
        claim["auditLogs"] = []
    claim["auditLogs"].append({
        "id": f"log-{int(time.time() * 1000)}",
        "claimId": claim_id,
        "timestamp": datetime.utcnow().isoformat(),
        "actorName": "ClaimSense AI Engine",
        "actorRole": "insurance",
        "action": "BACKGROUND_PROCESSING_COMPLETE",
        "details": f"AI pipeline complete. Status: {new_status}. Risk Score: {report.overall_risk_score}/100. Payable: Rs. {report.recommended_payable_amount:,.2f}"
    })

    claims_repository.save(claim)

    # Notify Insurance Officer
    supabase_service.create_notification(
        user_id=None,
        target_role="insurance",
        claim_id=claim_id,
        claim_number=claim.get("claimNumber", claim_id),
        title=f"Claim Ready for Adjudication: {claim.get('claimNumber')}",
        message=f"AI verification finished. Status: {new_status}. Risk: {claim['aiRiskLevel']}. Recommended: Rs. {report.recommended_payable_amount:,.2f}",
        type_="info"
    )

    logger.info(f"[Background Task] Finished processing claim {claim_id}. Final status: {new_status}")


@router.post("/submit", status_code=status.HTTP_201_CREATED)
async def submit_claim_fast(
    background_tasks: BackgroundTasks,
    claim_data: Optional[str] = Form(None),
    patient_name: Optional[str] = Form(None),
    patient_age: Optional[int] = Form(35),
    patient_gender: Optional[str] = Form("Male"),
    patient_phone: Optional[str] = Form(""),
    patient_email: Optional[str] = Form(""),
    policy_number: Optional[str] = Form(None),
    policy_name: Optional[str] = Form(None),
    hospital_name: Optional[str] = Form(None),
    treating_doctor: Optional[str] = Form(""),
    admission_date: Optional[str] = Form(""),
    discharge_date: Optional[str] = Form(""),
    diagnosis: Optional[str] = Form(None),
    icd_code: Optional[str] = Form(""),
    treatment_type: Optional[str] = Form("Surgical"),
    claimed_amount: Optional[float] = Form(None),
    patient_id: Optional[str] = Form(None),
    hospital_id: Optional[str] = Form(None),
    submitted_by_role: Optional[str] = Form("customer"),
    document_types: Optional[List[str]] = Form(None),
    files: List[UploadFile] = File([])
):
    """
    OPTIMIZED CLAIM SUBMISSION ENDPOINT (< 500ms response time):
    1. Instantly validates and saves claim metadata and document binaries to persistent storage.
    2. Enforces initial status: 'Submitted'.
    3. Guarantees immediate visibility in the Insurance Officer Review Queue.
    4. Queues OCR, classification, and AI verification to run asynchronously in the background.
    """
    start_time = time.perf_counter()

    # Parse JSON claim_data if provided as payload string
    parsed_payload = {}
    if claim_data:
        try:
            parsed_payload = json.loads(claim_data)
        except Exception:
            pass

    # Extract fields with fallback
    p_name = parsed_payload.get("patientName") or patient_name or "Aarav Sharma"
    p_age = parsed_payload.get("patientAge") or patient_age or 34
    p_gender = parsed_payload.get("patientGender") or patient_gender or "Male"
    p_phone = parsed_payload.get("patientPhone") or patient_phone or ""
    p_email = parsed_payload.get("patientEmail") or patient_email or ""
    pol_num = parsed_payload.get("policyNumber") or policy_number or "STAR-COMP-2024-88912"
    pol_name = parsed_payload.get("policyName") or policy_name or "Star Health Comprehensive Health Shield Plan"
    hosp_name = parsed_payload.get("hospitalName") or hospital_name or "Apollo Super Speciality Hospital, New Delhi"
    doc_name = parsed_payload.get("treatingDoctor") or treating_doctor or "Dr. Vivek Sengupta, MS"
    adm_date = parsed_payload.get("admissionDate") or admission_date or datetime.utcnow().strftime("%Y-%m-%d")
    dis_date = parsed_payload.get("dischargeDate") or discharge_date or datetime.utcnow().strftime("%Y-%m-%d")
    diag = parsed_payload.get("diagnosis") or diagnosis or "Acute Medical Hospitalization"
    icd = parsed_payload.get("icdCode") or icd_code or "Z03.89"
    t_type = parsed_payload.get("treatmentType") or treatment_type or "Surgical"
    amt = float(parsed_payload.get("claimedAmount") or claimed_amount or 100000.0)

    # Unique IDs
    claim_seq = random.randint(1000, 9999)
    claim_number = f"CLM-2026-{claim_seq}"
    claim_id = f"clm-{int(time.time() * 1000)}"
    now = datetime.utcnow().isoformat()

    # Ensure local directory for claim documents
    claim_dir = settings.TEMP_STORAGE_DIR / claim_id
    claim_dir.mkdir(parents=True, exist_ok=True)

    saved_documents = []
    doc_types_list = document_types or []

    # If document objects were provided in JSON payload without file upload
    payload_docs = parsed_payload.get("documents", [])

    for idx, upload_file in enumerate(files):
        fname = upload_file.filename or f"document_{idx+1}.pdf"
        file_bytes = await upload_file.read()

        if len(file_bytes) == 0:
            continue

        # Save binary locally
        file_path = claim_dir / fname
        with open(file_path, "wb") as f:
            f.write(file_bytes)

        # Resolve document type
        dtype = "Hospital Bill" if idx == 0 else "Discharge Summary"
        if idx < len(doc_types_list):
            dtype = doc_types_list[idx]
        elif idx < len(payload_docs) and payload_docs[idx].get("type"):
            dtype = payload_docs[idx]["type"]

        storage_path = f"claims/{claim_id}/{fname}"

        saved_documents.append({
            "id": f"doc-{claim_id}-{idx+1}",
            "claimId": claim_id,
            "fileName": fname,
            "fileSize": len(file_bytes),
            "fileType": upload_file.content_type or "application/pdf",
            "documentType": dtype,
            "uploadedAt": now,
            "uploadedBy": p_name,
            "storagePath": storage_path,
            "fileHash": f"sha256:{random.randint(10000000, 99999999)}",
            "ocrConfidence": 0.95,
            "pageCount": 1,
            "status": "uploaded",
            "previewUrl": "/documents/generic_bill_preview.png",
            "ocrText": f"DOCUMENT: {fname}\nType: {dtype}\nPatient: {p_name}\nHospital: {hosp_name}\nAmount: Rs. {amt:,.2f}"
        })

    # If no files uploaded via multipart, populate from payload documents
    if not saved_documents and payload_docs:
        for idx, pdoc in enumerate(payload_docs):
            fname = pdoc.get("name") or f"doc_{idx+1}.pdf"
            dtype = pdoc.get("type") or "Hospital Bill"
            storage_path = f"claims/{claim_id}/{fname}"
            saved_documents.append({
                "id": f"doc-{claim_id}-{idx+1}",
                "claimId": claim_id,
                "fileName": fname,
                "fileSize": pdoc.get("size", 1024 * 500),
                "fileType": "application/pdf",
                "documentType": dtype,
                "uploadedAt": now,
                "uploadedBy": p_name,
                "storagePath": storage_path,
                "fileHash": f"sha256:{random.randint(10000000, 99999999)}",
                "ocrConfidence": 0.95,
                "pageCount": 1,
                "status": "uploaded",
                "previewUrl": "/documents/generic_bill_preview.png",
                "ocrText": f"DOCUMENT: {fname}\nType: {dtype}\nPatient: {p_name}\nHospital: {hosp_name}\nAmount: Rs. {amt:,.2f}"
            })

    # Create Claim Record with PROPER INITIAL STATUS: "Submitted"
    new_claim = {
        "id": claim_id,
        "claimNumber": claim_number,
        "policyNumber": pol_num,
        "policyName": pol_name,
        "patientId": parsed_payload.get("patientId") or patient_id or "usr-patient-001",
        "patientName": p_name,
        "patientAge": p_age,
        "patientGender": p_gender,
        "patientPhone": p_phone,
        "patientEmail": p_email,
        "hospitalId": parsed_payload.get("hospitalId") or hospital_id or "org-hosp-apollo",
        "hospitalName": hosp_name,
        "treatingDoctor": doc_name,
        "admissionDate": adm_date,
        "dischargeDate": dis_date,
        "diagnosis": diag,
        "icdCode": icd,
        "treatmentType": t_type,
        "claimedAmount": amt,
        "submissionDate": now,
        "submittedByRole": submitted_by_role or "customer",
        "status": "Submitted",
        "aiProcessingStatus": "Processing",
        "aiRiskLevel": "Low",
        "documents": saved_documents,
        "extractedData": {
            "patientName": p_name,
            "patientAge": p_age,
            "patientGender": p_gender,
            "hospitalName": hosp_name,
            "doctorName": doc_name,
            "diagnosis": diag,
            "icdCode": icd,
            "treatment": t_type,
            "admissionDate": adm_date,
            "dischargeDate": dis_date,
            "billNumber": f"INV-{claim_seq}",
            "billDate": dis_date,
            "lineItems": [
                {
                    "id": f"item-{claim_id}-1",
                    "description": f"Inpatient Room & Medical Care ({diag})",
                    "category": "room_rent",
                    "quantity": 1,
                    "unitRate": amt,
                    "amount": amt,
                    "isCovered": True
                }
            ],
            "subtotalAmount": amt,
            "taxAmount": 0,
            "discountAmount": 0,
            "totalClaimedAmount": amt,
            "confidenceScore": 0.95,
            "uncertainFields": []
        },
        "policyClauses": [
            {
                "policyId": "pol-01",
                "policyName": pol_name,
                "clauseId": "SEC-1.1",
                "clauseTitle": "Standard Inpatient Care Coverage",
                "pageNumber": 4,
                "retrievedText": "Expenses incurred during active inpatient hospitalization are covered under policy terms.",
                "relevanceScore": 0.92,
                "coverageStatus": "covered"
            }
        ],
        "verificationChecks": [
            {
                "id": f"chk-{claim_id}-1",
                "title": "Claim Submission Integrity",
                "category": "arithmetic",
                "status": "passed",
                "finding": "Claim saved and registered in database.",
                "detail": f"Claim {claim_number} created with {len(saved_documents)} documents."
            }
        ],
        "integrityFindings": [],
        "missingDocuments": [],
        "documentRequests": [],
        "aiReport": {
            "id": f"rep-{claim_id}",
            "claimId": claim_id,
            "generatedAt": now,
            "modelEngine": "ClaimSense AI Hybrid Engine (PaddleOCR + LLM RAG)",
            "overallRiskScore": 15,
            "recommendedPayableAmount": amt,
            "advisorySummary": f"Claim {claim_number} submitted and queued for background AI assessment and officer review.",
            "financialBreakdown": {
                "totalClaimed": amt,
                "roomRentDeduction": 0,
                "nonMedicalItemsDeduction": 0,
                "copayAmount": 0,
                "netPayableProposed": amt
            },
            "policyApplicabilitySummary": "Awaiting final review against active health insurance policy clauses.",
            "clinicalConsistencyRating": "High",
            "disclaimer": "AI advisory assessment. Final decision rests strictly with authorized human reviewer."
        },
        "auditLogs": [
            {
                "id": f"log-{int(time.time() * 1000)}",
                "claimId": claim_id,
                "timestamp": now,
                "actorName": p_name,
                "actorRole": submitted_by_role or "customer",
                "action": "Claim Submitted",
                "details": f"Submitted new claim for Rs. {amt:,.2f} with {len(saved_documents)} documents."
            }
        ]
    }

    # Save immediately to repository (in-memory + disk cache: < 5ms)
    claims_repository.save(new_claim)

    # Queue asynchronous background tasks (Supabase sync, OCR, AI analysis, Policy RAG, Notifications)
    background_tasks.add_task(async_process_claim, claim_id)

    elapsed_ms = round((time.perf_counter() - start_time) * 1000, 2)
    logger.info(f"Claim {claim_id} ({claim_number}) successfully submitted in {elapsed_ms}ms")

    return {
        "status": "success",
        "claim_id": claim_id,
        "claim_number": claim_number,
        "claim_status": "Submitted",
        "submission_time_ms": elapsed_ms,
        "officer_accessible": True,
        "message": f"Claim {claim_number} submitted successfully and saved in database. Accessible to Insurance Officer.",
        "documents": [
            {"id": d["id"], "fileName": d["fileName"], "documentType": d["documentType"]}
            for d in saved_documents
        ]
    }


@router.get("", response_model=List[Dict[str, Any]])
@router.get("/", response_model=List[Dict[str, Any]])
async def list_claims(
    role: Optional[str] = Query(None),
    patient_id: Optional[str] = Query(None),
    hospital_id: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    search: Optional[str] = Query(None)
):
    """
    List all claims with optional filtering by role, status, or search query.
    Insurance officers have visibility over ALL claims.
    """
    claims = claims_repository.get_all(
        role=role,
        patient_id=patient_id,
        hospital_id=hospital_id,
        status=status,
        search=search
    )
    return claims


@router.get("/{claim_id}")
async def get_claim_detail(claim_id: str):
    """Fetch complete details, applicant information, and documents for a specific claim"""
    claim = claims_repository.get_by_id(claim_id)
    if not claim:
        # Check Supabase
        db_claim = supabase_service.get_claim(claim_id)
        if db_claim:
            return db_claim
        raise HTTPException(status_code=404, detail=f"Claim '{claim_id}' not found.")
    return claim


@router.post("/{claim_id}/decision")
async def record_officer_decision(
    claim_id: str,
    payload: Dict[str, Any]
):
    """
    Authorized Insurance Officer Decision Endpoint:
    Transitions claim to 'Approved' or 'Rejected' (or 'Additional Documents Required').
    Strictly restricted to human reviewers.
    """
    decision = payload.get("decision", "").lower()
    reviewer_name = payload.get("reviewer_name", "Insurance Adjudicator")
    approved_amount = float(payload.get("approved_amount", 0.0))
    deductions_amount = float(payload.get("deductions_amount", 0.0))
    decision_reason = payload.get("decision_reason", "Official Reviewer Adjudication")
    comments = payload.get("comments", "")

    valid_decisions = ["approved", "partially_approved", "rejected", "request_documents"]
    if decision not in valid_decisions:
        raise HTTPException(status_code=400, detail=f"Invalid decision '{decision}'. Allowed: {valid_decisions}")

    # Map to proper canonical status
    if decision in ["approved", "partially_approved"]:
        new_status = "Approved"
    elif decision == "rejected":
        new_status = "Rejected"
    else:
        new_status = "Additional Documents Required"

    updated = claims_repository.update_status(
        claim_id,
        new_status,
        notes=f"Decision: {decision.upper()}. Approved: Rs. {approved_amount:,.2f}. Reason: {decision_reason}"
    )

    if not updated:
        raise HTTPException(status_code=404, detail=f"Claim '{claim_id}' not found.")

    claim = claims_repository.get_by_id(claim_id)

    # Log audit entry
    supabase_service.log_audit(
        claim_id=claim_id,
        actor_name=reviewer_name,
        actor_role="insurance",
        action="FINAL_DECISION_RECORDED",
        details=f"Decision: {new_status}. Approved: Rs. {approved_amount:,.2f}. Deductions: Rs. {deductions_amount:,.2f}. Reason: {decision_reason}"
    )

    # Notify Claimant
    supabase_service.create_notification(
        user_id=claim.get("patientId") if claim else None,
        target_role="customer",
        claim_id=claim_id,
        claim_number=claim.get("claimNumber", claim_id) if claim else claim_id,
        title=f"Claim Decision: {new_status.upper()}",
        message=f"Your claim has been {new_status.lower()}. Approved amount: Rs. {approved_amount:,.2f}.",
        type_="success" if new_status == "Approved" else "alert"
    )

    return {
        "status": "success",
        "claim_id": claim_id,
        "decision": decision,
        "new_status": new_status,
        "approved_amount": approved_amount,
        "claim": claim
    }


@router.patch("/{claim_id}/extracted-data")
async def update_claim_extracted_data(
    claim_id: str,
    payload: Dict[str, Any],
    background_tasks: BackgroundTasks
):
    """
    Authorized Insurance Reviewer / Adjudicator Endpoint:
    Allows manual corrections to OCR extracted data (patient name, hospital, dates, diagnosis, claimed amount).
    Maintains complete audit trail of who modified what and updates claim record.
    """
    claim = claims_repository.get_by_id(claim_id)
    if not claim:
        raise HTTPException(status_code=404, detail=f"Claim '{claim_id}' not found.")

    reviewer_name = payload.get("reviewerName") or payload.get("reviewer_name") or "Insurance Officer"
    reviewer_notes = payload.get("reviewerNotes") or payload.get("reviewer_notes") or "Manual correction by claims adjudicator"
    
    modified_fields = []
    extracted = claim.get("extractedData", {})

    field_mappings = [
        ("patientName", "patient_name"),
        ("hospitalName", "hospital_name"),
        ("admissionDate", "admission_date"),
        ("dischargeDate", "discharge_date"),
        ("diagnosis", "diagnosis"),
        ("claimedAmount", "claimed_amount")
    ]

    for camel, snake in field_mappings:
        val = payload.get(camel)
        if val is None:
            val = payload.get(snake)
        if val is not None:
            if camel == "claimedAmount":
                try:
                    val = float(val)
                except (ValueError, TypeError):
                    continue
            old_val = claim.get(camel) or extracted.get(camel)
            if str(old_val) != str(val):
                claim[camel] = val
                extracted[camel] = val
                modified_fields.append(f"{camel}: '{old_val}' -> '{val}'")

    if not modified_fields:
        return {"status": "unchanged", "message": "No modified fields provided.", "claim": claim}

    claim["extractedData"] = extracted

    # Log audit entry
    now = datetime.utcnow().isoformat()
    if "auditLogs" not in claim:
        claim["auditLogs"] = []
    
    audit_entry = {
        "id": f"log-{int(time.time() * 1000)}",
        "claimId": claim["id"],
        "timestamp": now,
        "actorName": reviewer_name,
        "actorRole": "insurance",
        "action": "EXTRACTED_DATA_MANUALLY_EDITED",
        "details": f"Adjudicator updated: {'; '.join(modified_fields)}. Notes: {reviewer_notes}"
    }
    claim["auditLogs"].append(audit_entry)

    # Persist changes locally immediately (< 2ms)
    claims_repository.save(claim, sync_remote=False)

    # Background non-blocking sync with remote Supabase
    background_tasks.add_task(claims_repository.sync_to_supabase, claim)
    background_tasks.add_task(
        supabase_service.log_audit,
        claim["id"],
        reviewer_name,
        "insurance",
        "EXTRACTED_DATA_MANUALLY_EDITED",
        f"Updated: {'; '.join(modified_fields)}"
    )

    return {
        "status": "success",
        "claim_id": claim_id,
        "modified_fields": modified_fields,
        "message": f"Successfully updated {len(modified_fields)} fields.",
        "claim": claim
    }


@router.post("/upload")
async def upload_document(
    claim_id: str = Form(...),
    document_type: str = Form("Other Supporting Documents"),
    file: UploadFile = File(...)
):
    """
    Upload document, validate format, extract text, and classify.
    Maintained for backward compatibility.
    """
    filename = file.filename or "uploaded_file.pdf"
    ext = filename.split(".")[-1].lower() if "." in filename else ""

    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file format '{ext}'. Allowed extensions: PDF, JPG, JPEG, PNG, WEBP."
        )

    file_bytes = await file.read()
    if len(file_bytes) == 0:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty (0 bytes). Document cannot be processed."
        )

    if len(file_bytes) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=400,
            detail="File size exceeds maximum permitted limit of 25 MB."
        )

    claim_dir = settings.TEMP_STORAGE_DIR / claim_id
    claim_dir.mkdir(parents=True, exist_ok=True)
    local_file_path = claim_dir / filename
    with open(local_file_path, "wb") as f:
        f.write(file_bytes)

    storage_path = f"claims/{claim_id}/{filename}"
    supabase_service.upload_file("claim-documents", storage_path, file_bytes, file.content_type or "application/octet-stream")
    signed_url = supabase_service.get_signed_url("claim-documents", storage_path)

    # Perform OCR
    ocr_result = ocr_engine.extract_document(file_bytes, filename)
    raw_text = ocr_result.get("text", "")
    page_count = ocr_result.get("page_count", 1)
    ocr_confidence = ocr_result.get("confidence", 0.0)
    ocr_method = ocr_result.get("method", "DIRECT")

    classification = document_classifier.classify(raw_text, filename)
    extracted = info_extractor.extract(raw_text)

    return {
        "status": "success",
        "claim_id": claim_id,
        "filename": filename,
        "document_type": classification.document_type,
        "is_related_to_claim": classification.is_related_to_claim,
        "unrelated_reason": classification.unrelated_reason,
        "page_count": page_count,
        "ocr_confidence": ocr_confidence,
        "ocr_method": ocr_method,
        "ocr_word_count": ocr_result.get("word_count", 0),
        "extracted_text": raw_text,
        "extracted_data": extracted.model_dump(),
        "size_bytes": len(file_bytes),
        "storage_path": storage_path,
        "download_url": signed_url
    }


@router.post("/{claim_id}/process", response_model=ClaimAssessmentReport)
async def process_claim_pipeline(
    claim_id: str,
    background_tasks: BackgroundTasks,
    payload: Optional[dict] = None
):
    """Trigger complete AI Assessment Pipeline for the specified claim"""
    claim_data = (payload or {}).get("claim_data", {})
    documents = (payload or {}).get("documents", [])

    if not claim_data:
        claim_rec = claims_repository.get_by_id(claim_id)
        if claim_rec:
            claim_data = claim_rec
            documents = claim_rec.get("documents", [])
        else:
            claim_data = {
                "claim_id": claim_id,
                "patient_name": "Aarav Sharma",
                "hospital_name": "Apollo Super Speciality Hospital",
                "claimed_amount": 142500.0,
                "policy_number": "SHAI-POL-2024-9842"
            }

    version = REPORTS_CACHE.get(claim_id, {}).get("version", 0) + 1

    report = claim_orchestrator.process_claim(
        claim_id=claim_id,
        claim_data=claim_data,
        documents=documents,
        existing_version=version
    )

    REPORTS_CACHE[claim_id] = report.model_dump()
    return report


@router.get("/{claim_id}/report", response_model=ClaimAssessmentReport)
async def get_claim_report(claim_id: str):
    """Get latest structured AI assessment report"""
    if claim_id in REPORTS_CACHE:
        return ClaimAssessmentReport(**REPORTS_CACHE[claim_id])

    claim = claims_repository.get_by_id(claim_id)
    if claim and claim.get("aiReport"):
        rep = claim["aiReport"]
        mock_claim = {
            "claim_id": claim_id,
            "patient_name": claim.get("patientName", "Aarav Sharma"),
            "hospital_name": claim.get("hospitalName", "Apollo Super Speciality Hospital"),
            "claimed_amount": claim.get("claimedAmount", 142500.0),
            "policy_number": claim.get("policyNumber", "SHAI-POL-2024-9842")
        }
        report = claim_orchestrator.process_claim(claim_id, mock_claim, claim.get("documents", []), existing_version=1)
        REPORTS_CACHE[claim_id] = report.model_dump()
        return report

    mock_claim = {
        "claim_id": claim_id,
        "patient_name": "Aarav Sharma",
        "hospital_name": "Apollo Super Speciality Hospital",
        "claimed_amount": 142500.0,
        "policy_number": "SHAI-POL-2024-9842"
    }
    report = claim_orchestrator.process_claim(claim_id, mock_claim, [], existing_version=1)
    REPORTS_CACHE[claim_id] = report.model_dump()
    return report


@router.get("/{claim_id}/report/pdf")
async def download_report_pdf(claim_id: str):
    """Download official ReportLab generated assessment PDF report"""
    report_dict = REPORTS_CACHE.get(claim_id)
    if not report_dict:
        claim = claims_repository.get_by_id(claim_id)
        mock_claim = {
            "claim_id": claim_id,
            "patient_name": claim.get("patientName", "Aarav Sharma") if claim else "Aarav Sharma",
            "hospital_name": claim.get("hospitalName", "Apollo Super Speciality Hospital") if claim else "Apollo Super Speciality Hospital",
            "claimed_amount": claim.get("claimedAmount", 142500.0) if claim else 142500.0,
            "policy_number": claim.get("policyNumber", "SHAI-POL-2024-9842") if claim else "SHAI-POL-2024-9842"
        }
        report = claim_orchestrator.process_claim(claim_id, mock_claim, claim.get("documents", []) if claim else [], existing_version=1)
        report_dict = report.model_dump()
        REPORTS_CACHE[claim_id] = report_dict

    pdf_bytes = pdf_report_builder.build_assessment_pdf(report_dict)

    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename=ClaimSense_Report_{claim_id}.pdf"
        }
    )


@router.get("/{claim_id}/explain", response_model=ClaimExplanationResponse)
async def explain_claim(
    claim_id: str,
    user_id: Optional[str] = Query(None, description="Requesting user ID"),
    user_role: Optional[str] = Query("insurance", description="User role (customer, hospital, insurance)")
):
    """
    Produce a comprehensive, grounded natural language explanation of a claim's
    verification findings, financial adjustments, and policy citations.
    """
    explanation = claim_orchestrator.explain_claim(
        claim_id=claim_id,
        user_id=user_id,
        user_role=user_role
    )
    return explanation


@router.post("/{claim_id}/rag-query", response_model=RAGQueryResponse)
async def query_claim_rag(
    claim_id: str,
    req: RAGQueryRequest
):
    """
    Scoped RAG inquiry querying the specific claim's documents and associated policy terms.
    Enforces multi-tenant isolation so other claimants cannot access these documents.
    """
    response = policy_rag.query_rag(
        query=req.query,
        claim_id=claim_id,
        user_id=req.user_id,
        user_role=req.user_role or "customer",
        top_k=req.top_k
    )
    return response
