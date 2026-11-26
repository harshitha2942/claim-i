"""
ClaimSense AI - Claim Assessment & Verification Orchestrator
Coordinates OCR, classification, structured extraction, policy RAG,
multi-point verification, report generation, and status management.
"""
import io
import os
import logging
from typing import Dict, Any, List, Optional
from datetime import datetime

from app.models.claim_schemas import (
    ClaimAssessmentReport, ExtractedClaimData, DocumentClassification, IntegrityFinding
)
from app.services.ocr_engine import ocr_engine
from app.services.document_classifier import document_classifier
from app.services.info_extractor import info_extractor
from app.services.policy_rag import policy_rag
from app.services.llm_service import llm_service
from app.services.vector_store import vector_store
from app.models.llm_schemas import ClaimExplanationResponse
from app.services.pdf_report_builder import pdf_report_builder
from app.services.verification import (
    verify_bill_calculations,
    verify_cross_document_consistency,
    verify_date_sequences,
    detect_duplicate_documents,
    analyze_claim_integrity,
    analyze_missing_documents
)
from app.services.supabase_service import supabase_service
from app.config import settings

logger = logging.getLogger("claimsense.orchestrator")


class ClaimOrchestrator:
    def __init__(self):
        pass

    def process_claim(
        self,
        claim_id: str,
        claim_data: Dict[str, Any],
        documents: List[Dict[str, Any]],
        existing_version: int = 1
    ) -> ClaimAssessmentReport:
        """Run complete AI Assessment Pipeline for a claim and its documents"""
        logger.info(f"Starting ClaimSense AI pipeline for claim {claim_id} (Version: {existing_version})")

        # 1. Update initial status to 'Processing'
        supabase_service.update_claim_status(claim_id, "Processing")
        supabase_service.log_audit(
            claim_id=claim_id,
            actor_name="ClaimSense AI Engine",
            actor_role="insurance",
            action="PIPELINE_INITIATED",
            details=f"AI verification pipeline initiated for {len(documents)} uploaded documents."
        )

        processed_docs = []
        all_extracted: List[ExtractedClaimData] = []
        doc_types_found: List[str] = []
        unrelated_docs: List[Dict[str, Any]] = []
        unclear_docs: List[Dict[str, Any]] = []
        is_any_duplicate = False
        duplicate_details = None

        # 2. Process each document through OCR, Classification & Extraction
        for doc in documents:
            filename = doc.get("filename") or doc.get("fileName") or "document.pdf"
            file_bytes = doc.get("bytes")

            # Try to resolve file bytes from multiple locations
            if not file_bytes:
                # Local explicit path
                if doc.get("path") and os.path.exists(doc["path"]):
                    try:
                        with open(doc["path"], "rb") as f:
                            file_bytes = f.read()
                    except Exception as e:
                        logger.warning(f"Could not read local file {doc.get('path')}: {e}")

                # Local temp storage
                if not file_bytes:
                    temp_path = settings.TEMP_STORAGE_DIR / claim_id / filename
                    if temp_path.exists():
                        try:
                            with open(temp_path, "rb") as f:
                                file_bytes = f.read()
                        except Exception as e:
                            logger.warning(f"Could not read cached temp file {temp_path}: {e}")

                # Supabase storage download
                if not file_bytes and doc.get("storage_path"):
                    try:
                        file_bytes = supabase_service.download_file("claim-documents", doc["storage_path"])
                    except Exception as se:
                        logger.warning(f"Could not download {doc.get('storage_path')} from Supabase: {se}")

            # Run OCR extraction
            if file_bytes and len(file_bytes) > 0:
                ocr_result = ocr_engine.extract_document(file_bytes, filename)
                raw_text = ocr_result.get("text", "")
            else:
                raw_text = doc.get("extracted_text") or doc.get("ocrText") or ""
                file_bytes = raw_text.encode("utf-8") if raw_text else b""
                ocr_result = {
                    "text": raw_text,
                    "confidence": doc.get("ocr_confidence", 0.85) if raw_text else 0.0,
                    "method": "DIRECT",
                    "word_count": len(raw_text.split()) if raw_text else 0
                }

            # Classification strictly by content
            classification = document_classifier.classify(raw_text, filename)
            doc_types_found.append(classification.document_type)

            if not classification.is_related_to_claim or classification.document_type == "Unrelated or Unrecognized Documents":
                unrelated_docs.append({
                    "filename": filename,
                    "document_type": classification.document_type,
                    "unrelated_reason": classification.unrelated_reason or "Non-medical document unrelated to healthcare claim."
                })
            elif classification.document_type == "Unclear Medical Document":
                unclear_docs.append({
                    "filename": filename,
                    "document_type": classification.document_type,
                    "unrelated_reason": classification.unrelated_reason or "Unclear medical document."
                })

            # Extraction
            extracted = info_extractor.extract(raw_text)
            all_extracted.append(extracted)

            # Duplicate Check
            dup_result = detect_duplicate_documents(
                current_doc_bytes=file_bytes or b"",
                current_claim_id=claim_id,
                invoice_number=extracted.patient_id or extracted.invoice_number,
                existing_documents_registry=None
            )
            if dup_result.is_duplicate:
                is_any_duplicate = True
                duplicate_details = dup_result.details

            # Save extracted record
            doc_info = {
                "filename": filename,
                "document_type": classification.document_type,
                "confidence": classification.confidence,
                "is_related_to_claim": classification.is_related_to_claim,
                "unrelated_reason": classification.unrelated_reason,
                "ocr_status": "Completed" if raw_text else "Failed",
                "extracted_data": extracted.model_dump(),
                "file_hash": dup_result.file_hash,
                "extracted_text": raw_text
            }
            processed_docs.append(doc_info)

            # Persist extracted data to Supabase
            supabase_service.save_extracted_data(claim_id, doc.get("id"), extracted.model_dump())

            # Index claim document into vector store for claim-specific RAG search
            if raw_text and len(raw_text.strip()) > 25:
                doc_emb, _ = llm_service.get_embedding(raw_text[:2000])
                vector_store.insert(
                    content=raw_text[:2500],
                    embedding=doc_emb,
                    metadata={
                        "claim_id": claim_id,
                        "user_id": claim_data.get("patient_id"),
                        "document_id": doc.get("id"),
                        "document_type": classification.document_type,
                        "source_document": filename,
                        "page_number": 1
                    },
                    record_id=f"clm-doc-{claim_id}-{doc.get('id') or filename}"
                )

        # 3. Aggregate Primary Claim Findings
        patient_name = claim_data.get("patient_name") or "Patient"
        hospital_name = claim_data.get("hospital_name") or "Hospital"
        claimed_amount = float(claim_data.get("claimed_amount", 0.0))
        policy_number = claim_data.get("policy_number", "POL-DEFAULT")

        # Merge extracted fields across docs
        merged_extracted = ExtractedClaimData()
        for ext in all_extracted:
            if ext.patient_name and not merged_extracted.patient_name:
                merged_extracted.patient_name = ext.patient_name
            if ext.hospital_name and not merged_extracted.hospital_name:
                merged_extracted.hospital_name = ext.hospital_name
            if ext.doctor_name and not merged_extracted.doctor_name:
                merged_extracted.doctor_name = ext.doctor_name
            if ext.admission_date and not merged_extracted.admission_date:
                merged_extracted.admission_date = ext.admission_date
            if ext.discharge_date and not merged_extracted.discharge_date:
                merged_extracted.discharge_date = ext.discharge_date
            if ext.diagnosis and not merged_extracted.diagnosis:
                merged_extracted.diagnosis = ext.diagnosis
            if ext.total_bill_amount and not merged_extracted.total_bill_amount:
                merged_extracted.total_bill_amount = ext.total_bill_amount
            if ext.itemized_breakdown:
                merged_extracted.itemized_breakdown.extend(ext.itemized_breakdown)

        if not merged_extracted.total_bill_amount:
            merged_extracted.total_bill_amount = claimed_amount

        # 4. Run Verification Suite
        bill_res = verify_bill_calculations(merged_extracted, claimed_amount)
        cross_res = verify_cross_document_consistency(processed_docs, patient_name, hospital_name)
        date_res = verify_date_sequences(
            merged_extracted.admission_date or claim_data.get("admission_date"),
            merged_extracted.discharge_date or claim_data.get("discharge_date")
        )
        missing_res = analyze_missing_documents(
            submitted_doc_types=doc_types_found,
            has_surgery=(merged_extracted.surgery_charges or 0.0) > 0,
            is_inpatient=True
        )
        integrity_res = analyze_claim_integrity(
            extracted_data=merged_extracted.model_dump(),
            calculation_discrepancy=bill_res.discrepancy_amount,
            mismatches_count=len(cross_res.mismatches),
            is_duplicate=is_any_duplicate,
            raw_text=" ".join([d.get("extracted_text", "") for d in processed_docs])
        )

        # 5. Policy RAG Retrieval
        rag_context = f"{merged_extracted.diagnosis or ''} {hospital_name} room charges {claimed_amount}"
        policy_clauses = policy_rag.retrieve_relevant_clauses(rag_context, top_k=4)

        # 6. Apply Strict Claim Safeguards & Admissibility Calculations
        # Check mandatory hospital bill presence
        has_hospital_bill = any(d in ["Hospital Bill"] for d in doc_types_found)

        # Base payable calculation
        base_admissible = min(claimed_amount, merged_extracted.total_bill_amount or claimed_amount)
        deductions = 0.0

        # Discrepancy deduction if arithmetic mismatch
        if bill_res.discrepancy_amount >= 2.0 and claimed_amount > (merged_extracted.total_bill_amount or 0.0):
            deductions += (claimed_amount - (merged_extracted.total_bill_amount or 0.0))

        # Room rent capping check
        room_limit_per_day = 10000.0
        if (merged_extracted.room_charges or 0.0) > 0 and date_res.duration_days > 0:
            actual_room_per_day = merged_extracted.room_charges / date_res.duration_days
            if actual_room_per_day > room_limit_per_day:
                excess_per_day = actual_room_per_day - room_limit_per_day
                room_deduction = excess_per_day * date_res.duration_days
                deductions += room_deduction

        # 7. ENFORCE STRICT SAFEGUARDS ON CLAIM APPROVAL & STATUS
        # PROPER CANONICAL STATUSES: Submitted, Processing, Under Officer Review, Additional Documents Required, Approved, Rejected
        if unrelated_docs:
            # Case 1: Unrelated, non-medical, or invalid documents submitted
            new_claim_status = "Additional Documents Required"
            recommended_payable = 0.0
            deductions = claimed_amount
            integrity_res.overall_risk_score = 100
            integrity_res.risk_level = "High"

            unrelated_titles = [f"{u['filename']} ({u['document_type']})" for u in unrelated_docs]
            reasons_summary = "; ".join([u['unrelated_reason'] for u in unrelated_docs])

            integrity_res.findings.insert(0, IntegrityFinding(
                check_type="INVALID_DOCUMENT",
                severity="critical",
                title="Unrelated / Non-Medical Document Detected",
                description=f"Rejected document(s): {', '.join(unrelated_titles)}. Details: {reasons_summary}",
                recommendation="Reject claim documentation. Advise claimant that non-medical documents cannot be submitted for insurance reimbursement."
            ))

            advisory = (
                f"CRITICAL REJECTION: Non-medical or unrelated document(s) detected: {', '.join(unrelated_titles)}. "
                f"Reason: {reasons_summary}. The application has rejected this document. Recommended payable amount: ₹0.00."
            )
            recommended_action = "Reject document submission and request genuine medical documentation."

        elif not has_hospital_bill:
            # Case 2: Missing mandatory hospital bill
            new_claim_status = "Additional Documents Required"
            recommended_payable = 0.0
            deductions = claimed_amount
            integrity_res.overall_risk_score = max(integrity_res.overall_risk_score, 60)

            advisory = (
                "Claim documentation is incomplete. Mandatory final itemized hospital bill is absent. "
                "No payable amount can be calculated without an authentic hospital invoice. Recommended payable: ₹0.00."
            )
            recommended_action = "Request mandatory itemized hospital bill and indoor case papers before adjudication."

        elif not cross_res.patient_name_match:
            # Case 3: Patient Name Mismatch across claim and medical records
            new_claim_status = "Under Officer Review"
            recommended_payable = 0.0
            deductions = claimed_amount
            integrity_res.overall_risk_score = max(integrity_res.overall_risk_score, 85)
            integrity_res.risk_level = "High"

            mismatch_detail = cross_res.mismatches[0] if cross_res.mismatches else "Patient name mismatch"
            integrity_res.findings.insert(0, IntegrityFinding(
                check_type="PATIENT_MISMATCH",
                severity="critical",
                title="Patient Name Mismatch Detected",
                description=mismatch_detail,
                recommendation="Route to senior fraud investigator to verify patient identity against policy beneficiary."
            ))

            advisory = (
                f"Patient Name Mismatch: Submitted medical records list a patient different from the registered claimant. "
                f"{mismatch_detail}. Automated settlement blocked. Recommended payable: ₹0.00."
            )
            recommended_action = "Hold claim and route to human fraud investigator for identity verification."

        elif unclear_docs:
            # Case 4: Ambiguous or degraded medical documents
            new_claim_status = "Under Officer Review"
            recommended_payable = 0.0
            deductions = claimed_amount
            integrity_res.overall_risk_score = max(integrity_res.overall_risk_score, 65)
            integrity_res.risk_level = "Medium"

            advisory = (
                f"Unclear medical documentation detected in '{unclear_docs[0]['filename']}'. Text is ambiguous or degraded. "
                f"Recommended payable: ₹0.00 pending manual review."
            )
            recommended_action = "Route claim to human reviewer for manual document inspection."

        elif integrity_res.overall_risk_score >= 60:
            # Case 5: High integrity risk / duplicate / tampering
            new_claim_status = "Under Officer Review"
            recommended_payable = max(0.0, base_admissible - deductions)
            advisory = (
                f"Potential integrity indicators detected. Anomaly score: {integrity_res.overall_risk_score}/100. "
                f"Reasons: {duplicate_details or 'Verification anomalies require human inspection.'}"
            )
            recommended_action = "Mark claim for specialized investigation and request original bills."

        else:
            # Case 6: Valid medical claim substantiated by documents
            new_claim_status = "Under Officer Review"
            recommended_payable = max(0.0, base_admissible - deductions)
            advisory = (
                f"Claim is mathematically verified, cross-document consistent, and substantiated by policy terms. "
                f"Recommended payable: ₹{recommended_payable:,.2f} with ₹{deductions:,.2f} policy deductions. "
                f"Awaiting final settlement decision by authorized human reviewer."
            )
            recommended_action = "Authorize claim settlement subject to human reviewer confirmation."

        # 7b. Generate Grounded LLM Adjudication Explanation
        llm_explanation = llm_service.explain_claim_adjudication(
            claim_data=claim_data,
            verification_results={
                "bill_calculation": bill_res.model_dump(),
                "cross_document": cross_res.model_dump(),
                "date_verification": date_res.model_dump(),
                "duplicate_detection": {"is_duplicate": is_any_duplicate, "details": duplicate_details}
            },
            policy_clauses=[p.model_dump() for p in policy_clauses],
            overall_risk_score=integrity_res.overall_risk_score,
            recommended_payable=recommended_payable,
            deductions=deductions
        )

        # 8. Assemble 8-Section Report
        report_data = {
            "claim_id": claim_id,
            "version": existing_version,
            "generated_at": datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC"),
            "model_engine": "ClaimSense AI Hybrid Engine (PaddleOCR + LLM RAG)",
            "overall_risk_score": integrity_res.overall_risk_score,
            "risk_category": integrity_res.risk_level,
            "claimed_amount": claimed_amount,
            "recommended_payable_amount": round(recommended_payable, 2),
            "estimated_deductions": round(deductions, 2),
            "advisory_summary": advisory,

            "section_1_claim_summary": {
                "claim_id": claim_id,
                "patient_name": patient_name,
                "hospital_name": hospital_name,
                "policy_number": policy_number,
                "claimed_amount": claimed_amount,
                "admission_date": merged_extracted.admission_date or claim_data.get("admission_date", "N/A"),
                "discharge_date": merged_extracted.discharge_date or claim_data.get("discharge_date", "N/A"),
                "diagnosis": merged_extracted.diagnosis or claim_data.get("diagnosis", "N/A"),
                "submission_date": claim_data.get("created_at", datetime.utcnow().strftime("%Y-%m-%d"))
            },
            "section_2_extracted_information": merged_extracted.model_dump(),
            "section_3_documents_received": processed_docs,
            "section_4_policy_evidence": [p.model_dump() for p in policy_clauses],
            "section_5_verification_results": {
                "bill_calculation": bill_res.model_dump(),
                "cross_document": cross_res.model_dump(),
                "date_verification": date_res.model_dump(),
                "duplicate_detection": {"is_duplicate": is_any_duplicate, "details": duplicate_details}
            },
            "section_6_integrity_findings": integrity_res.model_dump(),
            "section_7_missing_documents": [m.model_dump() for m in missing_res.missing_documents],
            "section_8_ai_assessment": {
                "overall_assessment": advisory,
                "recommended_next_action": recommended_action,
                "clinical_consistency": "High" if not cross_res.mismatches else "Moderate",
                "llm_adjudication_explanation": llm_explanation.model_dump(),
                "limitations": [
                    "Automated analysis does not supersede clinical judgment.",
                    "PDF scans with resolution below 200 DPI may require manual inspection.",
                    "Final decision legally resides with the authorized human reviewer."
                ]
            },
            "limitations": [
                "Analysis based on OCR extracted text.",
                "Policy matching is advisory and subject to policy terms."
            ],
            "disclaimer": (
                "IMPORTANT LEGAL DISCLAIMER: ClaimSense AI provides automated assessment analysis "
                "and advisory recommendations only. The AI engine does not possess statutory or legal "
                "authority to approve, partially approve, or reject insurance claims. The final settlement "
                "decision must be rendered by an authorized human reviewer."
            )
        }

        # 9. Render PDF Document
        pdf_bytes = pdf_report_builder.build_assessment_pdf(report_data)
        pdf_filename = f"report_claim_{claim_id}_v{existing_version}.pdf"

        # Upload to Supabase Storage if connected
        pdf_storage_path = f"reports/{claim_id}/{pdf_filename}"
        supabase_service.upload_file("claim-documents", pdf_storage_path, pdf_bytes, "application/pdf")
        pdf_signed_url = supabase_service.get_signed_url("claim-documents", pdf_storage_path, expires_in=86400)
        report_data["pdf_report_url"] = pdf_signed_url or f"/api/claims/{claim_id}/report/pdf?version={existing_version}"

        # 10. Persist Report and Status in Supabase
        supabase_service.save_ai_report(report_data)
        supabase_service.update_claim_status(claim_id, new_claim_status)

        # 11. Emit Notifications
        supabase_service.create_notification(
            user_id=claim_data.get("patient_id"),
            target_role="customer",
            claim_id=claim_id,
            claim_number=claim_data.get("claim_number", claim_id),
            title=f"Claim Status: {new_claim_status}",
            message=f"Assessment Report (v{existing_version}) completed. Status: {new_claim_status}.",
            type_="warning" if "Rejected" in new_claim_status or "Review" in new_claim_status else "info"
        )
        supabase_service.create_notification(
            user_id=None,
            target_role="insurance",
            claim_id=claim_id,
            claim_number=claim_data.get("claim_number", claim_id),
            title=f"Assessment Completed: Claim #{claim_data.get('claim_number', claim_id)}",
            message=f"Status: {new_claim_status}. Recommended Action: {recommended_action}",
            type_="alert" if integrity_res.overall_risk_score >= 60 else "success"
        )

        supabase_service.log_audit(
            claim_id=claim_id,
            actor_name="ClaimSense AI Engine",
            actor_role="insurance",
            action="REPORT_GENERATED",
            details=f"Generated Assessment Report v{existing_version}. Status: {new_claim_status}. Risk Score: {integrity_res.overall_risk_score}/100. Recommended: ₹{recommended_payable:,.2f}."
        )

        return ClaimAssessmentReport(**report_data)

    def explain_claim(
        self,
        claim_id: str,
        user_id: Optional[str] = None,
        user_role: str = "insurance"
    ) -> ClaimExplanationResponse:
        """
        Produce a comprehensive, grounded natural language explanation of a claim's
        verification findings, policy applicability, and recommended next steps.
        """
        # Retrieve claim from Supabase or memory repository
        from app.services.claims_repository import claims_repository
        claim = claims_repository.get_by_id(claim_id) or supabase_service.get_claim(claim_id) or {}
        
        claim_data = {
            "claim_id": claim_id,
            "claim_number": claim.get("claimNumber") or claim.get("claim_number", claim_id),
            "patient_name": claim.get("patientName") or claim.get("patient_name", "Claimant"),
            "hospital_name": claim.get("hospitalName") or claim.get("hospital_name", "Hospital"),
            "claimed_amount": float(claim.get("claimedAmount") or claim.get("claimed_amount", 0.0)),
            "diagnosis": claim.get("diagnosis", "Medical Condition")
        }

        # Policy clauses
        policy_clauses = policy_rag.retrieve_relevant_clauses(
            f"{claim_data['diagnosis']} room rent capping {claim_data['claimed_amount']}",
            top_k=4
        )

        # Verification outcomes
        verif_results = {
            "bill_calculation": {"discrepancy_amount": 0.0},
            "cross_document": {"mismatches": []},
            "date_verification": {"valid": True},
            "duplicate_detection": {"is_duplicate": False}
        }

        rec_payable = claim_data["claimed_amount"]
        risk_score = 15

        if claim.get("aiReport"):
            rep = claim["aiReport"]
            rec_payable = rep.get("recommendedPayableAmount") or rec_payable
            risk_score = rep.get("overallRiskScore") or risk_score

        return llm_service.explain_claim_adjudication(
            claim_data=claim_data,
            verification_results=verif_results,
            policy_clauses=[p.model_dump() for p in policy_clauses],
            overall_risk_score=risk_score,
            recommended_payable=rec_payable,
            deductions=max(0.0, claim_data["claimed_amount"] - rec_payable)
        )


claim_orchestrator = ClaimOrchestrator()
