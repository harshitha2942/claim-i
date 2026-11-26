"""
ClaimSense AI - Supabase Service
Handles PostgreSQL queries, Supabase Storage uploads, Realtime notifications & RLS
"""
import os
import io
import json
import logging
from typing import Dict, Any, List, Optional
from datetime import datetime

from app.config import settings

logger = logging.getLogger("claimsense.supabase")

try:
    from supabase import create_client, Client
    SUPABASE_AVAILABLE = True
except ImportError:
    SUPABASE_AVAILABLE = False
    logger.warning("supabase-py library not installed.")

class SupabaseService:
    def __init__(self):
        self.client: Optional[Any] = None
        self.is_connected = False
        self._init_client()

    def _init_client(self):
        if not SUPABASE_AVAILABLE:
            return
        url = settings.SUPABASE_URL
        key = settings.SUPABASE_SERVICE_ROLE_KEY or settings.SUPABASE_ANON_KEY
        if url and key:
            try:
                self.client = create_client(url, key)
                self.is_connected = True
                logger.info(f"Supabase client initialized: {url}")
            except Exception as e:
                logger.warning(f"Could not connect to Supabase: {e}")
                self.is_connected = False

    def get_claim(self, claim_id: str) -> Optional[Dict[str, Any]]:
        """Fetch claim by ID"""
        if not self.is_connected or not self.client:
            return None
        try:
            res = self.client.table("claims").select("*, claim_documents(*)").eq("id", claim_id).execute()
            if res.data and len(res.data) > 0:
                return res.data[0]
        except Exception as e:
            logger.error(f"Error fetching claim {claim_id}: {e}")
        return None

    def update_claim_status(self, claim_id: str, status: str, notes: Optional[str] = None) -> bool:
        """Update claim status and log to audit"""
        if not self.is_connected or not self.client:
            return False
        try:
            update_data = {"status": status, "updated_at": datetime.utcnow().isoformat()}
            self.client.table("claims").update(update_data).eq("id", claim_id).execute()
            return True
        except Exception as e:
            logger.error(f"Error updating status for claim {claim_id}: {e}")
            return False

    def save_extracted_data(self, claim_id: str, document_id: Optional[str], data: Dict[str, Any]) -> bool:
        """Store extracted OCR and AI entities"""
        if not self.is_connected or not self.client:
            return False
        try:
            row = {
                "claim_id": claim_id,
                "document_id": document_id,
                "patient_name": data.get("patient_name"),
                "patient_id": data.get("patient_id"),
                "hospital_name": data.get("hospital_name"),
                "admission_date": data.get("admission_date"),
                "discharge_date": data.get("discharge_date"),
                "diagnosis": data.get("diagnosis"),
                "icd10_code": data.get("icd10_code"),
                "itemized_charges": data.get("itemized_breakdown", []),
                "total_bill_amount": data.get("total_bill_amount"),
                "claim_amount": data.get("claim_amount"),
                "policy_number": data.get("insurance_policy_number"),
                "raw_text": data.get("raw_text")[:5000] if data.get("raw_text") else None,
                "confidence_scores": data.get("confidence_scores", {}),
                "created_at": datetime.utcnow().isoformat()
            }
            self.client.table("extracted_data").insert(row).execute()
            return True
        except Exception as e:
            logger.error(f"Error saving extracted data: {e}")
            return False

    def save_ai_report(self, report: Dict[str, Any]) -> bool:
        """Save structured assessment report and bump version if existing"""
        if not self.is_connected or not self.client:
            return False
        try:
            claim_id = report.get("claim_id")
            # Mark previous reports as not current
            try:
                self.client.table("ai_reports").update({"is_current": False}).eq("claim_id", claim_id).execute()
            except Exception:
                pass

            row = {
                "claim_id": claim_id,
                "version": report.get("version", 1),
                "is_current": True,
                "model_engine": report.get("model_engine", "ClaimSense AI Hybrid Engine"),
                "overall_risk_score": report.get("overall_risk_score", 15),
                "recommended_payable_amount": report.get("recommended_payable_amount", 0.0),
                "advisory_summary": report.get("advisory_summary", ""),
                "financial_breakdown": report.get("section_5_verification_results", {}),
                "policy_applicability_summary": f"Analyzed against {len(report.get('section_4_policy_evidence', []))} policy clauses",
                "clinical_consistency_rating": report.get("risk_category", "Low"),
                "disclaimer": report.get("disclaimer", ""),
                "report_sections": report,
                "report_pdf_url": report.get("pdf_report_url"),
                "created_at": datetime.utcnow().isoformat()
            }
            self.client.table("ai_reports").insert(row).execute()
            return True
        except Exception as e:
            logger.error(f"Error saving AI report for claim {report.get('claim_id')}: {e}")
            return False

    def upload_file(self, bucket: str, path: str, file_bytes: bytes, content_type: str = "application/pdf") -> Optional[str]:
        """Upload file to Supabase private storage and get path"""
        if not self.is_connected or not self.client:
            return None
        try:
            res = self.client.storage.from_(bucket).upload(path, file_bytes, {"content-type": content_type, "upsert": "true"})
            return path
        except Exception as e:
            logger.error(f"Error uploading file to {bucket}/{path}: {e}")
            return None

    def get_signed_url(self, bucket: str, path: str, expires_in: int = 3600) -> Optional[str]:
        """Get signed temporary download URL"""
        if not self.is_connected or not self.client:
            return None
        try:
            res = self.client.storage.from_(bucket).create_signed_url(path, expires_in)
            return res.get("signedURL") or res.get("signedUrl")
        except Exception as e:
            logger.error(f"Error generating signed URL for {path}: {e}")
            return None

    def create_notification(self, user_id: Optional[str], target_role: str, claim_id: str, claim_number: str, title: str, message: str, type_: str = "info") -> bool:
        """Publish notification row to trigger Supabase Realtime"""
        if not self.is_connected or not self.client:
            return False
        try:
            row = {
                "user_id": user_id,
                "target_role": target_role,
                "claim_id": claim_id,
                "claim_number": claim_number,
                "title": title,
                "message": message,
                "type": type_,
                "is_read": False,
                "created_at": datetime.utcnow().isoformat()
            }
            self.client.table("notifications").insert(row).execute()
            return True
        except Exception as e:
            logger.error(f"Error creating notification: {e}")
            return False

    def log_audit(self, claim_id: str, actor_name: str, actor_role: str, action: str, details: str, actor_id: Optional[str] = None) -> bool:
        """Create immutable audit log entry"""
        if not self.is_connected or not self.client:
            return False
        try:
            row = {
                "claim_id": claim_id,
                "actor_id": actor_id,
                "actor_name": actor_name,
                "actor_role": actor_role,
                "action": action,
                "details": details,
                "created_at": datetime.utcnow().isoformat()
            }
            self.client.table("audit_logs").insert(row).execute()
            return True
        except Exception as e:
            logger.error(f"Error logging audit: {e}")
            return False


supabase_service = SupabaseService()
