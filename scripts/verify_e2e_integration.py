"""
ClaimSense AI - End-to-End System Integration Test
Verifies the Next.js frontend API routes connected to the Python FastAPI backend.
"""
import urllib.request
import urllib.parse
import json

print("=== ClaimSense AI End-to-End Integration Test ===")

# 1. Test FastAPI Health
try:
    with urllib.request.urlopen("http://localhost:8000/health") as res:
        health_data = json.loads(res.read())
        print(f"[1/5] FastAPI Backend Health: Status {res.status} | {health_data['service']} v{health_data['version']}")
except Exception as e:
    print(f"[1/5] FastAPI Backend Health FAILED: {e}")

# 2. Test Next.js Policy RAG Search Proxy
try:
    with urllib.request.urlopen("http://localhost:3000/api/policies/search?query=Room+Rent+capping") as res:
        clauses = json.loads(res.read())
        print(f"[2/5] Next.js Policy RAG Search: Status {res.status} | Retrieved {len(clauses)} clauses")
        if clauses:
            print(f"      Top Clause: [{clauses[0]['clause_id']}] {clauses[0]['clause_title']} (Page {clauses[0]['page_number']})")
except Exception as e:
    print(f"[2/5] Next.js Policy RAG Search FAILED: {e}")

# 3. Test Next.js Claim AI Processing Proxy
try:
    req = urllib.request.Request(
        "http://localhost:3000/api/claims/clm-001/process",
        data=b"{}",
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req) as res:
        report = json.loads(res.read())
        print(f"[3/5] Next.js AI Processing Pipeline: Status {res.status} | Claim {report['claim_id']} v{report['version']}")
        print(f"      Risk Score: {report['overall_risk_score']}/100 | Recommended Payable: Rs. {report['recommended_payable_amount']:,.2f}")
except Exception as e:
    print(f"[3/5] Next.js AI Processing Pipeline FAILED: {e}")

# 4. Test Next.js Download Assessment Report PDF
try:
    with urllib.request.urlopen("http://localhost:3000/api/claims/clm-001/report/pdf") as res:
        pdf_bytes = res.read()
        is_pdf = pdf_bytes.startswith(b"%PDF")
        print(f"[4/5] Next.js PDF Download: Status {res.status} | Size: {len(pdf_bytes)} bytes | Valid PDF: {is_pdf}")
except Exception as e:
    print(f"[4/5] Next.js PDF Download FAILED: {e}")

# 5. Test Next.js Human Reviewer Decision Recording
try:
    decision_payload = json.dumps({
        "claim_id": "clm-001",
        "reviewer_id": "usr-reviewer-01",
        "reviewer_name": "Dr. Priya Nair, MD",
        "decision": "approved",
        "claimed_amount": 142500.0,
        "approved_amount": 142500.0,
        "deductions_amount": 0.0,
        "decision_reason": "All itemized charges verified against policy schedule.",
        "supporting_comments": "Substantiated by Laparoscopic Appendectomy clinical summary."
    }).encode("utf-8")
    
    req = urllib.request.Request(
        "http://localhost:3000/api/reviews/decision",
        data=decision_payload,
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req) as res:
        decision_data = json.loads(res.read())
        print(f"[5/5] Next.js Human Decision Recording: Status {res.status} | Decision: {decision_data['decision']} | New Status: {decision_data['new_claim_status']}")
except Exception as e:
    print(f"[5/5] Next.js Human Decision Recording FAILED: {e}")

print("=== All Integration Checks Complete ===")
