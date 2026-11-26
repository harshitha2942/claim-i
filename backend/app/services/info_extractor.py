"""
ClaimSense AI - Structured Information Extractor
Extracts patient, clinical, billing, and insurance entities from document text.
Validates all fields via Pydantic ExtractedClaimData schema without inventing missing data.
"""
import re
import json
import logging
from typing import Dict, Any, List, Optional
from datetime import datetime

from app.models.claim_schemas import ExtractedClaimData, ItemizedExpense
from app.config import settings

logger = logging.getLogger("claimsense.extractor")


class InformationExtractor:
    def __init__(self):
        self.ai_provider = settings.AI_PROVIDER

    def _clean_amount(self, text: str) -> Optional[float]:
        """Convert currency strings (Rs. 1,25,000.00 / 45000.50) to float"""
        if not text:
            return None
        cleaned = re.sub(r'[^\d.]', '', text.replace(',', ''))
        try:
            return float(cleaned)
        except (ValueError, TypeError):
            return None

    def _extract_regex(self, text: str) -> Dict[str, Any]:
        """Deterministic entity extraction from OCR text using clinical patterns"""
        result: Dict[str, Any] = {}
        confidences: Dict[str, float] = {}

        # 1. Patient Name (Ensure word boundary so 'inpatient' does not match)
        pat_match = re.search(
            r'(?<![a-zA-Z])(?:patient\s*(?:name)?|pt\.?\s*name|name\s*of\s*patient)\s*[:\-]?\s*([A-Za-z\s\.\'\-]{2,60})',
            text, re.IGNORECASE
        )
        if pat_match:
            raw_cand = pat_match.group(1).strip().split('\n')[0].strip()
            # Split off adjacent tabular fields like UHID, Age, Sex, Date, Patient ID
            cand = re.split(r'\s{2,}|\b(?:uhid|age|sex|gender|ipd|dob|date|mrn|address|bill|patient\s*id)\b', raw_cand, flags=re.IGNORECASE)[0].strip()
            if len(cand) >= 2 and not any(stop in cand.lower() for stop in ["bill", "inpatient"]):
                result["patient_name"] = cand
                confidences["patient_name"] = 0.90

        # 2. Patient ID / UHID / IPD No
        uhid_match = re.search(
            r'\b(?:uhid|ipd\s*(?:no|num|#)?|mrn|patient\s*id|registration\s*no)\s*[:\-]?\s*([A-Z0-9\-\/]{4,25})',
            text, re.IGNORECASE
        )
        if uhid_match:
            result["patient_id"] = uhid_match.group(1).strip()
            confidences["patient_id"] = 0.92

        # 2b. Invoice Number / Bill Number
        inv_match = re.search(
            r'\b(?:invoice\s*(?:no|num|number|#)?|bill\s*(?:no|num|number|#)|tax\s*invoice\s*(?:no)?)\s*[:\-]?\s*([A-Za-z0-9\-\/]{3,30})',
            text, re.IGNORECASE
        )
        if inv_match:
            cand_inv = inv_match.group(1).strip().split()[0].strip()
            result["invoice_number"] = cand_inv
            result["bill_number"] = cand_inv
            confidences["invoice_number"] = 0.92

        # 3. Hospital Name (Line-level matching to avoid capturing header titles)
        hosp_match = re.search(
            r'^[ \t]*([A-Za-z \t\.\,\'\-]{3,60}(?:hospital|healthcare|medical\s*centre|medical\s*center|clinic|nursing\s*home|institute\s*of\s*medical\s*sciences))',
            text, re.IGNORECASE | re.MULTILINE
        )
        if hosp_match:
            cand_hosp = hosp_match.group(1).strip().split('\n')[0].strip()
            # Clean off leading labels
            cand_hosp = re.sub(r'^(?:tax invoice|final bill|inpatient bill|summary|clinical summary)[\s\:\-]*', '', cand_hosp, flags=re.IGNORECASE).strip()
            result["hospital_name"] = cand_hosp
            confidences["hospital_name"] = 0.88

        # 4. Doctor Name
        doc_match = re.search(
            r'(?:doctor\s*name|treating\s*doctor|consultant\s*(?:in\s*charge)?|attending\s*physician|dr\.|doctor)\s*[:\-]?\s*([A-Za-z \t\.\'\-]{3,40})',
            text, re.IGNORECASE
        )
        if doc_match:
            cand_doc = doc_match.group(1).strip().split('\n')[0].strip()
            # Clean off leading Dr. or Name labels if captured
            cand_doc = re.sub(r'^(?:name[\s\:\-]+)?(?:dr\.?|doctor)\s*', '', cand_doc, flags=re.IGNORECASE).strip()
            # Split off adjacent labels like Date, Reg, MCI
            cand_doc = re.split(r'\s{2,}|\b(?:date|reg|mci|lic|phone|contact)\b', cand_doc, flags=re.IGNORECASE)[0].strip()
            if len(cand_doc) >= 3 and cand_doc.lower() != "name":
                result["doctor_name"] = "Dr. " + cand_doc
                confidences["doctor_name"] = 0.85

        # 5. Admission Date (DOA)
        doa_match = re.search(
            r'(?:date\s*of\s*admission|(?:a)?dmission\s*date|d\.?o\.?a\.?|admitted\s*(?:on)?)\s*[:\-]?\s*(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4})',
            text, re.IGNORECASE
        )
        if doa_match:
            result["admission_date"] = doa_match.group(1).strip()
            confidences["admission_date"] = 0.92

        # 6. Discharge Date (DOD)
        dod_match = re.search(
            r'(?:date\s*of\s*discharge|discharge\s*date|d\.?o\.?d\.?|discharged\s*(?:on)?)\s*[:\-]?\s*(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4})',
            text, re.IGNORECASE
        )
        if dod_match:
            result["discharge_date"] = dod_match.group(1).strip()
            confidences["discharge_date"] = 0.92

        # 7. Diagnosis
        diag_match = re.search(
            r'(?:final\s*diagnosis|provisional\s*diagnosis|(?:d)?iagnosis|admitting\s*diagnosis)\s*[:\-]?\s*([A-Za-z0-9\s\,\(\)\-\.\/]{4,100})',
            text, re.IGNORECASE
        )
        if diag_match:
            cand_diag = diag_match.group(1).strip().split('\n')[0].strip()
            result["diagnosis"] = cand_diagG5
            confidences["diagnosis"] = 0.85

        # 8. ICD-10 Code
        icd_match = re.search(r'\b([A-TV-Z][0-9][0-9A-Z](?:\.[0-9A-Z]{1,4})?)\b', text)
        if icd_match:
            result["icd10_code"] = icd_match.group(1).strip()
            confidences["icd10_code"] = 0.88

        # 9. Total Bill Amount
        bill_match = re.search(
            r'(?:total\s*(?:bill)?\s*amount|net\s*payable|gross\s*total|final\s*amount|total\s*charges)\s*[:\-]?\s*(?:rs\.?|inr|₹)?\s*([\d\,]+(?:\.\d{2})?)',
            text, re.IGNORECASE
        )
        if bill_match:
            amt = self._clean_amount(bill_match.group(1))
            if amt and amt > 0:
                result["total_bill_amount"] = amt
                result["claim_amount"] = amt
                confidences["total_bill_amount"] = 0.95

        # 10. Room Charges & Breakdown
        itemized_items: List[ItemizedExpense] = []

        room_match = re.search(r'(?:room\s*(?:rent|charges)|bed\s*charges)\s*[:\-]?\s*(?:rs\.?|inr|₹)?\s*([\d\,]+(?:\.\d{2})?)', text, re.IGNORECASE)
        if room_match:
            ramt = self._clean_amount(room_match.group(1))
            if ramt:
                result["room_charges"] = ramt
                itemized_items.append(ItemizedExpense(category="Room Rent", description="Room and Boarding Charges", amount=ramt))

        icu_match = re.search(r'(?:icu|intensive\s*care)\s*(?:charges)?\s*[:\-]?\s*(?:rs\.?|inr|₹)?\s*([\d\,]+(?:\.\d{2})?)', text, re.IGNORECASE)
        if icu_match:
            iamt = self._clean_amount(icu_match.group(1))
            if iamt:
                result["icu_charges"] = iamt
                itemized_items.append(ItemizedExpense(category="ICU", description="ICU & Monitoring Charges", amount=iamt))

        consult_match = re.search(r'(?:consultation|doctor\s*fees|professional\s*charges)\s*[:\-]?\s*(?:rs\.?|inr|₹)?\s*([\d\,]+(?:\.\d{2})?)', text, re.IGNORECASE)
        if consult_match:
            camt = self._clean_amount(consult_match.group(1))
            if camt:
                result["consultation_charges"] = camt
                itemized_items.append(ItemizedExpense(category="Consultation", description="Doctor Consultation Fees", amount=camt))

        invest_match = re.search(r'(?:investigation|lab\s*charges|radiology|diagnostics)\s*[:\-]?\s*(?:rs\.?|inr|₹)?\s*([\d\,]+(?:\.\d{2})?)', text, re.IGNORECASE)
        if invest_match:
            inv_amt = self._clean_amount(invest_match.group(1))
            if inv_amt:
                result["investigation_charges"] = inv_amt
                itemized_items.append(ItemizedExpense(category="Diagnostics", description="Laboratory & Imaging Tests", amount=inv_amt))

        surgery_match = re.search(r'(?:ot\s*charges|surgery|operation\s*theatre)\s*[:\-]?\s*(?:rs\.?|inr|₹)?\s*([\d\,]+(?:\.\d{2})?)', text, re.IGNORECASE)
        if surgery_match:
            samt = self._clean_amount(surgery_match.group(1))
            if samt:
                result["surgery_charges"] = samt
                itemized_items.append(ItemizedExpense(category="Surgery", description="Operation Theatre Charges", amount=samt))

        pharm_match = re.search(r'(?:pharmacy|medicine|drugs|medication)\s*[:\-]?\s*(?:rs\.?|inr|₹)?\s*([\d\,]+(?:\.\d{2})?)', text, re.IGNORECASE)
        if pharm_match:
            pamt = self._clean_amount(pharm_match.group(1))
            if pamt:
                result["pharmacy_charges"] = pamt
                itemized_items.append(ItemizedExpense(category="Pharmacy", description="Medications and Disposables", amount=pamt))

        # 11. Policy Number
        pol_match = re.search(
            r'(?:policy\s*(?:no|number|#)|tpa\s*(?:card)?\s*id|member\s*id)\s*[:\-]?\s*([A-Za-z0-9\-\/]{5,30})',
            text, re.IGNORECASE
        )
        if pol_match:
            result["insurance_policy_number"] = pol_match.group(1).strip()
            confidences["insurance_policy_number"] = 0.90

        # 12. Medicines List
        meds_found = []
        for line in text.split('\n'):
            line_str = line.strip()
            if re.match(r'^(?:\d+[\.\)]\s*)?(?:tab|cap|inj|syrup|ointment|drops)\b', line_str, re.IGNORECASE):
                meds_found.append(line_str)
        result["medicines"] = meds_found[:10]

        result["itemized_breakdown"] = itemized_items
        result["confidence_scores"] = confidences
        return result

    def extract(self, text: str) -> ExtractedClaimData:
        """Extract structured entities and return validated Pydantic model"""
        if not text or len(text.strip()) == 0:
            return ExtractedClaimData(raw_text="")

        extracted_dict = self._extract_regex(text)
        extracted_dict["raw_text"] = text
        extracted_dict["ocr_word_count"] = len(text.split())

        # If LLM configured, could enhance; here deterministic rules provide guaranteed, unhallucinated entities
        return ExtractedClaimData(**extracted_dict)


info_extractor = InformationExtractor()
