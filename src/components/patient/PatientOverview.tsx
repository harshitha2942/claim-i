'use client';

import React from 'react';
import { useClaims } from '@/context/ClaimsContext';
import { useAuth } from '@/context/AuthContext';
import { MetricCard } from '../common/MetricCard';
import { StatusBadge } from '../common/StatusBadge';
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  Upload,
  ArrowRight,
  TrendingUp,
  FileCheck2,
  Sparkles,
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';

interface PatientOverviewProps {
  onNavigate: (tab: string, claimId?: string) => void;
}

export function PatientOverview({ onNavigate }: PatientOverviewProps) {
  const { claims } = useClaims();
  const { user } = useAuth();

  // Filter claims for patient
  const patientClaims = claims.filter(
    (c) => c.patientId === user?.id || c.patientName.toLowerCase().includes('aarav') || c.submittedByRole === 'customer'
  );

  const totalClaimed = patientClaims.reduce((acc, c) => acc + c.claimedAmount, 0);
  const pendingClaims = patientClaims.filter((c) =>
    ['submitted', 'Submitted', 'ocr_processing', 'extracted', 'verifying', 'ready_for_review', 'documents_missing', 'under_officer_review', 'Under Officer Review'].includes(c.status)
  ).length;
  const approvedClaims = patientClaims.filter((c) =>
    ['approved', 'Approved', 'partially_approved', 'approved_by_reviewer'].includes(c.status)
  ).length;
  const openDocRequests = patientClaims.flatMap((c) => c.documentRequests).filter((r) => r.status === 'pending');

  return (
    <div className="space-y-6">
      {/* Welcome & Quick Action Header */}
      <div className="bg-[#0F3D46] rounded-3xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-[#14B8A6]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#154a54] border border-[#14B8A6]/40 text-[#E8F7F4] text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5 text-[#14B8A6]" />
              <span>Active Policy: {user?.policyNumber || 'STAR-COMP-2024-88912'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Welcome back, {user?.name || 'Aarav Sharma'}
            </h1>
            <p className="text-[#E8F7F4]/80 text-xs sm:text-sm mt-1 max-w-xl">
              Track your healthcare claims, upload medical invoices, and view AI verification progress in real-time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('submit')}
              className="px-5 py-3 rounded-xl bg-[#14B8A6] hover:bg-[#0d9488] text-white font-bold text-xs sm:text-sm shadow-md flex items-center gap-2 transition-all hover:scale-105"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Submit New Claim</span>
            </button>
            <button
              onClick={() => onNavigate('upload')}
              className="px-4 py-3 rounded-xl bg-white border border-[#14B8A6] hover:bg-[#E8F7F4] text-[#0F3D46] font-bold text-xs sm:text-sm flex items-center gap-2 transition-all"
            >
              <Upload className="w-4 h-4 text-[#14B8A6]" />
              <span>Upload Document</span>
            </button>
          </div>
        </div>
      </div>

      {/* Document Requests Alert Banner */}
      {openDocRequests.length > 0 && (
        <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#FEF3C7] text-[#B45309] rounded-xl shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-[#92400E]">
                Action Required: {openDocRequests.length} Document Request Pending
              </p>
              <p className="text-xs text-[#B45309]">
                The insurance reviewer requested additional documentation for claim {openDocRequests[0].claimId}.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('upload')}
            className="px-4 py-2 rounded-xl bg-[#F59E0B] hover:bg-[#d97706] text-white font-bold text-xs shrink-0 shadow-sm transition-colors"
          >
            Upload Now
          </button>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Claims Filed"
          value={patientClaims.length}
          subtitle="All historical submissions"
          icon={FileText}
          colorScheme="teal"
        />
        <MetricCard
          title="Total Incurred Amount"
          value={formatCurrency(totalClaimed)}
          subtitle="Gross medical invoices"
          icon={TrendingUp}
          colorScheme="blue"
        />
        <MetricCard
          title="In Adjudication"
          value={pendingClaims}
          subtitle="AI & reviewer queue"
          icon={Clock}
          colorScheme="amber"
        />
        <MetricCard
          title="Settled / Approved"
          value={approvedClaims}
          subtitle="Decisions recorded"
          icon={CheckCircle2}
          colorScheme="emerald"
        />
      </div>

      {/* Recent Claims Section */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-black text-[#0F3D46]">
              My Recent Claims
            </h2>
            <p className="text-xs text-[#243B53]/70">
              Live status and AI processing updates for your hospitalizations
            </p>
          </div>
          <button
            onClick={() => onNavigate('claims')}
            className="text-xs font-bold text-[#14B8A6] hover:text-[#0d9488] flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {patientClaims.slice(0, 3).map((claim) => (
            <div
              key={claim.id}
              onClick={() => onNavigate('status', claim.id)}
              className="p-5 hover:bg-[#F5F8FA] cursor-pointer transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-2xl bg-[#E8F7F4] text-[#0F3D46] border border-[#14B8A6]/20 shrink-0">
                  <FileCheck2 className="w-5 h-5 text-[#14B8A6]" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs font-bold text-[#0F3D46]">
                      {claim.claimNumber}
                    </span>
                    <StatusBadge status={claim.status} size="sm" />
                  </div>
                  <h3 className="text-sm font-bold text-[#243B53]">
                    {claim.diagnosis}
                  </h3>
                  <p className="text-xs text-[#243B53]/70 mt-0.5">
                    {claim.hospitalName} • Admitted: {formatDate(claim.admissionDate)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-6 sm:text-right">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#243B53]/60 block">
                    Claimed Amount
                  </span>
                  <span className="text-base font-black text-[#0F3D46]">
                    {formatCurrency(claim.claimedAmount)}
                  </span>
                  {claim.reviewDecision && (
                    <span className="text-xs font-bold text-[#065F46] block">
                      Approved: {formatCurrency(claim.reviewDecision.approvedAmount)}
                    </span>
                  )}
                </div>

                <div className="text-[#14B8A6] hover:text-[#0d9488] flex items-center gap-1 text-xs font-bold">
                  <span>Track Claim</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
