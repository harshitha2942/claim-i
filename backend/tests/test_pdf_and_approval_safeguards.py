"""
ClaimSense AI - Comprehensive PDF Extraction, Classification & Approval Safeguard Audit
Tests all 10 synthetic PDF scenarios:
  1. Valid text-based hospital bill
  2. Scanned hospital bill (image-only PDF)
  3. Valid discharge summary PDF
  4. Movie ticket PDF (PVR/Cinema)
  5. Restaurant bill PDF (Cafe/Dining)
  6. Shopping invoice PDF (Amazon/Retail)
  7. Empty PDF (blank page / zero content)
  8. Corrupted PDF
  9. Unclear medical document (ambiguous/fragmented)
  10. Medical document belonging to a different patient (mismatch)
"""
import io
import os
import sys
from pathlib import Path

# Add backend to sys.path
BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

import fitz  # PyMuPDF
from PIL import Image, ImageDraw, ImageFont

from app.services.ocr_engine import ocr_engine
from app.services.document_classifier import document_classifier
from app.services.info_extractor import info_extractor
from app.services.orchestrator import claim_orchestrator
from app.config import settings

SAMPLES_DIR = BACKEND_DIR / "tests" / "safeguard_test_samples"
SAMPLES_DIR.mkdir(parents=True, exist_ok=True)


def create_scenario_1_text_bill() -> Path:
    """1. Valid text-based hospital bill"""
    path = SAMPLES_DIR / "1_valid_hospital_bill.pdf"
    doc = fitz.open()
    page = doc.new_page(width=595, height=842)
    text = (
        "APOLLO SUPER SPECIALITY HOSPITAL\n"
        "Sarita Vihar, Delhi Mathura Road, New Delhi - 110076\n"
        "FINAL INPATIENT TAX INVOICE & ITEMIZED BILL\n\n"
        "Patient Name: Aarav Sharma                  UHID / IPD: APO-IPD-98124\n"
        "Age / Gender: 34 Y / Male                  Bill Date: 13/03/2026\n"
        "Treating Doctor: Dr. Vivek Sengupta         Invoice Number: INV-APO-2026-9812\n"
        "Admission Date: 10/03/2026                 Discharge Date: 13/03/2026\n"
        "Diagnosis: Acute Appendicitis with Localized Peritonitis\n"
        "Insurance TPA Desk: Star Health Insurance   Policy No: STAR-COMP-2024-88912\n\n"
        "ITEMIZED BILLING BREAKUP:\n"
        "1. Room Rent & Nursing Charges (3 Days @ Rs. 10000/day):  Rs. 30,000.00\n"
        "2. ICU / High Dependency Care Charges:                   Rs. 25,000.00\n"
        "3. Operation Theatre & Surgeon Consultation Charges:     Rs. 50,000.00\n"
        "4. Investigation & Clinical Pathology Charges:           Rs. 20,000.00\n"
        "5. Inpatient Pharmacy & Surgical Consumables:            Rs. 23,500.00\n\n"
        "TOTAL BILL AMOUNT: Rs. 148,500.00\n"
        "NET PAYABLE: Rs. 148,500.00\n"
        "Amount in Words: One Lakh Forty Eight Thousand Five Hundred Only."
    )
    page.insert_text((50, 60), text, fontsize=11, fontname="helv", color=(0, 0, 0))
    doc.save(str(path))
    doc.close()
    return path


def create_scenario_2_scanned_bill() -> Path:
    """2. Scanned hospital bill (image-only PDF without embedded selectable text)"""
    path = SAMPLES_DIR / "2_scanned_hospital_bill.pdf"
    # Create image at standard resolution
    img = Image.new("RGB", (800, 1100), color=(255, 255, 255))
    draw = ImageDraw.Draw(img)

    text = (
        "FORTIS HOSPITAL - INPATIENT BILLING DEPARTMENT\n"
        "Sector B, Vasant Kunj, New Delhi - 110070\n"
        "INPATIENT FINAL HOSPITAL BILL\n\n"
        "Patient Name: Aarav Sharma\n"
        "UHID: FH-99812\n"
        "Bill No: INV-FH-2026-3401\n"
        "Admission Date: 10/03/2026\n"
        "Discharge Date: 13/03/2026\n"
        "Doctor Name: Dr. Vivek Sengupta\n"
        "Diagnosis: Acute Appendicitis\n\n"
        "Room Rent: Rs. 30000\n"
        "Surgery Charges: Rs. 50000\n"
        "Investigation Charges: Rs. 20000\n"
        "Pharmacy Charges: Rs. 25000\n\n"
        "TOTAL AMOUNT: Rs. 125000\n"
        "NET PAYABLE: Rs. 125000\n"
    )
    draw.text((40, 50), text, fill=(0, 0, 0))

    img_bytes_io = io.BytesIO()
    img.save(img_bytes_io, format="JPEG", quality=85)
    img_bytes = img_bytes_io.getvalue()

    doc = fitz.open()
    page = doc.new_page(width=595, height=842)
    rect = fitz.Rect(0, 0, 595, 842)
    page.insert_image(rect, stream=img_bytes)
    doc.save(str(path))
    doc.close()
    return path


