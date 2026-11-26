import React from 'react';
import {
  UploadCloud,
  Cpu,
  FileCheck2,
  UserCheck,
  Database,
} from 'lucide-react';

export function HowItWorks() {
  const steps = [
    {
      num: '01',
      title: 'Claim Submission',
      desc: 'Patient or Hospital submits treatment details and uploads hospital bills, discharge summary, prescriptions, and lab reports.',
      icon: UploadCloud,
    },
    {
      num: '02',
      title: 'OCR & Structured Extraction',
      desc: 'PaddleOCR extracts document text. Configurable AI parses patient data, diagnoses, ICD codes, itemized lines into validated Pydantic schemas.',
      icon: Cpu,
    },
    {
      num: '03',
      title: 'Policy RAG & Verification',
      desc: 'pgvector retrieves exact policy clauses. Python engines verify line-item arithmetic, timeline consistency, sublimits, exclusions, and duplicate hashes.',
      icon: Database,
    },
    {
      num: '04',
      title: 'Advisory Report Generation',
      desc: 'A structured AI assessment report with risk score, payable calculation, clause citations, and detected missing documents is generated.',
      icon: FileCheck2,
    },
    {
      num: '05',
      title: 'Authorized Human Decision',
      desc: 'Insurance reviewer examines original documents alongside AI findings. Reviewer decides: Approve, Partially Approve, Query Docs, or Flag Investigation.',
      icon: UserCheck,
    },
  ];

  return (
    <section className="py-20 bg-[#F5F8FA] border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-[#14B8A6]">
            End-to-End Claim Lifecycle
          </span>
          <h2 className="text-3xl font-black text-[#0F3D46] mt-2 mb-4">
            How ClaimSense AI Works
          </h2>
          <p className="text-[#243B53]/70 text-sm">
            From patient admission to final insurance adjudication: an auditable, transparent, and AI-accelerated claim journey.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative group hover:shadow-md hover:border-[#14B8A6]/60 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 rounded-xl bg-[#E8F7F4] text-[#0F3D46] border border-[#14B8A6]/30">
                      <Icon className="w-5 h-5 text-[#14B8A6]" />
                    </div>
                    <span className="text-2xl font-black text-[#E8F7F4] group-hover:text-[#14B8A6]/30 transition-colors">
                      {step.num}
                    </span>
                  </div>
                  <h3 className="font-black text-[#0F3D46] text-sm mb-2">
                    {step.title}
                  </h3>
                  <p className="text-xs text-[#243B53]/70 leading-relaxed">
                    {step.desc}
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
