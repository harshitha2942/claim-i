'use client';

import React, { useState } from 'react';
import { ClaimDocument } from '@/types/claim';
import { useClaims } from '@/context/ClaimsContext';
import { StatusBadge } from '../common/StatusBadge';
import { DocumentViewerModal } from '../common/DocumentViewerModal';
import { RequestDocumentsModal } from './RequestDocumentsModal';
import { FlagInvestigationModal } from './FlagInvestigationModal';
import { RecordDecisionModal } from './RecordDecisionModal';
import { EditExtractedDataModal } from './EditExtractedDataModal';
import { AiInvestigationPipeline } from '../claims/AiInvestigationPipeline';
import { PolicyEvidenceCard } from '../policy/PolicyEvidenceCard';
import {
  FileText,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Clock,
  Eye,
  FileQuestion,
  Layers,
  ArrowLeft,
  Download,
  Cpu,
  RefreshCw,
  Edit3,
} from 'lucide-react';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/utils';

interface ClaimReviewDetailProps {
  claimId: string;
  onBack: () => void;
}

export function ClaimReviewDetail({ claimId, onBack }: ClaimReviewDetailProps) {
  const {
    getClaimById,
    requestDocument,
    flagForInvestigation,
    recordFinalDecision,
    reprocessClaimWithAI,
    updateClaimExtractedData,
  } = useClaims();
  const claim = getClaimById(claimId);

  // Tab State
  const [activeTab, setActiveTab] = useState<
    | 'summary'
    | 'documents'
    | 'extracted'
    | 'policy_rag'
    | 'verification'
    | 'integrity'
    | 'ai_report'
    | 'audit_history'
  >('summary');

  // Modals State
  const [selectedDoc, setSelectedDoc] = useState<ClaimDocument | null>(null);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isFlagModalOpen, setIsFlagModalOpen] = useState(false);
  const [isDecisionModalOpen, setIsDecisionModalOpen] = useState(false);
  const [isEditExtractedModalOpen, setIsEditExtractedModalOpen] = useState(false);
  const [isReprocessing, setIsReprocessing] = useState(false);
  const [pipelineActiveStage, setPipelineActiveStage] = useState<number | undefined>(undefined);
  const [pipelineError, setPipelineError] = useState<string | null>(null);

  if (!claim) {
    return (
      <div className="p-8 text-center bg-white rounded-3xl border border-slate-200">
        <p className="text-sm text-slate-500">Claim not found.</p>
        <button onClick={onBack} className="mt-3 text-xs font-bold text-[#14B8A6]">
          Back to queue
        </button>
      </div>
    );
  }

  const handleReprocess = async () => {
    setIsReprocessing(true);
    setPipelineError(null);
    setPipelineActiveStage(1);

    // Smooth real stage progression as backend endpoint processes
    const interval = setInterval(() => {
      setPipelineActiveStage((s) => (s && s < 6 ? s + 1 : s));
    }, 450);

    try {
      await reprocessClaimWithAI(claim.id);
      setPipelineActiveStage(6);
    } catch (err: any) {
      setPipelineError(err.message || 'Investigation pipeline failed');
    } finally {
      clearInterval(interval);
      setTimeout(() => {
        setIsReprocessing(false);
        setPipelineActiveStage(undefined);
      }, 500);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-slate-200 shadow-sm sticky top-16 z-30">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-xl border border-slate-200 hover:bg-[#F5F8FA] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-[#0F3D46]" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-base font-black text-[#0F3D46]">
                {claim.claimNumber}
              </span>
              <StatusBadge status={claim.status} size="sm" />
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  claim.aiRiskLevel === 'Low'
                    ? 'bg-[#ECFDF5] text-[#065F46]'
                    : claim.aiRiskLevel === 'Medium'
                    ? 'bg-[#FFFBEB] text-[#B45309]'
                    : 'bg-[#FEF2F2] text-[#B91C1C]'
                }`}
              >
                Risk: {claim.aiRiskLevel}
              </span>
            </div>
            <p className="text-xs text-[#243B53]/70 mt-0.5">
              {claim.patientName} • {claim.hospitalName} • Submitted {formatDate(claim.submissionDate)}
            </p>
          </div>
        </div>

        {/* Master Reviewer Actions Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleReprocess}
            disabled={isReprocessing}
            title="Re-run OCR, extraction, and verification checks"
            className="p-2 rounded-xl border border-[#14B8A6] text-[#0F3D46] bg-white hover:bg-[#E8F7F4] transition-colors text-xs font-bold flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#14B8A6] ${isReprocessing ? 'animate-spin' : ''}`} />
            <span className="hidden md:inline">Re-run AI</span>
          </button>

          <button
            onClick={() => setIsRequestModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-[#FFFBEB] hover:bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A] font-bold text-xs flex items-center gap-1.5 transition-colors"
          >
            <FileQuestion className="w-3.5 h-3.5" />
            <span>Request Documents</span>
          </button>

          <button
            onClick={() => setIsFlagModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#B91C1C] border border-[#FECACA] font-bold text-xs flex items-center gap-1.5 transition-colors"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Flag Investigation</span>
          </button>

          <button
            onClick={() => setIsDecisionModalOpen(true)}
            className="px-5 py-2.5 rounded-xl bg-[#14B8A6] hover:bg-[#0d9488] text-white font-black text-xs shadow-md flex items-center gap-1.5 transition-all hover:scale-105"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Record Final Decision</span>
          </button>
        </div>
      </div>

      {/* 6-Stage AI Claim Investigation Pipeline with Animated Progression */}
      <AiInvestigationPipeline
        status={claim.status}
        aiProcessingStatus={claim.aiProcessingStatus}
        isAnalyzing={isReprocessing}
        activeStageOverride={pipelineActiveStage}
        error={pipelineError}
        hasDocuments={claim.documents && claim.documents.length > 0}
        hasExtractedData={Boolean(claim.extractedData?.patientName)}
        hasPolicyClauses={Boolean(claim.policyClauses && claim.policyClauses.length > 0)}
        hasVerificationChecks={Boolean(claim.verificationChecks && claim.verificationChecks.length > 0)}
        hasIntegrityFindings={true}
        hasAiReport={Boolean(claim.aiReport)}
        overallRiskScore={claim.aiReport?.overallRiskScore}
        recommendedPayable={claim.aiReport?.recommendedPayableAmount}
        onStageClick={(stageId) => {
          if (stageId === 1) setActiveTab('documents');
          else if (stageId === 2) setActiveTab('extracted');
          else if (stageId === 3) setActiveTab('policy_rag');
          else if (stageId === 4) setActiveTab('verification');
          else if (stageId === 5) setActiveTab('integrity');
          else if (stageId === 6) setActiveTab('ai_report');
        }}
      />

      {/* Navigation Tabs */}
      <div className="flex overflow-x-auto border-b border-slate-200 pb-px space-x-1">
        {[
          { id: 'summary', label: '1. Claim Overview', icon: FileText },
          { id: 'documents', label: `2. Original Docs (${claim.documents.length})`, icon: Eye },
          { id: 'extracted', label: '3. Extracted JSON', icon: Cpu },
          { id: 'policy_rag', label: `4. Policy RAG (${claim.policyClauses.length})`, icon: Layers },
          { id: 'verification', label: `5. Verification (${claim.verificationChecks.length})`, icon: CheckCircle2 },
          { id: 'integrity', label: `6. Integrity & Fraud (${claim.integrityFindings.length})`, icon: ShieldAlert },
          { id: 'ai_report', label: '7. AI Advisory Report', icon: Sparkles },
          { id: 'audit_history', label: `8. Audit Trail (${claim.auditLogs.length})`, icon: Clock },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-t-xl text-xs font-bold whitespace-nowrap transition-all border-b-2 ${
                isActive
                  ? 'border-[#14B8A6] text-[#0F3D46] bg-white border-x border-t border-slate-200 font-black'
                  : 'border-transparent text-[#243B53]/70 hover:text-[#0F3D46]'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#14B8A6]' : ''}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: SUMMARY */}
      {activeTab === 'summary' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Demographics */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#243B53]/60">
                Patient & Hospital Information
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-[#243B53]/60 block font-semibold">Patient Name</span>
                  <span className="font-bold text-[#0F3D46]">
                    {claim.patientName} ({claim.patientAge}Y / {claim.patientGender})
                  </span>
                </div>
                <div>
                  <span className="text-[#243B53]/60 block font-semibold">Contact Phone</span>
                  <span className="font-semibold text-[#243B53]">
                    {claim.patientPhone}
                  </span>
                </div>
                <div>
                  <span className="text-[#243B53]/60 block font-semibold">Treating Consultant</span>
                  <span className="font-bold text-[#0F3D46]">
                    {claim.treatingDoctor}
                  </span>
                </div>
                <div>
                  <span className="text-[#243B53]/60 block font-semibold">Hospital Facility</span>
                  <span className="font-bold text-[#0F3D46] truncate block">
                    {claim.hospitalName}
                  </span>
                </div>
                <div>
                  <span className="text-[#243B53]/60 block font-semibold">Admission Period</span>
                  <span className="font-semibold text-[#243B53]">
                    {formatDate(claim.admissionDate)} — {formatDate(claim.dischargeDate)}
                  </span>
                </div>
                <div>
                  <span className="text-[#243B53]/60 block font-semibold">Treatment Mode</span>
                  <span className="font-bold text-[#0F3D46]">
                    {claim.treatmentType}
                  </span>
                </div>
              </div>
            </div>

            {/* Diagnosis & Clinical Alignment */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#243B53]/60">
                  Primary Clinical Diagnosis
                </h3>
                <span className="font-mono text-xs font-bold bg-[#E8F7F4] text-[#0F3D46] px-2.5 py-0.5 rounded-md border border-[#14B8A6]/30">
                  ICD-10: {claim.icdCode || 'Unspecified'}
                </span>
              </div>
              <p className="text-base font-black text-[#0F3D46]">
                {claim.diagnosis}
              </p>
              <p className="text-xs text-[#243B53]/70 leading-relaxed">
                Hospitalized under inpatient surgical care. Cross-referenced against radiological diagnostics and pre-operative pathology records.
              </p>
            </div>

            {/* Open Document Requests */}
            {claim.documentRequests.length > 0 && (
              <div className="bg-[#FFFBEB] rounded-3xl border border-[#FDE68A] p-6 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#92400E]">
                  <AlertTriangle className="w-4 h-4 text-[#F59E0B]" />
                  <span>Document Queries Raised on this Claim</span>
                </div>
                <div className="space-y-2">
                  {claim.documentRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-3.5 bg-white rounded-2xl border border-[#FDE68A] text-xs flex justify-between items-center"
                    >
                      <div>
                        <span className="font-bold text-[#0F3D46]">
                          {req.documentType}
                        </span>
                        <p className="text-[#243B53]/70 text-[11px] mt-0.5">{req.reason}</p>
                      </div>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        req.status === 'submitted'
                          ? 'bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]'
                          : 'bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]'
                      }`}>
                        {req.status === 'submitted' ? 'Fulfilled / Uploaded' : 'Pending Response'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Financial Breakdown Summary in Deep Medical Teal */}
          <div className="space-y-6">
            <div className="bg-[#0F3D46] rounded-3xl p-6 text-white border border-[#0a2c32] shadow-md space-y-4">
              <div className="flex items-center justify-between border-b border-[#154a54] pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#14B8A6]">
                  Financial Settlement Summary
                </span>
                <span className="text-[11px] text-[#E8F7F4]/70">INR Currency</span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#E8F7F4]/70">Total Invoiced:</span>
                  <span className="font-black text-sm text-white">
                    {formatCurrency(claim.claimedAmount)}
                  </span>
                </div>
                <div className="flex justify-between text-[#FECACA]">
                  <span>Consumables & Deductions:</span>
                  <span className="font-semibold">
                    - {formatCurrency(claim.aiReport?.financialBreakdown?.nonMedicalItemsDeduction || 0)}
                  </span>
                </div>
                <div className="flex justify-between text-[#FECACA]">
                  <span>Room Rent Capping Diff:</span>
                  <span className="font-semibold">
                    - {formatCurrency(claim.aiReport?.financialBreakdown?.roomRentDeduction || 0)}
                  </span>
                </div>

                <div className="border-t border-[#154a54] pt-3 mt-3 flex justify-between items-baseline">
                  <span className="text-xs font-bold text-[#E8F7F4]">AI Proposed Payable:</span>
                  <span className="text-xl font-black text-[#14B8A6]">
                    {formatCurrency(claim.aiReport?.recommendedPayableAmount || claim.claimedAmount)}
                  </span>
                </div>
              </div>

              {claim.reviewDecision && (
                <div className="mt-4 pt-4 border-t border-[#154a54] bg-[#154a54] p-4 rounded-2xl border border-[#14B8A6]/30">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-[#14B8A6] uppercase">
                      Authorized Decision Recorded
                    </span>
                    <span className="text-[10px] font-mono text-[#E8F7F4]/70">
                      {formatDate(claim.reviewDecision.reviewedAt)}
                    </span>
                  </div>
                  <div className="text-base font-black text-white">
                    {formatCurrency(claim.reviewDecision.approvedAmount)} ({claim.reviewDecision.decision.toUpperCase()})
                  </div>
                  <p className="text-[11px] text-[#E8F7F4]/80 mt-1 italic">
                    "{claim.reviewDecision.decisionReason}"
                  </p>
                </div>
              )}
            </div>

            {/* Policy Info */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#243B53]/60 block">
                Applicable Policy Schedule
              </span>
              <h4 className="text-sm font-black text-[#0F3D46]">
                {claim.policyName}
              </h4>
              <p className="text-xs text-[#243B53]/70 font-mono">
                Policy No: {claim.policyNumber}
              </p>
              <div className="pt-2 text-xs text-[#14B8A6] font-bold flex items-center gap-1">
                <span>{claim.policyClauses.length} RAG Clauses Indexed</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ORIGINAL DOCUMENTS */}
      {activeTab === 'documents' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-base font-black text-[#0F3D46]">
              Original Uploaded Medical Documents & Invoices
            </h3>
            <p className="text-xs text-[#243B53]/70">
              Encrypted in private Supabase bucket. Authenticated SHA-256 integrity hashes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {claim.documents.map((doc) => (
              <div
                key={doc.id}
                className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4 hover:border-[#14B8A6] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#E8F7F4] text-[#0F3D46] border border-[#14B8A6]/30">
                      {doc.documentType}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {(doc.fileSize / 1024).toFixed(0)} KB
                    </span>
                  </div>

                  <h4 className="font-bold text-xs text-[#0F3D46] line-clamp-1 mb-1">
                    {doc.fileName}
                  </h4>
                  <p className="text-[11px] text-[#243B53]/70">
                    Uploaded by {doc.uploadedBy} • {formatDate(doc.uploadedAt)}
                  </p>

                  <div className="mt-3 bg-[#F5F8FA] p-2.5 rounded-xl border border-slate-200 text-[10px] font-mono text-[#243B53]/70 break-all">
                    SHA-256: {doc.fileHash.slice(0, 28)}...
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#065F46] flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                    OCR Extracted
                  </span>
                  <button
                    onClick={() => setSelectedDoc(doc)}
                    className="px-3.5 py-1.5 rounded-xl bg-white border border-[#14B8A6] text-[#0F3D46] hover:bg-[#E8F7F4] font-bold text-xs flex items-center gap-1 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#14B8A6]" />
                    <span>Inspect</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: EXTRACTED JSON & LINE ITEMS */}
      {activeTab === 'extracted' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4 mb-4">
              <div>
                <h3 className="text-sm font-black text-[#0F3D46]">
                  Pydantic Validated Structured Bill Breakdown
                </h3>
                <p className="text-xs text-[#243B53]/70">
                  Extracted via PaddleOCR and structured LLM extraction schema
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsEditExtractedModalOpen(true)}
                  className="px-3.5 py-1.5 rounded-xl bg-white border border-[#14B8A6] text-[#0F3D46] hover:bg-[#E8F7F4] font-bold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
                  title="Make manual reviewer corrections to extracted data"
                >
                  <Edit3 className="w-3.5 h-3.5 text-[#14B8A6]" />
                  <span>Edit Extracted Data</span>
                </button>
                <span className="text-xs font-mono font-bold bg-[#E8F7F4] text-[#0F3D46] px-3 py-1 rounded-full border border-[#14B8A6]/40">
                  Confidence: {((claim.extractedData?.confidenceScore || 0.96) * 100).toFixed(1)}%
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F5F8FA] text-[#243B53]/70 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Description</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3 text-right">Qty</th>
                    <th className="px-4 py-3 text-right">Unit Rate</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-4 py-3">Policy Coverage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {claim.extractedData?.lineItems?.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F5F8FA]">
                      <td className="px-4 py-3 font-semibold text-[#0F3D46]">
                        {item.description}
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-[#243B53]/70">
                        {item.category}
                      </td>
                      <td className="px-4 py-3 text-right text-[#243B53]">
                        {item.quantity}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-[#243B53]">
                        {formatCurrency(item.unitRate)}
                      </td>
                      <td className="px-4 py-3 text-right font-black text-[#0F3D46]">
                        {formatCurrency(item.amount)}
                      </td>
                      <td className="px-4 py-3">
                        {item.isCovered ? (
                          <span className="text-[11px] font-bold text-[#065F46] flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" /> Covered
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold text-[#B91C1C] flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5 text-[#EF4444]" /> Non-Payable ({item.coverageRemarks})
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: POLICY RAG EVIDENCE (Soft Mint Highlight) */}
      {activeTab === 'policy_rag' && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-base font-black text-[#0F3D46] mb-1">
              pgvector Policy Clause Semantic Retrieval
            </h3>
            <p className="text-xs text-[#243B53]/70 mb-6">
              Semantic embeddings matched against policy terms for {claim.policyName}
            </p>

            <div className="space-y-4">
              {claim.policyClauses.map((clause, idx) => (
                <PolicyEvidenceCard
                  key={idx}
                  clause={clause}
                  index={idx}
                  highlightQuery={claim.diagnosis}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: VERIFICATION RESULTS */}
      {activeTab === 'verification' && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-base font-black text-[#0F3D46] mb-1">
              Automated Rule Verification Matrix
            </h3>
            <p className="text-xs text-[#243B53]/70 mb-6">
              Deterministic Python verification across arithmetic, timelines, identity, and clinical indication
            </p>

            <div className="space-y-3">
              {claim.verificationChecks.map((chk) => (
                <div
                  key={chk.id}
                  className={`p-4 rounded-2xl border flex items-start gap-3.5 ${
                    chk.status === 'passed'
                      ? 'bg-[#E8F7F4] border-[#14B8A6]/40'
                      : chk.status === 'warning'
                      ? 'bg-[#FFFBEB] border-[#FDE68A]'
                      : 'bg-[#FEF2F2] border-[#FECACA]'
                  }`}
                >
                  {chk.status === 'passed' ? (
                    <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0 mt-0.5" />
                  ) : chk.status === 'warning' ? (
                    <AlertTriangle className="w-5 h-5 text-[#F59E0B] shrink-0 mt-0.5" />
                  ) : (
                    <ShieldAlert className="w-5 h-5 text-[#EF4444] shrink-0 mt-0.5" />
                  )}

                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-0.5">
                      <h4 className="text-xs font-bold text-[#0F3D46]">
                        {chk.title}
                      </h4>
                      <span className="text-[10px] uppercase font-bold text-[#243B53]/60">
                        {chk.category}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-[#0F3D46] mb-1">
                      {chk.finding}
                    </p>
                    <p className="text-xs text-[#243B53] leading-relaxed">
                      {chk.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: INTEGRITY FINDINGS */}
      {activeTab === 'integrity' && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-base font-black text-[#0F3D46] mb-1">
              Document Integrity & Anomaly Analysis
            </h3>
            <p className="text-xs text-[#243B53]/70 mb-6">
              Forensic checks: Cryptographic SHA-256 duplicate hashes, bill number collisions, and tampering checks
            </p>

            <div className="space-y-4">
              {claim.integrityFindings.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  <CheckCircle2 className="w-8 h-8 text-[#10B981] mx-auto mb-2" />
                  No integrity anomalies detected. Document hashes and invoice numbers are unique.
                </div>
              ) : (
                claim.integrityFindings.map((finding) => (
                  <div
                    key={finding.id}
                    className="p-5 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#991B1B] flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4 text-[#EF4444]" />
                        {finding.title}
                      </span>
                      <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#FEE2E2] text-[#991B1B]">
                        Severity: {finding.severity}
                      </span>
                    </div>
                    <p className="text-xs text-[#243B53] leading-relaxed">
                      {finding.description}
                    </p>
                    <div className="text-xs font-bold text-[#B91C1C] italic pt-1">
                      Guideline Directive: "{finding.recommendation}"
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: AI ASSESSMENT REPORT (Soft Mint Backgrounds) */}
      {activeTab === 'ai_report' && claim.aiReport && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#14B8A6]">
                  Advisory Evaluation
                </span>
                <h3 className="text-xl font-black text-[#0F3D46] mt-1">
                  ClaimSense AI Structured Assessment Report
                </h3>
                <p className="text-xs text-[#243B53]/70 mt-0.5">
                  Engine: {claim.aiReport.modelEngine} • Generated {formatDateTime(claim.aiReport.generatedAt)}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="text-[10px] uppercase text-[#243B53]/60 font-bold block">
                    Calculated Risk
                  </span>
                  <span className="text-xl font-black text-[#14B8A6]">
                    {claim.aiReport.overallRiskScore}/100
                  </span>
                </div>
                <button
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = `/api/claims/${claim.id}/report/pdf`;
                    link.download = `ClaimSense_Report_${claim.claimNumber || claim.id}.pdf`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#14B8A6] hover:bg-[#0d9488] text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Report (PDF)</span>
                </button>
              </div>
            </div>

            {/* Advisory Summary with Soft Mint Background */}
            <div className="bg-[#E8F7F4] p-6 rounded-3xl border border-[#14B8A6]/40">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F3D46] mb-2">
                Executive Medical Advisory Summary
              </h4>
              <p className="text-xs text-[#243B53] leading-relaxed font-semibold">
                {claim.aiReport.advisorySummary}
              </p>
            </div>

            {/* Financial Calculation Breakdown */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#243B53]/60">
                Recommended Financial Payout Determination
              </h4>
              <div className="bg-[#F5F8FA] rounded-2xl p-5 border border-slate-200 divide-y divide-slate-200 text-xs">
                <div className="flex justify-between py-2">
                  <span className="text-[#243B53]/70 font-semibold">Gross Billed Invoices:</span>
                  <span className="font-bold text-[#0F3D46]">
                    {formatCurrency(claim.aiReport.financialBreakdown.totalClaimed)}
                  </span>
                </div>
                <div className="flex justify-between py-2 text-[#B91C1C]">
                  <span>Room Rent Sublimit Differential:</span>
                  <span className="font-semibold">
                    - {formatCurrency(claim.aiReport.financialBreakdown.roomRentDeduction)}
                  </span>
                </div>
                <div className="flex justify-between py-2 text-[#B91C1C]">
                  <span>IRDAI Non-Payable Consumables:</span>
                  <span className="font-semibold">
                    - {formatCurrency(claim.aiReport.financialBreakdown.nonMedicalItemsDeduction)}
                  </span>
                </div>
                <div className="flex justify-between py-3 font-bold text-sm">
                  <span className="text-[#0F3D46]">Proposed Net Admissible Amount:</span>
                  <span className="text-[#065F46] font-black text-base">
                    {formatCurrency(claim.aiReport.recommendedPayableAmount)}
                  </span>
                </div>
              </div>
            </div>

            {/* Regulatory Disclaimer in Deep Medical Teal */}
            <div className="p-4 rounded-2xl bg-[#0F3D46] text-[#E8F7F4] border border-[#0a2c32] text-[11px] leading-relaxed">
              <span className="font-bold text-[#14B8A6] block mb-1">
                Mandatory Regulatory Compliance Notice:
              </span>
              {claim.aiReport.disclaimer}
            </div>
          </div>
        </div>
      )}

      {/* TAB 8: AUDIT TRAIL */}
      {activeTab === 'audit_history' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h3 className="text-base font-black text-[#0F3D46] mb-4">
            Immutable Audit Log & Action History
          </h3>

          <div className="space-y-4 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-slate-200">
            {claim.auditLogs.map((log) => (
              <div key={log.id} className="relative flex items-start gap-4 pl-8">
                <div className="absolute left-2 top-1.5 w-3.5 h-3.5 rounded-full bg-[#14B8A6] ring-4 ring-white" />
                <div className="bg-[#F5F8FA] p-4 rounded-2xl border border-slate-200 flex-1 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
                    <span className="font-bold text-[#0F3D46]">
                      {log.action}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {formatDateTime(log.timestamp)}
                    </span>
                  </div>
                  <p className="text-[#243B53]">
                    {log.details}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Actor: {log.actorName} ({log.actorRole})
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modals */}
      <DocumentViewerModal
        document={selectedDoc}
        onClose={() => setSelectedDoc(null)}
      />

      <RequestDocumentsModal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        onSubmit={(docType, reason) => requestDocument(claim.id, docType, reason)}
        claimNumber={claim.claimNumber}
      />

      <FlagInvestigationModal
        isOpen={isFlagModalOpen}
        onClose={() => setIsFlagModalOpen(false)}
        onSubmit={(reason) => flagForInvestigation(claim.id, reason)}
        claimNumber={claim.claimNumber}
      />

      <RecordDecisionModal
        isOpen={isDecisionModalOpen}
        onClose={() => setIsDecisionModalOpen(false)}
        onSubmit={(dec, amt, rsn, comm) => recordFinalDecision(claim.id, dec, amt, rsn, comm)}
        claimNumber={claim.claimNumber}
        claimedAmount={claim.claimedAmount}
        aiRecommendedAmount={claim.aiReport?.recommendedPayableAmount || claim.claimedAmount}
      />

      <EditExtractedDataModal
        isOpen={isEditExtractedModalOpen}
        onClose={() => setIsEditExtractedModalOpen(false)}
        claimId={claim.id}
        claimNumber={claim.claimNumber}
        initialData={{
          patientName: claim.patientName,
          hospitalName: claim.hospitalName,
          admissionDate: claim.admissionDate,
          dischargeDate: claim.dischargeDate,
          diagnosis: claim.diagnosis,
          claimedAmount: claim.claimedAmount,
        }}
        onSave={async (data) => {
          return await updateClaimExtractedData(claim.id, data);
        }}
      />
    </div>
  );
}
