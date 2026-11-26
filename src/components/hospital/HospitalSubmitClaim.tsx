'use client';

import React, { useState } from 'react';
import { useClaims } from '@/context/ClaimsContext';
import { useAuth } from '@/context/AuthContext';
import { DocumentType, Claim } from '@/types/claim';
import {
  FileText,
  UploadCloud,
  CheckCircle2,
  X,
  ArrowRight,
} from 'lucide-react';

interface HospitalSubmitClaimProps {
  onSuccess: (claimId: string) => void;
  onCancel: () => void;
}

export function HospitalSubmitClaim({ onSuccess, onCancel }: HospitalSubmitClaimProps) {
  const { user, organization } = useAuth();
  const { submitNewClaim } = useClaims();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedClaim, setSubmittedClaim] = useState<Claim | null>(null);
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    patientName: 'Meera Iyer',
    patientAge: 58,
    patientGender: 'Female' as 'Male' | 'Female' | 'Other',
    patientPhone: '+91 94441 23098',
    patientEmail: 'meera.iyer@gmail.com',
    policyNumber: 'STAR-COMP-2024-88912',
    policyName: 'Star Health Comprehensive Health Shield Plan',
    hospitalName: organization?.name || 'Apollo Super Speciality Hospital, New Delhi',
    treatingDoctor: 'Dr. Ashok Seth, MD, DM Cardiology',
    admissionDate: '2026-03-01',
    dischargeDate: '2026-03-04',
    diagnosis: 'Coronary Artery Disease - NSTEMI with Critical LAD Stenosis',
    icdCode: 'I21.4',
    treatmentType: 'Surgical' as 'Inpatient Medical' | 'Surgical' | 'Day Care' | 'Emergency',
    claimedAmount: 320000,
  });

  const [files, setFiles] = useState<{ name: string; type: DocumentType; size: number; file?: File }[]>([
    { name: 'Hospital_Final_IPD_Invoice_INV9042.pdf', type: 'Hospital Bill', size: 2100000 },
    { name: 'Cardiology_Discharge_Summary_Meera.pdf', type: 'Discharge Summary', size: 1100000 },
  ]);

  const [newDocType, setNewDocType] = useState<DocumentType>('Diagnostic Report');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFiles((prev) => [
        ...prev,
        {
          name: file.name,
          type: newDocType,
          size: file.size,
          file,
        },
      ]);
    }
  };

  const removeFile = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return; // Prevent multiple submissions
    if (files.length === 0) {
      alert('Please attach at least the itemized hospital bill.');
      return;
    }

    setIsSubmitting(true);
    setSubmissionError(null);
    try {
      const newClaim = await submitNewClaim({
        ...formData,
        documents: files,
      });
      setIsSubmitting(false);
      setSubmittedClaim(newClaim);
    } catch (err: any) {
      setIsSubmitting(false);
      setSubmissionError(err?.message || 'Failed to submit hospital claim. Please try again.');
    }
  };

  if (submittedClaim) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden p-8 text-center space-y-6">
        <div className="w-16 h-16 bg-[#ECFDF5] border border-[#A7F3D0] rounded-full flex items-center justify-center mx-auto text-[#10B981]">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <div>
          <h2 className="text-2xl font-black text-[#0F3D46]">
            Claim Submitted Successfully!
          </h2>
          <p className="text-xs text-[#243B53]/70 mt-1">
            The hospital claim has been registered in the database and is now accessible in the Insurance Officer Review Queue.
          </p>
        </div>

        <div className="bg-[#F5F8FA] rounded-2xl p-5 border border-slate-200 text-left space-y-3">
          <div className="flex justify-between items-center py-1 border-b border-slate-200">
            <span className="text-xs text-[#243B53]/70 font-semibold">Generated Claim ID:</span>
            <span className="text-sm font-mono font-black text-[#14B8A6]">
              {submittedClaim.claimNumber}
            </span>
          </div>
          <div className="flex justify-between items-center py-1 border-b border-slate-200">
            <span className="text-xs text-[#243B53]/70 font-semibold">Initial Status:</span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
              <span className="w-2 h-2 rounded-full bg-[#3B82F6]"></span>
              {submittedClaim.status}
            </span>
          </div>
          <div className="flex justify-between items-center py-1 border-b border-slate-200">
            <span className="text-xs text-[#243B53]/70 font-semibold">Patient:</span>
            <span className="text-xs font-bold text-[#0F3D46]">{submittedClaim.patientName}</span>
          </div>
          <div className="flex justify-between items-center py-1 border-b border-slate-200">
            <span className="text-xs text-[#243B53]/70 font-semibold">Hospital Billed Amount:</span>
            <span className="text-xs font-black text-[#0F3D46]">₹{submittedClaim.claimedAmount.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center py-1">
            <span className="text-xs text-[#243B53]/70 font-semibold">Insurance Officer Queue:</span>
            <span className="text-xs font-semibold text-[#065F46] flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
              Confirmed Accessible
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <button
            onClick={() => onSuccess(submittedClaim.id)}
            className="px-6 py-3 rounded-xl bg-[#14B8A6] hover:bg-[#0d9488] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md"
          >
            <span>Track Claim Status</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={onCancel}
            className="px-5 py-3 rounded-xl border border-[#14B8A6] bg-white text-[#0F3D46] hover:bg-[#E8F7F4] font-bold text-xs"
          >
            Return to Claims List
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
      {/* Deep Medical Teal Header */}
      <div className="bg-[#0F3D46] px-6 py-6 text-white border-b border-[#0a2c32]">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-black tracking-tight text-white">
              Submit Direct Hospital TPA Claim
            </h2>
            <p className="text-xs text-[#E8F7F4]/80 mt-1">
              Enter patient admission details, itemized IPD invoice breakup, and discharge records.
            </p>
          </div>
          <button
            onClick={onCancel}
            className="p-2 text-white/70 hover:text-white rounded-xl hover:bg-[#154a54] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#243B53] mb-1">
              Patient Full Name *
            </label>
            <input
              type="text"
              required
              value={formData.patientName}
              onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] focus:ring-2 focus:ring-[#14B8A6] outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-[#243B53] mb-1">
                Age *
              </label>
              <input
                type="number"
                required
                value={formData.patientAge}
                onChange={(e) => setFormData({ ...formData, patientAge: parseInt(e.target.value) || 0 })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] focus:ring-2 focus:ring-[#14B8A6] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#243B53] mb-1">
                Gender *
              </label>
              <select
                value={formData.patientGender}
                onChange={(e) => setFormData({ ...formData, patientGender: e.target.value as any })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] focus:ring-2 focus:ring-[#14B8A6] outline-none"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#243B53] mb-1">
              Policy Number *
            </label>
            <input
              type="text"
              required
              value={formData.policyNumber}
              onChange={(e) => setFormData({ ...formData, policyNumber: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-mono font-bold text-[#0F3D46] focus:ring-2 focus:ring-[#14B8A6] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#243B53] mb-1">
              Treating Surgeon / Consultant *
            </label>
            <input
              type="text"
              required
              value={formData.treatingDoctor}
              onChange={(e) => setFormData({ ...formData, treatingDoctor: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] focus:ring-2 focus:ring-[#14B8A6] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#243B53] mb-1">
              Admission Date *
            </label>
            <input
              type="date"
              required
              value={formData.admissionDate}
              onChange={(e) => setFormData({ ...formData, admissionDate: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] focus:ring-2 focus:ring-[#14B8A6] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#243B53] mb-1">
              Discharge Date *
            </label>
            <input
              type="date"
              required
              value={formData.dischargeDate}
              onChange={(e) => setFormData({ ...formData, dischargeDate: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] focus:ring-2 focus:ring-[#14B8A6] outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-[#243B53] mb-1">
              Clinical Diagnosis & Treatment Rendered *
            </label>
            <input
              type="text"
              required
              value={formData.diagnosis}
              onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] focus:ring-2 focus:ring-[#14B8A6] outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-[#243B53] mb-1">
              Total Billed Hospital Invoices (INR ₹) *
            </label>
            <input
              type="number"
              required
              value={formData.claimedAmount}
              onChange={(e) => setFormData({ ...formData, claimedAmount: parseInt(e.target.value) || 0 })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-base font-black text-[#0F3D46] focus:ring-2 focus:ring-[#14B8A6] outline-none"
            />
          </div>
        </div>

        {/* Uploads in Soft Mint */}
        <div className="p-6 rounded-3xl bg-[#E8F7F4] border-2 border-dashed border-[#14B8A6] text-center space-y-3">
          <UploadCloud className="w-10 h-10 text-[#14B8A6] mx-auto" />
          <p className="text-xs font-bold text-[#0F3D46]">
            Attach Hospital Invoices, Pharmacy Bills, Lab Reports & Operative Notes
          </p>
          <div className="flex items-center justify-center gap-2">
            <select
              value={newDocType}
              onChange={(e) => setNewDocType(e.target.value as DocumentType)}
              className="px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white font-semibold text-[#0F3D46]"
            >
              <option value="Hospital Bill">Hospital Bill (Invoice)</option>
              <option value="Discharge Summary">Discharge Summary</option>
              <option value="Diagnostic Report">Diagnostic / Radiology</option>
              <option value="Prescription">Prescription</option>
              <option value="Other">Other Record</option>
            </select>
            <label className="cursor-pointer px-4 py-2 bg-[#14B8A6] hover:bg-[#0d9488] text-white rounded-xl text-xs font-bold shadow-sm">
              <span>Attach File</span>
              <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
        </div>

        {/* Attached Files */}
        <div className="space-y-2">
          {files.map((file, idx) => (
            <div key={idx} className="flex items-center justify-between p-3.5 rounded-2xl bg-[#F5F8FA] border border-slate-200">
              <div className="flex items-center gap-3">
                <FileText className="w-4 h-4 text-[#14B8A6]" />
                <span className="text-xs font-bold text-[#0F3D46]">{file.name}</span>
                <span className="text-[11px] text-slate-400">({file.type})</span>
              </div>
              <button type="button" onClick={() => removeFile(idx)} className="text-slate-400 hover:text-[#EF4444]">
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {submissionError && (
          <div className="p-4 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]">
            {submissionError}
          </div>
        )}

        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-xl border border-[#14B8A6] bg-white text-[#0F3D46] hover:bg-[#E8F7F4] font-bold text-xs"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 rounded-xl bg-[#14B8A6] hover:bg-[#0d9488] text-white font-black text-xs shadow-md disabled:opacity-50"
          >
            {isSubmitting ? 'Transmitting Claim...' : 'Submit Claim to Adjudicator'}
          </button>
        </div>
      </form>
    </div>
  );
}
