'use client';

import React, { useState, useEffect } from 'react';
import { X, Edit3, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface EditExtractedDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  claimId: string;
  claimNumber: string;
  initialData: {
    patientName?: string;
    hospitalName?: string;
    admissionDate?: string;
    dischargeDate?: string;
    diagnosis?: string;
    claimedAmount?: number;
  };
  onSave: (data: {
    patientName?: string;
    hospitalName?: string;
    admissionDate?: string;
    dischargeDate?: string;
    diagnosis?: string;
    claimedAmount?: number;
    reviewerNotes?: string;
  }) => Promise<boolean>;
}

export function EditExtractedDataModal({
  isOpen,
  onClose,
  claimId,
  claimNumber,
  initialData,
  onSave,
}: EditExtractedDataModalProps) {
  const { user } = useAuth();
  const [patientName, setPatientName] = useState(initialData.patientName || '');
  const [hospitalName, setHospitalName] = useState(initialData.hospitalName || '');
  const [admissionDate, setAdmissionDate] = useState(initialData.admissionDate || '');
  const [dischargeDate, setDischargeDate] = useState(initialData.dischargeDate || '');
  const [diagnosis, setDiagnosis] = useState(initialData.diagnosis || '');
  const [claimedAmount, setClaimedAmount] = useState<number>(initialData.claimedAmount || 0);
  const [reviewerNotes, setReviewerNotes] = useState(
    'Verified and corrected against hospital admission register & certified invoice.'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setPatientName(initialData.patientName || '');
    setHospitalName(initialData.hospitalName || '');
    setAdmissionDate(initialData.admissionDate || '');
    setDischargeDate(initialData.dischargeDate || '');
    setDiagnosis(initialData.diagnosis || '');
    setClaimedAmount(initialData.claimedAmount || 0);
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const ok = await onSave({
        patientName,
        hospitalName,
        admissionDate,
        dischargeDate,
        diagnosis,
        claimedAmount: Number(claimedAmount),
        reviewerNotes,
      });
      if (ok) {
        onClose();
      } else {
        setFeedback('Failed to update fields. Please check backend connection.');
      }
    } catch (err: any) {
      setFeedback(err.message || 'Error saving changes.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0F3D46]/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-[#F5F8FA] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#E8F7F4] text-[#0F3D46] border border-[#14B8A6]/30">
              <Edit3 className="w-5 h-5 text-[#14B8A6]" />
            </div>
            <div>
              <h3 className="font-black text-sm text-[#0F3D46]">
                Reviewer Corrections — OCR Extracted Data
              </h3>
              <p className="text-xs text-[#243B53]/70 font-mono">
                Claim: {claimNumber} • Officer: {user?.name || 'Authorized Reviewer'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
          {feedback && (
            <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-xl text-xs text-[#B91C1C] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#243B53] mb-1">
                Patient Full Name
              </label>
              <input
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[#0F3D46] focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#243B53] mb-1">
                Hospital / Provider Name
              </label>
              <input
                type="text"
                value={hospitalName}
                onChange={(e) => setHospitalName(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[#0F3D46] focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#243B53] mb-1">
                Admission Date
              </label>
              <input
                type="date"
                value={admissionDate}
                onChange={(e) => setAdmissionDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[#0F3D46] focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#243B53] mb-1">
                Discharge Date
              </label>
              <input
                type="date"
                value={dischargeDate}
                onChange={(e) => setDischargeDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[#0F3D46] focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-[#243B53] mb-1">
                Primary Diagnosis / Medical Condition
              </label>
              <input
                type="text"
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[#0F3D46] focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-[#243B53] mb-1">
                Claimed / Invoiced Amount (₹ INR)
              </label>
              <input
                type="number"
                step="0.01"
                value={claimedAmount}
                onChange={(e) => setClaimedAmount(parseFloat(e.target.value) || 0)}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-black text-[#0F3D46] focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-[#243B53] mb-1">
                Reviewer Adjudication Notes (Recorded in Audit Trail)
              </label>
              <textarea
                rows={2}
                value={reviewerNotes}
                onChange={(e) => setReviewerNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-[#243B53] focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[#243B53] hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-[#14B8A6] hover:bg-[#0d9488] text-white text-xs font-bold shadow-sm flex items-center gap-1.5 transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? 'Saving Corrections...' : 'Save Corrections & Update Audit'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
