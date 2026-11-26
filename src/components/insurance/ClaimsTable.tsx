'use client';

import React, { useState } from 'react';
import { useClaims } from '@/context/ClaimsContext';
import { StatusBadge } from '../common/StatusBadge';
import {
  Search,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';

interface ClaimsTableProps {
  onSelectClaim: (claimId: string) => void;
  initialStatusFilter?: string;
}

export function ClaimsTable({ onSelectClaim, initialStatusFilter = 'all' }: ClaimsTableProps) {
  const { claims } = useClaims();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [riskFilter, setRiskFilter] = useState('all');
  const [sortField, setSortField] = useState<'date' | 'amount' | 'risk'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const handleSort = (field: 'date' | 'amount' | 'risk') => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const filtered = claims
    .filter((c) => {
      const matchesSearch =
        c.claimNumber.toLowerCase().includes(search.toLowerCase()) ||
        c.patientName.toLowerCase().includes(search.toLowerCase()) ||
        c.hospitalName.toLowerCase().includes(search.toLowerCase()) ||
        c.diagnosis.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === 'all' ||
        c.status === statusFilter ||
        c.status.toLowerCase() === statusFilter.toLowerCase() ||
        (statusFilter === 'submitted' && ['submitted', 'Submitted'].includes(c.status)) ||
        (statusFilter === 'processing' && ['processing', 'Processing', 'ocr_processing', 'extracted', 'verifying', 'Document Processing'].includes(c.status)) ||
        (statusFilter === 'under_officer_review' && ['under_officer_review', 'Under Officer Review', 'ready_for_review', 'under_assessment', 'Under Assessment'].includes(c.status)) ||
        (statusFilter === 'additional_docs' && ['additional_documents_required', 'Additional Documents Required', 'documents_missing', 'Documents Rejected', 'documents_rejected'].includes(c.status)) ||
        (statusFilter === 'approved' && ['approved', 'Approved', 'partially_approved', 'approved_by_reviewer', 'Approved by Reviewer'].includes(c.status)) ||
        (statusFilter === 'rejected' && ['rejected', 'Rejected', 'rejected_by_reviewer', 'Rejected by Reviewer'].includes(c.status));

      const matchesRisk =
        riskFilter === 'all' || c.aiRiskLevel.toLowerCase() === riskFilter.toLowerCase();

      return matchesSearch && matchesStatus && matchesRisk;
    })
    .sort((a, b) => {
      if (sortField === 'risk') {
        const riskWeight: Record<string, number> = { high: 3, medium: 2, low: 1 };
        const weightA = riskWeight[a.aiRiskLevel.toLowerCase()] || 0;
        const weightB = riskWeight[b.aiRiskLevel.toLowerCase()] || 0;
        return sortOrder === 'asc' ? weightA - weightB : weightB - weightA;
      } else if (sortField === 'amount') {
        return sortOrder === 'asc'
          ? a.claimedAmount - b.claimedAmount
          : b.claimedAmount - a.claimedAmount;
      } else {
        const dateA = new Date(a.submissionDate).getTime();
        const dateB = new Date(b.submissionDate).getTime();
        return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
      }
    });

  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="space-y-6">
      {/* Title & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-[#0F3D46]">
            Insurance Claims Management Queue
          </h2>
          <p className="text-xs text-[#243B53]/70">
            Adjudication registry with OCR extraction status, policy match rates, and fraud signals
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col lg:flex-row gap-3 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by Claim ID, Patient Name, Hospital or Diagnosis..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#F5F8FA] text-xs text-[#243B53] focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-[#F5F8FA] px-3 py-1.5 rounded-xl text-xs">
            <span className="text-[#243B53]/70 font-semibold">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-transparent text-xs font-bold text-[#0F3D46] border-none outline-none"
            >
              <option value="all">All Claims ({claims.length})</option>
              <option value="submitted">Submitted</option>
              <option value="processing">Processing</option>
              <option value="under_officer_review">Under Officer Review</option>
              <option value="additional_docs">Additional Documents Required</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-[#F5F8FA] px-3 py-1.5 rounded-xl text-xs">
            <span className="text-[#243B53]/70 font-semibold">Risk:</span>
            <select
              value={riskFilter}
              onChange={(e) => {
                setRiskFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-transparent text-xs font-bold text-[#0F3D46] border-none outline-none"
            >
              <option value="all">All Risks</option>
              <option value="low">Low Risk</option>
              <option value="medium">Medium Risk</option>
              <option value="high">High Risk</option>
            </select>
          </div>

          <button
            onClick={() => {
              if (sortField === 'risk') {
                setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
              } else {
                setSortField('risk');
                setSortOrder('desc');
              }
              setCurrentPage(1);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              sortField === 'risk'
                ? 'bg-[#14B8A6] text-white shadow-sm'
                : 'bg-[#F5F8FA] text-[#0F3D46] hover:bg-[#E8F7F4]'
            }`}
            title="Sort queue by Risk Level (High Risk First)"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Prioritize High Risk</span>
          </button>
        </div>
      </div>

      {/* Main Table in Pure White */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F5F8FA] border-b border-slate-200 text-[#243B53]/70 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-5 py-4">Claim ID</th>
                <th className="px-5 py-4">Patient Name</th>
                <th className="px-5 py-4">Hospital Name</th>
                <th
                  onClick={() => handleSort('amount')}
                  className="px-5 py-4 cursor-pointer hover:text-[#0F3D46]"
                >
                  <div className="flex items-center gap-1">
                    <span>Claimed Amount</span>
                    <ArrowUpDown className="w-3 h-3 text-[#14B8A6]" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('date')}
                  className="px-5 py-4 cursor-pointer hover:text-[#0F3D46]"
                >
                  <div className="flex items-center gap-1">
                    <span>Submission Date</span>
                    <ArrowUpDown className="w-3 h-3 text-[#14B8A6]" />
                  </div>
                </th>
                <th className="px-5 py-4">AI Processing Status</th>
                <th className="px-5 py-4">Review Status</th>
                <th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-slate-400">
                    No claims match your search criteria.
                  </td>
                </tr>
              ) : (
                paginated.map((claim) => (
                  <tr
                    key={claim.id}
                    className="hover:bg-[#F5F8FA] transition-colors"
                  >
                    {/* Claim ID */}
                    <td className="px-5 py-4">
                      <span className="font-mono font-black text-[#0F3D46] block">
                        {claim.claimNumber}
                      </span>
                      <span className="text-[10px] text-slate-400 font-sans">
                        {claim.treatmentType}
                      </span>
                    </td>

                    {/* Patient Name */}
                    <td className="px-5 py-4">
                      <p className="font-bold text-[#0F3D46]">
                        {claim.patientName}
                      </p>
                      <p className="text-[11px] text-[#243B53]/70">
                        {claim.patientAge}Y • {claim.patientGender}
                      </p>
                    </td>

                    {/* Hospital Name */}
                    <td className="px-5 py-4 max-w-xs">
                      <p className="font-semibold text-[#243B53] truncate">
                        {claim.hospitalName}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {claim.diagnosis}
                      </p>
                    </td>

                    {/* Claimed Amount */}
                    <td className="px-5 py-4 font-black text-[#0F3D46]">
                      {formatCurrency(claim.claimedAmount)}
                      {claim.reviewDecision && (
                        <span className="block text-[11px] font-bold text-[#065F46]">
                          Apprv: {formatCurrency(claim.reviewDecision.approvedAmount)}
                        </span>
                      )}
                    </td>

                    {/* Submission Date */}
                    <td className="px-5 py-4 text-[#243B53]/70 font-medium">
                      {formatDate(claim.submissionDate)}
                    </td>

                    {/* AI Processing Status */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E8F7F4] text-[#0F3D46] border border-[#14B8A6]/30 text-[11px] font-bold">
                          <Sparkles className="w-3 h-3 text-[#14B8A6]" />
                          {claim.aiProcessingStatus}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            claim.aiRiskLevel === 'Low'
                              ? 'bg-[#ECFDF5] text-[#065F46]'
                              : claim.aiRiskLevel === 'Medium'
                              ? 'bg-[#FFFBEB] text-[#B45309]'
                              : 'bg-[#FEF2F2] text-[#B91C1C]'
                          }`}
                        >
                          {claim.aiRiskLevel}
                        </span>
                      </div>
                    </td>

                    {/* Review Status */}
                    <td className="px-5 py-4">
                      <StatusBadge status={claim.status} size="sm" />
                    </td>

                    {/* Action */}
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => onSelectClaim(claim.id)}
                        className="px-3.5 py-1.5 rounded-xl bg-[#14B8A6] hover:bg-[#0d9488] text-white font-bold text-xs shadow-sm transition-all flex items-center gap-1 ml-auto"
                      >
                        <span>Review</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="px-5 py-3.5 bg-[#F5F8FA] border-t border-slate-200 flex items-center justify-between text-xs text-[#243B53]/70">
          <div>
            Showing {(currentPage - 1) * pageSize + 1} to{' '}
            {Math.min(currentPage * pageSize, filtered.length)} of {filtered.length} claims
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 hover:bg-slate-50"
            >
              <ChevronLeft className="w-4 h-4 text-[#0F3D46]" />
            </button>
            <span className="font-bold text-[#0F3D46]">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 hover:bg-slate-50"
            >
              <ChevronRight className="w-4 h-4 text-[#0F3D46]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
