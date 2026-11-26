-- ==============================================================================
-- ClaimSense AI - Sample Organizations & Policies Seed Data
-- ==============================================================================

-- 1. Insert Default Organizations
INSERT INTO public.organizations (
    id,
    name,
    type,
    registration_number,
    address,
    contact_email,
    contact_phone,
    nabh_accredited,
    irda_number
)
VALUES 
    (
        'a0000000-0000-0000-0000-000000000001',
        'Apollo Super Speciality Hospital, New Delhi',
        'hospital',
        'DL-HOSP-2018-9941',
        'Sarita Vihar, Delhi Mathura Road, New Delhi 110076',
        'claims@apollohospitals.org',
        '+91 11 2692 5858',
        true,
        NULL
    ),
    (
        'a0000000-0000-0000-0000-000000000002',
        'Star Health & Allied Insurance Co.',
        'insurance',
        'IRDAI-REG-129',
        '1 New Tank Street, Valluvarkottam High Road, Nungambakkam, Chennai 600034',
        'adjudications@starhealth.in',
        '+91 44 2828 8800',
        false,
        'IRDA/NL-HLT/SHAI/P-H/V.II/129/13-14'
    )
ON CONFLICT (id) DO NOTHING;

-- 2. Insert Default Insurance Policies
INSERT INTO public.insurance_policies (
    id,
    name,
    insurer,
    policy_type,
    sum_insured,
    waiting_period_general,
    ped_waiting_period_months,
    room_rent_cap_percentage,
    copay_percentage,
    total_chunks
)
VALUES
    (
        'b0000000-0000-0000-0000-000000000001',
        'Star Health Comprehensive Health Shield Plan',
        'Star Health & Allied Insurance Co.',
        'Comprehensive Health',
        1000000.00,
        30,
        24,
        1.0,
        0,
        142
    ),
    (
        'b0000000-0000-0000-0000-000000000002',
        'HDFC ERGO Optima Secure Global Shield',
        'HDFC ERGO General Insurance',
        'Comprehensive Health',
        1500000.00,
        30,
        36,
        0.0,
        0,
        198
    )
ON CONFLICT (id) DO NOTHING;

-- 3. Insert Standard Policy Chunks
INSERT INTO public.policy_chunks (
    id,
    policy_id,
    clause_id,
    clause_title,
    page_number,
    content,
    coverage_status,
    limit_rule
)
VALUES
    (
        'c0000000-0000-0000-0000-000000000001',
        'b0000000-0000-0000-0000-000000000001',
        'SEC-3.1',
        'Room Rent and Boarding Expenses Limit',
        8,
        'Room, boarding and nursing expenses provided by the Hospital are capped at 1% of the Sum Insured per day for Normal Room and 2% per day for Intensive Care Unit (ICU). Proportionate deduction will apply to associated medical charges if room category exceeds eligible limit.',
        'capped',
        '1% of SI (₹10,000/day) for Room; 2% of SI (₹20,000/day) for ICU'
    ),
    (
        'c0000000-0000-0000-0000-000000000002',
        'b0000000-0000-0000-0000-000000000001',
        'SEC-4.2',
        'Surgical Procedures & Operation Theatre Charges',
        12,
        'Surgeon, Anesthetist, Medical Practitioner, Consultant fees, OT charges, surgical appliances, medicines and drugs directly related to the authorized surgical procedure are covered up to the actual invoiced cost subject to overall Sum Insured.',
        'covered',
        NULL
    ),
    (
        'c0000000-0000-0000-0000-000000000003',
        'b0000000-0000-0000-0000-000000000001',
        'SEC-5.4',
        'Non-Medical Consumables and Excluded Items',
        19,
        'Non-payable expenses specified under Annexure I (IRDAI Guidelines), including PPE kits, hand sanitizer, administrative admission charges, toiletries, dietary supplements and syringe disposal bins are strictly excluded and non-reimbursable.',
        'excluded',
        'IRDAI List I - Non-payable expenses'
    )
ON CONFLICT (id) DO NOTHING;
