'use client';

import React from 'react';
import { PolicyClauseRef } from '@/types/claim';
import { CheckCircle2, AlertTriangle, Clock, ShieldX, Sparkles } from 'lucide-react';

interface PolicyEvidenceCardProps {
  clause: PolicyClauseRef;
  index: number;
  highlightQuery?: string;
  className?: string;
}

export function PolicyEvidenceCard({
  clause,
  index,
  highlightQuery = '',
  className = '',
}: PolicyEvidenceCardProps) {
  // Highlight query keywords in text safely
  const highlightText = (text: string, query: string) => {
    if (!text) return '';
    if (!query || query.trim().length < 2) return text;

    const words = query
      .trim()
      .split(/\s+/)
      .filter((w) => w.length >= 2)
      .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

    if (words.length === 0) return text;

    const regex = new RegExp(`(${words.join('|')})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, i) =>
      regex.test(part) ? (
        <mark
          key={i}
          className="bg-[#14B8A6]/25 text-[#0F3D46] font-bold px-1 py-0.5 rounded transition-colors"
        >
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  const getStatusBadge = () => {
    switch (clause.coverageStatus) {
      case 'covered':
        return (
          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-[#10B981]" />
            <span>Covered</span>
          </span>
        );
      case 'capped':
        return (
          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A] flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-[#F59E0B]" />
            <span>Sublimit Capped</span>
          </span>
        );
      case 'excluded':
        return (
          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA] flex items-center gap-1">
            <ShieldX className="w-3 h-3 text-[#EF4444]" />
            <span>Excluded</span>
          </span>
        );
      case 'waiting_period':
        return (
          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#1E40AF] border border-[#BFDBFE] flex items-center gap-1">
            <Clock className="w-3 h-3 text-[#3B82F6]" />
            <span>Waiting Period</span>
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div
      style={{ animationDelay: `${Math.min(index * 65, 400)}ms` }}
      className={`animate-evidence-reveal p-5 rounded-2xl bg-[#E8F7F4] border border-[#14B8A6]/30 shadow-xs space-y-3 hover:border-[#14B8A6] hover:shadow-sm transition-all ${className}`}
    >
      {/* Evidence Top Row: Source Document Indicator + Status + Cosine Similarity */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#14B8A6]/20 pb-2.5">
        <div className="flex items-center gap-2">
          {/* Subtle animated source indicator */}
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white border border-[#14B8A6]/40 text-[11px] font-semibold text-[#0F3D46] shadow-xs">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-radar-beacon absolute inline-flex h-full w-full rounded-full bg-[#14B8A6] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#14B8A6]"></span>
            </span>
            <span className="truncate max-w-[220px]">
              {clause.policyName || 'Star Health Comprehensive Plan'}
            </span>
          </div>

          <span className="font-mono text-xs font-bold text-white bg-[#0F3D46] px-2.5 py-0.5 rounded-md shadow-xs">
            {clause.clauseId}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {getStatusBadge()}

          <span className="text-[11px] font-mono font-bold text-[#0F3D46] bg-white px-2.5 py-0.5 rounded-md border border-slate-200">
            Page {clause.pageNumber || 1}
          </span>

          <span className="font-mono text-[11px] font-bold bg-white text-[#0F3D46] px-2.5 py-0.5 rounded-full border border-[#14B8A6]/30">
            Cosine Sim: {Math.round((clause.relevanceScore || 0.85) * 100)}%
          </span>
        </div>
      </div>

      {/* Clause Title */}
      <h4 className="font-black text-sm text-[#0F3D46] flex items-center gap-2">
        <span>{highlightText(clause.clauseTitle, highlightQuery)}</span>
      </h4>

      {/* Grounded Clause Text with Highlights */}
      <p className="text-xs text-[#243B53] bg-white p-4 rounded-xl border border-slate-200 leading-relaxed italic shadow-2xs">
        "{highlightText(clause.retrievedText, highlightQuery)}"
      </p>

      {/* Policy Limit Rule */}
      {clause.limitRule && (
        <div className="flex items-center justify-between text-xs font-bold text-[#0F3D46] pt-1">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#14B8A6]" />
            <span>Rule: {clause.limitRule}</span>
          </div>
          <span className="text-[10px] font-mono text-[#243B53]/60 uppercase">
            Contractual Term
          </span>
        </div>
      )}
    </div>
  );
}
