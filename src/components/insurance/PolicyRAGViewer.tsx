'use client';

import React, { useState } from 'react';
import { MOCK_POLICIES, PolicyDocument } from '@/data/mockPolicies';
import { PolicyClauseRef } from '@/types/claim';
import { PolicyEvidenceCard } from '../policy/PolicyEvidenceCard';
import {
  FileText,
  Search,
  Sparkles,
  CheckCircle2,
  Upload,
} from 'lucide-react';

export function PolicyRAGViewer() {
  const [policies, setPolicies] = useState<PolicyDocument[]>(MOCK_POLICIES);
  const [selectedPolicy, setSelectedPolicy] = useState<PolicyDocument>(MOCK_POLICIES[0]);
  const [searchQuery, setSearchQuery] = useState('Room rent sublimit capping');
  const [isSearching, setIsSearching] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [backendClauses, setBackendClauses] = useState<PolicyClauseRef[] | null>(null);

  // Filter clauses by search query from selected policy
  const clientFilteredClauses = (selectedPolicy?.clauses || []).filter(
    (c) =>
      c.clauseTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.retrievedText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.clauseId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const displayClauses = backendClauses !== null ? backendClauses : clientFilteredClauses;

  const handleSemanticSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) {
      setBackendClauses(null);
      return;
    }

    setIsSearching(true);
    try {
      const res = await fetch(`/api/policies/search?query=${encodeURIComponent(searchQuery)}&top_k=5`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          const mapped: PolicyClauseRef[] = data.map((item: any) => ({
            policyId: selectedPolicy?.id || 'pol-custom',
            policyName: selectedPolicy?.name || 'Policy Document',
            clauseId: item.clause_id,
            clauseTitle: item.clause_title,
            pageNumber: item.page_number,
            retrievedText: item.content,
            relevanceScore: item.similarity_score,
            coverageStatus: (
              item.coverage_status?.toLowerCase() === 'covered' ? 'covered' :
              item.coverage_status?.toLowerCase() === 'capped' ? 'capped' :
              item.coverage_status?.toLowerCase() === 'excluded' ? 'excluded' : 'waiting_period'
            ),
            limitRule: item.limit_rule || undefined,
          }));
          setBackendClauses(mapped);
        } else {
          setBackendClauses(null);
        }
      } else {
        setBackendClauses(null);
      }
    } catch (err) {
      console.warn('Semantic RAG search error, falling back to client filter:', err);
      setBackendClauses(null);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSimulateUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setIsUploading(true);

      try {
        const formData = new FormData();
        formData.append('policy_name', file.name.replace('.pdf', ''));
        formData.append('insurer', 'Star Health & Allied Insurance');
        formData.append('file', file);
        await fetch('/api/policies/upload', {
          method: 'POST',
          body: formData,
        });
      } catch (err) {
        console.warn('Backend policy upload warning:', err);
      }

      const newPolicy: PolicyDocument = {
        id: `pol-${Date.now()}`,
        name: file.name.replace('.pdf', ''),
        insurer: 'Star Health & Allied Insurance',
        policyType: 'Comprehensive Health',
        sumInsured: 1000000,
        waitingPeriodGeneral: 30,
        preExistingDiseaseWaitingPeriodMonths: 24,
        roomRentCapPercentage: 1.0,
        copayPercentage: 0,
        documentPdfUrl: '/policies/custom.pdf',
        indexedDate: new Date().toISOString().split('T')[0],
        totalChunks: 142,
        clauses: [
          {
            policyId: `pol-${Date.now()}`,
            policyName: file.name.replace('.pdf', ''),
            clauseId: 'SEC-3.1',
            clauseTitle: 'Room Rent and Boarding Expenses Limit',
            pageNumber: 8,
            retrievedText: 'Room, boarding and nursing expenses provided by the Hospital are capped at 1% of the Sum Insured per day for Normal Room and 2% per day for Intensive Care Unit (ICU). Proportionate deduction will apply to associated medical charges if room category exceeds eligible limit.',
            relevanceScore: 0.96,
            coverageStatus: 'capped',
            limitRule: '1% of SI (₹10,000/day) for Room; 2% of SI (₹20,000/day) for ICU',
          },
          {
            policyId: `pol-${Date.now()}`,
            policyName: file.name.replace('.pdf', ''),
            clauseId: 'SEC-4.2',
            clauseTitle: 'Pre-Existing Diseases Waiting Period',
            pageNumber: 12,
            retrievedText: 'Expenses related to the treatment of a Pre-Existing Disease (PED) and its direct complications shall be excluded until the expiry of 24 consecutive months of continuous coverage after date of inception.',
            relevanceScore: 0.89,
            coverageStatus: 'waiting_period',
            limitRule: '24 Months Waiting Period',
          },
        ],
      };
      setPolicies((p) => [newPolicy, ...p]);
      setSelectedPolicy(newPolicy);
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-[#0F3D46]">
            Insurance Policy Knowledge Base (pgvector RAG)
          </h2>
          <p className="text-xs text-[#243B53]/70">
            Vector embeddings of policy schedules, coverage exclusions, and waiting period clauses
          </p>
        </div>

        <label className="cursor-pointer px-4 py-2 bg-[#14B8A6] hover:bg-[#0d9488] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm">
          <Upload className="w-3.5 h-3.5" />
          <span>{isUploading ? 'Chunking...' : 'Upload Policy PDF'}</span>
          <input type="file" accept=".pdf" onChange={handleSimulateUpload} className="hidden" />
        </label>
      </div>

      {/* Semantic Search Bar */}
      <form onSubmit={handleSemanticSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search clause by natural query (e.g., ICU room capping, cataract limit)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-300 bg-white text-xs font-semibold text-[#0F3D46] focus:ring-2 focus:ring-[#14B8A6] outline-none shadow-sm"
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 bg-[#0F3D46] hover:bg-[#154a54] text-white rounded-2xl text-xs font-bold shadow-sm flex items-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#14B8A6]" />
          <span>{isSearching ? 'Retrieving...' : 'Vector Search'}</span>
        </button>
      </form>

      {/* Policy Clauses List with Smooth Animated Evidence Reveal */}
      <div className="space-y-3">
        {displayClauses.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-3xl border border-slate-200 text-xs text-[#243B53]/60">
            No policy clauses matched query. Try searching for "room rent", "cataract", or "exclusions".
          </div>
        ) : (
          displayClauses.map((clause, idx) => (
            <PolicyEvidenceCard
              key={`${clause.clauseId}-${idx}`}
              clause={clause}
              index={idx}
              highlightQuery={searchQuery}
            />
          ))
        )}
      </div>
    </div>
  );
}
