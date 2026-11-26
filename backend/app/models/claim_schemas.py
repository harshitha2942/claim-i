"""
ClaimSense AI - Data Models and Schemas
"""
from typing import Optional, List, Dict, Any
from datetime import datetime, date
from pydantic import BaseModel, Field


class DocumentClassification(BaseModel):
    document_type: str = Field(..., description="Classification category")
    confidence: float = Field(default=0.85, ge=0.0, le=1.0)
    is_related_to_claim: bool = True
    unrelated_reason: Optional[str] = None
    extracted_text_preview: Optional[str] = None


class ItemizedExpense(BaseModel):
    category: str
    description: str
    units: Optional[int] = 1
    rate: Optional[float] = None
    amount: float


class ExtractedClaimData(BaseModel):
    # Core Patient Info
    patient_name: Optional[str] = None
    patient_id: Optional[str] = None
    patient_age: Optional[int] = None
    patient_gender: Optional[str] = None

    # Medical Provider Info
    hospital_name: Optional[str] = None
    doctor_name: Optional[str] = None
    hospital_registration_number: Optional[str] = None

    # Dates
    admission_date: Optional[str] = None
    discharge_date: Optional[str] = None
    bill_date: Optional[str] = None

    # Clinical Information
    diagnosis: Optional[str] = None
    icd10_code: Optional[str] = None
    treatment_details: Optional[str] = None
    treatment_mode: Optional[str] = None  # Inpatient Medical, Surgical, Day Care
    medicines: List[str] = Field(default_factory=list)

    # Financial Information
    invoice_number: Optional[str] = None
    bill_number: Optional[str] = None
    room_charges: Optional[float] = 0.0
    icu_charges: Optional[float] = 0.0
    nursing_charges: Optional[float] = 0.0
    consultation_charges: Optional[float] = 0.0
    investigation_charges: Optional[float] = 0.0
    surgery_charges: Optional[float] = 0.0
    pharmacy_charges: Optional[float] = 0.0
    other_charges: Optional[float] = 0.0
    itemized_breakdown: List[ItemizedExpense] = Field(default_factory=list)
    total_bill_amount: Optional[float] = None
    claim_amount: Optional[float] = None

    # Insurance Identifier
    insurance_policy_number: Optional[str] = None
    insurer_name: Optional[str] = None

    # Metadata & Confidence
    confidence_scores: Dict[str, float] = Field(default_factory=dict)
    ocr_word_count: int = 0
    raw_text: Optional[str] = None


# Verification Result Schemas
class BillCalculationResult(BaseModel):
    itemized_sum: float
    stated_total: float
    claimed_amount: float
    is_calculation_accurate: bool
    discrepancy_amount: float
    calculation_notes: str
    deductions_identified: float = 0.0
    duplicate_line_items: List[Dict[str, Any]] = Field(default_factory=list)


class ClaimExtractedDataUpdate(BaseModel):
    patient_name: Optional[str] = None
    hospital_name: Optional[str] = None
    admission_date: Optional[str] = None
    discharge_date: Optional[str] = None
    diagnosis: Optional[str] = None
    claimed_amount: Optional[float] = None
    reviewer_notes: Optional[str] = None
    reviewer_name: Optional[str] = "Insurance Officer"


class CrossDocumentResult(BaseModel):
    patient_name_match: bool
    hospital_name_match: bool
    date_match: bool
    diagnosis_match: bool
    consistency_score: int  # 0 to 100
    mismatches: List[str] = Field(default_factory=list)
    observations: str


class DateVerificationResult(BaseModel):
    admission_date: Optional[str] = None
    discharge_date: Optional[str] = None
    bill_date: Optional[str] = None
    is_sequence_valid: bool
    duration_days: int
    findings: List[str] = Field(default_factory=list)


class DuplicateDetectionResult(BaseModel):
    is_duplicate: bool
    file_hash: str
    matched_claim_id: Optional[str] = None
    matched_document_name: Optional[str] = None
    duplicate_type: Optional[str] = None  # Exact Hash Match, Invoice Number Match, None
    details: str


class IntegrityFinding(BaseModel):
    check_type: str
    severity: str  # low, medium, high, critical
    title: str
    description: str
    recommendation: str
    evidence: Optional[str] = None


class IntegrityAnalysisResult(BaseModel):
    risk_level: str  # Low, Medium, High
    overall_risk_score: int  # 0 to 100
    tampering_detected: bool
    findings: List[IntegrityFinding] = Field(default_factory=list)
    disclaimer: str = "These integrity indicators represent potential anomalies requiring human reviewer verification, not definitive proof of fraud."


class MissingDocumentItem(BaseModel):
    document_type: str
    reason: str
    priority: str  # Mandatory, Recommended, Optional


class MissingDocumentsResult(BaseModel):
    is_complete: bool
    missing_documents: List[MissingDocumentItem] = Field(default_factory=list)
    compliance_summary: str


# Report & Workflow Schemas
class PolicyClauseEvidence(BaseModel):
    clause_id: str
    clause_title: str
    source_page: int
    matched_text: str
    coverage_status: str  # Covered, Capped, Excluded, Waiting Period
    relevance_score: float
    limit_rule: Optional[str] = None


class ClaimAssessmentReport(BaseModel):
    claim_id: str
    version: int = 1
    generated_at: str
    model_engine: str = "ClaimSense AI Hybrid Engine (PaddleOCR + LLM RAG)"
    overall_risk_score: int
    risk_category: str  # Low, Medium, High
    claimed_amount: float
    recommended_payable_amount: float
    estimated_deductions: float
    advisory_summary: str

    # 8 Professional Sections
    section_1_claim_summary: Dict[str, Any]
    section_2_extracted_information: Dict[str, Any]
    section_3_documents_received: List[Dict[str, Any]]
    section_4_policy_evidence: List[Dict[str, Any]]
    section_5_verification_results: Dict[str, Any]
    section_6_integrity_findings: Dict[str, Any]
    section_7_missing_documents: List[Dict[str, Any]]
    section_8_ai_assessment: Dict[str, Any]

    limitations: List[str] = Field(default_factory=list)
    disclaimer: str = (
        "IMPORTANT LEGAL DISCLAIMER: ClaimSense AI provides automated assessment analysis "
        "and advisory recommendations only. The AI engine does not possess statutory or legal "
        "authority to approve, partially approve, or reject insurance claims. The final settlement "
        "decision must be rendered by an authorized human reviewer."
    )
    pdf_report_url: Optional[str] = None


class DocumentRequestCreate(BaseModel):
    claim_id: str
    document_type: str
    reason: str
    assigned_to_role: str = "customer"  # customer or hospital
    deadline: Optional[str] = None
    requested_by_name: str = "Insurance Adjudication Team"


class ReviewDecisionCreate(BaseModel):
    claim_id: str
    reviewer_id: Optional[str] = None
    reviewer_name: str
    decision: str  # approved, partially_approved, rejected, investigation_required
    claimed_amount: float
    approved_amount: float
    deductions_amount: float
    decision_reason: str
    supporting_comments: str


class InvestigationNoteCreate(BaseModel):
    claim_id: str
    investigator_name: str
    action_type: str = "note"  # note, flag_raised, flag_resolved
    finding: str
    status: str = "open"  # open, resolved, escalated
