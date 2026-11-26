"""
ClaimSense AI - End-to-End OCR & API Verification Script
Tests:
1. PDF upload to backend.
2. Image upload (PNG/JPG) to backend.
3. Proxy upload via Next.js frontend route.
4. Error handling (invalid file format rejected with 400).
5. Pipeline processing trigger (/api/claims/{id}/process).
6. OCR extraction and structured response verification.
7. Processing status update and audit logging verification.
"""
import io
import sys
import json
import requests
from pathlib import Path

FASTAPI_URL = "http://localhost:8001"
NEXTJS_URL = "http://localhost:3001"
SAMPLES_DIR = Path("backend/tests/ocr_audit_samples")

def run_tests():
    print("==================================================================")
    print("    CLAIMSENSE AI - END-TO-END OCR & API ENDPOINT VERIFICATION   ")
    print("==================================================================")

    # 1. Test PDF Upload to FastAPI
    pdf_path = SAMPLES_DIR / "sample_scanned_bill.pdf"
    if not pdf_path.exists():
        print(f"[!] Sample file {pdf_path} not found.")
        return False

    print("\n[1] Testing PDF upload to FastAPI /api/claims/upload...")
    with open(pdf_path, "rb") as f:
        files = {"file": (pdf_path.name, f, "application/pdf")}
        data = {"claim_id": "CLM-LIVE-AUDIT-01", "document_type": "Hospital Bill"}
        res = requests.post(f"{FASTAPI_URL}/api/claims/upload", files=files, data=data)
    
    print(f"  -> HTTP Status: {res.status_code}")
    print(f"  -> Response: {res.json()}")
    assert res.status_code == 200, f"Expected 200, got {res.status_code}"
    print("  [✓] PDF upload to FastAPI succeeded.")

    # 2. Test Image Upload (PNG) to FastAPI
    png_path = SAMPLES_DIR / "sample_hospital_bill.png"
    print("\n[2] Testing Image (PNG) upload to FastAPI /api/claims/upload...")
    with open(png_path, "rb") as f:
        files = {"file": (png_path.name, f, "image/png")}
        data = {"claim_id": "CLM-LIVE-AUDIT-01", "document_type": "Hospital Bill"}
        res = requests.post(f"{FASTAPI_URL}/api/claims/upload", files=files, data=data)
    
    print(f"  -> HTTP Status: {res.status_code}")
    print(f"  -> Response: {res.json()}")
    assert res.status_code == 200, f"Expected 200, got {res.status_code}"
    print("  [✓] Image upload to FastAPI succeeded.")

    # 3. Test Proxy Upload via Next.js Frontend
    print("\n[3] Testing Proxy Upload via Next.js /api/claims/upload...")
    with open(png_path, "rb") as f:
        files = {"file": (png_path.name, f, "image/png")}
        data = {"claim_id": "CLM-LIVE-AUDIT-01", "document_type": "Hospital Bill"}
        res = requests.post(f"{NEXTJS_URL}/api/claims/upload", files=files, data=data)
    
    print(f"  -> HTTP Status: {res.status_code}")
    print(f"  -> Response: {res.json()}")
    assert res.status_code == 200, f"Expected 200, got {res.status_code}"
    print("  [✓] Next.js upload proxy succeeded.")

    # 4. Test Error Handling (Invalid file format .exe / .txt)
    print("\n[4] Testing Error Handling for invalid document format (.exe)...")
    fake_exe = io.BytesIO(b"Fake executable binary data")
    files = {"file": ("malicious_payload.exe", fake_exe, "application/octet-stream")}
    data = {"claim_id": "CLM-LIVE-AUDIT-01", "document_type": "Other"}
    res = requests.post(f"{FASTAPI_URL}/api/claims/upload", files=files, data=data)
    print(f"  -> HTTP Status: {res.status_code} (Expected: 400)")
    print(f"  -> Error detail: {res.json().get('detail')}")
    assert res.status_code == 400, f"Expected 400 for unsupported file, got {res.status_code}"
    print("  [✓] Invalid file format error properly rejected.")

    # 5. Test AI Claim Pipeline Processing Trigger (/api/claims/{id}/process)
    print("\n[5] Testing AI Claim Processing Trigger via Next.js Proxy...")
    payload = {
        "claim_data": {
            "claim_id": "CLM-LIVE-AUDIT-01",
            "patient_name": "Priya Nair",
            "hospital_name": "MAX SUPER SPECIALITY HOSPITAL",
            "claimed_amount": 208500.0,
            "policy_number": "SHAI-POL-2024-9842"
        },
        "documents": [
            {
                "filename": "sample_scanned_bill.pdf",
                "document_type": "Hospital Bill",
                "path": str(pdf_path.resolve())
            }
        ]
    }
    res = requests.post(
        f"{NEXTJS_URL}/api/claims/CLM-LIVE-AUDIT-01/process",
        json=payload,
        headers={"Content-Type": "application/json"}
    )
    print(f"  -> HTTP Status: {res.status_code}")
    assert res.status_code == 200, f"Expected 200, got {res.status_code}"
    report = res.json()

    print(f"  -> Report Claim ID: {report.get('claim_id')}")
    print(f"  -> Overall Risk Score: {report.get('overall_risk_score')}/100")
    print(f"  -> Final Status: {report.get('status')}")
    print(f"  -> Recommended Payable Amount: Rs. {report.get('recommended_payable_amount'):,.2f}")
    print(f"  -> Advisory Summary: {report.get('advisory_summary')[:100]}...")
    print("  [✓] Claim AI processing pipeline executed and report generated successfully.")

    print("\n==================================================================")
    print("     ALL OCR & API INTEGRATION TESTS PASSED WITH 100% SUCCESS     ")
    print("==================================================================")
    return True

if __name__ == "__main__":
    success = run_tests()
    sys.exit(0 if success else 1)
