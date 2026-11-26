'use client';

import React, { useState } from 'react';
import { DocumentType } from '@/types/claim';
import { X, FileQuestion, Send } from 'lucide-react';

interface RequestDocumentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (docType: DocumentType, reason: string) => Promise<boolean>;
  claimNumber: string;
}

export function RequestDocumentsModal({
  isOpen,
  onClose,
  onSubmit,
  claimNumber,
}: RequestDocumentsModalProps) {
  const [docType, setDocType] = useState<DocumentType>('Diagnostic Report');
  const [reason, setReason] = useState(
    'Please upload the original implant manufacturer barcode sticker along with the complete serial lot number and procedure recordings.'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await onSubmit(docType, reason);
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0F3D46]/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header in Deep Medical Teal */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-[#F5F8FA] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]">
              <FileQuestion className="w-5 h-5 text-[#F59E0B]" />
            </div>
            <div>
              <h3 className="font-black text-sm text-[#0F3D46]">
                Request Additional Documents
              </h3>
              <p className="text-xs text-[#243B53]/70 font-mono">
                Claim: {claimNumber}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
          <div>
            <label className="block text-xs font-bold text-[#243B53] mb-1">
              Required Document Category *
            </label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value as DocumentType)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-[#0F3D46] outline-none focus:ring-2 focus:ring-[#14B8A6]"
            >
              <option value="Hospital Bill">Itemized Hospital Bill with Breakup</option>
              <option value="Discharge Summary">Discharge Summary Signed by Surgeon</option>
              <option value="Prescription">Treating Doctor Prescriptions</option>
              <option value="Diagnostic Report">Diagnostic / Radiology / Cath Lab Report</option>
              <option value="Laboratory Report">Serial Laboratory / Pathology Findings</option>
              <option value="Medical Certificate">Treating Doctor Medical Certificate</option>
              <option value="Other">Implant Packaging Barcode / Other</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#243B53] mb-1">
              Specific Reason & Clarification Request *
            </label>
            <textarea
              required
              rows={4}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why this document is required as per policy terms..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] outline-none focus:ring-2 focus:ring-[#14B8A6]"
            />
            <p className="text-[11px] text-[#243B53]/70 mt-1">
              This request will immediately trigger an in-app and email notification to the patient & hospital TPA desk.
            </p>
          </div>

          <div className="pt-4 border-t border-slate-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-[#243B53] hover:text-[#0F3D46]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-[#F59E0B] hover:bg-[#d97706] text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Dispatching...' : 'Dispatch Document Query'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
