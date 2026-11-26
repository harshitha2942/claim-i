'use client';

import React from 'react';
import {
  FileText,
  Cpu,
  Layers,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  Clock,
  ArrowRight
} from 'lucide-react';

export interface InvestigationStage {
  id: number;
  name: string;
  shortDesc: string;
  icon: React.ElementType;
  badge?: string;
}

export const PIPELINE_STAGES: InvestigationStage[] = [
  {
    id: 1,
    name: 'Document Processing',
    shortDesc: 'PaddleOCR & PyMuPDF extraction',
    icon: FileText,
  },
  {
    id: 2,
    name: 'Information Extraction',
    shortDesc: 'Pydantic entity & invoice items',
    icon: Cpu,
  },
  {
    id: 3,
    name: 'Policy Retrieval',
    shortDesc: 'pgvector 1536-dim clause match',
    icon: Layers,
  },
  {
    id: 4,
    name: 'Rule Verification',
    shortDesc: 'Arithmetic, sublimits & caps',
    icon: CheckCircle2,
  },
  {
    id: 5,
    name: 'Cross-Document Analysis',
    shortDesc: 'Demographics & date consistency',
    icon: ShieldCheck,
  },
  {
    id: 6,
    name: 'Assessment Generation',
    shortDesc: 'Payable determination & risk score',
    icon: Sparkles,
  },
];

interface AiInvestigationPipelineProps {
  status: string;
  aiProcessingStatus?: string;
  isAnalyzing?: boolean;
  activeStageOverride?: number; // 1 to 6
  error?: string | null;
  hasDocuments?: boolean;
  hasExtractedData?: boolean;
  hasPolicyClauses?: boolean;
  hasVerificationChecks?: boolean;
  hasIntegrityFindings?: boolean;
  hasAiReport?: boolean;
  overallRiskScore?: number;
  recommendedPayable?: number;
  onStageClick?: (stageId: number) => void;
  compact?: boolean;
}

