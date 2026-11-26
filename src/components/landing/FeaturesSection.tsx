import React from 'react';
import {
  ScanLine,
  SearchCode,
  Calculator,
  ShieldCheck,
  FileQuestion,
  FileSpreadsheet,
} from 'lucide-react';

export function FeaturesSection() {
  const features = [
    {
      title: 'Automated Multi-Format OCR',
      desc: 'Processes digital and scanned hospital bills, discharge summaries, and handwritten prescriptions with confidence scoring.',
      icon: ScanLine,
    },
    {
      title: 'Structured Pydantic Extraction',
      desc: 'Converts unstructured medical documents into typed JSON records: itemized line items, ICD-10 diagnosis codes, and billing dates.',
      icon: SearchCode,
    },
    {
      title: 'Policy RAG via pgvector',
      desc: 'Retrieves applicable insurance clauses, sublimits, room rent caps, and waiting period stipulations matching the claim condition.',
      icon: FileSpreadsheet,
    },
    {
      title: 'Line-Item Financial Verification',
      desc: 'Validates arithmetic consistency between bill line items and invoice totals, identifies non-payable items per IRDAI lists.',
      icon: Calculator,
    },
    {
      title: 'Document Integrity Analysis',
      desc: 'Cryptographic SHA-256 hash checking prevents duplicate billing, catches repeated bill numbers, and flags metadata anomalies.',
      icon: ShieldCheck,
    },
    {
      title: 'Missing Document Detection',
      desc: 'Automatically cross-checks required clinical documents against policy conditions and triggers targeted upload requests.',
      icon: FileQuestion,
    },
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-[#14B8A6]">
            Core Engine Capabilities
          </span>
          <h2 className="text-3xl font-black text-[#0F3D46] mt-2 mb-4">
            Engineered for Precision & Compliance
          </h2>
          <p className="text-[#243B53]/70 text-sm">
            ClaimSense AI eliminates manual paperwork bottlenecks while upholding rigorous fraud prevention standards.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="p-6 rounded-2xl border border-slate-200 bg-[#F5F8FA] hover:border-[#14B8A6]/60 hover:bg-white transition-all shadow-xs group"
              >
                <div className="p-3 w-fit rounded-xl bg-[#E8F7F4] text-[#0F3D46] border border-[#14B8A6]/30 mb-4 group-hover:scale-110 transition-transform">
                  <Icon className="w-5 h-5 text-[#14B8A6]" />
                </div>
                <h3 className="text-base font-black text-[#0F3D46] mb-2">
                  {feat.title}
                </h3>
                <p className="text-xs text-[#243B53]/70 leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
