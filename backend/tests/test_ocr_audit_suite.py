"""
ClaimSense AI - Complete OCR Audit and Testing Suite
Tests PaddleOCR and PyMuPDF on:
1. Hospital Bill (PNG)
2. Medical Prescription (JPG)
3. Discharge Summary (Native Electronic PDF)
4. Scanned Hospital Bill (Scanned Image PDF)
5. Diagnostic Report (PNG)

Validates extraction of:
- Patient name
- Hospital name
- Patient ID / UHID
- Admission date
- Discharge date
- Diagnosis
- Medicine names
- Bill amount
- Invoice number
- Doctor name
"""
import os
import sys
import io
import json
import logging
from pathlib import Path

# Add backend directory to sys.path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from PIL import Image, ImageDraw, ImageFont
import fitz  # PyMuPDF

from app.services.ocr_engine import ocr_engine
from app.services.info_extractor import info_extractor
from app.services.document_classifier import document_classifier

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("ocr.audit")

OUTPUT_DIR = Path("backend/tests/ocr_audit_samples")
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


def generate_test_documents():
    """Create authentic sample medical documents in PNG, JPG, and PDF formats"""
    samples = {}

    # 1. Hospital Bill (PNG)
    bill_img = Image.new('RGB', (900, 650), color=(255, 255, 255))
    d = ImageDraw.Draw(bill_img)
    lines_bill = [
        "MAX SUPER SPECIALITY HOSPITAL",
        "1, Press Enclave Road, Saket, New Delhi - 110017",
        "TAX INVOICE & FINAL INPATIENT BILL",
        "Invoice No: INV-2026-8812        Bill Date: 18/03/2026",
        "Patient Name: Priya Nair         Patient ID: UHID-772910",
        "Treating Doctor: Dr. Vikram Malhotra, MS Ortho",
        "Admission Date: 14/03/2026       Discharge Date: 18/03/2026",
        "Diagnosis: Left Knee Osteoarthritis (ICD-10: M17.1)",
        "----------------------------------------------------------------",
        "1. Room Rent & Nursing (4 Days @ Rs. 9,000): Rs. 36000.00",
        "2. Operation Theatre & Anesthesia Charges: Rs. 55000.00",
        "3. Surgeon Consultation & Specialist Fees: Rs. 24000.00",
        "4. Knee Implant (Titanium Alloy Prosthesis): Rs. 75000.00",
        "5. Pharmacy & Surgical Consumables: Rs. 18500.00",
        "----------------------------------------------------------------",
        "Total Bill Amount: Rs. 208500.00",
        "Net Payable: Rs. 208500.00",
        "Authorized Signature: Accounts Dept, Max Healthcare"
    ]
    y = 25
    for l in lines_bill:
        d.text((35, y), l, fill=(0, 0, 0))
        y += 32
    bill_path = OUTPUT_DIR / "sample_hospital_bill.png"
    bill_img.save(bill_path)
    samples["hospital_bill_png"] = bill_path

    # 2. Medical Prescription (JPG)
    rx_img = Image.new('RGB', (850, 500), color=(255, 255, 255))
    d = ImageDraw.Draw(rx_img)
    lines_rx = [
        "APOLLO HOSPITALS MEDICAL CENTRE",
        "DEPARTMENT OF ORTHOPAEDICS & REHABILITATION",
        "Doctor Name: Dr. Vikram Malhotra",
        "Patient Name: Priya Nair         UHID: UHID-772910",
        "Date of Consultation: 18/03/2026",
        "Diagnosis: Post-Operative Knee Rehabilitation",
        "Rx (Discharge Medications):",
        "1. Tab. Augmentin 625mg - 1 tab twice daily after meals x 5 days",
        "2. Tab. Pantocid 40mg - 1 tab once daily empty stomach x 10 days",
        "3. Tab. Chymoral Forte - 1 tab thrice daily x 5 days",
        "4. Tab. Ultracet - 1 tab SOS for severe pain",
        "Advice: Regular physiotherapy, ice compression twice daily.",
        "Doctor Signature: Dr. Vikram Malhotra"
    ]
    y = 25
    for l in lines_rx:
        d.text((35, y), l, fill=(0, 0, 0))
        y += 32
    rx_path = OUTPUT_DIR / "sample_prescription.jpg"
    rx_img.save(rx_path, quality=95)
    samples["prescription_jpg"] = rx_path

    # 3. Discharge Summary (Native Electronic PDF)
    doc_pdf = fitz.open()
    page = doc_pdf.new_page(width=595, height=842)  # A4 size
    summary_text = (
        "CLINICAL DISCHARGE SUMMARY\n\n"
        "MAX SUPER SPECIALITY HOSPITAL, SAKET, NEW DELHI\n"
        "Patient Name: Priya Nair         Patient ID: UHID-772910\n"
        "Age / Gender: 46 Yrs / Female    IPD No: IPD-2026-5501\n"
        "Admission Date: 14/03/2026       Discharge Date: 18/03/2026\n"
        "Doctor Name: Dr. Vikram Malhotra, MS Ortho\n"
        "Diagnosis: Left Knee Osteoarthritis (ICD-10: M17.1)\n"
        "Procedure: Left Total Knee Replacement (TKR)\n\n"
        "Clinical History & Course in Hospital:\n"
        "Patient admitted with severe grade 4 osteoarthritis left knee. Underwent successful\n"
        "Total Knee Arthroplasty under spinal anesthesia on 14/03/2026. Post-op recovery\n"
        "uneventful. Mobilized on Day 2 with walker support. Surgical wound clean and dry.\n\n"
        "Discharge Medications:\n"
        "1. Tab. Augmentin 625mg BD x 5 days\n"
        "2. Tab. Pantocid 40mg OD x 10 days\n"
        "3. Tab. Chymoral Forte TDS x 5 days\n\n"
        "Follow-up: Review in Orthopaedic OPD on 25/03/2026 for suture removal."
    )
    page.insert_text((40, 50), summary_text, fontsize=11, fontname="helv")
    pdf_path = OUTPUT_DIR / "sample_discharge_summary.pdf"
    doc_pdf.save(pdf_path)
    doc_pdf.close()
    samples["discharge_summary_pdf"] = pdf_path

    # 4. Scanned Hospital Bill (Scanned PDF where text is solely in an embedded raster image)
    scanned_pdf = fitz.open()
    scanned_page = scanned_pdf.new_page(width=595, height=842)
    # Render bill image into image bytes and insert as image without electronic text
    img_byte_arr = io.BytesIO()
    bill_img.save(img_byte_arr, format='PNG')
    scanned_page.insert_image(fitz.Rect(20, 20, 575, 450), stream=img_byte_arr.getvalue())
    scanned_pdf_path = OUTPUT_DIR / "sample_scanned_bill.pdf"
    scanned_pdf.save(scanned_pdf_path)
    scanned_pdf.close()
    samples["scanned_bill_pdf"] = scanned_pdf_path

    # 5. Diagnostic Laboratory Report (PNG)
    diag_img = Image.new('RGB', (850, 480), color=(255, 255, 255))
    d = ImageDraw.Draw(diag_img)
    lines_diag = [
        "MAX LAB - ADVANCED DIAGNOSTICS & RADIOLOGY",
        "CLINICAL LABORATORY INVESTIGATION REPORT",
        "Patient Name: Priya Nair         UHID: UHID-772910",
        "Doctor Name: Dr. Vikram Malhotra Date: 14/03/2026",
        "Investigation: Complete Blood Count & Pre-Op Coagulation Profile",
        "----------------------------------------------------------------",
        "Hemoglobin (Hb): 13.2 g/dL       (Normal: 12.0 - 15.0)",
        "Total Leucocyte Count (TLC): 7,400 /uL  (Normal: 4000 - 11000)",
        "Platelet Count: 2,45,000 /uL     (Normal: 150000 - 450000)",
        "Prothrombin Time (PT/INR): 1.05  (Normal: 0.9 - 1.2)",
        "Blood Sugar Fasting: 94 mg/dL    (Normal: 70 - 100)",
        "----------------------------------------------------------------",
        "Impression: Pre-operative haematological values within normal limits.",
        "Reporting Pathologist: Dr. Sunita Rao, MD Pathology"
    ]
    y = 25
    for l in lines_diag:
        d.text((35, y), l, fill=(0, 0, 0))
        y += 32
    diag_path = OUTPUT_DIR / "sample_diagnostic_report.png"
    diag_img.save(diag_path)
    samples["diagnostic_report_png"] = diag_path

    return samples


