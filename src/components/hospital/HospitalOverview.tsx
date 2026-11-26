'use client';

import React from 'react';
import { useClaims } from '@/context/ClaimsContext';
import { useAuth } from '@/context/AuthContext';
import { MetricCard } from '../common/MetricCard';
import {
  FileText,
  UserPlus,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  TrendingUp,
  ShieldCheck,
  FileQuestion
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface HospitalOverviewProps {
  onNavigate: (tab: string, claimId?: string) => void;
  onOpenRegisterModal: () => void;
}

export function HospitalOverview({ onNavigate, onOpenRegisterModal }: HospitalOverviewProps) {
  const { claims } = useClaims();
  const { user, organization } = useAuth();

  const hospitalClaims = claims.filter(
    (c) => c.hospitalId === user?.organizationId || c.submittedByRole === 'hospital' || c.hospitalName.toLowerCase().includes('apollo')
  );

  const totalBilled = hospitalClaims.reduce((acc, c) => acc + c.claimedAmount, 0);
  const pendingQueries = hospitalClaims.flatMap((c) => c.documentRequests).filter((r) => r.status === 'pending');
  const settledClaims = hospitalClaims.filter((c) => ['approved', 'partially_approved'].includes(c.status)).length;

  return (
    <div className="space-y-6">
      {/* Hospital TPA Header in Deep Medical Teal */}
      <div className="bg-[#0F3D46] rounded-3xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-[#14B8A6]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#154a54] border border-[#14B8A6]/40 text-[#E8F7F4] text-xs font-semibold mb-3">
              <ShieldCheck className="w-3.5 h-3.5 text-[#14B8A6]" />
              <span>NABH Accredited Tertiary Care Center • DL-HOSP-2018-9941</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              {organization?.name || user?.organizationName || 'Apollo Super Speciality Hospital'}
            </h1>
            <p className="text-[#E8F7F4]/80 text-xs sm:text-sm mt-1 max-w-xl">
              Centralized TPA Billing Desk: File cashless and reimbursement claims on behalf of admitted patients with direct AI pre-adjudication.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onOpenRegisterModal}
              className="px-5 py-3 rounded-xl bg-white border border-[#14B8A6] text-[#0F3D46] hover:bg-[#E8F7F4] font-bold text-xs sm:text-sm shadow-sm flex items-center gap-2 transition-all hover:scale-105"
            >
              <UserPlus className="w-4 h-4 text-[#14B8A6]" />
              <span>Register Patient</span>
            </button>
            <button
              onClick={() => onNavigate('submit')}
              className="px-5 py-3 rounded-xl bg-[#14B8A6] hover:bg-[#0d9488] text-white font-bold text-xs sm:text-sm shadow-md flex items-center gap-2 transition-all hover:scale-105"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Submit Hospital Claim</span>
            </button>
          </div>
        </div>
      </div>

      {/* Query Banner */}
      {pendingQueries.length > 0 && (
        <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#FEF3C7] text-[#B45309] rounded-xl shrink-0">
              <FileQuestion className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-[#92400E]">
                {pendingQueries.length} Outstanding Insurer Document Queries
              </p>
              <p className="text-xs text-[#B45309]">
                Insurance reviewers require additional clinical/stent verification before claims can be released.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('requests')}
            className="px-4 py-2 rounded-xl bg-[#F59E0B] hover:bg-[#d97706] text-white font-bold text-xs shrink-0 shadow-sm transition-colors"
          >
            Review Queries
          </button>
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Hospital Claims Filed"
          value={hospitalClaims.length}
          subtitle="Active & settled cases"
          icon={FileText}
          colorScheme="teal"
        />
        <MetricCard
          title="Total Billed Invoices"
          value={formatCurrency(totalBilled)}
          subtitle="Gross inpatient billings"
          icon={TrendingUp}
          colorScheme="blue"
        />
        <MetricCard
          title="Pending Insurer Queries"
          value={pendingQueries.length}
          subtitle="Document requests"
          icon={AlertCircle}
          colorScheme="amber"
        />
        <MetricCard
          title="Settled & Reimbursed"
          value={settledClaims}
          subtitle="Final decision recorded"
          icon={CheckCircle2}
          colorScheme="emerald"
        />
      </div>
    </div>
  );
}