def create_scenario_3_discharge_summary() -> Path:
    """3. Valid discharge summary PDF"""
    path = SAMPLES_DIR / "3_discharge_summary.pdf"
    doc = fitz.open()
    page = doc.new_page(width=595, height=842)
    text = (
        "APOLLO SUPER SPECIALITY HOSPITAL\n"
        "DEPARTMENT OF GENERAL SURGERY\n"
        "CLINICAL DISCHARGE SUMMARY\n\n"
        "Patient Name: Aarav Sharma              Age / Gender: 34 Y / Male\n"
        "IPD Number: APO-IPD-98124              Consultant in Charge: Dr. Vivek Sengupta\n"
        "Date of Admission: 10/03/2026          Date of Discharge: 13/03/2026\n\n"
        "Chief Complaints: Severe right lower abdominal pain associated with nausea and fever.\n"
        "Provisional Diagnosis: Acute Appendicitis\n"
        "Final Diagnosis: Acute Appendicitis with Localized Peritonitis\n\n"
        "Course in Hospital & Treatment Given:\n"
        "Patient admitted via Emergency. Pre-operative workup and ultrasound confirmed acute appendicitis.\n"
        "Underwent Laparoscopic Appendectomy under General Anesthesia on 10/03/2026.\n"
        "Post-operative recovery was uneventful. Vitals stable. Tolerating oral diet.\n\n"
        "Condition on Discharge: Clinically stable, afebrile, surgical wound clean and intact.\n"
        "Discharge Advice:\n"
        "1. Tab. Augmentin 625mg tid after meals for 5 days\n"
        "2. Tab. Pantocid 40mg once daily before breakfast for 5 days\n"
        "3. Suture removal review after 7 days."
    )
    page.insert_text((50, 60), text, fontsize=11, fontname="helv", color=(0, 0, 0))
    doc.save(str(path))
    doc.close()
    return path


def create_scenario_4_movie_ticket() -> Path:
    """4. Movie ticket PDF (PVR/Cinema)"""
    path = SAMPLES_DIR / "4_movie_ticket.pdf"
    doc = fitz.open()
    page = doc.new_page(width=595, height=842)
    text = (
        "PVR INOX LIMITED - BOOKING CONFIRMATION\n"
        "Multiplex Cinemas - Ambience Mall, Vasant Kunj\n"
        "Booking ID: WXYZ789 | BookMyShow Transaction ID: BMS-9912803\n\n"
        "Movie: DUNE: PART TWO (IMAX 3D - English)\n"
        "Showtime: Saturday, 15 Mar 2026 | 07:45 PM\n"
        "Audi 4 | Screen 2 | Class: Recliner Gold Class\n"
        "Seats: K12, K13 (2 Tickets)\n\n"
        "Payment Details:\n"
        "Ticket No: PVR-908123-01: Rs. 900.00\n"
        "Ticket No: PVR-908123-02: Rs. 900.00\n"
        "Snack Order: Tub Salted Popcorn + 2 Coke: Rs. 650.00\n"
        "Convenience Fee: Rs. 120.00\n"
        "Total Amount: Rs. 2,570.00\n\n"
        "Enjoy your movie at PVR INOX! Interval snacks can be ordered from seat."
    )
    page.insert_text((50, 60), text, fontsize=11, fontname="helv", color=(0, 0, 0))
    doc.save(str(path))
    doc.close()
    return path


