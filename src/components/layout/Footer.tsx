import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Lock, CheckCircle2, FileCheck2 } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#0F3D46] border-t border-[#0b2b31] text-[#E8F7F4]/80 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand info */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="h-8 w-8 rounded-lg bg-[#14B8A6] flex items-center justify-center text-white shadow-sm">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <span className="font-extrabold text-white text-lg tracking-tight">
                ClaimSense <span className="text-[#14B8A6]">AI</span>
              </span>
            </div>
            <p className="text-xs text-[#E8F7F4]/70 leading-relaxed mb-4">
              AI-Powered Healthcare Insurance Claim Assessment and Verification Platform connecting Patients, Hospitals and Insurance Companies with auditable integrity.
            </p>
            <div className="flex items-center gap-2 text-xs text-[#E8F7F4]/80">
              <Lock className="w-3.5 h-3.5 text-[#14B8A6]" />
              <span>IRDAI & HIPAA Security Architecture Compliant</span>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-xs uppercase font-bold text-white tracking-wider mb-3">
              Platform Modules
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/patient" className="hover:text-white hover:underline transition-colors">
                  Patient Claim Submission Portal
                </Link>
              </li>
              <li>
                <Link href="/hospital" className="hover:text-white hover:underline transition-colors">
                  Hospital TPA Billing Desk
                </Link>
              </li>
              <li>
                <Link href="/insurance" className="hover:text-white hover:underline transition-colors">
                  Insurance Adjudication Workbench
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white hover:underline transition-colors">
                  Role Authentication
                </Link>
              </li>
            </ul>
          </div>

          {/* AI Features */}
          <div>
            <h4 className="text-xs uppercase font-bold text-white tracking-wider mb-3">
              Verification Engine
            </h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#14B8A6]" />
                <span>Multi-document OCR & Pydantic Extraction</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#14B8A6]" />
                <span>Policy Clause Retrieval (pgvector RAG)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#14B8A6]" />
                <span>Line-Item Financial Arithmetic Check</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#14B8A6]" />
                <span>SHA-256 Duplicate File Hash Anomaly</span>
              </li>
            </ul>
          </div>

          {/* Governance notice */}
          <div>
            <h4 className="text-xs uppercase font-bold text-white tracking-wider mb-3">
              Human-in-the-Loop AI
            </h4>
            <div className="bg-[#144852] p-3 rounded-xl border border-[#1b5863] text-[11px] leading-relaxed text-[#E8F7F4]">
              <FileCheck2 className="w-4 h-4 text-[#14B8A6] mb-1" />
              ClaimSense AI operates strictly as an advisory verification engine. In full accordance with healthcare regulatory compliance, the AI never automatically approves or repudiates insurance claims. All decisions require authorized reviewer credentials.
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-[#15464f] flex flex-col sm:flex-row items-center justify-between text-xs text-[#E8F7F4]/60 gap-4">
          <p>© 2026 ClaimSense AI. Final Year Capstone Project. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Next.js App Router</span>
            <span>FastAPI Python Engine</span>
            <span>Supabase RLS</span>
            <span>pgvector RAG</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
