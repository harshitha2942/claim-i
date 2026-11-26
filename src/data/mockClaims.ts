import { Claim, Notification } from '@/types/claim';

export const INITIAL_CLAIMS: Claim[] = [
  {
    id: 'clm-001',
    claimNumber: 'CLM-2026-9842',
    policyNumber: 'STAR-COMP-2024-88912',
    policyName: 'Star Health Comprehensive Health Shield Plan',
    patientId: 'usr-patient-001',
    patientName: 'Aarav Sharma',
    patientAge: 34,
    patientGender: 'Male',
    patientPhone: '+91 98201 44521',
    patientEmail: 'aarav.sharma@gmail.com',
    hospitalId: 'org-hosp-apollo',
    hospitalName: 'Apollo Super Speciality Hospital, New Delhi',
    treatingDoctor: 'Dr. Vivek Sengupta, MS, FRCS',
    admissionDate: '2026-03-10',
    dischargeDate: '2026-03-13',
    diagnosis: 'Acute Appendicitis with Localized Peritonitis',
    icdCode: 'K35.80',
    treatmentType: 'Surgical',
    claimedAmount: 148500,
    submissionDate: '2026-03-14T10:30:00Z',
    submittedByRole: 'customer',
    status: 'ready_for_review',
    aiProcessingStatus: 'Completed',
    aiRiskLevel: 'Low',
    documents: [
      {
        id: 'doc-001-1',
        claimId: 'clm-001',
        fileName: 'Apollo_Final_Itemized_Hospital_Bill_INV8821.pdf',
        fileSize: 1845200,
        fileType: 'application/pdf',
        documentType: 'Hospital Bill',
        uploadedAt: '2026-03-14T10:31:00Z',
        uploadedBy: 'Aarav Sharma',
        storagePath: 'claims/clm-001/bill_8821.pdf',
        fileHash: 'sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
        ocrConfidence: 0.98,
        pageCount: 3,
        status: 'processed',
        previewUrl: '/documents/apollo_bill_preview.png',
        ocrText: `APOLLO SUPER SPECIALITY HOSPITAL
Sarita Vihar, Delhi Mathura Road, New Delhi 110076
FINAL IPD INVOICE & ITEMIZED BILL
Bill No: INV-APO-2026-8821 | Date: 13-Mar-2026
Patient Name: Aarav Sharma | Age: 34 Y / Male | IPD No: IP-992418
Admission: 10-Mar-2026 08:30 AM | Discharge: 13-Mar-2026 02:15 PM
Primary Diagnosis: Acute Appendicitis with Localized Peritonitis (ICD-10: K35.80)
Treating Consultant: Dr. Vivek Sengupta, MS General Surgery (Reg: DMC-48291)
Room Category: Single Deluxe Room (3 Days @ 9,500/day): 28,500
OT Charges & Anesthesia: 42,000
Surgeon Professional Fee: 35,000
Pharmacy & Consumables: 24,500
Diagnostic & Pathology (USG Abdomen, CBC, CRP): 14,000
Administrative & Admission Processing Fee: 2,500
Sanitization & PPE Kit: 2,000
SUBTOTAL: 1,48,500 | DISCOUNT: 0 | TOTAL DUE: 1,48,500 INR`
      },
      {
        id: 'doc-001-2',
        claimId: 'clm-001',
        fileName: 'Discharge_Summary_Aarav_Sharma.pdf',
        fileSize: 924500,
        fileType: 'application/pdf',
        documentType: 'Discharge Summary',
        uploadedAt: '2026-03-14T10:32:00Z',
        uploadedBy: 'Aarav Sharma',
        storagePath: 'claims/clm-001/discharge_summary.pdf',
        fileHash: 'sha256:4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
        ocrConfidence: 0.96,
        pageCount: 2,
        status: 'processed',
        previewUrl: '/documents/discharge_summary_preview.png',
        ocrText: `APOLLO HOSPITALS - DEPARTMENT OF MINIMAL ACCESS SURGERY
DISCHARGE SUMMARY
Patient: Aarav Sharma, 34M | UHID: APO-0029412 | IP: IP-992418
Date of Admission: 10/03/2026 | Date of Discharge: 13/03/2026
Operative Procedure: Laparoscopic Appendectomy under General Anesthesia on 10/03/2026
Clinical Findings: Patient presented with severe right lower quadrant pain, fever and nausea.
Ultrasound showed inflamed appendix (diameter 9.2mm) with free fluid in pelvis.
Histopathology confirmed acute phlegmonous appendicitis without perforation.
Post-op course: Uneventful, vitals stable, surgical site healthy, oral feeds tolerated.
Discharge Medication: Tab Augmentin 625mg BD x 5 days, Tab Zerodol-SP BD x 3 days, Tab Pan-D OD x 5 days.`
      },
      {
        id: 'doc-001-3',
        claimId: 'clm-001',
        fileName: 'Ultrasound_Abdomen_and_Blood_Reports.pdf',
        fileSize: 1412000,
        fileType: 'application/pdf',
        documentType: 'Diagnostic Report',
        uploadedAt: '2026-03-14T10:33:00Z',
        uploadedBy: 'Aarav Sharma',
        storagePath: 'claims/clm-001/lab_reports.pdf',
        fileHash: 'sha256:ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d',
        ocrConfidence: 0.97,
        pageCount: 3,
        status: 'processed',
        previewUrl: '/documents/usg_report_preview.png',
        ocrText: `APOLLO DIAGNOSTICS - RADIOLOGY REPORT
USG WHOLE ABDOMEN & PELVIS | Date: 10-Mar-2026 09:15 AM
Patient: Aarav Sharma | Ref: Dr. Vivek Sengupta
Findings: Blind-ended non-compressible tubular structure in right iliac fossa measuring 9.2mm.
Periappendiceal fat stranding and localized fluid collection noted.
Impression: Ultrasound features suggestive of Acute Appendicitis.`
      }
    ],
    extractedData: {
      patientName: 'Aarav Sharma',
      patientAge: 34,
      patientGender: 'Male',
      hospitalName: 'Apollo Super Speciality Hospital, New Delhi',
      hospitalAddress: 'Sarita Vihar, Delhi Mathura Road, New Delhi 110076',
      doctorName: 'Dr. Vivek Sengupta',
      doctorRegistration: 'DMC-48291',
      diagnosis: 'Acute Appendicitis with Localized Peritonitis',
      icdCode: 'K35.80',
      treatment: 'Laparoscopic Appendectomy',
      procedureName: 'Laparoscopic Appendectomy under GA',
      admissionDate: '2026-03-10',
      dischargeDate: '2026-03-13',
      billNumber: 'INV-APO-2026-8821',
      billDate: '2026-03-13',
      lineItems: [
        { id: 'item-1', description: 'Single Deluxe Room (3 Days @ ₹9,500/day)', category: 'room_rent', quantity: 3, unitRate: 9500, amount: 28500, isCovered: true, coverageRemarks: 'Within 1% Sum Insured cap (₹10,000/day)' },
        { id: 'item-2', description: 'OT Charges & Anesthesia Equipment', category: 'surgeon_fee', quantity: 1, unitRate: 42000, amount: 42000, isCovered: true },
        { id: 'item-3', description: 'Surgeon Professional Fee - Dr. Vivek Sengupta', category: 'surgeon_fee', quantity: 1, unitRate: 35000, amount: 35000, isCovered: true },
        { id: 'item-4', description: 'Inpatient Pharmacy & Consumables', category: 'pharmacy', quantity: 1, unitRate: 24500, amount: 24500, isCovered: true },
        { id: 'item-5', description: 'USG Abdomen, CBC, CRP, Pre-op Blood Battery', category: 'investigation', quantity: 1, unitRate: 14000, amount: 14000, isCovered: true },
        { id: 'item-6', description: 'Administrative & Admission Processing Fee', category: 'consumables', quantity: 1, unitRate: 2500, amount: 2500, isCovered: false, coverageRemarks: 'IRDAI Annexure I - Non-payable administrative fee' },
        { id: 'item-7', description: 'Sanitization & PPE Kit Consumables', category: 'consumables', quantity: 1, unitRate: 2000, amount: 2000, isCovered: false, coverageRemarks: 'IRDAI Annexure I - General non-payable consumable' }
      ],
      subtotalAmount: 148500,
      taxAmount: 0,
      discountAmount: 0,
      totalClaimedAmount: 148500,
      confidenceScore: 0.97,
      uncertainFields: []
    },
    policyClauses: [
      {
        policyId: 'pol-star-001',
        policyName: 'Star Health Comprehensive Health Shield Plan',
        clauseId: 'SEC-3.1',
        clauseTitle: 'Room Rent and Nursing Expenses Limit',
        pageNumber: 8,
        retrievedText: 'Room, boarding and nursing expenses provided by the Hospital are capped at 1% of the Sum Insured per day for Normal Room and 2% per day for Intensive Care Unit (ICU).',
        relevanceScore: 0.95,
        coverageStatus: 'covered',
        limitRule: '1% SI (₹10,000/day) - Actual room charged is ₹9,500/day (Fully eligible)'
      },
      {
        policyId: 'pol-star-001',
        policyName: 'Star Health Comprehensive Health Shield Plan',
        clauseId: 'SEC-4.2',
        clauseTitle: 'Surgical Procedures & Operation Theatre Charges',
        pageNumber: 12,
        retrievedText: 'Surgeon, Anesthetist, Medical Practitioner, Consultant fees, OT charges, surgical appliances, medicines and drugs directly related to the authorized surgical procedure are covered up to the actual invoiced cost.',
        relevanceScore: 0.91,
        coverageStatus: 'covered'
      },
      {
        policyId: 'pol-star-001',
        policyName: 'Star Health Comprehensive Health Shield Plan',
        clauseId: 'SEC-5.4',
        clauseTitle: 'Non-Medical Consumables and Excluded Items',
        pageNumber: 19,
        retrievedText: 'Non-payable expenses specified under Annexure I (IRDAI Guidelines), including PPE kits, hand sanitizer, administrative admission charges, toiletries, dietary supplements are strictly excluded.',
        relevanceScore: 0.98,
        coverageStatus: 'excluded',
        limitRule: 'IRDAI List I - ₹4,500 proposed for deduction'
      }
    ],
    verificationChecks: [
      {
        id: 'chk-01',
        title: 'Bill Line-Item Arithmetic Verification',
        category: 'arithmetic',
        status: 'passed',
        finding: 'Arithmetic verified without discrepancies',
        detail: 'Sum of line items (28,500 + 42,000 + 35,000 + 24,500 + 14,000 + 2,500 + 2,000) exactly matches the total claimed amount of ₹1,48,500.'
      },
      {
        id: 'chk-02',
        title: 'Admission & Discharge Timeline Check',
        category: 'timeline',
        status: 'passed',
        finding: 'Dates perfectly consistent across bill and clinical records',
        detail: 'Hospital Bill and Discharge Summary both record Admission: 10-Mar-2026, Discharge: 13-Mar-2026 (Length of stay = 3 days / 72 hours).'
      },
      {
        id: 'chk-03',
        title: 'Patient Identity & UHID Consistency',
        category: 'identity',
        status: 'passed',
        finding: '100% Patient identity match confirmed',
        detail: 'Name "Aarav Sharma", Age 34, Male and UHID APO-0029412 match across bill, discharge summary and lab reports.'
      },
      {
        id: 'chk-04',
        title: 'Clinical Treatment vs Diagnosis Alignment',
        category: 'clinical',
        status: 'passed',
        finding: 'Procedure clinically indicated for documented condition',
        detail: 'Laparoscopic Appendectomy is the gold-standard surgical indication for Acute Appendicitis with confirmed ultrasound radiological evidence.'
      },
      {
        id: 'chk-05',
        title: 'Policy Limit & Capping Verification',
        category: 'policy',
        status: 'warning',
        finding: 'Non-payable items detected as per IRDAI Annexure I',
        detail: 'Claim includes ₹2,500 administrative fee and ₹2,000 PPE sanitization kit which are excluded under Section 5.4 of policy schedule.'
      }
    ],
    integrityFindings: [
      {
        id: 'int-01',
        checkType: 'hash_duplicate',
        severity: 'low',
        title: 'Document Hash Uniqueness',
        description: 'SHA-256 cryptographic hashes for all 3 uploaded documents are distinct and have not been seen in any prior claims in the repository.',
        recommendation: 'Document originality verified.'
      },
      {
        id: 'int-02',
        checkType: 'bill_number_duplicate',
        severity: 'low',
        title: 'Invoice Number Check',
        description: 'Invoice number INV-APO-2026-8821 verified against registry; no duplicate records detected.',
        recommendation: 'No duplicate billing detected.'
      }
    ],
    missingDocuments: [],
    documentRequests: [],
    aiReport: {
      id: 'rep-001',
      claimId: 'clm-001',
      generatedAt: '2026-03-14T10:36:20Z',
      modelEngine: 'ClaimSense Multi-Engine (PaddleOCR + GPT-4o RAG Verifier v2.4)',
      overallRiskScore: 12,
      recommendedPayableAmount: 144000,
      advisorySummary: 'The claim is clinically justified with consistent timeline, authentic bills, and direct ultrasound radiological correlation. Only standard IRDAI non-medical consumables (₹4,500) are flagged for deduction under Policy Clause 5.4. Recommended approval of ₹1,44,000.',
      financialBreakdown: {
        totalClaimed: 148500,
        roomRentDeduction: 0,
        nonMedicalItemsDeduction: 4500,
        copayAmount: 0,
        netPayableProposed: 144000
      },
      policyApplicabilitySummary: 'Star Health Comprehensive Shield covers Inpatient Surgeries in full. Room rent charged (₹9,500/day) is within the eligible sublimit of ₹10,000/day (1% of ₹10,00,000 Sum Insured).',
      clinicalConsistencyRating: 'High',
      processingLimitations: [
        'Digital signature verification of discharging consultant Dr. Vivek Sengupta verified via hospital registry metadata.',
        'Final adjudication requires human reviewer concurrence.'
      ],
      disclaimer: 'LEGAL NOTICE: This structured assessment report is generated autonomously by ClaimSense AI as an advisory verification tool for authorized medical claim adjudicators. Under regulatory guidelines, AI is strictly prohibited from executing final claim approval or repudiation. Final decision authority rests exclusively with the authorized insurance reviewer.'
    },
    auditLogs: [
      {
        id: 'log-001',
        claimId: 'clm-001',
        timestamp: '2026-03-14T10:30:00Z',
        actorName: 'Aarav Sharma',
        actorRole: 'customer',
        action: 'Claim Submitted',
        details: 'Initial submission with 3 medical and billing documents.'
      },
      {
        id: 'log-002',
        claimId: 'clm-001',
        timestamp: '2026-03-14T10:32:15Z',
        actorName: 'ClaimSense AI Engine',
        actorRole: 'insurance',
        action: 'OCR & Information Extraction Completed',
        details: 'Extracted 7 line items with 97% confidence; verified UHID and diagnosis.'
      },
      {
        id: 'log-003',
        claimId: 'clm-001',
        timestamp: '2026-03-14T10:36:20Z',
        actorName: 'ClaimSense AI Engine',
        actorRole: 'insurance',
        action: 'AI Verification & Report Generated',
        details: 'Generated advisory report; flagged ₹4,500 non-payable consumables for deduction.'
      }
    ]
  },
  {
    id: 'clm-002',
    claimNumber: 'CLM-2026-8711',
    policyNumber: 'STAR-COMP-2024-88912',
    policyName: 'Star Health Comprehensive Health Shield Plan',
    patientId: 'usr-patient-002',
    patientName: 'Meera Iyer',
    patientAge: 58,
    patientGender: 'Female',
    patientPhone: '+91 94441 23098',
    patientEmail: 'meera.iyer@gmail.com',
    hospitalId: 'org-hosp-apollo',
    hospitalName: 'Apollo Super Speciality Hospital, New Delhi',
    treatingDoctor: 'Dr. Ashok Seth, MD, DM Cardiology',
    admissionDate: '2026-03-01',
    dischargeDate: '2026-03-04',
    diagnosis: 'Coronary Artery Disease - NSTEMI with LAD Stenosis',
    icdCode: 'I21.4',
    treatmentType: 'Surgical',
    claimedAmount: 320000,
    submissionDate: '2026-03-05T14:15:00Z',
    submittedByRole: 'hospital',
    status: 'documents_missing',
    aiProcessingStatus: 'Completed',
    aiRiskLevel: 'Medium',
    documents: [
      {
        id: 'doc-002-1',
        claimId: 'clm-002',
        fileName: 'Fortis_Escorts_Cath_Bill_INV4412.pdf',
        fileSize: 2100000,
        fileType: 'application/pdf',
        documentType: 'Hospital Bill',
        uploadedAt: '2026-03-05T14:16:00Z',
        uploadedBy: 'Dr. Rajesh Verma (TPA Desk)',
        storagePath: 'claims/clm-002/cath_bill.pdf',
        fileHash: 'sha256:7a18bb39c2d1487f391bce9872c3d4e8b9912c49a37c189b21f301d4a89c20aa',
        ocrConfidence: 0.95,
        pageCount: 4,
        status: 'processed',
        previewUrl: '/documents/cardiac_bill_preview.png',
        ocrText: `APOLLO HOSPITALS CARDIAC CARE
Interventional Cardiology Division
Bill No: INV-APO-2026-9042 | Date: 04-Mar-2026
Patient: Meera Iyer | 58F | IP: IP-889120
Procedure: Percutaneous Transluminal Coronary Angioplasty (PTCA) with Drug-Eluting Stent (DES) to Mid LAD
ICU Charges (2 days @ 18,000): 36,000
Cardiac Catheterization Lab Charges: 65,000
Drug Eluting Stent (DES - Resolute Onyx 3.0 x 24mm): 30,000 (Govt NPPA Capped)
Coronary Angiogram (CAG): 15,000
Cardiologist Professional & Stenting Charges: 95,000
Medicines, Heparin, Contrast Dye & IV Fluids: 54,000
Post-Cath Monitoring Room (1 day): 8,000
Hospital Administrative Surcharge: 17,000
TOTAL: 3,20,000 INR`
      },
      {
        id: 'doc-002-2',
        claimId: 'clm-002',
        fileName: 'Discharge_Summary_Meera_Iyer.pdf',
        fileSize: 1100000,
        fileType: 'application/pdf',
        documentType: 'Discharge Summary',
        uploadedAt: '2026-03-05T14:18:00Z',
        uploadedBy: 'Dr. Rajesh Verma (TPA Desk)',
        storagePath: 'claims/clm-002/meera_discharge.pdf',
        fileHash: 'sha256:9c123bb4567e91d84f09a87c1234567890abcdef1234567890abcdef12345678',
        ocrConfidence: 0.94,
        pageCount: 3,
        status: 'processed',
        previewUrl: '/documents/cardiac_summary_preview.png',
        ocrText: `CARDIOLOGY DISCHARGE SUMMARY
Patient: Meera Iyer, 58Y Female | IP: IP-889120
Admitted on 01/03/2026 with retrosternal chest pain radiating to left arm. Troponin-T positive (1.4 ng/ml).
CAG revealed critical 90% proximal-to-mid LAD lesion. Successful PTCA with 1 DES deployed under IVUS guidance.
TIMI-III flow achieved. Post-procedure recovery uneventful. Discharged in hemodynamically stable state.`
      }
    ],
    extractedData: {
      patientName: 'Meera Iyer',
      patientAge: 58,
      patientGender: 'Female',
      hospitalName: 'Apollo Super Speciality Hospital, New Delhi',
      doctorName: 'Dr. Ashok Seth',
      diagnosis: 'Coronary Artery Disease - NSTEMI with LAD Stenosis',
      icdCode: 'I21.4',
      treatment: 'PTCA with Drug Eluting Stent',
      procedureName: 'Percutaneous Transluminal Coronary Angioplasty (PTCA)',
      admissionDate: '2026-03-01',
      dischargeDate: '2026-03-04',
      billNumber: 'INV-APO-2026-9042',
      billDate: '2026-03-04',
      lineItems: [
        { id: 'item-2-1', description: 'ICU Charges (2 days @ ₹18,000/day)', category: 'icu', quantity: 2, unitRate: 18000, amount: 36000, isCovered: true },
        { id: 'item-2-2', description: 'Cardiac Catheterization Lab Charges', category: 'surgeon_fee', quantity: 1, unitRate: 65000, amount: 65000, isCovered: true },
        { id: 'item-2-3', description: 'Drug Eluting Stent (DES - Resolute Onyx)', category: 'implants', quantity: 1, unitRate: 30000, amount: 30000, isCovered: true, coverageRemarks: 'NPPA price cap compliant' },
        { id: 'item-2-4', description: 'Coronary Angiogram (CAG)', category: 'investigation', quantity: 1, unitRate: 15000, amount: 15000, isCovered: true },
        { id: 'item-2-5', description: 'Cardiologist Professional & Stenting Charges', category: 'surgeon_fee', quantity: 1, unitRate: 95000, amount: 95000, isCovered: true },
        { id: 'item-2-6', description: 'Medicines, Heparin, Contrast Dye & IV Fluids', category: 'pharmacy', quantity: 1, unitRate: 54000, amount: 54000, isCovered: true },
        { id: 'item-2-7', description: 'Post-Cath Monitoring Room (1 day)', category: 'room_rent', quantity: 1, unitRate: 8000, amount: 8000, isCovered: true },
        { id: 'item-2-8', description: 'Hospital Administrative Surcharge', category: 'consumables', quantity: 1, unitRate: 17000, amount: 17000, isCovered: false, coverageRemarks: 'Unspecified administrative surcharge non-payable' }
      ],
      subtotalAmount: 320000,
      taxAmount: 0,
      discountAmount: 0,
      totalClaimedAmount: 320000,
      confidenceScore: 0.94,
      uncertainFields: ['Stent Serial Barcode Verification']
    },
    policyClauses: [
      {
        policyId: 'pol-star-001',
        policyName: 'Star Health Comprehensive Health Shield Plan',
        clauseId: 'SEC-4.5',
        clauseTitle: 'Cardiovascular Interventions & Implants',
        pageNumber: 14,
        retrievedText: 'For coronary angioplasty, implant cost is reimbursed as per NPPA ceiling tariff. Mandatory submission of original manufacturer barcode sticker with batch number and lot expiration is required.',
        relevanceScore: 0.97,
        coverageStatus: 'covered',
        limitRule: 'Requires Original Barcode Sticker & Post-Cath Angio CD/Report'
      }
    ],
    verificationChecks: [
      {
        id: 'chk-2-1',
        title: 'Bill Line-Item Arithmetic Check',
        category: 'arithmetic',
        status: 'passed',
        finding: 'Arithmetic is accurate',
        detail: 'Line items sum matches ₹3,20,000 exactly.'
      },
      {
        id: 'chk-2-2',
        title: 'Implant Stent Regulatory Ceiling Check',
        category: 'policy',
        status: 'passed',
        finding: 'DES Stent priced within NPPA statutory ceiling',
        detail: 'Billed stent rate ₹30,000 does not exceed NPPA ceiling for drug-eluting stents (plus GST).'
      },
      {
        id: 'chk-2-3',
        title: 'Mandatory Implant Documentation Compliance',
        category: 'clinical',
        status: 'failed',
        finding: 'Original Stent Barcode Sticker and Cath Lab CD report missing',
        detail: 'Policy clause 4.5 mandates original manufacturer barcode sticker for DES implant reimbursement.'
      }
    ],
    integrityFindings: [
      {
        id: 'int-2-1',
        checkType: 'metadata_anomaly',
        severity: 'medium',
        title: 'Missing Mandatory Implant Verification Sticker',
        description: 'Claimed ₹30,000 DES stent without manufacturer packaging verification sticker in the uploaded file bundle.',
        recommendation: 'Query raised to hospital TPA desk.'
      }
    ],
    missingDocuments: [
      {
        id: 'md-01',
        documentType: 'Diagnostic Report',
        isMandatory: true,
        reason: 'Original Stent Outer Box Barcode Sticker with Serial/Lot number & Pre/Post PTCA Angiogram CD Report',
        requestedAt: '2026-03-06T11:00:00Z',
        status: 'requested'
      }
    ],
    documentRequests: [
      {
        id: 'req-01',
        claimId: 'clm-002',
        requestedBy: 'usr-ins-003',
        requestedByName: 'Dr. Priya Nair, MD',
        documentType: 'Diagnostic Report',
        reason: 'Please upload the original DES Stent manufacturer barcode sticker (with Lot/Batch/Expiry) along with the post-procedure cath angiogram recording report as mandated under Policy Clause 4.5.',
        requestedAt: '2026-03-06T11:00:00Z',
        status: 'pending'
      }
    ],
    aiReport: {
      id: 'rep-002',
      claimId: 'clm-002',
      generatedAt: '2026-03-05T14:22:00Z',
      modelEngine: 'ClaimSense Multi-Engine (PaddleOCR + GPT-4o RAG Verifier v2.4)',
      overallRiskScore: 45,
      recommendedPayableAmount: 285000,
      advisorySummary: 'Clinical necessity for emergency angioplasty is confirmed by positive cardiac biomarkers and ECG findings. However, mandatory manufacturer implant barcode is absent from uploaded files, and an unexplained ₹17,000 administrative surcharge is billed. Recommend raising document query to hospital prior to financial release.',
      financialBreakdown: {
        totalClaimed: 320000,
        roomRentDeduction: 0,
        nonMedicalItemsDeduction: 17000,
        copayAmount: 0,
        netPayableProposed: 303000
      },
      policyApplicabilitySummary: 'Cardiac procedures covered under Critical Care Schedule. Stent barcode verification is a mandatory condition precedent to claim release.',
      clinicalConsistencyRating: 'High',
      processingLimitations: ['Pending physical/scanned verification of cardiac implant barcode.'],
      disclaimer: 'LEGAL NOTICE: Advisory AI report. Final decision rests with authorized human reviewer.'
    },
    auditLogs: [
      {
        id: 'log-2-1',
        claimId: 'clm-002',
        timestamp: '2026-03-05T14:15:00Z',
        actorName: 'Dr. Rajesh Verma (TPA Desk)',
        actorRole: 'hospital',
        action: 'Claim Submitted by Hospital',
        details: 'Submitted on behalf of patient Meera Iyer with hospital invoices.'
      },
      {
        id: 'log-2-2',
        claimId: 'clm-002',
        timestamp: '2026-03-06T11:00:00Z',
        actorName: 'Dr. Priya Nair, MD',
        actorRole: 'insurance',
        action: 'Document Request Raised',
        details: 'Requested original stent barcode sticker and cath lab angiogram printout.'
      }
    ]
  },
  {
    id: 'clm-003',
    claimNumber: 'CLM-2026-7204',
    policyNumber: 'HDFC-OPT-2025-10492',
    policyName: 'HDFC ERGO Optima Secure Global Shield',
    patientId: 'usr-patient-003',
    patientName: 'Rajesh Patel',
    patientAge: 42,
    patientGender: 'Male',
    patientPhone: '+91 98980 11223',
    patientEmail: 'rajesh.patel@yahoo.com',
    hospitalId: 'org-hosp-max',
    hospitalName: 'Max Super Speciality Hospital, Saket',
    treatingDoctor: 'Dr. R. K. Singhal, MD Internal Medicine',
    admissionDate: '2026-02-18',
    dischargeDate: '2026-02-22',
    diagnosis: 'Dengue Hemorrhagic Fever with Severe Thrombocytopenia',
    icdCode: 'A97.2',
    treatmentType: 'Inpatient Medical',
    claimedAmount: 74500,
    submissionDate: '2026-02-24T09:20:00Z',
    submittedByRole: 'customer',
    status: 'investigation_required',
    aiProcessingStatus: 'Completed',
    aiRiskLevel: 'High',
    documents: [
      {
        id: 'doc-003-1',
        claimId: 'clm-003',
        fileName: 'Max_Hospital_Invoice_INV8819.pdf',
        fileSize: 1650000,
        fileType: 'application/pdf',
        documentType: 'Hospital Bill',
        uploadedAt: '2026-02-24T09:21:00Z',
        uploadedBy: 'Rajesh Patel',
        storagePath: 'claims/clm-003/max_bill.pdf',
        fileHash: 'sha256:d82e85a69176378c5c765ef92a62886f4cf30eb5a53e6b216c0fa16893b16954',
        ocrConfidence: 0.93,
        pageCount: 2,
        status: 'processed',
        previewUrl: '/documents/dengue_bill_preview.png',
        ocrText: `MAX HEALTHCARE INSTITUTE LIMITED
Saket, New Delhi 110017
IPD CASHLESS BILL / REIMBURSEMENT
Invoice No: BL-MAX-2026-8819 | Date: 22-Feb-2026
Patient: Rajesh Patel | Age: 42M | IPD No: MX-77491
Admission: 18-Feb-2026 | Discharge: 22-Feb-2026
Twin Sharing Room (4 Days @ 6,500): 26,000
Platelet Rich Plasma (PRP) Transfusions (2 units): 18,000
Lab Tests (Platelet count daily, NS1 Antigen, Dengue Serology): 14,500
Consultant Physician Visits (4 days): 10,000
IV Fluids, Paracetamol, Supportive Nursing: 6,000
TOTAL CLAIMED: 74,500 INR`
      }
    ],
    extractedData: {
      patientName: 'Rajesh Patel',
      patientAge: 42,
      patientGender: 'Male',
      hospitalName: 'Max Super Speciality Hospital, Saket',
      doctorName: 'Dr. R. K. Singhal',
      diagnosis: 'Dengue Hemorrhagic Fever with Severe Thrombocytopenia',
      icdCode: 'A97.2',
      treatment: 'Inpatient Medical Management & Platelet Transfusion',
      admissionDate: '2026-02-18',
      dischargeDate: '2026-02-22',
      billNumber: 'BL-MAX-2026-8819',
      billDate: '2026-02-22',
      lineItems: [
        { id: 'item-3-1', description: 'Twin Sharing Room (4 Days @ ₹6,500/day)', category: 'room_rent', quantity: 4, unitRate: 6500, amount: 26000, isCovered: true },
        { id: 'item-3-2', description: 'Platelet Rich Plasma (PRP) Transfusions (2 units)', category: 'investigation', quantity: 2, unitRate: 9000, amount: 18000, isCovered: true },
        { id: 'item-3-3', description: 'Lab Tests (Serial Platelet, NS1 Antigen, Serology)', category: 'investigation', quantity: 1, unitRate: 14500, amount: 14500, isCovered: true },
        { id: 'item-3-4', description: 'Consultant Physician Visits', category: 'surgeon_fee', quantity: 4, unitRate: 2500, amount: 10000, isCovered: true },
        { id: 'item-3-5', description: 'IV Fluids, Paracetamol, Supportive Nursing', category: 'pharmacy', quantity: 1, unitRate: 6000, amount: 6000, isCovered: true }
      ],
      subtotalAmount: 74500,
      taxAmount: 0,
      discountAmount: 0,
      totalClaimedAmount: 74500,
      confidenceScore: 0.93,
      uncertainFields: ['Duplicate Invoice Number Flag']
    },
    policyClauses: [],
    verificationChecks: [
      {
        id: 'chk-3-1',
        title: 'Bill Arithmetic Consistency',
        category: 'arithmetic',
        status: 'passed',
        finding: 'Arithmetic correct',
        detail: 'Line items sum matches ₹74,500.'
      },
      {
        id: 'chk-3-2',
        title: 'Document Integrity Check',
        category: 'identity',
        status: 'failed',
        finding: 'Duplicate Bill Number Collision Detected',
        detail: 'Potential irregularity detected – invoice number BL-MAX-2026-8819 matches an earlier claim from December 2025 with conflicting patient identifier MX-55219.'
      }
    ],
    integrityFindings: [
      {
        id: 'int-3-1',
        checkType: 'bill_number_duplicate',
        severity: 'critical',
        title: 'Potential Bill Number Collision',
        description: 'Invoice number BL-MAX-2026-8819 was previously submitted under another subscriber profile in Q4 2025. Further human investigation recommended.',
        recommendation: 'Potential irregularity detected – further human investigation recommended.'
      },
      {
        id: 'int-3-2',
        checkType: 'metadata_anomaly',
        severity: 'high',
        title: 'Missing Mandatory Discharge Summary',
        description: 'Claim submitted with only invoice. Discharge summary with platelet trajectory is missing.',
        recommendation: 'Mandatory discharge summary required prior to any approval consideration.'
      }
    ],
    missingDocuments: [
      {
        id: 'md-3-1',
        documentType: 'Discharge Summary',
        isMandatory: true,
        reason: 'Complete hospital discharge summary with admission vitals and daily platelet counts.',
        status: 'missing'
      }
    ],
    documentRequests: [],
    aiReport: {
      id: 'rep-003',
      claimId: 'clm-003',
      generatedAt: '2026-02-24T09:25:00Z',
      modelEngine: 'ClaimSense Multi-Engine (PaddleOCR + GPT-4o RAG Verifier v2.4)',
      overallRiskScore: 88,
      recommendedPayableAmount: 0,
      advisorySummary: 'HIGH RISK: Potential irregularity detected – bill number BL-MAX-2026-8819 collides with a previously settled claim record in our repository. Furthermore, essential clinical documentation (Discharge summary and serial lab reports) is absent. Field investigation strongly advised.',
      financialBreakdown: {
        totalClaimed: 74500,
        roomRentDeduction: 0,
        nonMedicalItemsDeduction: 0,
        copayAmount: 0,
        netPayableProposed: 0
      },
      policyApplicabilitySummary: 'Claim flagged under Anti-Fraud and Integrity Protocol. Processing suspended pending forensic verification.',
      clinicalConsistencyRating: 'Low',
      processingLimitations: ['Bill collision detected; missing clinical corroboration.'],
      disclaimer: 'LEGAL NOTICE: Advisory automated integrity flag. Never label a claim fraudulent without formal investigator verification.'
    },
    auditLogs: [
      {
        id: 'log-3-1',
        claimId: 'clm-003',
        timestamp: '2026-02-24T09:20:00Z',
        actorName: 'Rajesh Patel',
        actorRole: 'customer',
        action: 'Claim Submitted',
        details: 'Self-submission by patient.'
      },
      {
        id: 'log-3-2',
        claimId: 'clm-003',
        timestamp: '2026-02-24T09:25:00Z',
        actorName: 'ClaimSense AI Engine',
        actorRole: 'insurance',
        action: 'Integrity Warning Triggered',
        details: 'Potential irregularity detected – further human investigation recommended.'
      }
    ]
  },
  {
    id: 'clm-004',
    claimNumber: 'CLM-2026-6190',
    policyNumber: 'STAR-COMP-2024-88912',
    policyName: 'Star Health Comprehensive Health Shield Plan',
    patientId: 'usr-patient-004',
    patientName: 'Sunita Kapoor',
    patientAge: 64,
    patientGender: 'Female',
    patientPhone: '+91 98110 99887',
    patientEmail: 'sunita.kapoor@gmail.com',
    hospitalId: 'org-hosp-medanta',
    hospitalName: 'Medanta - The Medicity, Gurugram',
    treatingDoctor: 'Dr. Ashok Rajgopal, MS Orthopaedics',
    admissionDate: '2026-02-10',
    dischargeDate: '2026-02-15',
    diagnosis: 'Severe Primary Osteoarthritis Right Knee (Grade IV)',
    icdCode: 'M17.11',
    treatmentType: 'Surgical',
    claimedAmount: 285000,
    submissionDate: '2026-02-16T11:45:00Z',
    submittedByRole: 'hospital',
    status: 'partially_approved',
    aiProcessingStatus: 'Completed',
    aiRiskLevel: 'Low',
    documents: [
      {
        id: 'doc-004-1',
        claimId: 'clm-004',
        fileName: 'Medanta_TKR_Itemized_Invoice.pdf',
        fileSize: 2450000,
        fileType: 'application/pdf',
        documentType: 'Hospital Bill',
        uploadedAt: '2026-02-16T11:46:00Z',
        uploadedBy: 'Dr. Rajesh Verma (TPA Desk)',
        storagePath: 'claims/clm-004/medanta_tkr.pdf',
        fileHash: 'sha256:11a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2',
        ocrConfidence: 0.98,
        pageCount: 5,
        status: 'processed',
        previewUrl: '/documents/tkr_bill_preview.png',
        ocrText: `MEDANTA - THE MEDICITY
Sector 38, Gurugram, Haryana 122001
DEPARTMENT OF ORTHOPAEDICS & JOINT REPLACEMENT
Final Invoice: MED-INV-2026-10492 | Date: 15-Feb-2026
Patient: Sunita Kapoor | 64F | UHID: MED-99281
Admission: 10-Feb-2026 | Discharge: 15-Feb-2026 (5 Days)
Suite Room Category (5 Days @ ₹18,000/day): 90,000
Operation Theatre & Computer Navigation Charge: 45,000
Total Knee Arthroplasty (TKR) High-Flex Knee Implant: 65,000
Chief Orthopaedic Surgeon & Anesthetist Fee: 55,000
Physiotherapy Sessions (In-hospital, 5 days): 10,000
Non-medical Consumables, Comfort kit, Admission charge: 20,000
TOTAL BILLED: 2,85,000 INR`
      }
    ],
    extractedData: {
      patientName: 'Sunita Kapoor',
      patientAge: 64,
      patientGender: 'Female',
      hospitalName: 'Medanta - The Medicity, Gurugram',
      doctorName: 'Dr. Ashok Rajgopal',
      diagnosis: 'Severe Primary Osteoarthritis Right Knee (Grade IV)',
      icdCode: 'M17.11',
      treatment: 'Unilateral Total Knee Replacement (TKR)',
      admissionDate: '2026-02-10',
      dischargeDate: '2026-02-15',
      billNumber: 'MED-INV-2026-10492',
      billDate: '2026-02-15',
      lineItems: [
        { id: 'item-4-1', description: 'Suite Room (5 Days @ ₹18,000/day)', category: 'room_rent', quantity: 5, unitRate: 18000, amount: 90000, isCovered: true, coverageRemarks: 'Eligible up to 1% of SI (₹10,000/day = ₹50,000). Excess ₹40,000 non-payable.' },
        { id: 'item-4-2', description: 'OT & Computer Navigation Charge', category: 'surgeon_fee', quantity: 1, unitRate: 45000, amount: 45000, isCovered: true },
        { id: 'item-4-3', description: 'TKR High-Flex Knee Implant', category: 'implants', quantity: 1, unitRate: 65000, amount: 65000, isCovered: true },
        { id: 'item-4-4', description: 'Chief Orthopaedic Surgeon & Anesthetist Fee', category: 'surgeon_fee', quantity: 1, unitRate: 55000, amount: 55000, isCovered: true },
        { id: 'item-4-5', description: 'In-hospital Physiotherapy (5 days)', category: 'investigation', quantity: 5, unitRate: 2000, amount: 10000, isCovered: true },
        { id: 'item-4-6', description: 'Non-medical Consumables, Comfort kit, Admission charge', category: 'consumables', quantity: 1, unitRate: 20000, amount: 20000, isCovered: false, coverageRemarks: 'IRDAI non-payable list' }
      ],
      subtotalAmount: 285000,
      taxAmount: 0,
      discountAmount: 0,
      totalClaimedAmount: 285000,
      confidenceScore: 0.98,
      uncertainFields: []
    },
    policyClauses: [
      {
        policyId: 'pol-star-001',
        policyName: 'Star Health Comprehensive Health Shield Plan',
        clauseId: 'SEC-3.1',
        clauseTitle: 'Room Rent and Boarding Expenses Sublimit',
        pageNumber: 8,
        retrievedText: 'Room, boarding and nursing expenses are strictly capped at 1% of Sum Insured per day. Proportionate deduction applies to room rent differential.',
        relevanceScore: 0.96,
        coverageStatus: 'capped',
        limitRule: '1% SI (₹10,000/day). Incurred ₹18,000/day. Deduction: ₹40,000'
      }
    ],
    verificationChecks: [
      {
        id: 'chk-4-1',
        title: 'Room Rent Capping Enforcement',
        category: 'policy',
        status: 'warning',
        finding: 'Room rent charged exceeds 1% daily sublimit',
        detail: 'Patient opted for Suite Room at ₹18,000/day against policy entitlement of ₹10,000/day. Room rent deduction of ₹40,000 (5 days x ₹8,000) applied.'
      },
      {
        id: 'chk-4-2',
        title: 'Non-Medical Consumables Verification',
        category: 'policy',
        status: 'warning',
        finding: 'Consumables & comfort kit excluded',
        detail: '₹20,000 comfort kit and admission processing charge deducted under IRDAI Annexure I guidelines.'
      }
    ],
    integrityFindings: [],
    missingDocuments: [],
    documentRequests: [],
    aiReport: {
      id: 'rep-004',
      claimId: 'clm-004',
      generatedAt: '2026-02-16T11:50:00Z',
      modelEngine: 'ClaimSense Multi-Engine (PaddleOCR + GPT-4o RAG Verifier v2.4)',
      overallRiskScore: 10,
      recommendedPayableAmount: 225000,
      advisorySummary: 'TKR procedure clinically indicated and fully supported by Pre-operative weight-bearing X-rays showing severe Grade IV tricompartmental OA. Deductions apply: ₹40,000 room rent capping and ₹20,000 non-medical items. Recommended payable: ₹2,25,000.',
      financialBreakdown: {
        totalClaimed: 285000,
        roomRentDeduction: 40000,
        nonMedicalItemsDeduction: 20000,
        copayAmount: 0,
        netPayableProposed: 225000
      },
      policyApplicabilitySummary: 'Star Health Comprehensive covers joint replacement after 24 months. Waiting period satisfied (Policy in force for 36 months).',
      clinicalConsistencyRating: 'High',
      processingLimitations: [],
      disclaimer: 'LEGAL NOTICE: Advisory AI assessment. Final decision recorded by authorized medical adjudicator.'
    },
    reviewDecision: {
      id: 'dec-004',
      claimId: 'clm-004',
      reviewerId: 'usr-ins-003',
      reviewerName: 'Dr. Priya Nair, MD',
      decision: 'partially_approved',
      claimedAmount: 285000,
      approvedAmount: 225000,
      deductionsAmount: 60000,
      decisionReason: 'Room rent sublimit capping (Clause 3.1) and IRDAI non-payable items deduction (Clause 5.4)',
      supportingComments: 'Claim partially approved for ₹2,25,000. Deductions made: ₹40,000 for Suite room differential (₹18,000 vs ₹10,000 eligible cap x 5 days) + ₹20,000 for non-medical patient comfort consumables. All surgical and implant charges approved in full.',
      reviewedAt: '2026-02-17T15:30:00Z',
      auditSignature: 'SHA256:PRIYA-NAIR-MED-REV-20260217-OK8891'
    },
    auditLogs: [
      {
        id: 'log-4-1',
        claimId: 'clm-004',
        timestamp: '2026-02-16T11:45:00Z',
        actorName: 'Dr. Rajesh Verma (TPA Desk)',
        actorRole: 'hospital',
        action: 'Claim Submitted',
        details: 'Submitted with complete billing and implant records.'
      },
      {
        id: 'log-4-2',
        claimId: 'clm-004',
        timestamp: '2026-02-17T15:30:00Z',
        actorName: 'Dr. Priya Nair, MD',
        actorRole: 'insurance',
        action: 'Final Decision Recorded',
        details: 'Partially approved for ₹2,25,000 with ₹60,000 standard policy deductions.'
      }
    ]
  },
  {
    id: 'clm-005',
    claimNumber: 'CLM-2026-5520',
    policyNumber: 'STAR-COMP-2024-88912',
    policyName: 'Star Health Comprehensive Health Shield Plan',
    patientId: 'usr-patient-001',
    patientName: 'Aarav Sharma',
    patientAge: 34,
    patientGender: 'Male',
    patientPhone: '+91 98201 44521',
    patientEmail: 'aarav.sharma@gmail.com',
    hospitalId: 'org-hosp-apollo',
    hospitalName: 'Apollo Super Speciality Hospital, New Delhi',
    treatingDoctor: 'Dr. Sanjay Dhawan, MS Ophthalmology',
    admissionDate: '2026-01-20',
    dischargeDate: '2026-01-20',
    diagnosis: 'Senile Nuclear Cataract Right Eye',
    icdCode: 'H25.11',
    treatmentType: 'Day Care',
    claimedAmount: 42000,
    submissionDate: '2026-01-22T16:00:00Z',
    submittedByRole: 'customer',
    status: 'approved',
    aiProcessingStatus: 'Completed',
    aiRiskLevel: 'Low',
    documents: [],
    policyClauses: [],
    verificationChecks: [],
    integrityFindings: [],
    missingDocuments: [],
    documentRequests: [],
    reviewDecision: {
      id: 'dec-005',
      claimId: 'clm-005',
      reviewerId: 'usr-ins-003',
      reviewerName: 'Dr. Priya Nair, MD',
      decision: 'approved',
      claimedAmount: 42000,
      approvedAmount: 42000,
      deductionsAmount: 0,
      decisionReason: 'Day Care cataract procedure within sublimit',
      supportingComments: 'Day-care cataract phacoemulsification with hydrophilic foldable intraocular lens approved in full as per policy schedule.',
      reviewedAt: '2026-01-24T10:15:00Z',
      auditSignature: 'SHA256:PRIYA-NAIR-MED-REV-20260124-APP4421'
    },
    auditLogs: []
  }
];