def create_scenario_5_restaurant_bill() -> Path:
    """5. Restaurant bill PDF (Cafe/Dining)"""
    path = SAMPLES_DIR / "5_restaurant_bill.pdf"
    doc = fitz.open()
    page = doc.new_page(width=595, height=842)
    text = (
        "THE OLIVE BISTRO & CAFE\n"
        "Connaught Place, New Delhi - 110001\n"
        "TAX INVOICE - FOOD & BEVERAGE BILL\n\n"
        "Table No: T-14                     Server: Vikram\n"
        "Date: 12/03/2026                   Time: 20:30\n"
        "Order Mode: Dine In                Cover: 2 Persons\n\n"
        "Items Ordered:\n"
        "1. Farmhouse Woodfired Pizza        Rs. 650.00\n"
        "2. Creamy Penne Alfredo Pasta       Rs. 550.00\n"
        "3. Garlic Bread with Cheese         Rs. 250.00\n"
        "4. 2x Hazelnut Cappuccino           Rs. 440.00\n\n"
        "Subtotal:                           Rs. 1,890.00\n"
        "Restaurant Service Charge (5%):     Rs. 94.50\n"
        "CGST + SGST (5%):                   Rs. 94.50\n"
        "Total Amount Payable:               Rs. 2,079.00\n\n"
        "Thank you for dining with us! Powered by Zomato Dining."
    )
    page.insert_text((50, 60), text, fontsize=11, fontname="helv", color=(0, 0, 0))
    doc.save(str(path))
    doc.close()
    return path


def create_scenario_6_shopping_invoice() -> Path:
    """6. Shopping invoice PDF (Amazon/Retail)"""
    path = SAMPLES_DIR / "6_shopping_invoice.pdf"
    doc = fitz.open()
    page = doc.new_page(width=595, height=842)
    text = (
        "AMAZON SELLER SERVICES PRIVATE LIMITED\n"
        "TAX INVOICE / RETAIL CASH MEMO\n\n"
        "Sold By: Cloudtail Apparel & Fashion Retail LLP\n"
        "Order ID: 402-9812451-9981240\n"
        "Invoice Number: IN-AMZ-2026-8819\n"
        "Shipping Address: Flat 402, Palm Grove, Saket, New Delhi\n"
        "Delivery Partner: Amazon ATS Express | Tracking ID: TRK-991204\n\n"
        "Item Details:\n"
        "1. Levi's 511 Slim Fit Denim Jeans (Blue, 32W) - Rs. 2,499.00\n"
        "2. Puma Nitro Running Shoes (Black, UK 9)       - Rs. 4,299.00\n"
        "3. Cotton Casual Polo T-Shirt (Navy, L)         - Rs. 899.00\n\n"
        "Total Quantity: 3 Items\n"
        "Shipping & Handling: FREE\n"
        "Total Amount: Rs. 7,697.00\n\n"
        "Return Policy: Eligible for 10-day replacement on Amazon.in."
    )
    page.insert_text((50, 60), text, fontsize=11, fontname="helv", color=(0, 0, 0))
    doc.save(str(path))
    doc.close()
    return path


def create_scenario_7_empty_pdf() -> Path:
    """7. Empty PDF (blank page with no text or 0 bytes)"""
    path = SAMPLES_DIR / "7_empty_blank.pdf"
    doc = fitz.open()
    doc.new_page(width=595, height=842)  # blank page
    doc.save(str(path))
    doc.close()
    return path


def create_scenario_8_corrupted_pdf() -> Path:
    """8. Corrupted PDF"""
    path = SAMPLES_DIR / "8_corrupted_file.pdf"
    with open(path, "wb") as f:
        f.write(b"%PDF-1.4\n%GARBAGE_BINARY_CORRUPTED_STREAM_DATA_NOT_A_VALID_OBJECT_HEADER\x00\xff\xfe\xca\xfe\xba\xbe")
    return path


def create_scenario_9_unclear_medical_doc() -> Path:
    """9. Unclear medical document (fragmented, degraded text with weak indicators)"""
    path = SAMPLES_DIR / "9_unclear_medical_doc.pdf"
    doc = fitz.open()
    page = doc.new_page(width=595, height=842)
    text = (
        "clinic note ... rx dr ...\n"
        "temp 98.4 ... check ...\n"
        "unreadable line ... blur ... illegible scan\n"
        "tab 1 ... advice rest"
    )
    page.insert_text((50, 60), text, fontsize=10, fontname="helv", color=(0, 0, 0))
    doc.save(str(path))
    doc.close()
    return path


