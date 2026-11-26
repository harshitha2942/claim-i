'use client';

import React, { useState } from 'react';
import { useClaims } from '@/context/ClaimsContext';
import { StatusBadge } from '../common/StatusBadge';
import {
  Search,
  Filter,
  FileText,
  Calendar,
  Building2,
  Eye,
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';

interface MyClaimsListProps {
  onSelectClaim: (claimId: string) => void;
  onNewClaim: () => void;
}

export function MyClaimsList({ onSelectClaim, onNewClaim }: MyClaimsListProps) {
  const { claims } = useClaims();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredClaims = claims.filter((c) => {
    const matchesSearch =
      c.claimNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.diagnosis.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.hospitalName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'pending' &&
        ['submitted', 'Submitted', 'processing', 'Processing', 'ocr_processing', 'extracted', 'verifying', 'ready_for_review', 'under_assessment', 'Under Officer Review', 'under_officer_review'].includes(c.status)) ||
      (statusFilter === 'action_required' &&
        ['documents_missing', 'investigation_required', 'Additional Documents Required', 'additional_documents_required', 'Documents Rejected', 'documents_rejected'].includes(c.status)) ||
      (statusFilter === 'settled' &&
        ['approved', 'Approved', 'partially_approved', 'rejected', 'Rejected', 'approved_by_reviewer', 'rejected_by_reviewer'].includes(c.status));

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-[#0F3D46]">
            My Claims Repository
          </h2>
          <p className="text-xs text-[#243B53]/70">
            View all claims submitted under your active health policy
          </p>
        </div>

        <button
          onClick={onNewClaim}
          className="px-5 py-2.5 rounded-xl bg-[#14B8A6] hover:bg-[#0d9488] text-white font-bold text-xs shadow-sm transition-all"
        >
          + File New Claim
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by Claim ID, diagnosis or hospital..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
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
            <option value="pending">In Processing / Review</option>
            <option value="action_required">Action Required (Docs/Queries)</option>
            <option value="settled">Settled / Closed</option>
          </select>
        </div>
      </div>

      {/* Claims List */}
      <div className="grid grid-cols-1 gap-4">
        {filteredClaims.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
            <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-[#0F3D46]">
              No matching claims found
            </h3>
            <p className="text-xs text-[#243B53]/60 mt-1">
              Try adjusting your search filters or file a new claim.
            </p>
          </div>
        ) : (
          filteredClaims.map((claim) => (
            <div
              key={claim.id}
              onClick={() => onSelectClaim(claim.id)}
              className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-[#14B8A6]/60 cursor-pointer transition-all"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-black text-sm text-[#0F3D46]">
                      {claim.claimNumber}
                    </span>
                    <StatusBadge status={claim.status} size="sm" />
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#E8F7F4] text-[#0F3D46] font-semibold border border-[#14B8A6]/30">
                      {claim.treatmentType}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#243B53]">
                    {claim.diagnosis}
                  </h3>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#243B53]/70">
                    <span className="flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-[#14B8A6]" />
                      {claim.hospitalName}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#14B8A6]" />
                      Admitted: {formatDate(claim.admissionDate)}
                    </span>
                    <span>
                      • {claim.documents.length} Documents Attached
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-6 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
                  <div className="md:text-right">
                    <span className="text-[10px] uppercase font-bold text-[#243B53]/60 block">
                      Claimed Amount
                    </span>
                    <span className="text-lg font-black text-[#0F3D46]">
                      {formatCurrency(claim.claimedAmount)}
                    </span>
                    {claim.reviewDecision && (
                      <span className="text-xs font-bold text-[#065F46] block mt-0.5">
                        Approved: {formatCurrency(claim.reviewDecision.approvedAmount)}
                      </span>
                    )}
                  </div>

                  <button className="px-4 py-2 rounded-xl bg-white border border-[#14B8A6] text-[#0F3D46] hover:bg-[#E8F7F4] font-bold text-xs flex items-center gap-1.5 transition-colors">
                    <Eye className="w-3.5 h-3.5 text-[#14B8A6]" />
                    <span>Track</span>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
