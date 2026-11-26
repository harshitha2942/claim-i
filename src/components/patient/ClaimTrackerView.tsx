'use client';

import React, { useState } from 'react';
import { useClaims } from '@/context/ClaimsContext';
import { StatusBadge } from '../common/StatusBadge';
import { DocumentViewerModal } from '../common/DocumentViewerModal';
import { AiInvestigationPipeline } from '../claims/AiInvestigationPipeline';
import { ClaimDocument } from '@/types/claim';
import {
  FileText,
  Clock,
  CheckCircle2,
  ArrowLeft,
  UploadCloud,
  ShieldCheck,
  Building2,
  User,
  Calendar,
  Sparkles,
  Info,
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';

interface ClaimTrackerViewProps {
  claimId: string;
  onBack: () => void;
}

export function ClaimTrackerView({ claimId, onBack }: ClaimTrackerViewProps) {
  const { getClaimById, uploadRequestedDocument } = useClaims();
  const claim = getClaimById(claimId);

  const [selectedDoc, setSelectedDoc] = useState<ClaimDocument | null>(null);
  const [activeReqId, setActiveReqId] = useState<string | null>(null);
  const [responseFile, setResponseFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  if (!claim) {
    return (
      <div className="p-8 text-center bg-white rounded-3xl border border-slate-200">
        <p className="text-sm text-slate-500">Claim not found.</p>
        <button onClick={onBack} className="mt-3 text-xs font-bold text-[#14B8A6]">
          Back to claims
        </button>
      </div>
    );
  }

  // Determine active stepper stage
  const getStageIndex = () => {
    if (['approved', 'partially_approved', 'rejected'].includes(claim.status)) return 5;
    if (claim.status === 'documents_missing') return 4;
    if (claim.status === 'ready_for_review') return 4;
    if (claim.status === 'verifying') return 3;
    if (['ocr_processing', 'extracted'].includes(claim.status)) return 2;
    return 1;
  };

  const currentStage = getStageIndex();

  const handleUploadResponse = async (requestId: string) => {
    if (!responseFile) {
      alert('Please select a file to upload.');
      return;
    }
    setIsUploading(true);
    await uploadRequestedDocument(claim.id, requestId, responseFile);
    setIsUploading(false);
    setActiveReqId(null);
    setResponseFile(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-bold text-[#243B53] hover:text-[#0F3D46]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Claims</span>
        </button>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold text-[#243B53]/60">Claim ID:</span>
          <span className="font-mono text-xs font-black text-[#0F3D46] bg-[#E8F7F4] border border-[#14B8A6]/30 px-3 py-1 rounded-lg">
            {claim.claimNumber}
          </span>
          <StatusBadge status={claim.status} size="sm" />
        </div>
      </div>

      {/* Claim Overview Header */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div>
            <h1 className="text-xl font-black text-[#0F3D46]">
              {claim.diagnosis}
            </h1>
            <p className="text-xs text-[#243B53]/70 mt-1 flex flex-wrap items-center gap-3">
              <span>{claim.hospitalName}</span>
              <span>•</span>
              <span>Doctor: {claim.treatingDoctor}</span>
              <span>•</span>
              <span>Admitted: {formatDate(claim.admissionDate)} - Discharged: {formatDate(claim.dischargeDate)}</span>
            </p>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-[#243B53]/60 block">
                Total Invoiced
              </span>
              <span className="text-2xl font-black text-[#0F3D46]">
                {formatCurrency(claim.claimedAmount)}
              </span>
            </div>

            {claim.reviewDecision && (
              <div className="pl-6 border-l border-slate-200 text-right">
                <span className="text-[10px] uppercase font-bold text-[#065F46] block">
                  Payable Approved
                </span>
                <span className="text-2xl font-black text-[#065F46]">
                  {formatCurrency(claim.reviewDecision.approvedAmount)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Animated AI Claim Investigation Pipeline */}
        <div className="pt-6">
          <AiInvestigationPipeline
            status={claim.status}
            aiProcessingStatus={claim.aiProcessingStatus}
            hasDocuments={claim.documents && claim.documents.length > 0}
            hasExtractedData={Boolean(claim.extractedData?.patientName)}
            hasPolicyClauses={Boolean(claim.policyClauses && claim.policyClauses.length > 0)}
            hasVerificationChecks={Boolean(claim.verificationChecks && claim.verificationChecks.length > 0)}
            hasIntegrityFindings={true}
            hasAiReport={Boolean(claim.aiReport)}
            overallRiskScore={claim.aiReport?.overallRiskScore}
            recommendedPayable={claim.aiReport?.recommendedPayableAmount}
          />
        </div>
      </div>

      {/* Attached Documents List */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        <h3 className="text-sm font-black text-[#0F3D46] mb-4">
          Hospital Documentation & Records ({claim.documents.length})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {claim.documents.map((doc) => (
            <div
              key={doc.id}
              onClick={() => setSelectedDoc(doc)}
              className="p-4 rounded-2xl border border-slate-200 bg-[#F5F8FA] hover:bg-[#E8F7F4] hover:border-[#14B8A6]/40 cursor-pointer transition-all flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-white text-[#14B8A6] shadow-xs">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#0F3D46] truncate max-w-[160px]">
                    {doc.fileName}
                  </p>
                  <p className="text-[11px] text-[#243B53]/70">{doc.documentType}</p>
                </div>
              </div>
              <span className="text-[10px] font-bold text-[#14B8A6]">View →</span>
            </div>
          ))}
        </div>
      </div>

      {/* Document Viewer Modal */}
      <DocumentViewerModal
        document={selectedDoc}
        onClose={() => setSelectedDoc(null)}
      />
    </div>
  );
}