def create_scenario_10_patient_mismatch() -> Path:
    """10. Valid hospital bill but for a DIFFERENT patient"""
    path = SAMPLES_DIR / "10_patient_mismatch_bill.pdf"
    doc = fitz.open()
    page = doc.new_page(width=595, height=842)
    text = (
        "MAX SUPER SPECIALITY HOSPITAL\n"
        "Saket, New Delhi - 110017\n"
        "FINAL INPATIENT HOSPITAL BILL\n\n"
        "Patient Name: Sunita Kapoor                  UHID: MAX-IPD-44120\n"
        "Age / Gender: 58 Y / Female                 Bill Date: 12/03/2026\n"
        "Treating Doctor: Dr. Ashok Seth             Invoice Number: INV-MAX-2026-5591\n"
        "Admission Date: 09/03/2026                  Discharge Date: 12/03/2026\n"
        "Diagnosis: Cholelithiasis with Chronic Cholecystitis\n\n"
        "Room Rent & Bed Charges (3 Days):           Rs. 30,000.00\n"
        "Surgery & Anesthesia Charges:               Rs. 45,000.00\n"
        "Investigation & Laboratory Charges:         Rs. 15,000.00\n"
        "Pharmacy & Medical Supplies:                Rs. 20,000.00\n\n"
        "TOTAL BILL AMOUNT: Rs. 110,000.00\n"
        "NET PAYABLE: Rs. 110,000.00"
    )
    page.insert_text((50, 60), text, fontsize=11, fontname="helv", color=(0, 0, 0))
    doc.save(str(path))
    doc.close()
    return path


