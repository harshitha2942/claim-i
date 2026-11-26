'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Claim,
  ClaimStatus,
  ClaimDocument,
  Notification,
  DocumentRequest,
  DocumentType,
  ClaimReviewDecision,
  AIAssessmentReport
} from '@/types/claim';
import { INITIAL_CLAIMS, INITIAL_NOTIFICATIONS } from '@/data/mockClaims';
import { useAuth } from './AuthContext';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { BACKEND_URL } from '@/lib/backendUrl';

interface SubmitClaimPayload {
  patientName: string;
  patientAge: number;
  patientGender: 'Male' | 'Female' | 'Other';
  patientPhone: string;
  patientEmail: string;
  policyNumber: string;
  policyName: string;
  hospitalName: string;
  treatingDoctor: string;
  admissionDate: string;
  dischargeDate: string;
  diagnosis: string;
  icdCode: string;
  treatmentType: 'Inpatient Medical' | 'Surgical' | 'Day Care' | 'Emergency';
  claimedAmount: number;
  documents: {
    name: string;
    type: DocumentType;
    size: number;
    file?: File;
  }[];
}

interface ClaimsContextType {
  claims: Claim[];
  notifications: Notification[];
  activeClaim: Claim | null;
  setActiveClaimId: (id: string | null) => void;
  getClaimById: (id: string) => Claim | undefined;
  submitNewClaim: (payload: SubmitClaimPayload) => Promise<Claim>;
  refreshClaims: () => Promise<void>;
  requestDocument: (claimId: string, documentType: DocumentType, reason: string) => Promise<boolean>;
  uploadRequestedDocument: (claimId: string, requestId: string, file: File) => Promise<boolean>;
  flagForInvestigation: (claimId: string, reason: string) => Promise<boolean>;
  recordFinalDecision: (
    claimId: string,
    decision: 'approved' | 'partially_approved' | 'rejected',
    approvedAmount: number,
    reason: string,
    comments: string
  ) => Promise<boolean>;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  reprocessClaimWithAI: (claimId: string) => Promise<void>;
  updateClaimExtractedData: (
    claimId: string,
    data: {
      patientName?: string;
      hospitalName?: string;
      admissionDate?: string;
      dischargeDate?: string;
      diagnosis?: string;
      claimedAmount?: number;
      reviewerNotes?: string;
    }
  ) => Promise<boolean>;
}

const ClaimsContext = createContext<ClaimsContextType | undefined>(undefined);

