'use client';

import React, { useState } from 'react';
import { useClaims } from '@/context/ClaimsContext';
import { StatusBadge } from '../common/StatusBadge';
import { Search, Filter } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ClaimDocument } from '@/types/claim';

interface HospitalClaimsTableProps {
  onSelectClaim: (claimId: string) => void;
}

export function HospitalClaimsTable({ onSelectClaim }: HospitalClaimsTableProps) {
  const { claims } = useClaims();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = claims.filter((c) => {
    const matchesSearch =
      c.claimNumber.toLowerCase().includes(search.toLowerCase()) ||
      c.patientName.toLowerCase().includes(search.toLowerCase()) ||
      c.diagnosis.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' ||
      c.status === statusFilter ||
      (statusFilter === 'action_needed' && c.status === 'documents_missing');

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-[#0F3D46]">
            Hospital Submitted Claims
          </h2>
          <p className="text-xs text-[#243B53]/70">
            Monitor real-time AI adjudication status, query alerts, and settlement payouts
          </p>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by Patient Name, Claim ID, or Diagnosis..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#F5F8FA] text-xs text-[#243B53] focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-[#14B8A6] shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#F5F8FA] text-xs font-bold text-[#0F3D46] border-none focus:ring-2 focus:ring-[#14B8A6]"
          >
            <option value="all">All Statuses ({claims.length})</option>
            <option value="ready_for_review">Ready for Review</option>
            <option value="action_needed">Action Needed (Query Raised)</option>
            <option value="approved">Approved</option>
            <option value="partially_approved">Partially Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Table with Pure White Background */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F5F8FA] border-b border-slate-200 text-[#243B53]/70 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-5 py-3.5">Claim ID</th>
                <th className="px-5 py-3.5">Patient Details</th>
                <th className="px-5 py-3.5">Diagnosis / Procedure</th>
                <th className="px-5 py-3.5">Billed Amount</th>
                <th className="px-5 py-3.5">AI Processing</th>
                <th className="px-5 py-3.5">Review Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((c) => (
                <tr
                  key={c.id}
                  className="hover:bg-[#F5F8FA] transition-colors"
                >
                  <td className="px-5 py-4 font-mono font-black text-[#0F3D46]">
                    {c.claimNumber}
                    <span className="block text-[10px] text-slate-400 font-sans font-normal">
                      {formatDate(c.submissionDate)}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-bold text-[#0F3D46]">
                      {c.patientName}
                    </p>
                    <p className="text-[11px] text-[#243B53]/70">
                      {c.patientAge}Y • {c.patientGender}
                    </p>
                  </td>
                  <td className="px-5 py-4 max-w-xs">
                    <p className="font-semibold text-[#243B53] truncate">
                      {c.diagnosis}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {c.treatingDoctor}
                    </p>
                  </td>
                  <td className="px-5 py-4 font-black text-[#0F3D46]">
                    {formatCurrency(c.claimedAmount)}
                    {c.reviewDecision && (
                      <span className="block text-[11px] font-bold text-[#065F46]">
                        Apprv: {formatCurrency(c.reviewDecision.approvedAmount)}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E8F7F4] text-[#0F3D46] border border-[#14B8A6]/30 text-[11px] font-bold">
                      {c.aiProcessingStatus}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={c.status} size="sm" />
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => onSelectClaim(c.id)}
                      className="px-3.5 py-1.5 rounded-xl bg-white border border-[#14B8A6] text-[#0F3D46] hover:bg-[#E8F7F4] font-bold transition-colors"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