def run_complete_audit():
    print("=" * 80)
    print("ClaimSense AI - Complete PDF Extraction, Classification & Approval Audit")
    print("=" * 80)

    # Generate all test PDFs
    scenarios = [
        ("Scenario 1: Valid Text Hospital Bill", create_scenario_1_text_bill()),
        ("Scenario 2: Scanned Hospital Bill (Image-only PDF)", create_scenario_2_scanned_bill()),
        ("Scenario 3: Valid Discharge Summary PDF", create_scenario_3_discharge_summary()),
        ("Scenario 4: Movie Ticket PDF (PVR)", create_scenario_4_movie_ticket()),
        ("Scenario 5: Restaurant Bill PDF (Cafe/Dining)", create_scenario_5_restaurant_bill()),
        ("Scenario 6: Shopping Invoice PDF (Amazon)", create_scenario_6_shopping_invoice()),
        ("Scenario 7: Empty PDF (Blank Page)", create_scenario_7_empty_pdf()),
        ("Scenario 8: Corrupted PDF", create_scenario_8_corrupted_pdf()),
        ("Scenario 9: Unclear Medical Document", create_scenario_9_unclear_medical_doc()),
        ("Scenario 10: Patient Mismatch Bill", create_scenario_10_patient_mismatch()),
    ]

    base_claim_aarav = {
        "claim_id": "clm-test-aarav",
        "patient_name": "Aarav Sharma",
        "hospital_name": "Apollo Super Speciality Hospital",
        "claimed_amount": 148500.0,
        "policy_number": "STAR-COMP-2024-88912"
    }

    results = []

    for name, file_path in scenarios:
        print(f"\n--- Testing {name} ---")
        print(f"File: {file_path.name} ({os.path.getsize(file_path)} bytes)")

        with open(file_path, "rb") as f:
            file_bytes = f.read()

        # Step A: OCR Extraction
        ocr_res = ocr_engine.extract_document(file_bytes, file_path.name)
        extracted_text = ocr_res.get("text", "")
        ocr_method = ocr_res.get("method", "UNKNOWN")
        ocr_conf = ocr_res.get("confidence", 0.0)
        word_count = ocr_res.get("word_count", 0)

        print(f"OCR Method: {ocr_method} | Confidence: {ocr_conf} | Word Count: {word_count}")
        preview = extracted_text.replace("\n", " ")[:120] if extracted_text else "(EMPTY)"
        print(f"Text Preview: {preview}...")

        # Step B: Classification
        classification = document_classifier.classify(extracted_text, file_path.name)
        print(f"Classified As: '{classification.document_type}' (Confidence: {classification.confidence})")
        print(f"Is Related to Claim: {classification.is_related_to_claim}")
        if classification.unrelated_reason:
            print(f"Rejection Reason: {classification.unrelated_reason}")

        # Step C: Complete Claim Pipeline Execution
        doc_entry = {
            "filename": file_path.name,
            "bytes": file_bytes,
            "document_type": classification.document_type,
            "extracted_text": extracted_text,
            "path": str(file_path)
        }

        report = claim_orchestrator.process_claim(
            claim_id=f"audit-{file_path.stem}",
            claim_data=base_claim_aarav,
            documents=[doc_entry],
            existing_version=1
        )

        status = report.section_1_claim_summary.get("claim_id")  # Check final status in report or advisory
        risk_score = report.overall_risk_score
        recommended_payable = report.recommended_payable_amount
        advisory = report.advisory_summary

        print(f"Assessment Risk Score: {risk_score}/100")
        print(f"Recommended Payable: INR {recommended_payable:,.2f}")
        print(f"AI Advisory: {advisory[:140]}...")

        # Step D: Safeguard Assertion Checks
        passed = False
        if "Scenario 1:" in name:
            passed = (
                classification.document_type == "Hospital Bill"
                and classification.is_related_to_claim is True
                and recommended_payable > 0
                and "Aarav Sharma" in extracted_text
            )
        elif "Scenario 2:" in name:
            passed = (
                classification.document_type == "Hospital Bill"
                and classification.is_related_to_claim is True
                and ocr_method in ["PDF_SCANNED_OCR", "PADDLE_OCR_V3", "OCR"]
                and recommended_payable > 0
            )
        elif "Scenario 3:" in name:
            passed = (
                classification.document_type == "Discharge Summary"
                and classification.is_related_to_claim is True
                and recommended_payable == 0.0
            )
        elif "Scenario 4:" in name:  # Movie Ticket
            passed = (
                classification.is_related_to_claim is False
                and classification.document_type == "Unrelated or Unrecognized Documents"
                and recommended_payable == 0.0
                and risk_score == 100
            )
        elif "Scenario 5:" in name:  # Restaurant Bill
            passed = (
                classification.is_related_to_claim is False
                and classification.document_type == "Unrelated or Unrecognized Documents"
                and recommended_payable == 0.0
                and risk_score == 100
            )
        elif "Scenario 6:" in name:  # Shopping Invoice
            passed = (
                classification.is_related_to_claim is False
                and classification.document_type == "Unrelated or Unrecognized Documents"
                and recommended_payable == 0.0
                and risk_score == 100
            )
        elif "Scenario 7:" in name:  # Empty PDF
            passed = (
                classification.is_related_to_claim is False
                and recommended_payable == 0.0
            )
        elif "Scenario 8:" in name:  # Corrupted PDF
            passed = (
                classification.is_related_to_claim is False
                and recommended_payable == 0.0
            )
        elif "Scenario 9:" in name:  # Unclear Medical Doc
            passed = (
                classification.is_related_to_claim is False
                and classification.document_type == "Unclear Medical Document"
                and recommended_payable == 0.0
            )
        elif "Scenario 10:" in name:  # Patient Mismatch
            cd = report.section_5_verification_results.get("cross_document", {})
            passed = (
                classification.document_type == "Hospital Bill"
                and recommended_payable == 0.0
                and "Sunita Kapoor" in extracted_text
                and (cd.get("patient_name_match") is False or "Patient Name Mismatch" in report.advisory_summary)
            )

        print(f"Audit Result: {'[PASS]' if passed else '[FAIL]'}")
        results.append({
            "scenario": name,
            "filename": file_path.name,
            "method": ocr_method,
            "words": word_count,
            "classification": classification.document_type,
            "is_related": classification.is_related_to_claim,
            "recommended_payable": recommended_payable,
            "risk_score": risk_score,
            "passed": passed
        })

    print("\n" + "=" * 80)
    print("FINAL AUDIT SUMMARY")
    print("=" * 80)
    for r in results:
        status_str = "PASS" if r["passed"] else "FAIL"
        print(f"[{status_str}] {r['scenario']}: Type={r['classification']} | Payable=Rs.{r['recommended_payable']:,.2f} | Risk={r['risk_score']}")

    all_passed = all(r["passed"] for r in results)
    print(f"\nOverall Result: {'ALL 10 SCENARIOS PASSED' if all_passed else 'SOME SCENARIOS FAILED'}")
    return all_passed


if __name__ == "__main__":
    success = run_complete_audit()
    sys.exit(0 if success else 1)
