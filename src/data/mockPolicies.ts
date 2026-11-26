import { PolicyClauseRef } from '@/types/claim';

export interface PolicyDocument {
  id: string;
  name: string;
  insurer: string;
  policyType: 'Comprehensive Health' | 'Critical Illness' | 'Senior Citizen' | 'Top-Up';
  sumInsured: number;
  waitingPeriodGeneral: number; // in days
  preExistingDiseaseWaitingPeriodMonths: number;
  roomRentCapPercentage: number; // e.g. 1% of Sum Insured
  copayPercentage: number;
  documentPdfUrl: string;
  indexedDate: string;
  totalChunks: number;
  clauses: PolicyClauseRef[];
}

export const MOCK_POLICIES: PolicyDocument[] = [
  {
    id: 'pol-star-001',
    name: 'Star Health Comprehensive Health Shield Plan',
    insurer: 'Star Health & Allied Insurance Co.',
    policyType: 'Comprehensive Health',
    sumInsured: 1000000, // 10 Lakhs
    waitingPeriodGeneral: 30,
    preExistingDiseaseWaitingPeriodMonths: 24,
    roomRentCapPercentage: 1.0, // max 10,000/day
    copayPercentage: 0,
    documentPdfUrl: '/policies/star_health_comprehensive.pdf',
    indexedDate: '2024-01-10',
    totalChunks: 142,
    clauses: [
      {
        policyId: 'pol-star-001',
        policyName: 'Star Health Comprehensive Health Shield Plan',
        clauseId: 'SEC-3.1',
        clauseTitle: 'Room Rent and Nursing Expenses Limit',
        pageNumber: 8,
        retrievedText: 'Room, boarding and nursing expenses provided by the Hospital are capped at 1% of the Sum Insured per day for Normal Room and 2% per day for Intensive Care Unit (ICU). Proportionate deduction will apply to associated medical charges if room category exceeds eligible limit.',
        relevanceScore: 0.94,
        coverageStatus: 'capped',
        limitRule: '1% of SI (₹10,000/day) for Room; 2% of SI (₹20,000/day) for ICU',
      },
      {
        policyId: 'pol-star-001',
        policyName: 'Star Health Comprehensive Health Shield Plan',
        clauseId: 'SEC-4.2',
        clauseTitle: 'Surgical Procedures & Operation Theatre Charges',
        pageNumber: 12,
        retrievedText: 'Surgeon, Anesthetist, Medical Practitioner, Consultant fees, OT charges, surgical appliances, medicines and drugs directly related to the authorized surgical procedure are covered up to the actual invoiced cost subject to overall Sum Insured.',
        relevanceScore: 0.88,
        coverageStatus: 'covered',
      },
      {
        policyId: 'pol-star-001',
        policyName: 'Star Health Comprehensive Health Shield Plan',
        clauseId: 'SEC-5.4',
        clauseTitle: 'Non-Medical Consumables and Excluded Items',
        pageNumber: 19,
        retrievedText: 'Non-payable expenses specified under Annexure I (IRDAI Guidelines), including PPE kits, hand sanitizer, administrative admission charges, toiletries, dietary supplements and syringe disposal bins are strictly excluded and non-reimbursable.',
        relevanceScore: 0.96,
        coverageStatus: 'excluded',
        limitRule: 'IRDAI List I - Non-payable expenses',
      },
      {
        policyId: 'pol-star-001',
        policyName: 'Star Health Comprehensive Health Shield Plan',
        clauseId: 'SEC-6.1',
        clauseTitle: 'Pre-existing Diseases (PED) Waiting Period',
        pageNumber: 22,
        retrievedText: 'Any pre-existing conditions declared in proposal form are covered only after a continuous coverage period of 24 months from the first inception of this policy without break.',
        relevanceScore: 0.79,
        coverageStatus: 'waiting_period',
        limitRule: '24 Months Waiting Period',
      },
    ],
  },
  {
    id: 'pol-hdfc-002',
    name: 'HDFC ERGO Optima Secure Global Shield',
    insurer: 'HDFC ERGO General Insurance',
    policyType: 'Comprehensive Health',
    sumInsured: 1500000,
    waitingPeriodGeneral: 30,
    preExistingDiseaseWaitingPeriodMonths: 36,
    roomRentCapPercentage: 0, // No cap
    copayPercentage: 0,
    documentPdfUrl: '/policies/hdfc_ergo_optima_secure.pdf',
    indexedDate: '2024-02-15',
    totalChunks: 198,
    clauses: [
      {
        policyId: 'pol-hdfc-002',
        policyName: 'HDFC ERGO Optima Secure Global Shield',
        clauseId: 'OPT-1.1',
        clauseTitle: 'Any Room Category No Capping Guarantee',
        pageNumber: 6,
        retrievedText: 'No room rent capping or proportionate deduction applies across Single Private A/C rooms. ICU charges are covered in full as billed.',
        relevanceScore: 0.91,
        coverageStatus: 'covered',
      },
    ],
  },
];

