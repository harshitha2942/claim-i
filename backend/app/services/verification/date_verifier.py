"""
ClaimSense AI - Date Verification Module
Validates admission, discharge, and bill chronology, detecting sequence anomalies.
"""
import re
from typing import Optional, List, Tuple
from datetime import datetime
from app.models.claim_schemas import DateVerificationResult


def parse_date_flexibly(date_str: Optional[str]) -> Optional[datetime]:
    """Parse various date formats: DD/MM/YYYY, YYYY-MM-DD, DD-MM-YYYY, etc."""
    if not date_str:
        return None
    cleaned = date_str.strip()
    formats = [
        "%d/%m/%Y", "%Y-%m-%d", "%d-%m-%Y", "%d.%m.%Y",
        "%d/%m/%y", "%d-%m-%y", "%d %b %Y", "%d %B %Y"
    ]
    for fmt in formats:
        try:
            return datetime.strptime(cleaned, fmt)
        except ValueError:
            continue
    return None


def verify_date_sequences(
    admission_date_str: Optional[str],
    discharge_date_str: Optional[str],
    bill_date_str: Optional[str] = None
) -> DateVerificationResult:
    """Check date sequence validity and length of stay"""
    findings: List[str] = []
    is_valid = True
    duration_days = 1

    adm_dt = parse_date_flexibly(admission_date_str)
    dis_dt = parse_date_flexibly(discharge_date_str)
    bill_dt = parse_date_flexibly(bill_date_str)

    if not adm_dt:
        findings.append("Admission date could not be established from records.")
    if not dis_dt:
        findings.append("Discharge date could not be established from records.")

    if adm_dt and dis_dt:
        if adm_dt > dis_dt:
            is_valid = False
            findings.append(
                f"Critical Date Sequence Error: Admission date ({adm_dt.strftime('%d/%m/%Y')}) "
                f"is recorded AFTER Discharge date ({dis_dt.strftime('%d/%m/%Y')})."
            )
        else:
            delta = (dis_dt - adm_dt).days
            duration_days = max(1, delta)

            # Check if duration is unusually prolonged for typical admission
            if duration_days > 45:
                findings.append(
                    f"Prolonged Hospitalization: Recorded stay length is {duration_days} days. "
                    f"Requires review of daily doctor progress notes."
                )
            else:
                findings.append(f"Hospitalization duration verified: {duration_days} day(s).")

    if bill_dt and adm_dt:
        if bill_dt < adm_dt:
            is_valid = False
            findings.append(
                f"Anomalous Bill Date: Hospital bill is dated ({bill_dt.strftime('%d/%m/%Y')}) "
                f"PRIOR to patient admission date ({adm_dt.strftime('%d/%m/%Y')})."
            )

    return DateVerificationResult(
        admission_date=adm_dt.strftime("%d/%m/%Y") if adm_dt else admission_date_str,
        discharge_date=dis_dt.strftime("%d/%m/%Y") if dis_dt else discharge_date_str,
        bill_date=bill_dt.strftime("%d/%m/%Y") if bill_dt else bill_date_str,
        is_sequence_valid=is_valid,
        duration_days=duration_days,
        findings=findings
    )
