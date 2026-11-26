'use client';

import React, { useState } from 'react';
import { useClaims } from '@/context/ClaimsContext';
import { useAuth } from '@/context/AuthContext';
import { DocumentType } from '@/types/claim';
import {
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

export function UploadDocumentsView() {
  const { claims, uploadRequestedDocument } = useClaims();
  const { user } = useAuth();

  const [selectedClaimId, setSelectedClaimId] = useState<string>(claims[0]?.id || '');
  const [docType, setDocType] = useState<DocumentType>('Hospital Bill');
  const [file, setFile] = useState<File | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const activeClaim = claims.find((c) => c.id === selectedClaimId);
  const openRequests = claims.flatMap((c) =>
    c.documentRequests.filter((r) => r.status === 'pending')
  );

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !selectedClaimId) {
      alert('Please select a claim and choose a file to upload.');
      return;
    }

    setIsUploading(true);
    const matchingReq = activeClaim?.documentRequests.find(
      (r) => r.documentType === docType && r.status === 'pending'
    );
    const reqId = matchingReq?.id || `req-direct-${Date.now()}`;

    await uploadRequestedDocument(selectedClaimId, reqId, file);
    setIsUploading(false);
    setUploadSuccess(true);
    setFile(null);
    setTimeout(() => setUploadSuccess(false), 4000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-xl font-black text-[#0F3D46]">
          Upload Medical & Billing Records
        </h2>
        <p className="text-xs text-[#243B53]/70">
          Submit supplemental records or fulfill open queries requested by insurance reviewers
        </p>
      </div>

      {/* Open Requests Notification Banner */}
      {openRequests.length > 0 && (
        <div className="bg-[#FFFBEB] rounded-2xl p-4 border border-[#FDE68A]">
          <div className="flex items-center gap-2 mb-2 text-xs font-bold text-[#92400E]">
            <AlertTriangle className="w-4 h-4 text-[#F59E0B]" />
            <span>Open Document Requests ({openRequests.length})</span>
          </div>
          <div className="space-y-2">
            {openRequests.map((req) => (
              <div
                key={req.id}
                onClick={() => {
                  setSelectedClaimId(req.claimId);
                  setDocType(req.documentType);
                }}
                className="p-3.5 rounded-xl bg-white border border-[#FDE68A] text-xs flex justify-between items-center cursor-pointer hover:border-[#F59E0B] transition-colors"
              >
                <div>
                  <span className="font-bold text-[#0F3D46]">
                    {req.documentType}
                  </span>
                  <p className="text-[#243B53]/70 text-[11px]">{req.reason}</p>
                </div>
                <span className="text-[11px] font-bold text-[#14B8A6] hover:underline">
                  Select for Upload →
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upload Form */}
      <form
        onSubmit={handleUpload}
        className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#243B53] mb-1">
              Select Claim *
            </label>
            <select
              value={selectedClaimId}
              onChange={(e) => setSelectedClaimId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-[#0F3D46] outline-none focus:ring-2 focus:ring-[#14B8A6]"
            >
              {claims.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.claimNumber} - {c.diagnosis} (₹{c.claimedAmount.toLocaleString()})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#243B53] mb-1">
              Document Classification *
            </label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value as DocumentType)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-[#0F3D46] outline-none focus:ring-2 focus:ring-[#14B8A6]"
            >
              <option value="Hospital Bill">Hospital Bill (Invoice)</option>
              <option value="Discharge Summary">Discharge Summary</option>
              <option value="Prescription">Prescription</option>
              <option value="Diagnostic Report">Diagnostic Report</option>
              <option value="Laboratory Report">Laboratory Report</option>
              <option value="Medical Certificate">Medical Certificate</option>
              <option value="Other">Other Supporting Document</option>
            </select>
          </div>
        </div>

        {/* File Drag and Drop in Soft Mint */}
        <div className="border-2 border-dashed border-[#14B8A6] rounded-3xl p-8 bg-[#E8F7F4] text-center">
          <UploadCloud className="w-10 h-10 text-[#14B8A6] mx-auto mb-3" />
          <p className="text-sm font-bold text-[#0F3D46]">
            {file ? file.name : 'Choose or Drag Medical Document here'}
          </p>
          <p className="text-xs text-[#243B53]/70 mt-1">
            {file ? `${(file.size / 1024).toFixed(1)} KB` : 'Supports PDF, JPG, PNG up to 25MB'}
          </p>

          <label className="mt-4 inline-block px-5 py-2.5 rounded-xl bg-[#14B8A6] hover:bg-[#0d9488] text-white font-bold text-xs cursor-pointer transition-colors shadow-sm">
            <span>Browse Computer</span>
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={(e) => e.target.files && setFile(e.target.files[0])}
              className="hidden"
            />
          </label>
        </div>

        {uploadSuccess && (
          <div className="p-4 rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] flex items-center gap-3 text-[#065F46] text-xs font-bold">
            <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
            <span>
              Document successfully uploaded and queued for AI verification! The insurance adjudicator has been notified.
            </span>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!file || isUploading}
            className="px-6 py-3 rounded-xl bg-[#14B8A6] hover:bg-[#0d9488] text-white font-bold text-xs disabled:opacity-50 shadow-md transition-all"
          >
            {isUploading ? 'Uploading & Hashing...' : 'Upload & Link Document'}
          </button>
        </div>
      </form>
    </div>
  );
}
