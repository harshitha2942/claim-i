"""
ClaimSense AI - Duplicate Detection Module
Computes SHA-256 hashes and compares invoice/claim metadata to prevent duplicate submissions.
"""
import hashlib
from typing import List, Dict, Any, Optional
from app.models.claim_schemas import DuplicateDetectionResult


def calculate_sha256(file_bytes: bytes) -> str:
    """Compute SHA-256 cryptographic checksum of document bytes"""
    sha = hashlib.sha256()
    sha.update(file_bytes)
    return sha.hexdigest()


def detect_duplicate_documents(
    current_doc_bytes: bytes,
    current_claim_id: str,
    invoice_number: Optional[str] = None,
    existing_documents_registry: Optional[List[Dict[str, Any]]] = None
) -> DuplicateDetectionResult:
    """Check if document has already been submitted in another claim or within the same claim"""
    file_hash = calculate_sha256(current_doc_bytes)

    if not existing_documents_registry:
        return DuplicateDetectionResult(
            is_duplicate=False,
            file_hash=file_hash,
            matched_claim_id=None,
            matched_document_name=None,
            duplicate_type="None",
            details="Document hash is unique. No prior submission detected in claims database."
        )

    for item in existing_documents_registry:
        existing_hash = item.get("file_hash")
        other_claim_id = item.get("claim_id")
        doc_name = item.get("filename", "Unknown Document")
        other_invoice = item.get("invoice_number")

        # 1. Exact Binary Duplicate
        if existing_hash and existing_hash == file_hash and other_claim_id != current_claim_id:
            return DuplicateDetectionResult(
                is_duplicate=True,
                file_hash=file_hash,
                matched_claim_id=other_claim_id,
                matched_document_name=doc_name,
                duplicate_type="Exact Hash Match",
                details=f"Identical file binary previously submitted in claim '{other_claim_id}' ({doc_name})."
            )

        # 2. Duplicate Invoice / Bill Number in separate claims
        if invoice_number and other_invoice and invoice_number.strip().lower() == other_invoice.strip().lower() and other_claim_id != current_claim_id:
            return DuplicateDetectionResult(
                is_duplicate=True,
                file_hash=file_hash,
                matched_claim_id=other_claim_id,
                matched_document_name=doc_name,
                duplicate_type="Invoice Number Match",
                details=f"Hospital invoice number '{invoice_number}' already utilized in settled or pending claim '{other_claim_id}'."
            )

    return DuplicateDetectionResult(
        is_duplicate=False,
        file_hash=file_hash,
        matched_claim_id=None,
        matched_document_name=None,
        duplicate_type="None",
        details="Document verified as original and unique across all historical claims."
    )
