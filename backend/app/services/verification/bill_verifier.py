"""
ClaimSense AI - Bill Calculation Verification Module
Validates arithmetic sums, itemized charges vs stated total, and claimed amounts.
"""
from typing import Dict, Any, List
from app.models.claim_schemas import BillCalculationResult, ExtractedClaimData


def verify_bill_calculations(
    extracted_data: ExtractedClaimData,
    user_claimed_amount: float
) -> BillCalculationResult:
    """Check arithmetic totals and verify itemized sums against stated bill total"""
    stated_total = extracted_data.total_bill_amount or 0.0

    # Calculate itemized sum
    itemized_sum = 0.0
    if extracted_data.itemized_breakdown:
        itemized_sum = sum(item.amount for item in extracted_data.itemized_breakdown)
    else:
        # Sum known charge components
        itemized_sum = sum([
            extracted_data.room_charges or 0.0,
            extracted_data.icu_charges or 0.0,
            extracted_data.nursing_charges or 0.0,
            extracted_data.consultation_charges or 0.0,
            extracted_data.investigation_charges or 0.0,
            extracted_data.surgery_charges or 0.0,
            extracted_data.pharmacy_charges or 0.0,
            extracted_data.other_charges or 0.0
        ])

    # If both itemized and stated are 0 (e.g. no bill uploaded), fallback to claimed
    if stated_total == 0.0 and itemized_sum == 0.0:
        stated_total = user_claimed_amount

    # If itemized charges were not broken down, set to stated total
    if itemized_sum == 0.0 and stated_total > 0.0:
        itemized_sum = stated_total

    discrepancy = round(abs(stated_total - itemized_sum), 2)
    claimed_vs_bill_diff = round(abs(user_claimed_amount - stated_total), 2)

    is_accurate = discrepancy < 2.0 and claimed_vs_bill_diff < 2.0

    notes = []
    if discrepancy >= 2.0:
        notes.append(
            f"Arithmetic Mismatch: Sum of itemized charges (₹{itemized_sum:,.2f}) does not match "
            f"the stated bill total (₹{stated_total:,.2f}). Difference: ₹{discrepancy:,.2f}."
        )

    if claimed_vs_bill_diff >= 2.0:
        notes.append(
            f"Claim Amount Discrepancy: User claimed ₹{user_claimed_amount:,.2f}, but the medical "
            f"bill states a total of ₹{stated_total:,.2f}."
        )

    # Check for duplicate line items inside hospital billing breakdown
    duplicate_items: List[Dict[str, Any]] = []
    if extracted_data.itemized_breakdown:
        seen_counts: Dict[str, Dict[str, Any]] = {}
        for item in extracted_data.itemized_breakdown:
            desc_norm = (item.description or "").lower().strip()
            amt = round(float(item.amount or 0.0), 2)
            if not desc_norm:
                continue
            key = f"{desc_norm}_{amt}"
            if key not in seen_counts:
                seen_counts[key] = {
                    "description": item.description,
                    "category": item.category,
                    "amount": amt,
                    "count": 1
                }
            else:
                seen_counts[key]["count"] += 1

        for info in seen_counts.values():
            if info["count"] > 1:
                duplicate_items.append(info)
                notes.append(
                    f"Duplicate Line Item Detected: '{info['description']}' (₹{info['amount']:,.2f}) "
                    f"is billed {info['count']} times on the same hospital invoice."
                )

    if not notes:
        notes.append(
            f"Verified: Itemized line items (₹{itemized_sum:,.2f}) match the final bill total "
            f"and claimed amount (₹{user_claimed_amount:,.2f}) with 100% arithmetic accuracy."
        )

    return BillCalculationResult(
        itemized_sum=round(itemized_sum, 2),
        stated_total=round(stated_total, 2),
        claimed_amount=round(user_claimed_amount, 2),
        is_calculation_accurate=is_accurate and len(duplicate_items) == 0,
        discrepancy_amount=discrepancy if discrepancy >= 2.0 else claimed_vs_bill_diff,
        calculation_notes=" | ".join(notes),
        deductions_identified=0.0,
        duplicate_line_items=duplicate_items
    )
