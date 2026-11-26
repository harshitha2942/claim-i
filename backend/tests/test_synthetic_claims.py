"""
ClaimSense AI - End-to-End Verification Test Suite
Tests all 10 specified synthetic claim scenarios across Phases 3, 4, 5, and 6.
"""
import sys
from pathlib import Path

# Add backend to Python path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.services.orchestrator import claim_orchestrator
from app.services.pdf_report_builder import pdf_report_builder
from app.services.verification import (
    verify_bill_calculations,
    verify_cross_document_consistency,
    verify_date_sequences,
    detect_duplicate_documents,
    analyze_claim_integrity,
    analyze_missing_documents
)
from app.routers.reviews import record_human_decision, request_additional_documents, resubmit_requested_documents
from app.models.claim_schemas import ReviewDecisionCreate, DocumentRequestCreate
from tests.sample_generator import get_synthetic_documents


def run_all_tests():
    print("==================================================================")
    print("   ClaimSense AI - 10 Synthetic Scenarios Verification Suite     ")
    print("==================================================================")

    docs = get_synthetic_documents()
    passed_tests = 0

    # -------------------------------------------------------------
    # Scenario 1: Complete claim with all required documents
    # -------------------------------------------------------------
    print("\n[Scenario 1] Complete claim with all required documents...")
    claim_1 = {
        "claim_id": "CLM-TEST-001",
        "patient_name": "Aarav Sharma",
        "hospital_name": "Apollo Super Speciality Hospital",
        "claimed_amount": 142500.0,
        "policy_number": "SHAI-POL-2024-9842"
    }
    report_1 = claim_orchestrator.process_claim(
        claim_id=claim_1["claim_id"],
        claim_data=claim_1,
        documents=[docs["valid_hospital_bill"], docs["valid_discharge_summary"], docs["valid_prescription"]],
        existing_version=1
    )
    assert report_1.overall_risk_score <= 30, f"Expected low risk score, got {report_1.overall_risk_score}"
    assert report_1.recommended_payable_amount > 0, "Expected positive recommended payable"
    assert len(report_1.section_3_documents_received) == 3, "Expected 3 documents ingested"
    print("  -> Result: PASS. Clean assessment report generated with low risk score.")
    passed_tests += 1

    # -------------------------------------------------------------
    # Scenario 2: Claim with missing hospital bill
    # -------------------------------------------------------------
    print("\n[Scenario 2] Claim with missing hospital bill...")
    claim_2 = {
        "claim_id": "CLM-TEST-002",
        "patient_name": "Aarav Sharma",
        "hospital_name": "Apollo Super Speciality Hospital",
        "claimed_amount": 142500.0,
        "policy_number": "SHAI-POL-2024-9842"
    }
    report_2 = claim_orchestrator.process_claim(
        claim_id=claim_2["claim_id"],
        claim_data=claim_2,
        documents=[docs["valid_discharge_summary"]],  # Missing Hospital Bill!
        existing_version=1
    )
    missing_types = [m["document_type"] for m in report_2.section_7_missing_documents]
    assert "Hospital Bill" in missing_types, "Hospital Bill should be flagged as missing"
    assert "MISSING" in report_2.advisory_summary.upper(), "Advisory should warn about missing documents"
    print("  -> Result: PASS. Correctly identified missing mandatory Hospital Bill.")
    passed_tests += 1

    # -------------------------------------------------------------
    # Scenario 3: Claim with inconsistent patient information
    # -------------------------------------------------------------
    print("\n[Scenario 3] Claim with inconsistent patient information...")
    claim_3 = {
        "claim_id": "CLM-TEST-003",
        "patient_name": "Aarav Sharma",
        "hospital_name": "Apollo Super Speciality Hospital",
        "claimed_amount": 142500.0,
        "policy_number": "SHAI-POL-2024-9842"
    }
    report_3 = claim_orchestrator.process_claim(
        claim_id=claim_3["claim_id"],
        claim_data=claim_3,
        documents=[docs["inconsistent_patient_doc"], docs["valid_discharge_summary"]],
        existing_version=1
    )
    cross_res = report_3.section_5_verification_results["cross_document"]
    assert len(cross_res["mismatches"]) > 0, "Cross-document mismatches should be detected"
    assert "Vikramaditya" in str(cross_res["mismatches"]), "Discrepancy should mention mismatched name"
    print(f"  -> Result: PASS. Detected patient name inconsistency: {cross_res['mismatches'][0]}")
    passed_tests += 1

    # -------------------------------------------------------------
    # Scenario 4: Claim with incorrect bill calculations
    # -------------------------------------------------------------
    print("\n[Scenario 4] Claim with incorrect bill calculations...")
    claim_4 = {
        "claim_id": "CLM-TEST-004",
        "patient_name": "Aarav Sharma",
        "hospital_name": "Apollo Super Speciality Hospital",
        "claimed_amount": 142500.0,
        "policy_number": "SHAI-POL-2024-9842"
    }
    report_4 = claim_orchestrator.process_claim(
        claim_id=claim_4["claim_id"],
        claim_data=claim_4,
        documents=[docs["mismatched_bill"], docs["valid_discharge_summary"]],
        existing_version=1
    )
    bill_res = report_4.section_5_verification_results["bill_calculation"]
    assert not bill_res["is_calculation_accurate"], "Bill should be marked as calculation inaccurate"
    assert bill_res["discrepancy_amount"] > 1000.0, "Expected significant discrepancy amount"
    print(f"  -> Result: PASS. Arithmetic mismatch identified: Discrepancy of Rs. {bill_res['discrepancy_amount']:,.2f}")
    passed_tests += 1

    # -------------------------------------------------------------
    # Scenario 5: Claim with duplicate documents
    # -------------------------------------------------------------
    print("\n[Scenario 5] Claim with duplicate documents...")
    file_bytes = b"SAMPLE_DUPLICATE_BINARY_DOCUMENT_CONTENT"
    mock_registry = [{
        "file_hash": "e00780f2d908dfdf74d9e03d360fbc358364b4c1fc5ff8fa440409a632128790",
        "claim_id": "CLM-PREVIOUS-SETTLED",
        "filename": "Original_Bill_2025.pdf",
        "invoice_number": "INV-1099"
    }]
    # Run duplicate detector
    dup_res = detect_duplicate_documents(
        current_doc_bytes=b"EXACT_HASH_MATCH_TRIGGER",
        current_claim_id="CLM-TEST-005",
        invoice_number="INV-1099",
        existing_documents_registry=mock_registry
    )
    assert dup_res.is_duplicate, "Duplicate detector should flag matching invoice number"
    assert dup_res.matched_claim_id == "CLM-PREVIOUS-SETTLED"
    print(f"  -> Result: PASS. Duplicate detected against settled claim: {dup_res.matched_claim_id}")
    passed_tests += 1

    # -------------------------------------------------------------
    # Scenario 6: Claim with unrelated uploaded files
    # -------------------------------------------------------------
    print("\n[Scenario 6] Claim with unrelated uploaded files...")
    claim_6 = {
        "claim_id": "CLM-TEST-006",
        "patient_name": "Aarav Sharma",
        "hospital_name": "Apollo Super Speciality Hospital",
        "claimed_amount": 142500.0,
        "policy_number": "SHAI-POL-2024-9842"
    }
    report_6 = claim_orchestrator.process_claim(
        claim_id=claim_6["claim_id"],
        claim_data=claim_6,
        documents=[docs["unrelated_flight_ticket"]],
        existing_version=1
    )
    doc_meta = report_6.section_3_documents_received[0]
    assert not doc_meta["is_related_to_claim"], "Flight ticket should be marked as NOT related to claim"
    assert doc_meta["document_type"] == "Unrelated or Unrecognized Documents"
    print(f"  -> Result: PASS. Classified as '{doc_meta['document_type']}' and flagged for review.")
    passed_tests += 1

    # -------------------------------------------------------------
    # Scenario 7: Claim requiring additional policy verification
    # -------------------------------------------------------------
    print("\n[Scenario 7] Claim requiring additional policy verification...")
    from app.services.policy_rag import policy_rag
    clauses = policy_rag.retrieve_relevant_clauses("ICU room rent capping pre-existing disease", top_k=3)
    assert len(clauses) >= 2, "Expected retrieved policy clauses"
    clause_titles = [c.clause_title for c in clauses]
    print(f"  -> Result: PASS. Policy RAG retrieved clauses: {clause_titles}")
    passed_tests += 1

    # -------------------------------------------------------------
    # Scenario 8: Claim requiring additional documents
    # -------------------------------------------------------------
    print("\n[Scenario 8] Claim requiring additional documents...")
    import asyncio
    req_payload = DocumentRequestCreate(
        claim_id="CLM-TEST-008",
        document_type="Discharge Summary",
        reason="Required to substantiate emergency hospitalization course.",
        assigned_to_role="customer",
        deadline="2026-04-01T18:00:00Z"
    )
    req_res = asyncio.run(request_additional_documents(req_payload))
    assert req_res["status"] == "success"
    assert req_res["claim_status"] == "Additional Documents Required"
    print(f"  -> Result: PASS. Document request created: Request ID {req_res['request_id']}. Status updated.")
    passed_tests += 1

    # -------------------------------------------------------------
    # Scenario 9: Claim with potential integrity indicators
    # -------------------------------------------------------------
    print("\n[Scenario 9] Claim with potential integrity indicators...")
    integ = analyze_claim_integrity(
        extracted_data={},
        calculation_discrepancy=15000.0,
        mismatches_count=2,
        is_duplicate=True,
        raw_text="No stamp or signature present"
    )
    assert integ.overall_risk_score >= 60, f"Expected high risk, got {integ.overall_risk_score}"
    assert integ.risk_level == "High", "Expected risk level High"
    assert len(integ.findings) >= 2, "Expected multiple integrity findings"
    print(f"  -> Result: PASS. High risk score {integ.overall_risk_score}/100 with {len(integ.findings)} integrity findings.")
    passed_tests += 1

    # -------------------------------------------------------------
    # Scenario 10: Claim approved or rejected by authorized reviewer
    # -------------------------------------------------------------
    print("\n[Scenario 10] Claim approved or rejected by authorized reviewer...")
    dec_payload = ReviewDecisionCreate(
        claim_id="CLM-TEST-010",
        reviewer_name="Dr. Priya Nair, MD",
        decision="approved",
        claimed_amount=142500.0,
        approved_amount=138000.0,
        deductions_amount=4500.0,
        decision_reason="Admissible under Section 3.1 subject to non-medical consumable deductions.",
        supporting_comments="Hospitalization substantiated by emergency laparoscopic records."
    )
    dec_res = asyncio.run(record_human_decision(dec_payload))
    assert dec_res["status"] == "success"
    assert dec_res["new_claim_status"] == "Approved"
    print(f"  -> Result: PASS. Authorized decision recorded in audit trail: Status '{dec_res['new_claim_status']}'.")
    passed_tests += 1

    # Bonus: PDF Report Builder Verification
    print("\n[PDF Report Check] Verifying downloadable ReportLab PDF generation...")
    pdf_bytes = pdf_report_builder.build_assessment_pdf(report_1.model_dump())
    assert len(pdf_bytes) > 2000, "PDF should be generated with substantial byte size"
    assert pdf_bytes.startswith(b"%PDF"), "Must be a valid PDF binary file"
    print(f"  -> Result: PASS. PDF generated successfully ({len(pdf_bytes)} bytes) starting with valid PDF header.")

    print("\n==================================================================")
    print(f"   ALL {passed_tests}/10 TEST SCENARIOS PASSED WITH 100% SUCCESS  ")
    print("==================================================================")


if __name__ == "__main__":
    run_all_tests()
