'use client';

import React from 'react';
import { useClaims } from '@/context/ClaimsContext';
import { MetricCard } from '../common/MetricCard';
import { StatusBadge } from '../common/StatusBadge';
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  ArrowRight,
  Activity,
  Sparkles,
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface InsuranceOverviewProps {
  onNavigateToClaims: (filterStatus?: string) => void;
  onSelectClaim: (claimId: string) => void;
}

export function InsuranceOverview({ onNavigateToClaims, onSelectClaim }: InsuranceOverviewProps) {
  const { claims } = useClaims();

  // Statistics
  const totalClaims = claims.length;
  const newlySubmitted = claims.filter((c) => c.status === 'submitted' || c.status === 'Submitted').length;
  const processing = claims.filter((c) =>
    ['ocr_processing', 'extracted', 'verifying', 'processing', 'Processing'].includes(c.status)
  ).length;
  const readyForReview = claims.filter((c) => ['ready_for_review', 'under_officer_review', 'Under Officer Review'].includes(c.status)).length;
  const documentsMissing = claims.filter((c) => ['documents_missing', 'additional_documents_required', 'Additional Documents Required'].includes(c.status)).length;
  const investigationRequired = claims.filter((c) => c.status === 'investigation_required').length;
  const completedReviews = claims.filter((c) =>
    ['approved', 'Approved', 'partially_approved', 'rejected', 'Rejected'].includes(c.status)
  ).length;

  const statusDistributionData = [
    { name: 'Ready for Review', value: readyForReview || 1, color: '#14B8A6' },
    { name: 'Documents Missing', value: documentsMissing || 1, color: '#F59E0B' },
    { name: 'Investigation Flag', value: investigationRequired || 1, color: '#EF4444' },
    { name: 'Completed / Settled', value: completedReviews || 2, color: '#0F3D46' },
  ];

  const monthlyVolumeData = [
    { month: 'Oct', claimed: 420000, approved: 380000 },
    { month: 'Nov', claimed: 650000, approved: 590000 },
    { month: 'Dec', claimed: 580000, approved: 510000 },
    { month: 'Jan', claimed: 710000, approved: 640000 },
    { month: 'Feb', claimed: 840000, approved: 730000 },
    { month: 'Mar (Cur)', claimed: 827500, approved: 712000 },
  ];

  return (
    <div className="space-y-6">
      {/* Reviewer Header in Deep Medical Teal */}
      <div className="bg-[#0F3D46] rounded-3xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-[#14B8A6]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#154a54] border border-[#14B8A6]/40 text-[#E8F7F4] text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5 text-[#14B8A6]" />
              <span>Medical Adjudication Engine • AI Assisted</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Insurance Claims Adjudication Workbench
            </h1>
            <p className="text-[#E8F7F4]/80 text-xs sm:text-sm mt-1 max-w-xl">
              Inspect AI-extracted itemized invoices, policy clause retrievals, cross-document timeline validations, and execute authorized claim decisions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigateToClaims('under_officer_review')}
              className="px-5 py-3 rounded-xl bg-[#14B8A6] hover:bg-[#0d9488] text-white font-bold text-xs sm:text-sm shadow-md flex items-center gap-2 transition-all hover:scale-105"
            >
              <span>Review Pending Claims ({readyForReview})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 7 Required Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <MetricCard
          title="Total Claims"
          value={totalClaims}
          icon={FileText}
          colorScheme="teal"
          onClick={() => onNavigateToClaims()}
        />
        <MetricCard
          title="Newly Submitted"
          value={newlySubmitted}
          icon={Clock}
          colorScheme="blue"
          onClick={() => onNavigateToClaims('submitted')}
        />
        <MetricCard
          title="Processing"
          value={processing}
          icon={Activity}
          colorScheme="blue"
          onClick={() => onNavigateToClaims('processing')}
        />
        <MetricCard
          title="Ready for Review"
          value={readyForReview}
          icon={CheckCircle2}
          colorScheme="teal"
          onClick={() => onNavigateToClaims('under_officer_review')}
        />
        <MetricCard
          title="Docs Missing"
          value={documentsMissing}
          icon={AlertTriangle}
          colorScheme="amber"
          onClick={() => onNavigateToClaims('additional_docs')}
        />
        <MetricCard
          title="Investigation"
          value={investigationRequired}
          icon={ShieldAlert}
          colorScheme="rose"
          onClick={() => onNavigateToClaims('investigation_required')}
        />
        <MetricCard
          title="Completed"
          value={completedReviews}
          icon={CheckCircle2}
          colorScheme="emerald"
          onClick={() => onNavigateToClaims('approved')}
        />
      </div>

      {/* Recharts Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Volume */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-black text-[#0F3D46]">
                Monthly Claim Payouts & Volume (INR ₹)
              </h3>
              <p className="text-xs text-[#243B53]/70">
                Total Billed vs Final Authorized Settlements
              </p>
            </div>
            <span className="text-xs font-bold text-[#0F3D46] bg-[#E8F7F4] px-3 py-1 rounded-full border border-[#14B8A6]/30">
              Avg Adjudication Time: 4.2h
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyVolumeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#243B53' }} />
                <YAxis tick={{ fontSize: 11, fill: '#243B53' }} tickFormatter={(val) => `₹${val / 1000}k`} />
                <Tooltip
                  formatter={(val: any) => formatCurrency(Number(val))}
                  contentStyle={{ backgroundColor: '#0F3D46', borderColor: '#14B8A6', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="claimed" name="Gross Claimed" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="approved" name="Net Settled" fill="#14B8A6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Distribution Pie Chart */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-black text-[#0F3D46] mb-1">
              Active Claim Pipeline Distribution
            </h3>
            <p className="text-xs text-[#243B53]/70 mb-4">
              Real-time classification breakdown
            </p>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusDistributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {statusDistributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F3D46', borderColor: '#14B8A6', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] pt-3 border-t border-slate-100">
            {statusDistributionData.map((d, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                <span className="text-[#243B53] font-semibold truncate">{d.name} ({d.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Priority Adjudication Queue */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-black text-[#0F3D46]">
              Claims Ready for Authorized Review
            </h2>
            <p className="text-xs text-[#243B53]/70">
              AI verification and policy clause checks complete. Awaiting human adjudicator sign-off.
            </p>
          </div>
          <button
            onClick={() => onNavigateToClaims()}
            className="text-xs font-bold text-[#14B8A6] hover:text-[#0d9488] flex items-center gap-1"
          >
            <span>View All Claims</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {claims.slice(0, 4).map((claim) => (
            <div
              key={claim.id}
              onClick={() => onSelectClaim(claim.id)}
              className="p-5 hover:bg-[#F5F8FA] cursor-pointer transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs font-bold text-[#0F3D46]">
                    {claim.claimNumber}
                  </span>
                  <StatusBadge status={claim.status} size="sm" />
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${claim.aiRiskLevel === 'Low'
                      ? 'bg-[#ECFDF5] text-[#065F46]'
                      : claim.aiRiskLevel === 'Medium'
                        ? 'bg-[#FFFBEB] text-[#B45309]'
                        : 'bg-[#FEF2F2] text-[#B91C1C]'
                    }`}>
                    Risk: {claim.aiRiskLevel}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-[#243B53]">
                  {claim.patientName} ({claim.patientAge}Y) — {claim.diagnosis}
                </h3>
                <p className="text-xs text-[#243B53]/70 mt-0.5">
                  {claim.hospitalName} • Policy: {claim.policyName}
                </p>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-6">
                <div className="md:text-right">
                  <span className="text-[10px] uppercase font-bold text-[#243B53]/60 block">
                    Claimed Invoiced
                  </span>
                  <span className="text-base font-black text-[#0F3D46]">
                    {formatCurrency(claim.claimedAmount)}
                  </span>
                  {claim.aiReport && (
                    <span className="text-[11px] font-bold text-[#14B8A6] block">
                      AI Rec: {formatCurrency(claim.aiReport.recommendedPayableAmount)}
                    </span>
                  )}
                </div>

                <button className="px-4 py-2 rounded-xl bg-[#14B8A6] hover:bg-[#0d9488] text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors">
                  <span>Review Claim</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
