import React from 'react';
import Link from 'next/link';
import { User, Building2, ShieldCheck, ArrowRight } from 'lucide-react';

export function RolesSection() {
  const roles = [
    {
      title: 'Patient Portal',
      role: 'customer',
      badge: 'Individual Claimant',
      icon: User,
      desc: 'Transparent claim submission, live AI tracking, instant document re-upload upon reviewer queries.',
      features: [
        'Direct claim submission with itemized uploads',
        'Real-time claim status & timeline progression',
        'Response to insurer document requests with 1-click',
        'Transparent breakdown of approved amounts and deductions',
      ],
      ctaText: 'Access Patient Portal',
      href: '/patient',
    },
    {
      title: 'Hospital TPA Desk',
      role: 'hospital',
      badge: 'Healthcare Provider',
      icon: Building2,
      desc: 'Streamlined cashless & reimbursement filing on behalf of hospitalized patients with NABH compliance.',
      features: [
        'Register in-hospital patients with ABHA & Policy ID',
        'Submit claims directly with clinical discharge summaries',
        'Resolve insurer medical queries and upload addenda',
        'Track hospital billing reimbursement pipeline',
      ],
      ctaText: 'Access Hospital Desk',
      href: '/hospital',
    },
    {
      title: 'Insurance Reviewer Workbench',
      role: 'insurance',
      badge: 'Claims Adjudicator',
      icon: ShieldCheck,
      desc: 'Deep claim inspector with original documents side-by-side with AI extractions, RAG clauses, and audit stamps.',
      features: [
        'Centralized claim queue with multi-criteria filtering',
        'Side-by-side OCR, extracted JSON & policy evidence',
        'Arithmetic & duplicate billing forensics',
        'Human authorized decision recording with digital signature',
      ],
      ctaText: 'Access Reviewer Workbench',
      href: '/insurance',
    },
  ];

  return (
    <section className="py-20 bg-[#F5F8FA] border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-[#14B8A6]">
            Unified Ecosystem
          </span>
          <h2 className="text-3xl font-black text-[#0F3D46] mt-2 mb-4">
            Three Specialized Workspaces. One Single Application.
          </h2>
          <p className="text-[#243B53]/70 text-sm">
            Strict role-based access control guarantees privacy while creating seamless collaboration across stakeholders.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {roles.map((r, idx) => {
            const Icon = r.icon;
            return (
              <div
                key={idx}
                className="rounded-3xl p-8 border border-slate-200 bg-white shadow-sm flex flex-col justify-between transition-all hover:shadow-xl hover:border-[#14B8A6]/60"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="p-3.5 rounded-2xl bg-[#E8F7F4] text-[#0F3D46] border border-[#14B8A6]/30 shadow-xs">
                      <Icon className="w-6 h-6 text-[#14B8A6]" />
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#F5F8FA] text-[#0F3D46] border border-slate-200">
                      {r.badge}
                    </span>
                  </div>

                  <h3 className="text-xl font-black text-[#0F3D46] mb-2">
                    {r.title}
                  </h3>
                  <p className="text-xs text-[#243B53]/70 leading-relaxed mb-6">
                    {r.desc}
                  </p>

                  <ul className="space-y-3 mb-8">
                    {r.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-xs text-[#243B53]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#14B8A6] mt-1.5 shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={r.href}
                  className="w-full py-3 rounded-xl bg-[#14B8A6] hover:bg-[#0d9488] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
                >
                  <span>{r.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
