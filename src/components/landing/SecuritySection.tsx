import React from 'react';
import { Shield, Lock, Database, KeyRound, FileCheck } from 'lucide-react';

export function SecuritySection() {
  const securityFeatures = [
    {
      title: 'Database Row Level Security (RLS)',
      desc: 'PostgreSQL-level isolation guarantees that Patients view only their own records, Hospitals access their authorized admissions, and Reviewers access assigned cases.',
      icon: Database,
    },
    {
      title: 'Private Storage with Signed URLs',
      desc: 'Uploaded medical documents are stored in encrypted private buckets. Temporary, time-limited signed URLs prevent unauthorized document exposure.',
      icon: Lock,
    },
    {
      title: 'Immutable Audit Trail',
      desc: 'Every file upload, OCR extraction, query request, and adjudicator decision is cryptographically logged with actor IDs and precise timestamps.',
      icon: FileCheck,
    },
    {
      title: 'Server-Side AI Credential Isolation',
      desc: 'API keys and LLM inference endpoints operate strictly within server environments; no private patient health data is leaked into client bundles.',
      icon: KeyRound,
    },
  ];

  return (
    <section className="py-20 bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E8F7F4] text-[#0F3D46] border border-[#14B8A6]/30 text-xs font-bold mb-3">
            <Shield className="w-3.5 h-3.5 text-[#14B8A6]" />
            <span>Enterprise Healthcare Standards</span>
          </div>
          <h2 className="text-3xl font-black text-[#0F3D46]">
            Security, Privacy & Compliance First
          </h2>
          <p className="text-[#243B53]/70 text-sm mt-2">
            Built following IRDAI data governance principles and HIPAA healthcare privacy safeguards.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {securityFeatures.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="p-6 rounded-2xl border border-slate-200 bg-[#F5F8FA] flex gap-4 shadow-xs"
              >
                <div className="p-3 h-fit rounded-xl bg-[#E8F7F4] text-[#0F3D46] border border-[#14B8A6]/30 shrink-0">
                  <Icon className="w-5 h-5 text-[#14B8A6]" />
                </div>
                <div>
                  <h3 className="font-black text-sm text-[#0F3D46] mb-1">
                    {feat.title}
                  </h3>
                  <p className="text-xs text-[#243B53]/70 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
