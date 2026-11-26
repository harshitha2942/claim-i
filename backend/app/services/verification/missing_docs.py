"""
ClaimSense AI - Missing Document Analysis Module
Compares submitted document types against mandatory policy checklists and generates requests.
"""
from typing import List, Dict, Any, Set
from app.models.claim_schemas import MissingDocumentsResult, MissingDocumentItem

MANDATORY_INPATIENT_DOCS = [
    {
        "type": "Hospital Bill",
        "reason": "Final itemized hospital bill is legally mandatory to ascertain admissible expenses and payable amounts.",
        "priority": "Mandatory"
    },
    {
        "type": "Discharge Summary",
        "reason": "Detailed discharge summary is required to substantiate clinical justification, treatment given, and course in hospital.",
        "priority": "Mandatory"
    }
]

RECOMMENDED_SUPPORTING_DOCS = [
    {
        "type": "Prescription",
        "reason": "Doctor prescriptions are required to validate pharmacy charges and outpatient medicine bills.",
        "priority": "Recommended"
    },
    {
        "type": "Diagnostic Report",
        "reason": "Laboratory and radiology investigation reports are required to verify diagnostics billed in the hospital invoice.",
        "priority": "Recommended"
    }
]


def analyze_missing_documents(
    submitted_doc_types: List[str],
    has_surgery: bool = False,
    is_inpatient: bool = True
) -> MissingDocumentsResult:
    """Evaluate submitted documents against standard regulatory and policy requirements"""
    missing_items: List[MissingDocumentItem] = []
    submitted_set: Set[str] = set(submitted_doc_types)

    # 1. Check Mandatory Inpatient Requirements
    if is_inpatient:
        for req in MANDATORY_INPATIENT_DOCS:
            if req["type"] not in submitted_set:
                missing_items.append(
                    MissingDocumentItem(
                        document_type=req["type"],
                        reason=req["reason"],
                        priority=req["priority"]
                    )
                )

    # 2. Check Surgical Records if surgery billed
    if has_surgery and "Discharge Summary" in submitted_set:
        # Check if OT notes or surgery records submitted
        if "Operation Theatre Notes" not in submitted_set and "Surgical Notes" not in submitted_set:
            missing_items.append(
                MissingDocumentItem(
                    document_type="Operation Theatre Notes",
                    reason="Surgical charges billed require detailed Operation Theatre (OT) notes and Implant invoice.",
                    priority="Mandatory"
                )
            )

    # 3. Check Recommended Supporting Documents
    for rec in RECOMMENDED_SUPPORTING_DOCS:
        if rec["type"] not in submitted_set:
            missing_items.append(
                MissingDocumentItem(
                    document_type=rec["type"],
                    reason=rec["reason"],
                    priority=rec["priority"]
                )
            )

    has_mandatory_missing = any(item.priority == "Mandatory" for item in missing_items)
    is_complete = not has_mandatory_missing

    if is_complete:
        compliance_summary = "All mandatory claim documents are present and validated against policy requirements."
    else:
        mand_types = [item.document_type for item in missing_items if item.priority == "Mandatory"]
        compliance_summary = f"Claim is currently incomplete. Mandatory documents required: {', '.join(mand_types)}."

    return MissingDocumentsResult(
        is_complete=is_complete,
        missing_documents=missing_items,
        compliance_summary=compliance_summary
    )