export const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: 'notif-1',
    targetRole: 'customer',
    claimId: 'clm-001',
    claimNumber: 'CLM-2026-9842',
    title: 'AI Verification Completed',
    message: 'Your claim CLM-2026-9842 has been verified by the AI engine and is now Ready for Review by the insurance company.',
    type: 'success',
    createdAt: '2026-03-14T10:36:20Z',
    isRead: false
  },
  {
    id: 'notif-2',
    targetRole: 'hospital',
    claimId: 'clm-002',
    claimNumber: 'CLM-2026-8711',
    title: 'Additional Document Requested',
    message: 'Reviewer Dr. Priya Nair has requested the Original Stent Barcode Sticker for patient Meera Iyer.',
    type: 'warning',
    createdAt: '2026-03-06T11:00:00Z',
    isRead: false
  },
  {
    id: 'notif-3',
    targetRole: 'insurance',
    claimId: 'clm-003',
    claimNumber: 'CLM-2026-7204',
    title: 'High Risk Anomaly Flagged',
    message: 'Claim CLM-2026-7204 for Rajesh Patel has triggered an integrity warning: Duplicate bill number collision detected.',
    type: 'alert',
    createdAt: '2026-02-24T09:25:00Z',
    isRead: false
  },
  {
    id: 'notif-4',
    targetRole: 'customer',
    claimId: 'clm-004',
    claimNumber: 'CLM-2026-6190',
    title: 'Claim Decision Recorded',
    message: 'Your claim CLM-2026-6190 has been Partially Approved for ₹2,25,000. Check settlement summary in your dashboard.',
    type: 'info',
    createdAt: '2026-02-17T15:30:00Z',
    isRead: true
  }
];