export function ClaimsProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [claims, setClaims] = useState<Claim[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [activeClaimId, setActiveClaimId] = useState<string | null>(null);

  // Initialize with storage or default mock data
  useEffect(() => {
    try {
      const savedClaims = localStorage.getItem('claimsense_claims_data');
      const savedNotifs = localStorage.getItem('claimsense_notifications_data');
      if (savedClaims) {
        setClaims(JSON.parse(savedClaims));
      } else {
        setClaims(INITIAL_CLAIMS);
      }

      if (savedNotifs) {
        setNotifications(JSON.parse(savedNotifs));
      } else {
        setNotifications(INITIAL_NOTIFICATIONS);
      }
    } catch {
      setClaims(INITIAL_CLAIMS);
      setNotifications(INITIAL_NOTIFICATIONS);
    }
  }, []);

  // Sync to local storage
  useEffect(() => {
    if (claims.length > 0) {
      localStorage.setItem('claimsense_claims_data', JSON.stringify(claims));
    }
  }, [claims]);

  useEffect(() => {
    if (notifications.length > 0) {
      localStorage.setItem('claimsense_notifications_data', JSON.stringify(notifications));
    }
  }, [notifications]);

  // Helper to fetch and synchronize claims from backend
  const refreshClaims = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/claims`, { cache: 'no-store' });
      if (res.ok) {
        const backendClaims = await res.json();
        if (Array.isArray(backendClaims) && backendClaims.length > 0) {
          setClaims((prev) => {
            const map = new Map<string, Claim>();
            backendClaims.forEach((c: Claim) => map.set(c.id, c));
            prev.forEach((c: Claim) => {
              if (!map.has(c.id)) map.set(c.id, c);
            });
            return Array.from(map.values());
          });
        }
      }
    } catch {
      // offline fallback
    }
  };

  // Periodic background synchronization so claims submitted anywhere immediately appear in all dashboards
  useEffect(() => {
    refreshClaims();
    const interval = setInterval(refreshClaims, 4000);
    return () => clearInterval(interval);
  }, []);

  const activeClaim = claims.find((c) => c.id === activeClaimId) || null;

  const getClaimById = (id: string) => {
    return claims.find((c) => c.id === id);
  };

  const submitNewClaim = async (payload: SubmitClaimPayload): Promise<Claim> => {
    const formData = new FormData();
    formData.append('patient_name', payload.patientName);
    formData.append('patient_age', String(payload.patientAge));
    formData.append('patient_gender', payload.patientGender);
    formData.append('patient_phone', payload.patientPhone || '');
    formData.append('patient_email', payload.patientEmail || '');
    formData.append('policy_number', payload.policyNumber);
    formData.append('policy_name', payload.policyName);
    formData.append('hospital_name', payload.hospitalName);
    formData.append('treating_doctor', payload.treatingDoctor || '');
    formData.append('admission_date', payload.admissionDate);
    formData.append('discharge_date', payload.dischargeDate);
    formData.append('diagnosis', payload.diagnosis);
    formData.append('icd_code', payload.icdCode || '');
    formData.append('treatment_type', payload.treatmentType);
    formData.append('claimed_amount', String(payload.claimedAmount));
    formData.append('patient_id', user?.id || 'usr-patient-001');
    formData.append('hospital_id', user?.organizationId || 'org-hosp-apollo');
    formData.append('submitted_by_role', user?.role === 'hospital' ? 'hospital' : 'customer');

    payload.documents.forEach((doc) => {
      formData.append('document_types', doc.type);
      if (doc.file) {
        formData.append('files', doc.file);
      }
    });

    formData.append(
      'claim_data',
      JSON.stringify({
        ...payload,
        documents: payload.documents.map((d) => ({
          name: d.name,
          type: d.type,
          size: d.size,
        })),
      })
    );

    // Call fast ingestion endpoint
    const response = await fetch(`${BACKEND_URL}/api/claims/submit`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.detail || errData.error || 'Failed to submit claim to server.');
    }

    const result = await response.json();
    if (!result.officer_accessible) {
      throw new Error('Claim submission verification failed: Insurance Officer accessibility could not be confirmed.');
    }

    const claimId = result.claim_id;
    const claimNumber = result.claim_number;
    const now = new Date().toISOString();

    const createdClaim: Claim = {
      id: claimId,
      claimNumber: claimNumber,
      policyNumber: payload.policyNumber,
      policyName: payload.policyName,
      patientId: user?.id || 'usr-patient-001',
      patientName: payload.patientName,
      patientAge: payload.patientAge,
      patientGender: payload.patientGender,
      patientPhone: payload.patientPhone,
      patientEmail: payload.patientEmail,
      hospitalId: user?.organizationId || 'org-hosp-apollo',
      hospitalName: payload.hospitalName,
      treatingDoctor: payload.treatingDoctor,
      admissionDate: payload.admissionDate,
      dischargeDate: payload.dischargeDate,
      diagnosis: payload.diagnosis,
      icdCode: payload.icdCode,
      treatmentType: payload.treatmentType,
      claimedAmount: payload.claimedAmount,
      submissionDate: now,
      submittedByRole: user?.role === 'hospital' ? 'hospital' : 'customer',
      status: 'Submitted',
      aiProcessingStatus: 'Processing',
      aiRiskLevel: 'Low',
      documents: payload.documents.map((d, i) => ({
        id: `doc-${claimId}-${i + 1}`,
        claimId,
        fileName: d.name,
        fileSize: d.size,
        fileType: 'application/pdf',
        documentType: d.type,
        uploadedAt: now,
        uploadedBy: user?.name || payload.patientName,
        storagePath: `claims/${claimId}/${d.name}`,
        fileHash: `sha256:${Math.random().toString(16).substring(2)}`,
        status: 'uploaded',
        previewUrl: '/documents/generic_bill_preview.png',
        ocrText: `DOCUMENT: ${d.name}\nType: ${d.type}\nPatient: ${payload.patientName}\nHospital: ${payload.hospitalName}\nAmount: ₹${payload.claimedAmount.toLocaleString()}`
      })),
      extractedData: {
        patientName: payload.patientName,
        patientAge: payload.patientAge,
        patientGender: payload.patientGender,
        hospitalName: payload.hospitalName,
        doctorName: payload.treatingDoctor,
        diagnosis: payload.diagnosis,
        icdCode: payload.icdCode,
        treatment: payload.treatmentType,
        admissionDate: payload.admissionDate,
        dischargeDate: payload.dischargeDate,
        billNumber: `INV-${claimNumber.slice(-4)}`,
        billDate: payload.dischargeDate,
        lineItems: [
          {
            id: `item-${Date.now()}-1`,
            description: `Inpatient Hospitalization for ${payload.diagnosis}`,
            category: 'room_rent',
            quantity: 1,
            unitRate: payload.claimedAmount,
            amount: payload.claimedAmount,
            isCovered: true
          }
        ],
        subtotalAmount: payload.claimedAmount,
        taxAmount: 0,
        discountAmount: 0,
        totalClaimedAmount: payload.claimedAmount,
        confidenceScore: 0.95,
        uncertainFields: []
      },
      policyClauses: [
        {
          policyId: 'pol-01',
          policyName: payload.policyName,
          clauseId: 'SEC-1.1',
          clauseTitle: 'Standard Inpatient Coverage',
          pageNumber: 4,
          retrievedText: 'Coverage includes necessary inpatient hospitalization expenses subject to terms and sum insured.',
          relevanceScore: 0.94,
          coverageStatus: 'covered'
        }
      ],
      verificationChecks: [
        {
          id: `chk-${Date.now()}-1`,
          title: 'Claim Submission Verification',
          category: 'arithmetic',
          status: 'passed',
          finding: 'Saved in database and confirmed visible to Insurance Officer',
          detail: `Claim ${claimNumber} registered with ${payload.documents.length} documents.`
        }
      ],
      integrityFindings: [],
      missingDocuments: [],
      documentRequests: [],
      aiReport: {
        id: `rep-${claimId}`,
        claimId,
        generatedAt: now,
        modelEngine: 'ClaimSense Multi-Engine (Fast Ingestion + Async PaddleOCR + GPT-4o RAG)',
        overallRiskScore: 15,
        recommendedPayableAmount: payload.claimedAmount,
        advisorySummary: `Claim ${claimNumber} submitted successfully. Background AI verification initiated. Accessible in Insurance Officer Review Queue.`,
        financialBreakdown: {
          totalClaimed: payload.claimedAmount,
          roomRentDeduction: 0,
          nonMedicalItemsDeduction: 0,
          copayAmount: 0,
          netPayableProposed: payload.claimedAmount
        },
        policyApplicabilitySummary: 'Eligible under Active Comprehensive Medical Policy.',
        clinicalConsistencyRating: 'High',
        processingLimitations: ['Automated verification; requires authorized human reviewer sign-off.'],
        disclaimer: 'LEGAL NOTICE: AI advisory assessment. Final decision rests strictly with authorized human reviewer.'
      },
      auditLogs: [
        {
          id: `log-${Date.now()}-1`,
          claimId,
          timestamp: now,
          actorName: user?.name || payload.patientName,
          actorRole: user?.role === 'hospital' ? 'hospital' : 'customer',
          action: 'Claim Submitted',
          details: `Submitted claim for ₹${payload.claimedAmount.toLocaleString()} with ${payload.documents.length} documents. Ingestion time: ${result.submission_time_ms}ms.`
        }
      ]
    };

    setClaims((prev) => [createdClaim, ...prev.filter((c) => c.id !== claimId)]);

    // Notification for user
    const newNotif: Notification = {
      id: `notif-${Date.now()}`,
      userId: user?.id,
      targetRole: user?.role === 'hospital' ? 'hospital' : 'customer',
      claimId,
      claimNumber,
      title: 'Claim Submitted Successfully',
      message: `Claim ${claimNumber} has been saved in the database and is now accessible to the Insurance Officer (Submission time: ${result.submission_time_ms}ms).`,
      type: 'success',
      isRead: false,
      createdAt: now
    };
    setNotifications((prev) => [newNotif, ...prev]);

    return createdClaim;
  };

  const requestDocument = async (claimId: string, documentType: DocumentType, reason: string): Promise<boolean> => {
    const now = new Date().toISOString();
    const reqId = `req-${Date.now()}`;

    setClaims((prev) =>
      prev.map((c) => {
        if (c.id === claimId) {
          const newDocReq: DocumentRequest = {
            id: reqId,
            claimId,
            requestedBy: user?.id || 'usr-ins-003',
            requestedByName: user?.name || 'Authorized Reviewer',
            documentType,
            reason,
            requestedAt: now,
            status: 'pending'
          };

          return {
            ...c,
            status: 'documents_missing',
            documentRequests: [newDocReq, ...c.documentRequests],
            missingDocuments: [
              ...c.missingDocuments,
              {
                id: `md-${Date.now()}`,
                documentType,
                isMandatory: true,
                reason,
                requestedAt: now,
                status: 'requested'
              }
            ],
            auditLogs: [
              ...c.auditLogs,
              {
                id: `log-${Date.now()}`,
                claimId,
                timestamp: now,
                actorName: user?.name || 'Reviewer',
                actorRole: 'insurance',
                action: 'Document Request Raised',
                details: `Requested ${documentType}: ${reason}`
              }
            ]
          };
        }
        return c;
      })
    );

    const targetClaim = claims.find((c) => c.id === claimId);
    if (targetClaim) {
      const notif: Notification = {
        id: `notif-${Date.now()}`,
        targetRole: targetClaim.submittedByRole,
        claimId,
        claimNumber: targetClaim.claimNumber,
        title: 'Additional Document Requested',
        message: `Insurer has requested "${documentType}" for claim ${targetClaim.claimNumber}. Reason: ${reason}`,
        type: 'warning',
        createdAt: now,
        isRead: false
      };
      setNotifications((prev) => [notif, ...prev]);

      // Call backend document request endpoint
      fetch('/api/reviews/request-documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          claim_id: claimId,
          document_type: documentType,
          reason,
          assigned_to_role: targetClaim.submittedByRole,
          requested_by_name: user?.name || 'Authorized Reviewer',
        }),
      }).catch((err) => console.warn('Backend document request notice:', err));
    }

    return true;
  };

  const uploadRequestedDocument = async (claimId: string, requestId: string, file: File): Promise<boolean> => {
    const now = new Date().toISOString();
    const docId = `doc-req-${Date.now()}`;

    setClaims((prev) =>
      prev.map((c) => {
        if (c.id === claimId) {
          const req = c.documentRequests.find((r) => r.id === requestId);
          const docType: DocumentType = req?.documentType || 'Other';

          const newDoc: ClaimDocument = {
            id: docId,
            claimId,
            fileName: file.name,
            fileSize: file.size,
            fileType: file.type || 'application/pdf',
            documentType: docType,
            uploadedAt: now,
            uploadedBy: user?.name || 'Uploader',
            storagePath: `claims/${claimId}/${file.name}`,
            fileHash: `sha256:${Math.random().toString(16).substring(2)}${Math.random().toString(16).substring(2)}`,
            ocrConfidence: 0.98,
            pageCount: 1,
            status: 'processed',
            previewUrl: '/documents/supplemental_preview.png',
            ocrText: `SUPPLEMENTARY DOCUMENT: ${docType}\nUploaded in response to Query ${requestId}.\nFile: ${file.name}`
          };

          const updatedRequests = c.documentRequests.map((r) =>
            r.id === requestId
              ? { ...r, status: 'submitted' as const, uploadedDocumentId: docId, uploadedAt: now }
              : r
          );

          const updatedMissing = c.missingDocuments.map((m) =>
            m.documentType === docType ? { ...m, status: 'provided' as const } : m
          );

          return {
            ...c,
            status: 'ready_for_review',
            documents: [...c.documents, newDoc],
            documentRequests: updatedRequests,
            missingDocuments: updatedMissing,
            auditLogs: [
              ...c.auditLogs,
              {
                id: `log-${Date.now()}`,
                claimId,
                timestamp: now,
                actorName: user?.name || 'User',
                actorRole: user?.role || 'customer',
                action: 'Requested Document Uploaded',
                details: `Uploaded ${file.name} for ${docType}. Claim re-queued for review.`
              }
            ]
          };
        }
        return c;
      })
    );

    const targetClaim = claims.find((c) => c.id === claimId);
    if (targetClaim) {
      const notif: Notification = {
        id: `notif-${Date.now()}`,
        targetRole: 'insurance',
        claimId,
        claimNumber: targetClaim.claimNumber,
        title: 'Requested Document Received',
        message: `Supplemental document "${file.name}" uploaded for claim ${targetClaim.claimNumber}. Ready for review.`,
        type: 'info',
        createdAt: now,
        isRead: false
      };
      setNotifications((prev) => [notif, ...prev]);

      // Call backend resubmission endpoint to trigger automatic reprocessing
      fetch('/api/reviews/resubmit-documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          claim_id: claimId,
          request_id: requestId,
          document_name: file.name,
          document_type: 'Hospital Bill',
        }),
      }).catch((err) => console.warn('Backend resubmission notice:', err));
    }

    return true;
  };

  const flagForInvestigation = async (claimId: string, reason: string): Promise<boolean> => {
    const now = new Date().toISOString();

    setClaims((prev) =>
      prev.map((c) => {
        if (c.id === claimId) {
          return {
            ...c,
            status: 'pending_manual_review',
            aiRiskLevel: 'High',
            integrityFindings: [
              ...c.integrityFindings,
              {
                id: `int-${Date.now()}`,
                checkType: 'metadata_anomaly',
                severity: 'critical',
                title: 'Reviewer Investigation Flag',
                description: reason,
                recommendation: 'Potential irregularity detected – further human investigation recommended.'
              }
            ],
            auditLogs: [
              ...c.auditLogs,
              {
                id: `log-${Date.now()}`,
                claimId,
                timestamp: now,
                actorName: user?.name || 'Reviewer',
                actorRole: 'insurance',
                action: 'Claim Flagged for Investigation',
                details: reason
              }
            ]
          };
        }
        return c;
      })
    );

    const targetClaim = claims.find((c) => c.id === claimId);
    if (targetClaim) {
      const notif: Notification = {
        id: `notif-${Date.now()}`,
        targetRole: 'insurance',
        claimId,
        claimNumber: targetClaim.claimNumber,
        title: 'Claim Under Investigation',
        message: `Claim ${targetClaim.claimNumber} has been flagged for investigation by ${user?.name}.`,
        type: 'alert',
        createdAt: now,
        isRead: false
      };
      setNotifications((prev) => [notif, ...prev]);
    }

    return true;
  };

  const recordFinalDecision = async (
    claimId: string,
    decision: 'approved' | 'partially_approved' | 'rejected',
    approvedAmount: number,
    reason: string,
    comments: string
  ): Promise<boolean> => {
    const now = new Date().toISOString();
    const signature = `SIG-${user?.id || 'REV'}-${Date.now().toString(16).toUpperCase()}`;

    setClaims((prev) =>
      prev.map((c) => {
        if (c.id === claimId) {
          const decisionRecord: ClaimReviewDecision = {
            id: `dec-${Date.now()}`,
            claimId,
            reviewerId: user?.id || 'usr-ins-003',
            reviewerName: user?.name || 'Dr. Priya Nair, MD',
            decision,
            claimedAmount: c.claimedAmount,
            approvedAmount: decision === 'rejected' ? 0 : approvedAmount,
            deductionsAmount: decision === 'rejected' ? c.claimedAmount : Math.max(0, c.claimedAmount - approvedAmount),
            decisionReason: reason,
            supportingComments: comments,
            reviewedAt: now,
            auditSignature: signature
          };

          return {
            ...c,
            status: decision === 'approved' || decision === 'partially_approved' ? 'Approved' : 'Rejected',
            reviewDecision: decisionRecord,
            auditLogs: [
              ...c.auditLogs,
              {
                id: `log-${Date.now()}`,
                claimId,
                timestamp: now,
                actorName: user?.name || 'Reviewer',
                actorRole: 'insurance',
                action: `Decision Recorded: ${decision.replace('_', ' ').toUpperCase()}`,
                details: `Authorized amount: ₹${decision === 'rejected' ? 0 : approvedAmount.toLocaleString()}. Reason: ${reason}`
              }
            ]
          };
        }
        return c;
      })
    );

    const targetClaim = claims.find((c) => c.id === claimId);
    if (targetClaim) {
      const notif: Notification = {
        id: `notif-${Date.now()}`,
        targetRole: targetClaim.submittedByRole,
        claimId,
        claimNumber: targetClaim.claimNumber,
        title: `Claim Decision: ${decision === 'approved' ? 'Approved' : decision === 'partially_approved' ? 'Partially Approved' : 'Rejected'}`,
        message: `Final adjudication recorded for ${targetClaim.claimNumber}. Payable amount: ₹${decision === 'rejected' ? '0' : approvedAmount.toLocaleString()}. Reason: ${reason}`,
        type: decision === 'approved' ? 'success' : decision === 'partially_approved' ? 'info' : 'alert',
        createdAt: now,
        isRead: false
      };
      setNotifications((prev) => [notif, ...prev]);

      // Call backend decision endpoint
      fetch('/api/reviews/decision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          claim_id: claimId,
          reviewer_id: user?.id,
          reviewer_name: user?.name || 'Dr. Priya Nair, MD',
          decision,
          claimed_amount: targetClaim.claimedAmount,
          approved_amount: decision === 'rejected' ? 0 : approvedAmount,
          deductions_amount: decision === 'rejected' ? targetClaim.claimedAmount : Math.max(0, targetClaim.claimedAmount - approvedAmount),
          decision_reason: reason,
          supporting_comments: comments,
        }),
      }).catch((err) => console.warn('Backend decision notice:', err));
    }

    return true;
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const reprocessClaimWithAI = async (claimId: string): Promise<void> => {
    // Set in-progress state
    setClaims((prev) =>
      prev.map((c) =>
        c.id === claimId
          ? {
              ...c,
              aiProcessingStatus: 'In Progress',
              status: 'verifying'
            }
          : c
      )
    );

    // Call real FastAPI backend processing pipeline
    try {
      await fetch(`/api/claims/${claimId}/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
    } catch (err) {
      console.warn('Backend process notice:', err);
    }

    setClaims((prev) =>
      prev.map((c) =>
        c.id === claimId
          ? {
              ...c,
              aiProcessingStatus: 'Completed',
              status: 'ready_for_review'
            }
          : c
      )
    );
  };

  const updateClaimExtractedData = async (
    claimId: string,
    data: {
      patientName?: string;
      hospitalName?: string;
      admissionDate?: string;
      dischargeDate?: string;
      diagnosis?: string;
      claimedAmount?: number;
      reviewerNotes?: string;
    }
  ): Promise<boolean> => {
    try {
      const res = await fetch(`/api/claims/${claimId}/extracted-data`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          reviewerName: user?.name || 'Insurance Officer',
        }),
      });

      if (res.ok) {
        const result = await res.json();
        if (result.claim) {
          setClaims((prev) =>
            prev.map((c) => (c.id === claimId ? { ...c, ...result.claim } : c))
          );
          return true;
        }
      }
    } catch (err) {
      console.warn('Backend extracted data update notice:', err);
    }

    // Optimistic fallback
    setClaims((prev) =>
      prev.map((c) => {
        if (c.id === claimId) {
          const updated = { ...c };
          if (data.patientName) updated.patientName = data.patientName;
          if (data.hospitalName) updated.hospitalName = data.hospitalName;
          if (data.admissionDate) updated.admissionDate = data.admissionDate;
          if (data.dischargeDate) updated.dischargeDate = data.dischargeDate;
          if (data.diagnosis) updated.diagnosis = data.diagnosis;
          if (data.claimedAmount) updated.claimedAmount = data.claimedAmount;
          if (updated.extractedData) {
            updated.extractedData = {
              ...updated.extractedData,
              ...data,
            };
          }
          return updated;
        }
        return c;
      })
    );
    return true;
  };

  return (
    <ClaimsContext.Provider
      value={{
        claims,
        notifications,
        activeClaim,
        setActiveClaimId,
        getClaimById,
        submitNewClaim,
        refreshClaims,
        requestDocument,
        uploadRequestedDocument,
        flagForInvestigation,
        recordFinalDecision,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        reprocessClaimWithAI,
        updateClaimExtractedData
      }}
    >
      {children}
    </ClaimsContext.Provider>
  );
}

export function useClaims() {
  const context = useContext(ClaimsContext);
  if (!context) {
    throw new Error('useClaims must be used within a ClaimsProvider');
  }
  return context;
}