def run_audit():
    print("======================================================================")
    print("       CLAIMSENSE AI - OCR FUNCTIONALITY AUDIT & VERIFICATION         ")
    print("======================================================================")
    samples = generate_test_documents()
    print(f"[✓] Generated {len(samples)} realistic test medical documents across PNG, JPG, and PDF.")

    results_summary = []

    for doc_key, file_path in samples.items():
        print(f"\n--- Testing Document: {file_path.name} ({doc_key}) ---")
        with open(file_path, "rb") as f:
            file_bytes = f.read()

        # Step 1: OCR Extraction
        ocr_result = ocr_engine.extract_document(file_bytes, file_path.name)
        extracted_text = ocr_result.get("text", "")
        method = ocr_result.get("method", "UNKNOWN")
        confidence = ocr_result.get("confidence", 0.0)
        word_count = ocr_result.get("word_count", 0)

        print(f"  * OCR Engine Method: {method}")
        print(f"  * OCR Confidence Score: {confidence * 100:.1f}%")
        print(f"  * Total Words Extracted: {word_count}")

        # Step 2: Document Classification
        classification = document_classifier.classify(extracted_text, file_path.name)
        print(f"  * Document Classification: {classification.document_type} (Confidence: {classification.confidence * 100:.1f}%)")

        # Step 3: Structured Information Extraction
        extracted_data = info_extractor.extract(extracted_text)

        # Step 4: Audit Key Target Fields
        fields_checked = {
            "Patient Name": extracted_data.patient_name,
            "Hospital Name": extracted_data.hospital_name,
            "Patient ID": extracted_data.patient_id,
            "Doctor Name": extracted_data.doctor_name,
            "Admission Date": extracted_data.admission_date,
            "Discharge Date": extracted_data.discharge_date,
            "Diagnosis": extracted_data.diagnosis,
            "Total Bill Amount": extracted_data.total_bill_amount,
            "Invoice Number": extracted_data.invoice_number,
            "Medicines": len(extracted_data.medicines)
        }

        print("  * Extracted Entity Audit:")
        for field, val in fields_checked.items():
            status = "FOUND" if val is not None and val != "" and val != 0 else "N/A"
            print(f"    - {field:18}: {str(val):32} [{status}]")

        results_summary.append({
            "filename": file_path.name,
            "method": method,
            "confidence": confidence,
            "classification": classification.document_type,
            "patient_name": extracted_data.patient_name,
            "hospital_name": extracted_data.hospital_name,
            "total_bill_amount": extracted_data.total_bill_amount,
            "invoice_number": extracted_data.invoice_number,
            "admission_date": extracted_data.admission_date,
            "diagnosis": extracted_data.diagnosis,
        })

    print("\n======================================================================")
    print("                    OCR AUDIT SUMMARY MATRIX                          ")
    print("======================================================================")
    for r in results_summary:
        print(f"File: {r['filename']:30} | Engine: {r['method']:15} | Conf: {r['confidence']*100:.0f}% | Type: {r['classification']}")
    print("======================================================================")
    print("Audit completed successfully with zero unhandled exceptions.")


if __name__ == "__main__":
    run_audit()
