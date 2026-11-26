"""
ClaimSense AI - Synthetic Medical Document Generator
Generates realistic medical bills, discharge summaries, prescriptions, and test PDFs
for end-to-end verification across all 10 test scenarios.
"""
from typing import Dict, Any


def get_synthetic_documents() -> Dict[str, Dict[str, Any]]:
    """Return realistic test documents for each scenario"""
    docs = {}

    # 1. Valid Hospital Bill
    docs["valid_hospital_bill"] = {
        "filename": "Apollo_Final_Itemized_Bill_102.pdf",
        "document_type": "Hospital Bill",
        "mock_text": (
            "TAX INVOICE & FINAL INPATIENT BILL\n"
            "Apollo Super Speciality Hospital, New Delhi\n"
            "NABH Accreditation: DL-HOSP-2018-9941   GSTIN: 07AAAAC1234F1Z5\n"
            "Patient Name: Aarav Sharma   Patient ID: UHID-994120\n"
            "Treating Doctor: Dr. Rajesh Gupta, MS Gen Surgery\n"
            "Admission Date: 12/03/2026   Discharge Date: 16/03/2026\n"
            "Admitting Diagnosis: Acute Appendicitis (ICD-10: K35.8)\n"
            "Policy Number: SHAI-POL-2024-9842\n"
            "--------------------------------------------------\n"
            "1. Room Rent & Bed Charges (4 Days @ Rs. 8,000): Rs. 32,000.00\n"
            "2. Operation Theatre & Surgery Charges: Rs. 65,000.00\n"
            "3. Doctor Consultation & Specialist Charges: Rs. 18,500.00\n"
            "4. Diagnostics & Lab Pathology: Rs. 14,000.00\n"
            "5. Pharmacy & Surgical Consumables: Rs. 13,000.00\n"
            "--------------------------------------------------\n"
            "Gross Total: Rs. 1,42,500.00\n"
            "Total Bill Amount: Rs. 1,42,500.00\n"
            "Net Payable: Rs. 1,42,500.00\n"
            "Authorized Signature: Accounts Officer, Apollo Hospitals"
        )
    }

    # 2. Valid Discharge Summary
    docs["valid_discharge_summary"] = {
        "filename": "Discharge_Summary_Aarav_Sharma.pdf",
        "document_type": "Discharge Summary",
        "mock_text": (
            "CLINICAL DISCHARGE SUMMARY\n"
            "Apollo Super Speciality Hospital, Sarita Vihar, New Delhi\n"
            "Patient Name: Aarav Sharma   Age: 38 Yrs   Sex: Male\n"
            "UHID: UHID-994120   IPD No: IPD-2026-4412\n"
            "Date of Admission: 12/03/2026 10:30 AM\n"
            "Date of Discharge: 16/03/2026 02:00 PM\n"
            "Consultant in Charge: Dr. Rajesh Gupta, MS Gen Surgery\n"
            "Final Diagnosis: Acute Appendicitis (ICD-10: K35.8)\n"
            "Chief Complaints: Severe right lower quadrant abdominal pain, nausea, fever for 2 days.\n"
            "Course in Hospital: Underwent successful emergency Laparoscopic Appendectomy on 12/03/2026.\n"
            "Post-operative recovery uneventful. Vitals stable. Wound healthy.\n"
            "Discharge Advice: Tab. Augmentin 625mg TID x 5 days, Tab. Pantocid 40mg OD x 7 days.\n"
            "Review in OPD after 7 days. Sutures to be removed on 23/03/2026.\n"
            "Doctor Signature: Dr. Rajesh Gupta"
        )
    }

    # 3. Valid Prescription
    docs["valid_prescription"] = {
        "filename": "Prescription_Dr_Gupta.pdf",
        "document_type": "Prescription",
        "mock_text": (
            "DOCTOR'S PRESCRIPTION\n"
            "Dr. Rajesh Gupta, MS (Surgery), Consultant General Surgeon\n"
            "Reg. No: MCI-28491   Apollo Super Speciality Hospital\n"
            "Patient Name: Aarav Sharma   Date: 16/03/2026\n"
            "Rx:\n"
            "1. Tab. Augmentin 625mg - 1 tablet three times a day after food x 5 days\n"
            "2. Tab. Pantocid 40mg - 1 tablet once daily before food x 7 days\n"
            "3. Tab. Dolo 650mg - 1 tablet SOS for pain or fever\n"
            "Doctor Signature: Dr. Rajesh Gupta"
        )
    }

    # 4. Bill with Arithmetic Error (Sum = 1,12,000 but Total states 1,42,500)
    docs["mismatched_bill"] = {
        "filename": "Bill_Calculation_Error.pdf",
        "document_type": "Hospital Bill",
        "mock_text": (
            "TAX INVOICE & FINAL INPATIENT BILL\n"
            "Apollo Super Speciality Hospital\n"
            "Patient Name: Aarav Sharma   UHID: UHID-994120\n"
            "Admission Date: 12/03/2026   Discharge Date: 16/03/2026\n"
            "Diagnosis: Acute Appendicitis\n"
            "1. Room Rent & Bed Charges: Rs. 20,000.00\n"
            "2. Surgery Charges: Rs. 50,000.00\n"
            "3. Doctor Consultation: Rs. 15,000.00\n"
            "4. Diagnostics & Lab: Rs. 12,000.00\n"
            "5. Pharmacy: Rs. 15,000.00\n"
            "--------------------------------------------------\n"
            "Total Bill Amount: Rs. 1,42,500.00 (Mismatched from true sum of 1,12,000)\n"
            "Authorized Signature: Cashier"
        )
    }

    # 5. Document with Inconsistent Patient Name
    docs["inconsistent_patient_doc"] = {
        "filename": "Wrong_Patient_Bill.pdf",
        "document_type": "Hospital Bill",
        "mock_text": (
            "TAX INVOICE & FINAL INPATIENT BILL\n"
            "Apollo Super Speciality Hospital\n"
            "Patient Name: Vikramaditya Singh   UHID: UHID-881200\n"
            "Treating Doctor: Dr. Rajesh Gupta\n"
            "Admission Date: 12/03/2026   Discharge Date: 16/03/2026\n"
            "Total Bill Amount: Rs. 1,42,500.00"
        )
    }

    # 6. Unrelated / Non-Medical Document (Flight Ticket)
    docs["unrelated_flight_ticket"] = {
        "filename": "Flight_Boarding_Pass_IndiGo.pdf",
        "document_type": "Unrelated or Unrecognized Documents",
        "mock_text": (
            "BOARDING PASS - INDIGO 6E-204\n"
            "Flight Ticket & Airline Receipt\n"
            "Passenger: Aarav Sharma\n"
            "From: DEL (Delhi Terminal 3) To: BLR (Bengaluru Terminal 1)\n"
            "Date: 15/03/2026   Seat: 14A   Gate: 22   Boarding Time: 08:45 AM\n"
            "Fare Paid: Rs. 6,450.00   PNR: WXYZ89\n"
            "Have a pleasant flight with IndiGo Airlines!"
        )
    }

    return docs
