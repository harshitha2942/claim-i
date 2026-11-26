'use client';

import React, { useState } from 'react';
import { useClaims } from '@/context/ClaimsContext';
import { useAuth } from '@/context/AuthContext';
import { DocumentType, Claim } from '@/types/claim';
import {
  FileText,
  User,
  Building2,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  X,
  FileCheck,
  Sparkles,
} from 'lucide-react';

interface SubmitClaimWizardProps {
  onSuccess: (claimId: string) => void;
  onCancel: () => void;
}

export function SubmitClaimWizard({ onSuccess, onCancel }: SubmitClaimWizardProps) {
  const { user } = useAuth();
  const { submitNewClaim } = useClaims();

  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedClaim, setSubmittedClaim] = useState<Claim | null>(null);
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    patientName: user?.name || 'Aarav Sharma',
    patientAge: 34,
    patientGender: 'Male' as 'Male' | 'Female' | 'Other',
    patientPhone: user?.phone || '+91 98201 44521',
    patientEmail: user?.email || 'aarav.sharma@gmail.com',
    policyNumber: user?.policyNumber || 'STAR-COMP-2024-88912',
    policyName: 'Star Health Comprehensive Health Shield Plan',
    hospitalName: 'Apollo Super Speciality Hospital, New Delhi',
    treatingDoctor: 'Dr. Vivek Sengupta, MS General Surgery',
    admissionDate: '2026-03-10',
    dischargeDate: '2026-03-13',
    diagnosis: 'Acute Appendicitis with Localized Peritonitis',
    icdCode: 'K35.80',
    treatmentType: 'Surgical' as 'Inpatient Medical' | 'Surgical' | 'Day Care' | 'Emergency',
    claimedAmount: 148500,
  });

  const [uploadedFiles, setUploadedFiles] = useState<{
    name: string;
    type: DocumentType;
    size: number;
    file?: File;
  }[]>([
    {
      name: 'Apollo_Final_Itemized_Hospital_Bill_INV8821.pdf',
      type: 'Hospital Bill',
      size: 1845200,
    },
    {
      name: 'Discharge_Summary_Aarav_Sharma.pdf',
      type: 'Discharge Summary',
      size: 924500,
    },
    {
      name: 'Ultrasound_Abdomen_and_Blood_Reports.pdf',
      type: 'Diagnostic Report',
      size: 1412000,
    },
  ]);

  const [newFileDocType, setNewFileDocType] = useState<DocumentType>('Hospital Bill');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploadedFiles((prev) => [
        ...prev,
        {
          name: file.name,
          type: newFileDocType,
          size: file.size,
          file,
        },
      ]);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return; // Prevent multiple submissions
    if (uploadedFiles.length === 0) {
      alert('Please upload at least one hospital bill or discharge summary.');
      return;
    }

    setIsSubmitting(true);
    setSubmissionError(null);
    try {
      const createdClaim = await submitNewClaim({
        ...formData,
        documents: uploadedFiles,
      });
      setIsSubmitting(false);
      setSubmittedClaim(createdClaim);
    } catch (err: any) {
      setIsSubmitting(false);
      setSubmissionError(err?.message || 'Failed to submit claim. Please check your network and try again.');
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
            Your claim has been securely saved in the database and is now accessible to the Insurance Officer Review Queue.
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
            <span className="text-xs text-[#243B53]/70 font-semibold">Patient Name:</span>
            <span className="text-xs font-bold text-[#0F3D46]">{submittedClaim.patientName}</span>
          </div>
          <div className="flex justify-between items-center py-1 border-b border-slate-200">
            <span className="text-xs text-[#243B53]/70 font-semibold">Total Claimed:</span>
            <span className="text-xs font-black text-[#0F3D46]">₹{submittedClaim.claimedAmount.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center py-1">
            <span className="text-xs text-[#243B53]/70 font-semibold">Officer Adjudication Queue:</span>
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
            Return to My Claims
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
      {/* Header in Deep Medical Teal */}
      <div className="bg-[#0F3D46] px-6 py-6 text-white border-b border-[#0a2c32]">
        <div className="flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#154a54] border border-[#14B8A6]/40 text-[#E8F7F4] text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#14B8A6]" />
              <span>AI-Assisted Submission Wizard</span>
            </div>
            <h2 className="text-xl font-black tracking-tight text-white">
              Submit Healthcare Insurance Claim
            </h2>
            <p className="text-xs text-[#E8F7F4]/80 mt-1">
              Provide hospitalization records. The AI engine will automatically parse invoices and match policy clauses.
            </p>
          </div>
          <button
            onClick={onCancel}
            className="p-2 text-white/70 hover:text-white rounded-xl hover:bg-[#154a54] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Multi-step progress bar */}
        <div className="mt-6 grid grid-cols-4 gap-2">
          {[
            { num: 1, label: 'Patient & Policy', shortLabel: 'Patient' },
            { num: 2, label: 'Treatment Details', shortLabel: 'Treatment' },
            { num: 3, label: 'Upload Documents', shortLabel: 'Upload' },
            { num: 4, label: 'Review & Confirm', shortLabel: 'Review' },
          ].map((s) => (
            <div key={s.num} className="text-center">
              <div
                className={`h-2 rounded-full mb-1 transition-all ${
                  step >= s.num ? 'bg-[#14B8A6]' : 'bg-[#154a54]'
                }`}
              />
              <span
                className={`text-[10px] sm:text-[11px] font-semibold truncate block ${
                  step >= s.num ? 'text-white font-bold' : 'text-[#E8F7F4]/60'
                }`}
              >
                <span className="sm:hidden">{s.num}. {s.shortLabel}</span>
                <span className="hidden sm:inline">{s.num}. {s.label}</span>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Form Steps */}
      <form onSubmit={handleSubmit} className="p-6 sm:p-8">
        {/* STEP 1: Patient & Policy */}
        {step === 1 && (
          <div className="space-y-6">
            <h3 className="text-base font-black text-[#0F3D46] flex items-center gap-2">
              <User className="w-5 h-5 text-[#14B8A6]" />
              <span>Step 1: Patient & Policy Verification</span>
            </h3>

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
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#243B53] mb-1">
                  Mobile Number *
                </label>
                <input
                  type="text"
                  required
                  value={formData.patientPhone}
                  onChange={(e) => setFormData({ ...formData, patientPhone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] focus:ring-2 focus:ring-[#14B8A6] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#243B53] mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={formData.patientEmail}
                  onChange={(e) => setFormData({ ...formData, patientEmail: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] focus:ring-2 focus:ring-[#14B8A6] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#243B53] mb-1">
                  Health Insurance Policy Number *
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
                  Insurance Provider / Policy Plan *
                </label>
                <select
                  value={formData.policyName}
                  onChange={(e) => setFormData({ ...formData, policyName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] focus:ring-2 focus:ring-[#14B8A6] outline-none"
                >
                  <option value="Star Health Comprehensive Health Shield Plan">
                    Star Health Comprehensive Health Shield Plan
                  </option>
                  <option value="HDFC ERGO Optima Secure Global Shield">
                    HDFC ERGO Optima Secure Global Shield
                  </option>
                  <option value="Care Health Comprehensive Classic">
                    Care Health Comprehensive Classic
                  </option>
                </select>
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-6 py-2.5 rounded-xl bg-[#14B8A6] hover:bg-[#0d9488] text-white font-bold text-xs flex items-center gap-2 shadow-sm"
              >
                <span>Continue to Treatment Info</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Treatment & Hospital Details */}
        {step === 2 && (
          <div className="space-y-6">
            <h3 className="text-base font-black text-[#0F3D46] flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#14B8A6]" />
              <span>Step 2: Hospitalization & Treatment Details</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#243B53] mb-1">
                  Hospital Name & Branch *
                </label>
                <input
                  type="text"
                  required
                  value={formData.hospitalName}
                  onChange={(e) => setFormData({ ...formData, hospitalName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] focus:ring-2 focus:ring-[#14B8A6] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#243B53] mb-1">
                  Treating Consultant / Surgeon *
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
                  Treatment Type *
                </label>
                <select
                  value={formData.treatmentType}
                  onChange={(e) => setFormData({ ...formData, treatmentType: e.target.value as any })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] focus:ring-2 focus:ring-[#14B8A6] outline-none"
                >
                  <option value="Surgical">Surgical Procedure</option>
                  <option value="Inpatient Medical">Inpatient Medical Management</option>
                  <option value="Day Care">Day Care Procedure</option>
                  <option value="Emergency">Emergency ICU Care</option>
                </select>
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

              <div>
                <label className="block text-xs font-bold text-[#243B53] mb-1">
                  Clinical Diagnosis *
                </label>
                <input
                  type="text"
                  required
                  value={formData.diagnosis}
                  onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] focus:ring-2 focus:ring-[#14B8A6] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#243B53] mb-1">
                  ICD-10 Diagnostic Code
                </label>
                <input
                  type="text"
                  value={formData.icdCode}
                  onChange={(e) => setFormData({ ...formData, icdCode: e.target.value })}
                  placeholder="e.g. K35.80"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-mono text-[#0F3D46] focus:ring-2 focus:ring-[#14B8A6] outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#243B53] mb-1">
                  Total Claimed Amount (INR ₹) *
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

            <div className="flex justify-between pt-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-5 py-2.5 rounded-xl border border-[#14B8A6] bg-white text-[#0F3D46] hover:bg-[#E8F7F4] font-bold text-xs flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-6 py-2.5 rounded-xl bg-[#14B8A6] hover:bg-[#0d9488] text-white font-bold text-xs flex items-center gap-2 shadow-sm"
              >
                <span>Continue to Upload Documents</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Upload Documents */}
        {step === 3 && (
          <div className="space-y-6">
            <h3 className="text-base font-black text-[#0F3D46] flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-[#14B8A6]" />
              <span>Step 3: Upload Medical Documents & Bills</span>
            </h3>

            {/* Document Uploader Area with Soft Mint Background */}
            <div className="p-8 rounded-3xl border-2 border-dashed border-[#14B8A6] bg-[#E8F7F4] text-center">
              <div className="max-w-md mx-auto space-y-3">
                <div className="mx-auto w-12 h-12 rounded-2xl bg-white text-[#14B8A6] flex items-center justify-center shadow-sm">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0F3D46]">
                    Upload Hospital Bills, Discharge Summary, Prescriptions & Reports
                  </p>
                  <p className="text-xs text-[#243B53]/70 mt-0.5">
                    Supports scanned PDFs, JPG, and PNG files (Max 15MB each)
                  </p>
                </div>

                <div className="flex items-center justify-center gap-2 pt-2">
                  <select
                    value={newFileDocType}
                    onChange={(e) => setNewFileDocType(e.target.value as DocumentType)}
                    className="px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white text-[#243B53] font-semibold"
                  >
                    <option value="Hospital Bill">Hospital Bill (Invoice)</option>
                    <option value="Discharge Summary">Discharge Summary</option>
                    <option value="Prescription">Prescription</option>
                    <option value="Diagnostic Report">Diagnostic / Radiology Report</option>
                    <option value="Laboratory Report">Laboratory Report</option>
                    <option value="Medical Certificate">Medical Certificate</option>
                    <option value="Other">Other Supporting Document</option>
                  </select>

                  <label className="cursor-pointer px-4 py-2 bg-[#14B8A6] hover:bg-[#0d9488] text-white rounded-xl text-xs font-bold transition-colors shadow-sm">
                    <span>Browse File</span>
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Uploaded Documents List */}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#243B53]/70 mb-3 flex items-center justify-between">
                <span>Attached Documents ({uploadedFiles.length})</span>
                <span className="text-[#14B8A6] font-bold">Ready for OCR Analysis</span>
              </div>

              <div className="space-y-2">
                {uploadedFiles.map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 bg-[#F5F8FA]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-[#E8F7F4] text-[#0F3D46]">
                        <FileText className="w-4 h-4 text-[#14B8A6]" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#0F3D46]">
                          {file.name}
                        </p>
                        <p className="text-[11px] text-[#243B53]/70">
                          {file.type} • {(file.size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      className="text-slate-400 hover:text-[#EF4444] p-1 rounded-md transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between pt-4">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-5 py-2.5 rounded-xl border border-[#14B8A6] bg-white text-[#0F3D46] hover:bg-[#E8F7F4] font-bold text-xs flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="px-6 py-2.5 rounded-xl bg-[#14B8A6] hover:bg-[#0d9488] text-white font-bold text-xs flex items-center gap-2 shadow-sm"
              >
                <span>Review & Confirm</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Review & Submit */}
        {step === 4 && (
          <div className="space-y-6">
            <h3 className="text-base font-black text-[#0F3D46] flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-[#10B981]" />
              <span>Step 4: Final Claim Verification & Submission</span>
            </h3>

            <div className="bg-[#F5F8FA] rounded-2xl p-5 border border-slate-200 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-[#243B53]/60 block font-semibold">Patient Name</span>
                  <span className="font-bold text-[#0F3D46]">
                    {formData.patientName} ({formData.patientAge}Y / {formData.patientGender})
                  </span>
                </div>
                <div>
                  <span className="text-[#243B53]/60 block font-semibold">Policy Number</span>
                  <span className="font-mono font-bold text-[#0F3D46]">
                    {formData.policyNumber}
                  </span>
                </div>
                <div>
                  <span className="text-[#243B53]/60 block font-semibold">Hospital</span>
                  <span className="font-bold text-[#0F3D46] truncate block">
                    {formData.hospitalName}
                  </span>
                </div>
                <div>
                  <span className="text-[#243B53]/60 block font-semibold">Diagnosis</span>
                  <span className="font-bold text-[#0F3D46]">
                    {formData.diagnosis}
                  </span>
                </div>
                <div>
                  <span className="text-[#243B53]/60 block font-semibold">Admission Period</span>
                  <span className="font-bold text-[#0F3D46]">
                    {formData.admissionDate} to {formData.dischargeDate}
                  </span>
                </div>
                <div>
                  <span className="text-[#243B53]/60 block font-semibold">Total Claimed</span>
                  <span className="text-base font-black text-[#0F3D46]">
                    ₹{formData.claimedAmount.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-3">
                <span className="text-[11px] font-bold text-[#243B53]/60 uppercase tracking-wider block mb-2">
                  Documents Included for AI OCR Extraction ({uploadedFiles.length})
                </span>
                <div className="flex flex-wrap gap-2">
                  {uploadedFiles.map((f, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#0F3D46]"
                    >
                      {f.name} ({f.type})
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* AI Processing Panel in Soft Mint */}
            <div className="bg-[#E8F7F4] p-5 rounded-2xl border border-[#14B8A6]/40 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-[#14B8A6] shrink-0 mt-0.5" />
              <div className="text-xs text-[#0F3D46] leading-relaxed">
                <span className="font-black text-[#0F3D46]">
                  Instant AI Processing Pipeline:
                </span>{' '}
                Upon submission, ClaimSense AI will automatically run PaddleOCR, Pydantic structured data parsing, pgvector policy retrieval, arithmetic cross-checks, and document integrity hashing in the background.
              </div>
            </div>

            {submissionError && (
              <div className="bg-[#FEF2F2] p-4 rounded-2xl border border-[#FECACA] flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-[#EF4444] shrink-0 mt-0.5" />
                <div className="text-xs text-[#B91C1C]">
                  <span className="font-bold">Submission Failed:</span> {submissionError}
                  <p className="mt-1 text-[#243B53]/70">Your documents and form data are intact. Please click retry below.</p>
                </div>
              </div>
            )}

            <div className="flex justify-between pt-4">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-5 py-2.5 rounded-xl border border-[#14B8A6] bg-white text-[#0F3D46] hover:bg-[#E8F7F4] font-bold text-xs flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-8 py-3 rounded-xl bg-[#14B8A6] hover:bg-[#0d9488] text-white font-black text-xs sm:text-sm flex items-center gap-2 shadow-md disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                    <span>Processing Submission...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Submit Claim to Insurance</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
