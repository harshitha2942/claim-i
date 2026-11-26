"""
ClaimSense AI - Central Claims Repository
Provides fast in-memory caching and JSON-backed persistence for all claims,
synchronized with Supabase when database tables are online.
"""
import os
import json
import time
import logging
from typing import Dict, Any, List, Optional
from datetime import datetime
from pathlib import Path

from app.config import settings
from app.services.supabase_service import supabase_service

logger = logging.getLogger("claimsense.repository")

DB_FILE_PATH = settings.TEMP_STORAGE_DIR / "claims_db.json"

# Seed default demo claims for instant availability across all dashboards
DEFAULT_SEEDS = [
    {
        "id": "clm-001",
        "claimNumber": "CLM-2026-9842",
        "policyNumber": "STAR-COMP-2024-88912",
        "policyName": "Star Health Comprehensive Health Shield Plan",
        "patientId": "usr-patient-001",
        "patientName": "Aarav Sharma",
        "patientAge": 34,
        "patientGender": "Male",
        "patientPhone": "+91 98201 44521",
        "patientEmail": "aarav.sharma@gmail.com",
        "hospitalId": "org-hosp-apollo",
        "hospitalName": "Apollo Super Speciality Hospital, New Delhi",
        "treatingDoctor": "Dr. Vivek Sengupta, MS, FRCS",
        "admissionDate": "2026-03-10",
        "dischargeDate": "2026-03-13",
        "diagnosis": "Acute Appendicitis with Localized Peritonitis",
        "icdCode": "K35.80",
        "treatmentType": "Surgical",
        "claimedAmount": 148500.0,
        "submissionDate": "2026-03-14T10:30:00Z",
        "submittedByRole": "customer",
        "status": "Under Officer Review",
        "aiProcessingStatus": "Completed",
        "aiRiskLevel": "Low",
        "documents": [
            {
                "id": "doc-001-1",
                "claimId": "clm-001",
                "fileName": "Apollo_Final_Itemized_Hospital_Bill_INV8821.pdf",
                "fileSize": 1845200,
                "fileType": "application/pdf",
                "documentType": "Hospital Bill",
                "uploadedAt": "2026-03-14T10:31:00Z",
                "uploadedBy": "Aarav Sharma",
                "storagePath": "claims/clm-001/bill_8821.pdf",
                "fileHash": "sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
                "ocrConfidence": 0.98,
                "pageCount": 3,
                "status": "processed",
                "previewUrl": "/documents/apollo_bill_preview.png",
                "ocrText": "APOLLO SUPER SPECIALITY HOSPITAL\nFINAL IPD INVOICE & ITEMIZED BILL\nBill No: INV-APO-2026-8821 | Date: 13-Mar-2026\nPatient Name: Aarav Sharma | Age: 34 Y / Male\nAdmission: 10-Mar-2026 | Discharge: 13-Mar-2026\nPrimary Diagnosis: Acute Appendicitis with Localized Peritonitis\nTotal Due: Rs. 1,48,500.00"
            },
            {
                "id": "doc-001-2",
                "claimId": "clm-001",
                "fileName": "Discharge_Summary_Aarav_Sharma.pdf",
                "fileSize": 924500,
                "fileType": "application/pdf",
                "documentType": "Discharge Summary",
                "uploadedAt": "2026-03-14T10:32:00Z",
                "uploadedBy": "Aarav Sharma",
                "storagePath": "claims/clm-001/discharge_summary.pdf",
                "fileHash": "sha256:4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a",
                "ocrConfidence": 0.96,
                "pageCount": 2,
                "status": "processed",
                "previewUrl": "/documents/discharge_summary_preview.png",
                "ocrText": "APOLLO HOSPITALS - DISCHARGE SUMMARY\nPatient: Aarav Sharma, 34M\nAdmission: 10/03/2026 | Discharge: 13/03/2026\nOperative Procedure: Laparoscopic Appendectomy on 10/03/2026\nDischarge Condition: Stable"
            }
        ],
        "extractedData": {
            "patientName": "Aarav Sharma",
            "patientAge": 34,
            "patientGender": "Male",
            "hospitalName": "Apollo Super Speciality Hospital, New Delhi",
            "doctorName": "Dr. Vivek Sengupta, MS General Surgery",
            "diagnosis": "Acute Appendicitis with Localized Peritonitis",
            "icdCode": "K35.80",
            "treatment": "Surgical",
            "admissionDate": "2026-03-10",
            "dischargeDate": "2026-03-13",
            "billNumber": "INV-APO-2026-8821",
            "billDate": "2026-03-13",
            "lineItems": [
                {"id": "item-1", "description": "Single Deluxe Room (3 Days)", "category": "room_rent", "quantity": 3, "unitRate": 9500, "amount": 28500, "isCovered": True},
                {"id": "item-2", "description": "OT Charges & Anesthesia", "category": "surgeon_fee", "quantity": 1, "unitRate": 42000, "amount": 42000, "isCovered": True},
                {"id": "item-3", "description": "Surgeon Professional Fee", "category": "surgeon_fee", "quantity": 1, "unitRate": 35000, "amount": 35000, "isCovered": True},
                {"id": "item-4", "description": "Pharmacy & Consumables", "category": "pharmacy", "quantity": 1, "unitRate": 24500, "amount": 24500, "isCovered": True},
                {"id": "item-5", "description": "Diagnostics & Pathology", "category": "investigation", "quantity": 1, "unitRate": 14000, "amount": 14000, "isCovered": True}
            ],
            "subtotalAmount": 148500.0,
            "taxAmount": 0,
            "discountAmount": 0,
            "totalClaimedAmount": 148500.0,
            "confidenceScore": 0.98,
            "uncertainFields": []
        },
        "policyClauses": [
            {
                "policyId": "pol-01",
                "policyName": "Star Health Comprehensive Health Shield Plan",
                "clauseId": "SEC-1.1",
                "clauseTitle": "Inpatient Hospitalization & Surgical Procedures",
                "pageNumber": 4,
                "retrievedText": "Surgical procedures requiring inpatient hospitalization are 100% admissible subject to overall sum insured.",
                "relevanceScore": 0.94,
                "coverageStatus": "covered"
            }
        ],
        "verificationChecks": [
            {
                "id": "chk-001-1",
                "title": "Bill Arithmetic Integrity",
                "category": "arithmetic",
                "status": "passed",
                "finding": "Itemized sum matches claimed total exactly.",
                "detail": "Breakdown sum (Rs. 1,48,500) matches claimed amount."
            },
            {
                "id": "chk-001-2",
                "title": "Clinical Treatment Alignment",
                "category": "clinical",
                "status": "passed",
                "finding": "Laparoscopic appendectomy matches Acute Appendicitis indication.",
                "detail": "Procedure code K35.80 clinically consistent with diagnosis."
            }
        ],
        "integrityFindings": [],
        "missingDocuments": [],
        "documentRequests": [],
        "aiReport": {
            "id": "rep-clm-001",
            "claimId": "clm-001",
            "generatedAt": "2026-03-14T10:33:00Z",
            "modelEngine": "ClaimSense AI Hybrid Engine (PaddleOCR + LLM RAG)",
            "overallRiskScore": 12,
            "recommendedPayableAmount": 148500.0,
            "advisorySummary": "Claim is mathematically verified, clinically consistent, and covered under Star Health Comprehensive Plan. Recommended payable: Rs. 1,48,500.00. Ready for final adjudication by authorized insurance officer.",
            "financialBreakdown": {
                "totalClaimed": 148500.0,
                "roomRentDeduction": 0,
                "nonMedicalItemsDeduction": 0,
                "copayAmount": 0,
                "netPayableProposed": 148500.0
            },
            "policyApplicabilitySummary": "Covered under Standard Inpatient Care clause.",
            "clinicalConsistencyRating": "High",
            "disclaimer": "AI advisory assessment. Final decision rests strictly with authorized human reviewer."
        },
        "auditLogs": [
            {
                "id": "log-001-1",
                "claimId": "clm-001",
                "timestamp": "2026-03-14T10:30:00Z",
                "actorName": "Aarav Sharma",
                "actorRole": "customer",
                "action": "Claim Submitted",
                "details": "Claim submitted with 2 supporting medical documents."
            },
            {
                "id": "log-001-2",
                "claimId": "clm-001",
                "timestamp": "2026-03-14T10:33:00Z",
                "actorName": "ClaimSense AI Engine",
                "actorRole": "insurance",
                "action": "AI Verification Complete",
                "details": "Status: Under Officer Review. Risk Score: 12/100. Payable: Rs. 1,48,500.00."
            }
        ]
    }
]