export function AiInvestigationPipeline({
  status,
  aiProcessingStatus,
  isAnalyzing = false,
  activeStageOverride,
  error = null,
  hasDocuments = true,
  hasExtractedData = true,
  hasPolicyClauses = true,
  hasVerificationChecks = true,
  hasIntegrityFindings = true,
  hasAiReport = true,
  overallRiskScore,
  recommendedPayable,
  onStageClick,
  compact = false,
}: AiInvestigationPipelineProps) {
  // Determine real stage index based on actual claim data availability
  const getStageState = (stageId: number): 'completed' | 'active' | 'pending' | 'failed' => {
    if (error && activeStageOverride === stageId) {
      return 'failed';
    }

    if (isAnalyzing) {
      const activeStage = activeStageOverride || 1;
      if (stageId < activeStage) return 'completed';
      if (stageId === activeStage) return 'active';
      return 'pending';
    }

    // Determine completion based on real backend data
    const isReportReady = hasAiReport || aiProcessingStatus === 'Completed';

    if (isReportReady) {
      return 'completed';
    }

    // If currently processing without live override
    if (aiProcessingStatus === 'Processing' || aiProcessingStatus === 'In Progress' || status === 'verifying') {
      if (stageId === 1) return hasDocuments ? 'completed' : 'active';
      if (stageId === 2) return hasExtractedData ? 'completed' : 'active';
      if (stageId === 3) return hasPolicyClauses ? 'completed' : 'active';
      if (stageId === 4) return hasVerificationChecks ? 'completed' : 'active';
      if (stageId === 5) return hasIntegrityFindings ? 'completed' : 'active';
      if (stageId === 6) return hasAiReport ? 'completed' : 'active';
    }

    // Default: Check individual actual data existence
    switch (stageId) {
      case 1:
        return hasDocuments ? 'completed' : 'pending';
      case 2:
        return hasExtractedData ? 'completed' : 'pending';
      case 3:
        return hasPolicyClauses ? 'completed' : 'pending';
      case 4:
        return hasVerificationChecks ? 'completed' : 'pending';
      case 5:
        return hasIntegrityFindings ? 'completed' : 'pending';
      case 6:
        return hasAiReport ? 'completed' : 'pending';
      default:
        return 'pending';
    }
  };

  const completedCount = PIPELINE_STAGES.filter((s) => getStageState(s.id) === 'completed').length;
  const isPipelineComplete = completedCount === PIPELINE_STAGES.length && !isAnalyzing;

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">
      {/* Header with Enterprise Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#E8F7F4] text-[#0F3D46] border border-[#14B8A6]/30">
            <Sparkles className="w-5 h-5 text-[#14B8A6]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-black text-sm text-[#0F3D46]">
                AI Claim Investigation Pipeline
              </h3>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#F5F8FA] text-[#243B53]/70 border border-slate-200">
                6-Stage Automated Adjudication
              </span>
            </div>
            <p className="text-xs text-[#243B53]/70 mt-0.5">
              Deterministic verification and semantic pgvector policy reasoning
            </p>
          </div>
        </div>

        {/* Live Status Indicator Pill */}
        <div className="flex items-center gap-2">
          {isAnalyzing ? (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#E8F7F4] border border-[#14B8A6]/40 text-[#0F3D46] text-xs font-bold shadow-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-radar-beacon absolute inline-flex h-full w-full rounded-full bg-[#14B8A6]"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#14B8A6]"></span>
              </span>
              <span>Investigation In Progress...</span>
            </div>
          ) : error ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-xs font-bold">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Investigation Flagged</span>
            </div>
          ) : isPipelineComplete ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981] animate-checkmark-pop" />
              <span>All 6 Stages Verified</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F5F8FA] border border-slate-200 text-[#243B53]/70 text-xs font-semibold">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{completedCount} of 6 Stages Ready</span>
            </div>
          )}
        </div>
      </div>

      {/* Error Alert Display */}
      {error && (
        <div className="p-4 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] flex items-start gap-3 text-xs text-[#B91C1C]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Investigation Interrupted:</span> {error}
            <p className="text-[#243B53]/70 mt-0.5">Please check source documents or retry verification.</p>
          </div>
        </div>
      )}

      {/* Animated Pipeline Stage Grid with Connected Track */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3 relative">
        {PIPELINE_STAGES.map((stage, idx) => {
          const state = getStageState(stage.id);
          const Icon = stage.icon;

          return (
            <div
              key={stage.id}
              onClick={() => onStageClick && onStageClick(stage.id)}
              className={`relative p-4 rounded-2xl border transition-all select-none ${
                onStageClick ? 'cursor-pointer hover:border-[#14B8A6]' : ''
              } ${
                state === 'completed'
                  ? 'bg-[#E8F7F4]/60 border-[#14B8A6]/40 shadow-xs'
                  : state === 'active'
                  ? 'bg-white border-[#14B8A6] shadow-md animate-pipeline-active'
                  : state === 'failed'
                  ? 'bg-[#FEF2F2] border-[#EF4444]'
                  : 'bg-[#F5F8FA] border-slate-200/80 opacity-70'
              }`}
            >
              {/* Connector line to next stage (visible on desktop) */}
              {idx < PIPELINE_STAGES.length - 1 && (
                <div className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 z-10 pointer-events-none">
                  <div
                    className={`w-3 h-0.5 transition-all ${
                      state === 'completed'
                        ? 'bg-[#14B8A6]'
                        : state === 'active'
                        ? 'connector-active-flow'
                        : 'bg-slate-200'
                    }`}
                  />
                </div>
              )}

              {/* Stage Top Header: Icon + State Badge */}
              <div className="flex items-center justify-between mb-2.5">
                <div
                  className={`p-2 rounded-xl transition-colors ${
                    state === 'completed'
                      ? 'bg-[#14B8A6] text-white shadow-xs'
                      : state === 'active'
                      ? 'bg-[#0F3D46] text-[#14B8A6]'
                      : state === 'failed'
                      ? 'bg-[#EF4444] text-white'
                      : 'bg-white text-slate-400 border border-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>

                {/* State Indicator */}
                {state === 'completed' && (
                  <CheckCircle2 className="w-4 h-4 text-[#10B981] animate-checkmark-pop" />
                )}
                {state === 'active' && (
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-radar-beacon absolute inline-flex h-full w-full rounded-full bg-[#14B8A6] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#14B8A6]"></span>
                  </span>
                )}
                {state === 'failed' && (
                  <AlertCircle className="w-4 h-4 text-[#EF4444]" />
                )}
                {state === 'pending' && (
                  <span className="w-2 h-2 rounded-full bg-slate-300" />
                )}
              </div>

              {/* Stage Title and Subtext */}
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-bold text-[#243B53]/50 block">
                  Stage {stage.id}
                </span>
                <h4
                  className={`text-xs font-black line-clamp-1 ${
                    state === 'active'
                      ? 'text-[#0F3D46]'
                      : state === 'completed'
                      ? 'text-[#0F3D46]'
                      : state === 'failed'
                      ? 'text-[#B91C1C]'
                      : 'text-[#243B53]/60'
                  }`}
                >
                  {stage.name}
                </h4>
                <p className="text-[11px] text-[#243B53]/70 line-clamp-2 leading-tight">
                  {stage.shortDesc}
                </p>
              </div>

              {/* State Status Tag */}
              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
                <span
                  className={`text-[9px] font-bold uppercase tracking-wider ${
                    state === 'completed'
                      ? 'text-[#065F46]'
                      : state === 'active'
                      ? 'text-[#14B8A6] animate-pulse'
                      : state === 'failed'
                      ? 'text-[#B91C1C]'
                      : 'text-slate-400'
                  }`}
                >
                  {state === 'completed'
                    ? 'Verified'
                    : state === 'active'
                    ? 'Executing...'
                    : state === 'failed'
                    ? 'Failed'
                    : 'Pending'}
                </span>

                <span className="text-[9px] font-mono text-slate-400">
                  {stage.id}/6
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Smooth Assessment Reveal when All Stages are Completed */}
      {isPipelineComplete && hasAiReport && (
        <div className="animate-assessment-reveal pt-2">
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#E8F7F4] via-white to-[#E8F7F4] border border-[#14B8A6]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[#0F3D46] text-[#14B8A6]">
                <ShieldCheck className="w-5 h-5 text-[#14B8A6]" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#14B8A6] block">
                  Assessment Generation Complete
                </span>
                <p className="text-xs font-black text-[#0F3D46]">
                  Adjudication facts, deductions, and risk score synthesized with 100% policy grounding
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs font-bold text-[#0F3D46] shrink-0">
              {overallRiskScore !== undefined && (
                <div className="bg-white px-3 py-1.5 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-[#243B53]/60 block font-normal">Risk Score</span>
                  <span className="font-mono font-black text-[#14B8A6]">{overallRiskScore}/100</span>
                </div>
              )}
              {recommendedPayable !== undefined && (
                <div className="bg-white px-3 py-1.5 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-[#243B53]/60 block font-normal">Recommended Payable</span>
                  <span className="font-mono font-black text-[#065F46]">
                    ₹{recommendedPayable.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
