"""
ClaimSense AI - Feature Enhancements Verification Suite
Validates:
1. Duplicate line-item detection within hospital bills.
2. PATCH /api/claims/{id}/extracted-data endpoint with audit trail persistence.
3. Live Next.js and FastAPI integration on ports 3001 and 8001.
"""
import sys
import os
import json
import urllib.request
import urllib.error

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.models.claim_schemas import ExtractedClaimData, ItemizedExpense
from app.services.verification.bill_verifier import verify_bill_calculations

def test_duplicate_line_item_detection():
    print("[TEST 1] Testing Duplicate Line-Item Detection within hospital bill...")
    extracted = ExtractedClaimData(
        patient_name="Pooja Verma",
        total_bill_amount=15000.0,
        itemized_breakdown=[
            ItemizedExpense(category="investigation", description="ECG 12-Lead", amount=1500.0),
            ItemizedExpense(category="investigation", description="ECG 12-Lead", amount=1500.0), # duplicate!
            ItemizedExpense(category="room_rent", description="Deluxe Room Charges", amount=6000.0),
            ItemizedExpense(category="consultation", description="Physician Consultation", amount=3000.0),
            ItemizedExpense(category="investigation", description="Complete Blood Count (CBC)", amount=3000.0),
        ]
    )

    result = verify_bill_calculations(extracted, 15000.0)
    assert len(result.duplicate_line_items) > 0, "Duplicate line items should be detected!"
    dup = result.duplicate_line_items[0]
    assert dup["description"] == "ECG 12-Lead", f"Expected 'ECG 12-Lead', got {dup['description']}"
    assert dup["count"] == 2, f"Expected count 2, got {dup['count']}"
    assert "Duplicate Line Item Detected" in result.calculation_notes
    print(f"  -> Found {len(result.duplicate_line_items)} duplicate line item(s): {dup['description']} (count: {dup['count']})")
    print(f"  -> Calculation Notes: {result.calculation_notes}")
    print("  -> TEST 1 PASSED: Duplicate line item accurately flagged in bill calculation result.")

def test_patch_extracted_data_live_endpoint():
    print("\n[TEST 2] Testing PATCH /api/claims/{claim_id}/extracted-data on Live Backend (Port 8001)...")
    import time
    ts = int(time.time() * 1000)
    url = "http://127.0.0.1:8001/api/claims/clm-001/extracted-data"
    payload = {
        "patientName": f"Aarav Sharma (Verified {ts})",
        "hospitalName": "Apollo Super Speciality Hospital, New Delhi",
        "diagnosis": f"Acute Appendicitis - Post Operative Review {ts}",
        "claimedAmount": 148500.0,
        "reviewerNotes": f"Correction verified at timestamp {ts}",
        "reviewerName": "Dr. Ramesh Gupta, Senior Adjudicator"
    }

    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="PATCH"
    )

    with urllib.request.urlopen(req, timeout=5) as resp:
        assert resp.status == 200, f"Expected 200, got {resp.status}"
        data = json.loads(resp.read().decode("utf-8"))
        assert data.get("status") == "success"
        assert len(data.get("modified_fields", [])) > 0
        claim = data.get("claim", {})
        assert claim.get("patientName") == f"Aarav Sharma (Verified {ts})"
        
        # Verify audit log entry
        audit_logs = claim.get("auditLogs", [])
        last_log = audit_logs[-1]
        assert last_log.get("action") == "EXTRACTED_DATA_MANUALLY_EDITED"
        assert last_log.get("actorName") == "Dr. Ramesh Gupta, Senior Adjudicator"
        print(f"  -> Modified fields: {data.get('modified_fields')}")
        print(f"  -> Verified Audit Log: {last_log['action']} by {last_log['actorName']}")
        print("  -> TEST 2 PASSED: Extracted data updated and audit log permanently saved.")

def test_nextjs_frontend_routes_live():
    print("\n[TEST 3] Testing Next.js Frontend Routes on Port 3001...")
    routes = ["/", "/patient", "/hospital", "/insurance"]
    for r in routes:
        req_url = f"http://localhost:3001{r}"
        with urllib.request.urlopen(req_url, timeout=15) as resp:
            assert resp.status == 200, f"Route {r} returned {resp.status}"
            print(f"  -> Route '{r}': Status {resp.status} OK")
    print("  -> TEST 3 PASSED: All Next.js routes serve 200 OK.")

if __name__ == "__main__":
    test_duplicate_line_item_detection()
    test_patch_extracted_data_live_endpoint()
    test_nextjs_frontend_routes_live()
    print("\n================================================================================")
    print("ALL ENHANCEMENT VERIFICATION BENCHMARKS PASSED [100%]")
    print("================================================================================")