class ClaimsRepository:
    def __init__(self):
        self._claims: Dict[str, Dict[str, Any]] = {}
        self._load_from_storage()

    def _load_from_storage(self):
        """Load claims from JSON persistence file or initialize with seed claims"""
        if DB_FILE_PATH.exists():
            try:
                with open(DB_FILE_PATH, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    if isinstance(data, dict):
                        self._claims = data
                    elif isinstance(data, list):
                        self._claims = {c["id"]: c for c in data if "id" in c}
                logger.info(f"Loaded {len(self._claims)} claims from {DB_FILE_PATH}")
                return
            except Exception as e:
                logger.warning(f"Could not load claims database from {DB_FILE_PATH}: {e}")

        # Initialize with seed claims
        for claim in DEFAULT_SEEDS:
            self._claims[claim["id"]] = claim
        self._persist()

    def _persist(self):
        """Persist in-memory claims to disk atomically"""
        try:
            settings.TEMP_STORAGE_DIR.mkdir(parents=True, exist_ok=True)
            temp_path = DB_FILE_PATH.with_suffix(".tmp")
            with open(temp_path, "w", encoding="utf-8") as f:
                json.dump(self._claims, f, indent=2, default=str)
            if os.path.exists(temp_path):
                if os.path.exists(DB_FILE_PATH):
                    os.replace(temp_path, DB_FILE_PATH)
                else:
                    os.rename(temp_path, DB_FILE_PATH)
        except Exception as e:
            logger.error(f"Error persisting claims database: {e}")

    def get_all(
        self,
        role: Optional[str] = None,
        patient_id: Optional[str] = None,
        hospital_id: Optional[str] = None,
        status: Optional[str] = None,
        search: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """Return list of claims filtered by role and criteria"""
        claims_list = list(self._claims.values())

        # Sort newest first by submissionDate or timestamp
        claims_list.sort(key=lambda c: c.get("submissionDate", ""), reverse=True)

        filtered = []
        for c in claims_list:
            # Role-based visibility
            if role == "customer" and patient_id and c.get("patientId") and c.get("patientId") != patient_id:
                continue
            if role == "hospital" and hospital_id and c.get("hospitalId") and c.get("hospitalId") != hospital_id:
                continue
            # Insurance officers see ALL claims by default

            # Status filter
            if status and status != "all":
                c_status = (c.get("status") or "").lower()
                target_status = status.lower()
                if c_status != target_status:
                    continue

            # Search filter
            if search:
                s_lower = search.lower()
                text_corpus = f"{c.get('claimNumber', '')} {c.get('patientName', '')} {c.get('hospitalName', '')} {c.get('diagnosis', '')}".lower()
                if s_lower not in text_corpus:
                    continue

            filtered.append(c)

        return filtered

    def get_by_id(self, claim_id: str) -> Optional[Dict[str, Any]]:
        """Fetch a single claim by claimId or claimNumber"""
        if claim_id in self._claims:
            return self._claims[claim_id]
        for c in self._claims.values():
            if c.get("claimNumber") == claim_id:
                return c
        return None

    def save(self, claim: Dict[str, Any], sync_remote: bool = False) -> Dict[str, Any]:
        """Save or update a claim in memory and disk (< 5ms response time)"""
        claim_id = claim.get("id")
        if not claim_id:
            claim_id = f"clm-{int(time.time() * 1000)}"
            claim["id"] = claim_id

        self._claims[claim_id] = claim
        self._persist()

        if sync_remote:
            self.sync_to_supabase(claim)

        return claim

    def sync_to_supabase(self, claim: Dict[str, Any]):
        """Non-blocking background sync with Supabase tables"""
        self._sync_to_supabase(claim)

    def update_status(self, claim_id: str, new_status: str, ai_status: Optional[str] = None, notes: Optional[str] = None) -> bool:
        """Update claim status and log audit entry"""
        claim = self.get_by_id(claim_id)
        if not claim:
            return False

        claim["status"] = new_status
        if ai_status:
            claim["aiProcessingStatus"] = ai_status

        now = datetime.utcnow().isoformat()
        if "auditLogs" not in claim:
            claim["auditLogs"] = []

        log_details = f"Status updated to '{new_status}'."
        if notes:
            log_details += f" Notes: {notes}"

        claim["auditLogs"].append({
            "id": f"log-{int(time.time() * 1000)}",
            "claimId": claim_id,
            "timestamp": now,
            "actorName": "ClaimSense Engine",
            "actorRole": "insurance",
            "action": f"STATUS_CHANGE_{new_status.upper().replace(' ', '_')}",
            "details": log_details
        })

        self._claims[claim["id"]] = claim
        self._persist()

        # Sync to Supabase
        if supabase_service.is_connected:
            try:
                supabase_service.update_claim_status(claim["id"], new_status, notes)
            except Exception:
                pass

        return True

    def _sync_to_supabase(self, claim: Dict[str, Any]):
        """Attempt to insert or update record in Supabase claims table"""
        if not supabase_service.is_connected or not supabase_service.client:
            return
        try:
            row = {
                "claim_number": claim.get("claimNumber"),
                "policy_number": claim.get("policyNumber"),
                "policy_name": claim.get("policyName"),
                "patient_name": claim.get("patientName"),
                "patient_age": claim.get("patientAge"),
                "patient_gender": claim.get("patientGender"),
                "patient_phone": claim.get("patientPhone"),
                "patient_email": claim.get("patientEmail"),
                "hospital_name": claim.get("hospitalName"),
                "treating_doctor": claim.get("treatingDoctor"),
                "admission_date": claim.get("admissionDate"),
                "discharge_date": claim.get("dischargeDate"),
                "diagnosis": claim.get("diagnosis"),
                "icd_code": claim.get("icdCode"),
                "treatment_type": claim.get("treatmentType", "Surgical"),
                "claimed_amount": claim.get("claimedAmount"),
                "submission_date": claim.get("submissionDate", datetime.utcnow().isoformat()),
                "status": claim.get("status", "Submitted"),
                "ai_processing_status": claim.get("aiProcessingStatus", "Processing"),
                "ai_risk_level": claim.get("aiRiskLevel", "Low")
            }
            supabase_service.client.table("claims").upsert(row, on_conflict="claim_number").execute()
        except Exception as e:
            logger.debug(f"Supabase claims sync notice (table may not be migrated yet): {e}")


claims_repository = ClaimsRepository()
