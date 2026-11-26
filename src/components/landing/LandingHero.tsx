import React from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  ArrowRight,
  CheckCircle,
  Building2,
  Users,
  Sparkles,
} from 'lucide-react';

export function LandingHero() {
  return (
    <section className="relative overflow-hidden bg-[#0F3D46] text-white pt-16 pb-24 lg:pt-24 lg:pb-32 border-b border-[#0a2c32]">
      {/* Background glow effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#14B8A6]/20 blur-[120px] rounded-full pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          {/* Badge in Soft Mint */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#154a54] border border-[#14B8A6]/40 text-[#E8F7F4] text-xs font-semibold mb-6 shadow-sm">
            <Sparkles className="w-4 h-4 text-[#14B8A6]" />
            <span>Next-Generation Healthcare AI Assessment Engine</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight mb-6">
            Intelligent Claim Assessment. <br />
            <span className="text-[#14B8A6]">
              Zero Friction. Absolute Auditability.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg text-[#E8F7F4]/80 leading-relaxed mb-8">
            Connecting Patients, Hospitals, and Insurance Adjudicators on a single verified platform.
            Powered by OCR, Policy RAG (pgvector), financial validation, and document integrity analysis.
          </p>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/insurance"
              className="px-6 py-3.5 rounded-xl font-bold text-sm bg-[#14B8A6] hover:bg-[#0d9488] text-white shadow-lg shadow-[#14B8A6]/20 hover:scale-[1.02] transition-all flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-white" />
              <span>Explore Reviewer Workbench</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/patient"
              className="px-6 py-3.5 rounded-xl font-bold text-sm bg-white text-[#0F3D46] border border-[#14B8A6] hover:bg-[#E8F7F4] shadow-sm hover:scale-[1.02] transition-all flex items-center gap-2"
            >
              <Users className="w-4 h-4 text-[#14B8A6]" />
              <span>Submit Claim as Patient</span>
            </Link>

            <Link
              href="/hospital"
              className="px-6 py-3.5 rounded-xl font-bold text-sm bg-white text-[#0F3D46] border border-[#14B8A6] hover:bg-[#E8F7F4] shadow-sm hover:scale-[1.02] transition-all flex items-center gap-2"
            >
              <Building2 className="w-4 h-4 text-[#14B8A6]" />
              <span>Hospital TPA Portal</span>
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-[#E8F7F4]/70">
            <span className="flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-[#14B8A6]" /> Human-in-the-Loop Governance
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-[#14B8A6]" /> 8-Step Verification Pipeline
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-[#14B8A6]" /> IRDAI & HIPAA Security Architecture
            </span>
          </div>
        </div>

        {/* Live UI Mockup Preview */}
        <div className="relative mx-auto max-w-5xl rounded-3xl p-3 bg-white/10 border border-[#14B8A6]/40 shadow-2xl backdrop-blur-md">
          <div className="bg-white rounded-2xl overflow-hidden border border-slate-200 text-[#243B53]">
            {/* Top Bar */}
            <div className="bg-[#0F3D46] px-3 sm:px-4 py-2.5 sm:py-3 border-b border-[#0a2c32] flex flex-wrap items-center justify-between gap-2 text-white">
              <div className="flex items-center gap-2 min-w-0">
                <div className="flex items-center gap-1.5 shrink-0">
                  <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#EF4444]" />
                  <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#F59E0B]" />
                  <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#10B981]" />
                </div>
                <span className="ml-1 sm:ml-2 text-[11px] sm:text-xs font-mono text-[#E8F7F4] truncate max-w-[160px] sm:max-w-none">
                  claim-inspection://clm-2026-9842.audit
                </span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 text-xs">
                <span className="bg-[#E8F7F4] text-[#0F3D46] border border-[#14B8A6]/40 px-2 sm:px-2.5 py-0.5 rounded-full font-mono text-[10px] sm:text-[11px] font-bold whitespace-nowrap">
                  AI: 97% Conf.
                </span>
                <span className="hidden sm:inline-block bg-[#154a54] text-[#E8F7F4] px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap">
                  Reviewer: Dr. Priya Nair, MD
                </span>
              </div>
            </div>

            {/* Inner Dashboard Simulation */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 bg-[#F5F8FA] text-left">
              {/* Left Column: Claim Data */}
              <div className="space-y-4">
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                  <div className="text-[11px] font-bold text-[#14B8A6] uppercase tracking-wider mb-1">
                    Claim Header
                  </div>
                  <div className="text-lg font-black text-[#0F3D46]">CLM-2026-9842</div>
                  <div className="text-xs text-[#243B53]/70">Aarav Sharma (34Y Male)</div>
                  <div className="mt-3 text-xs space-y-1 text-[#243B53]">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Diagnosis:</span>
                      <span className="font-bold">Acute Appendicitis</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Hospital:</span>
                      <span className="font-bold">Apollo Super Speciality</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Billed:</span>
                      <span className="font-black text-[#0F3D46]">₹1,48,500</span>
                    </div>
                  </div>
                </div>

                <div className="bg-[#E8F7F4] p-4 rounded-2xl border border-[#14B8A6]/30">
                  <div className="text-[11px] font-bold text-[#0F3D46] uppercase mb-1">
                    AI Payout Assessment
                  </div>
                  <div className="text-xl font-black text-[#065F46]">₹1,32,000</div>
                  <p className="text-[11px] text-[#243B53]/80 mt-1">
                    Non-payable consumables deducted per IRDAI list.
                  </p>
                </div>
              </div>

              {/* Middle Column: Policy Clauses */}
              <div className="space-y-4">
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                  <div className="text-[11px] font-bold text-[#0F3D46] uppercase tracking-wider mb-2">
                    Matched Policy Clauses (RAG)
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-[#F5F8FA] border border-slate-200">
                      <div className="font-bold text-[#0F3D46]">SEC-3.1 Room Rent Cap</div>
                      <p className="text-[11px] text-[#243B53]/70">1% of SI per day eligible.</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#F5F8FA] border border-slate-200">
                      <div className="font-bold text-[#0F3D46]">SEC-4.2 Waiting Period</div>
                      <p className="text-[11px] text-[#065F46] font-semibold">24 months satisfied.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Verification Checks */}
              <div className="space-y-4">
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                  <div className="text-[11px] font-bold text-[#0F3D46] uppercase tracking-wider mb-2">
                    Automated Safeguards
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2 p-2 rounded-xl bg-[#ECFDF5] text-[#065F46]">
                      <CheckCircle className="w-4 h-4 text-[#10B981]" />
                      <span className="font-bold">Arithmetic Exact Match</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded-xl bg-[#ECFDF5] text-[#065F46]">
                      <CheckCircle className="w-4 h-4 text-[#10B981]" />
                      <span className="font-bold">No Hash Collision (Unique)</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded-xl bg-[#ECFDF5] text-[#065F46]">
                      <CheckCircle className="w-4 h-4 text-[#10B981]" />
                      <span className="font-bold">Human Decision Required</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
