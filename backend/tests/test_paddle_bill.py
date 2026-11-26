"""
Test script to generate synthetic image documents and verify PaddleOCR 3.x parsing.
"""
import os
import io
import fitz
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from paddleocr import PaddleOCR

# Configure PaddleOCR with enable_mkldnn=False to prevent oneDNN PIR issue
ocr = PaddleOCR(lang='en', enable_mkldnn=False)

def create_hospital_bill_img():
    img = Image.new('RGB', (800, 600), color=(255, 255, 255))
    d = ImageDraw.Draw(img)
    lines = [
        "APOLLO HOSPITALS ENTERPRISE LIMITED",
        "INPATIENT FINAL BILL & TAX INVOICE",
        "Invoice No: INV-2026-9941   Bill Date: 16/03/2026",
        "Patient Name: Aarav Sharma   Patient ID: UHID-994120",
        "Doctor Name: Dr. Rajesh Gupta, MS Gen Surgery",
        "Date of Admission: 12/03/2026   Date of Discharge: 16/03/2026",
        "Diagnosis: Acute Appendicitis (ICD-10: K35.8)",
        "----------------------------------------------------------",
        "Room Rent (4 Days @ Rs. 8,000): Rs. 32000.00",
        "Operation Theatre & Surgery Charges: Rs. 65000.00",
        "Doctor Consultation & Surgeon Fees: Rs. 18500.00",
        "Laboratory & Diagnostics Charges: Rs. 14000.00",
        "Pharmacy & Medications: Rs. 13000.00",
        "----------------------------------------------------------",
        "Total Bill Amount: Rs. 142500.00",
        "Net Payable: Rs. 142500.00",
        "Authorized Signatory: Cashier / Accounts"
    ]
    y = 20
    for line in lines:
        d.text((30, y), line, fill=(0, 0, 0))
        y += 28
    return img

bill_img = create_hospital_bill_img()
res = list(ocr.predict(np.array(bill_img)))
print("PREDICT RETURNED ITEMS:", len(res))
if res:
    rec_texts = res[0].get("rec_texts", [])
    rec_scores = res[0].get("rec_scores", [])
    print("EXTRACTED TEXT LINES:", len(rec_texts))
    for t, s in zip(rec_texts[:10], rec_scores[:10]):
        print(f"  [{s:.2f}] {t}")
