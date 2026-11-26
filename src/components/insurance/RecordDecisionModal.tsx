'use client';

import React, { useState } from 'react';
import { X, ShieldCheck } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

interface RecordDecisionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (
    decision: 'approved' | 'partially_approved' | 'rejected',
    approvedAmount: number,
    reason: string,
    comments: string
  ) => Promise<boolean>;
  claimNumber: string;
  claimedAmount: number;
  aiRecommendedAmount: number;
}

export function RecordDecisionModal({
  isOpen,
  onClose,
  onSubmit,
  claimNumber,
  claimedAmount,
  aiRecommendedAmount,
}: RecordDecisionModalProps) {
  const { user } = useAuth();
  const [decision, setDecision] = useState<'approved' | 'partially_approved' | 'rejected'>('approved');
  const [approvedAmount, setApprovedAmount] = useState<number>(aiRecommendedAmount || claimedAmount);
  const [reason, setReason] = useState('Medical necessity validated; policy clauses satisfied.');
  const [comments, setComments] = useState(
    'Reviewed itemized hospital invoices and clinical discharge summary. All room rent rates and surgical fees align with policy sublimits. Deductions applied strictly in accordance with IRDAI non-payable consumables list.'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleDecisionChange = (newDecision: 'approved' | 'partially_approved' | 'rejected') => {
    setDecision(newDecision);
    if (newDecision === 'approved') {
      setApprovedAmount(claimedAmount);
      setReason('Full approval as per policy schedule.');
    } else if (newDecision === 'partially_approved') {
      setApprovedAmount(aiRecommendedAmount || Math.round(claimedAmount * 0.85));
      setReason('Room rent capping and non-payable consumables deducted.');
    } else {
      setApprovedAmount(0);
      setReason('Exclusion applied under Policy General Exclusions.');
    }
  };

  const deductions = decision === 'rejected' ? claimedAmount : Math.max(0, claimedAmount - approvedAmount);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await onSubmit(decision, approvedAmount, reason, comments);
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0F3D46]/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header in Deep Medical Teal */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-[#F5F8FA] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#E8F7F4] text-[#0F3D46] border border-[#14B8A6]/30">
              <ShieldCheck className="w-5 h-5 text-[#14B8A6]" />
            </div>
            <div>
              <h3 className="font-black text-sm text-[#0F3D46]">
                Record Authorized Final Claim Decision
              </h3>
              <p className="text-xs text-[#243B53]/70 font-mono">
                Claim: {claimNumber} • Reviewer: {user?.name || 'Dr. Priya Nair, MD'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
          {/* Decision Selector */}
          <div>
            <label className="block text-xs font-bold text-[#243B53] mb-2">
              Adjudication Decision *
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'approved', label: 'Approved', activeColor: 'border-[#10B981] bg-[#ECFDF5] text-[#065F46] ring-2 ring-[#10B981]' },
                { id: 'partially_approved', label: 'Partially Approved', activeColor: 'border-[#14B8A6] bg-[#E8F7F4] text-[#0F3D46] ring-2 ring-[#14B8A6]' },
                { id: 'rejected', label: 'Rejected', activeColor: 'border-[#EF4444] bg-[#FEF2F2] text-[#B91C1C] ring-2 ring-[#EF4444]' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleDecisionChange(opt.id as any)}
                  className={`p-3 rounded-2xl border text-xs font-bold text-center transition-all ${
                    decision === opt.id
                      ? `${opt.activeColor} shadow-sm`
                      : 'border-slate-200 text-[#243B53] hover:bg-[#F5F8FA]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Amount Calculation */}
          {decision !== 'rejected' && (
            <div className="bg-[#F5F8FA] p-4 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex justify-between text-xs">
                <span className="text-[#243B53]/70 font-semibold">Gross Claimed Invoiced:</span>
                <span className="font-bold text-[#0F3D46]">
                  {formatCurrency(claimedAmount)}
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#243B53] mb-1">
                  Authorized Payable Amount (INR ₹) *
                </label>
                <input
                  type="number"
                  required
                  value={approvedAmount}
                  onChange={(e) => setApprovedAmount(parseInt(e.target.value) || 0)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-base font-black text-[#065F46] outline-none focus:ring-2 focus:ring-[#14B8A6]"
                />
              </div>

              <div className="flex justify-between text-xs pt-1 border-t border-slate-200">
                <span className="text-[#243B53]/70 font-semibold">Deductions Applied:</span>
                <span className="font-black text-[#B91C1C]">
                  {formatCurrency(deductions)}
                </span>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#243B53] mb-1">
              Primary Adjudication Reason *
            </label>
            <input
              type="text"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] outline-none focus:ring-2 focus:ring-[#14B8A6]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#243B53] mb-1">
              Reviewer Assessment Notes & Clinical Remarks *
            </label>
            <textarea
              required
              rows={3}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] outline-none focus:ring-2 focus:ring-[#14B8A6]"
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
              className="px-6 py-2.5 rounded-xl bg-[#14B8A6] hover:bg-[#0d9488] text-white font-black text-xs shadow-md transition-all disabled:opacity-50"
            >
              {isSubmitting ? 'Recording Decision...' : 'Sign & Record Final Decision'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
