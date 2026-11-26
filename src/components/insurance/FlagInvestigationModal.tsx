'use client';

import React, { useState } from 'react';
import { X, ShieldAlert, AlertTriangle } from 'lucide-react';

interface FlagInvestigationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (reason: string) => Promise<boolean>;
  claimNumber: string;
}

export function FlagInvestigationModal({
  isOpen,
  onClose,
  onSubmit,
  claimNumber,
}: FlagInvestigationModalProps) {
  const [reason, setReason] = useState(
    'Potential irregularity detected – repeated bill number BL-MAX-2026-8819 matches prior claim with conflicting dates and altered patient metadata. Forensic verification requested.'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await onSubmit(reason);
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0F3D46]/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header in Deep Medical Teal */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-[#F5F8FA] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]">
              <ShieldAlert className="w-5 h-5 text-[#EF4444]" />
            </div>
            <div>
              <h3 className="font-black text-sm text-[#0F3D46]">
                Flag Claim for Fraud Investigation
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
          <div className="bg-[#FEF2F2] p-4 rounded-2xl border border-[#FECACA] flex items-start gap-2.5 text-xs text-[#991B1C]">
            <AlertTriangle className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
            <div>
              <span className="font-black block mb-0.5">Integrity Compliance Directive:</span>
              Automated indicators must never label a claim fraudulent on their own. Flagging places the claim under human forensic investigation.
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#243B53] mb-1">
              Detailed Reason for Investigation Flag *
            </label>
            <textarea
              required
              rows={4}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="State the specific discrepancy, billing collision, or document anomaly..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] outline-none focus:ring-2 focus:ring-[#EF4444]"
            />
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
              className="px-5 py-2.5 rounded-xl bg-[#EF4444] hover:bg-[#dc2626] text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all disabled:opacity-50"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Flagging...' : 'Flag & Assign Investigator'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
