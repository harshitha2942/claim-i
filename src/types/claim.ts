import { UserRole } from './auth';

export type ClaimStatus =
  | 'submitted'
  | 'processing'
  | 'under_officer_review'
  | 'ocr_processing'
  | 'extracted'
  | 'verifying'
  | 'ready_for_review'
  | 'documents_missing'
  | 'investigation_required'
  | 'approved'
  | 'partially_approved'
  | 'rejected'
  | 'documents_rejected'
  | 'additional_documents_required'
  | 'pending_manual_review'
  | 'under_assessment'
  | 'approved_by_reviewer'
  | 'rejected_by_reviewer'
  | 'Submitted'
  | 'Processing'
  | 'Under Officer Review'
  | 'Additional Documents Required'
  | 'Approved'
  | 'Rejected'
  | 'Document Processing'
  | 'Documents Rejected'
  | 'Pending Manual Review'
  | 'Under Assessment'
  | 'Approved by Reviewer'
  | 'Rejected by Reviewer';

export type DocumentType =
  | 'Hospital Bill'
  | 'Discharge Summary'
  | 'Prescription'
  | 'Diagnostic Report'
  | 'Laboratory Report'
  | 'Pharmacy Bill'
  | 'Medical Certificate'
  | 'Insurance Claim Form'
  | 'Other Supporting Documents'
  | 'Unclear Medical Document'
  | 'Unrelated or Unrecognized Documents'
  | 'Other';

export interface ClaimDocument {
  id: string;
  claimId: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  documentType: DocumentType;
  uploadedAt: string;
  uploadedBy: string;
  storagePath: string;
  fileHash: string;
  ocrText?: string;
  ocrConfidence?: number;
  extractedMetadata?: Record<string, any>;
  pageCount?: number;
  status: 'uploaded' | 'processing' | 'processed' | 'rejected';
  previewUrl?: string;
}

export interface BillLineItem {
  id: string;
  description: string;
  category: 'room_rent' | 'icu' | 'nursing' | 'pharmacy' | 'surgeon_fee' | 'investigation' | 'implants' | 'consumables' | 'other';
  quantity: number;
  unitRate: number;
  amount: number;
  isCovered: boolean;
  coverageRemarks?: string;
}

export interface ExtractedClaimData {
  patientName: string;
  patientAge?: number;
  patientGender?: string;
  hospitalName: string;
  hospitalAddress?: string;
  doctorName?: string;
  doctorRegistration?: string;
  diagnosis: string;
  icdCode?: string;
  treatment: string;
  procedureName?: string;
  admissionDate: string;
  dischargeDate: string;
  billNumber: string;
  billDate: string;
  lineItems: BillLineItem[];
  subtotalAmount: number;
  taxAmount: number;
  discountAmount: number;
  totalClaimedAmount: number;
  confidenceScore: number;
  uncertainFields: string[];
}

export interface PolicyClauseRef {
  policyId: string;
  policyName: string;
  clauseId: string;
  clauseTitle: string;
  pageNumber: number;
  retrievedText: string;
  relevanceScore: number; // 0 to 1
  coverageStatus: 'covered' | 'capped' | 'excluded' | 'waiting_period';
  limitRule?: string;
}

export interface VerificationCheck {
  id: string;
  title: string;
  category: 'arithmetic' | 'timeline' | 'clinical' | 'identity' | 'policy';
  status: 'passed' | 'warning' | 'failed';
  finding: string;
  detail: string;
  evidenceRef?: string;
}

export interface IntegrityFinding {
  id: string;
  checkType: 'hash_duplicate' | 'bill_number_duplicate' | 'metadata_anomaly' | 'date_inconsistency' | 'document_tampering';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  recommendation: string;
}

export interface MissingDocumentItem {
  id: string;
  documentType: DocumentType;
  isMandatory: boolean;
  reason: string;
  requestedAt?: string;
  status: 'missing' | 'requested' | 'provided';
}

export interface AIAssessmentReport {
  id: string;
  claimId: string;
  generatedAt: string;
  modelEngine: string;
  overallRiskScore: number; // 0 to 100 (lower is cleaner)
  recommendedPayableAmount: number;
  advisorySummary: string;
  financialBreakdown: {
    totalClaimed: number;
    roomRentDeduction: number;
    nonMedicalItemsDeduction: number;
    copayAmount: number;
    netPayableProposed: number;
  };
  policyApplicabilitySummary: string;
  clinicalConsistencyRating: 'High' | 'Moderate' | 'Low';
  processingLimitations: string[];
  disclaimer: string;
}

export interface DocumentRequest {
  id: string;
  claimId: string;
  requestedBy: string;
  requestedByName: string;
  documentType: DocumentType;
  reason: string;
  requestedAt: string;
  status: 'pending' | 'submitted' | 'cancelled';
  uploadedDocumentId?: string;
  uploadedAt?: string;
}

export interface ClaimReviewDecision {
  id: string;
  claimId: string;
  reviewerId: string;
  reviewerName: string;
  decision: 'approved' | 'partially_approved' | 'rejected';
  claimedAmount: number;
  approvedAmount: number;
  deductionsAmount: number;
  decisionReason: string;
  supportingComments: string;
  reviewedAt: string;
  auditSignature: string;
}

export interface ClaimAuditLog {
  id: string;
  claimId: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  details: string;
}

export interface Claim {
  id: string;
  claimNumber: string; // e.g. CLM-2026-9842
  policyNumber: string;
  policyName: string;
  patientId: string;
  patientName: string;
  patientAge: number;
  patientGender: 'Male' | 'Female' | 'Other';
  patientPhone: string;
  patientEmail: string;
  hospitalId: string;
  hospitalName: string;
  treatingDoctor: string;
  admissionDate: string;
  dischargeDate: string;
  diagnosis: string;
  icdCode: string;
  treatmentType: 'Inpatient Medical' | 'Surgical' | 'Day Care' | 'Emergency';
  claimedAmount: number;
  submissionDate: string;
  submittedByRole: 'customer' | 'hospital';
  status: ClaimStatus;
  aiProcessingStatus: 'Not Started' | 'In Progress' | 'Completed' | 'Failed' | 'Processing' | 'Queued';
  aiRiskLevel: 'Low' | 'Medium' | 'High';
  documents: ClaimDocument[];
  extractedData?: ExtractedClaimData;
  policyClauses: PolicyClauseRef[];
  verificationChecks: VerificationCheck[];
  integrityFindings: IntegrityFinding[];
  missingDocuments: MissingDocumentItem[];
  documentRequests: DocumentRequest[];
  aiReport?: AIAssessmentReport;
  reviewDecision?: ClaimReviewDecision;
  auditLogs: ClaimAuditLog[];
}

export interface Notification {
  id: string;
  userId?: string;
  targetRole: UserRole | 'all';
  claimId: string;
  claimNumber: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'alert';
  createdAt: string;
  isRead: boolean;
}

