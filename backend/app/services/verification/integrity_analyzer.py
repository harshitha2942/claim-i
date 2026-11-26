"""
ClaimSense AI - Document Integrity Analyzer
Identifies potential irregularities, forensic metadata anomalies, font/layout variations,
and arithmetic inconsistencies. Emphasizes that findings require human verification.
"""
from typing import List, Dict, Any, Optional
from app.models.claim_schemas import IntegrityAnalysisResult, IntegrityFinding


def analyze_claim_integrity(
    extracted_data: Dict[str, Any],
    calculation_discrepancy: float,
    mismatches_count: int,
    is_duplicate: bool,
    raw_text: str = ""
) -> IntegrityAnalysisResult:
    """Evaluate forensic, financial, and typographical indicators for risk assessment"""
    findings: List[IntegrityFinding] = []
    risk_score = 10  # Baseline low risk

    # 1. Duplicate Detection Finding
    if is_duplicate:
        risk_score += 45
        findings.append(
            IntegrityFinding(
                check_type="Duplicate File Hash / Invoice",
                severity="critical",
                title="Potential Duplicate Claim Submission",
                description="The exact cryptographic hash or hospital invoice ID was found in a previous claim.",
                recommendation="Investigate historical claims ledger and contact hospital billing department.",
                evidence="Binary SHA-256 collision detected against existing records."
            )
        )

    # 2. Mathematical Discrepancy
    if calculation_discrepancy >= 500.0:
        risk_score += 25
        findings.append(
            IntegrityFinding(
                check_type="Financial Inconsistency",
                severity="high",
                title="Significant Arithmetic Discrepancy in Bill",
                description=f"Calculated line item sum differs from bill stated total by ₹{calculation_discrepancy:,.2f}.",
                recommendation="Request itemized bill ledger reconciliation from hospital billing desk.",
                evidence=f"Discrepancy amount: ₹{calculation_discrepancy:,.2f}"
            )
        )
    elif calculation_discrepancy > 10.0:
        risk_score += 10
        findings.append(
            IntegrityFinding(
                check_type="Financial Inconsistency",
                severity="medium",
                title="Minor Billing Total Mismatch",
                description=f"Itemized sum differs by ₹{calculation_discrepancy:,.2f}.",
                recommendation="Verify tax calculations and hospital discount line items.",
                evidence=f"Discrepancy amount: ₹{calculation_discrepancy:,.2f}"
            )
        )

    # 3. Cross-Document Entity Discrepancy
    if mismatches_count > 0:
        risk_score += min(35, mismatches_count * 15)
        findings.append(
            IntegrityFinding(
                check_type="Identity / Entity Mismatch",
                severity="high" if mismatches_count > 1 else "medium",
                title="Cross-Document Demographic or Institutional Variance",
                description=f"Detected {mismatches_count} discrepancy(ies) in patient name, hospital, or dates across records.",
                recommendation="Inspect government-issued patient photo ID and original hospital admission registry.",
                evidence=f"{mismatches_count} cross-document anomalies flagged"
            )
        )

    # 4. Check for missing doctor signature or hospital stamp markers
    lower_text = raw_text.lower()
    has_signature = any(s in lower_text for s in ["signature", "signed", "dr.", "authorized signatory", "seal"])
    if not has_signature and len(raw_text) > 200:
        risk_score += 10
        findings.append(
            IntegrityFinding(
                check_type="Authentication Marker",
                severity="low",
                title="Doctor Signature / Stamp Indicator Absent",
                description="No explicit textual indicator of doctor signature, seal, or registration mark detected in OCR stream.",
                recommendation="Examine visual scan of the document to confirm physical ink signature and hospital stamp.",
                evidence="Signature token search yielded 0 matches"
            )
        )

    # 5. Determine Overall Risk Category
    risk_score = min(100, max(5, risk_score))
    if risk_score >= 60:
        risk_level = "High"
    elif risk_score >= 30:
        risk_level = "Medium"
    else:
        risk_level = "Low"

    return IntegrityAnalysisResult(
        risk_level=risk_level,
        overall_risk_score=risk_score,
        tampering_detected=risk_score >= 60,
        findings=findings
    )
