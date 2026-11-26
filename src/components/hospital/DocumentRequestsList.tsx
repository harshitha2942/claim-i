'use client';

import React, { useState } from 'react';
import { useClaims } from '@/context/ClaimsContext';
import {
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { formatDate } from '@/lib/utils';

export function DocumentRequestsList() {
  const { claims, uploadRequestedDocument } = useClaims();
  const [activeReqId, setActiveReqId] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Collect all requests across claims
  const allRequests = claims.flatMap((c) =>
    c.documentRequests.map((r) => ({
      ...r,
      claim: c,
    }))
  );

  const pendingRequests = allRequests.filter((r) => r.status === 'pending');
  const fulfilledRequests = allRequests.filter((r) => r.status === 'submitted');

  const handleUpload = async (claimId: string, requestId: string) => {
    if (!selectedFile) {
      alert('Please choose a file to upload.');
      return;
    }

    setIsUploading(true);
    await uploadRequestedDocument(claimId, requestId, selectedFile);
    setIsUploading(false);
    setActiveReqId(null);
    setSelectedFile(null);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-xl font-black text-[#0F3D46]">
          Insurer Document Queries & Requests
        </h2>
        <p className="text-xs text-[#243B53]/70">
          Respond to insurance adjudicators by submitting requested implant barcodes, clinical charts, and diagnostic reports
        </p>
      </div>

      {/* Pending Queries List */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#B45309] flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-[#F59E0B]" />
          <span>Pending Queries Requiring Response ({pendingRequests.length})</span>
        </h3>

        {pendingRequests.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center text-xs text-slate-500">
            <CheckCircle2 className="w-8 h-8 text-[#10B981] mx-auto mb-2" />
            No open document queries! All insurer requests have been fulfilled.
          </div>
        ) : (
          pendingRequests.map((req) => (
            <div
              key={req.id}
              className="bg-white rounded-3xl border border-[#FDE68A] p-6 shadow-sm space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-xs bg-[#E8F7F4] text-[#0F3D46] px-2.5 py-1 rounded-md">
                    {req.claim.claimNumber}
                  </span>
                  <span className="font-bold text-xs text-[#0F3D46]">
                    Patient: {req.claim.patientName}
                  </span>
                </div>
                <span className="text-[11px] text-slate-400">
                  Requested on {formatDate(req.requestedAt)} by {req.requestedByName}
                </span>
              </div>

              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#B45309] block mb-1">
                  Required Document: {req.documentType}
                </span>
                <p className="text-xs text-[#243B53] font-medium leading-relaxed bg-[#FFFBEB] p-3 rounded-xl border border-[#FDE68A]">
                  "{req.reason}"
                </p>
              </div>

              {activeReqId === req.id ? (
                <div className="p-4 bg-[#F5F8FA] rounded-2xl border border-slate-200 space-y-3">
                  <div className="text-xs font-bold text-[#0F3D46]">
                    Upload Record to Clear Query:
                  </div>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg"
                    onChange={(e) => e.target.files && setSelectedFile(e.target.files[0])}
                    className="text-xs text-[#243B53]"
                  />
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveReqId(null);
                        setSelectedFile(null);
                      }}
                      className="px-3 py-1.5 text-xs text-slate-500 font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleUpload(req.claim.id, req.id)}
                      disabled={isUploading || !selectedFile}
                      className="px-4 py-2 bg-[#14B8A6] hover:bg-[#0d9488] text-white rounded-xl text-xs font-bold disabled:opacity-50 shadow-sm"
                    >
                      {isUploading ? 'Uploading...' : 'Transmit Document to Reviewer'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex justify-end">
                  <button
                    onClick={() => setActiveReqId(req.id)}
                    className="px-4 py-2 rounded-xl bg-[#14B8A6] hover:bg-[#0d9488] text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-colors"
                  >
                    <UploadCloud className="w-4 h-4" />
                    <span>Upload Requested File</span>
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Completed Queries History */}
      {fulfilledRequests.length > 0 && (
        <div className="pt-6 border-t border-slate-200">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
            <span>Fulfilled Requests History ({fulfilledRequests.length})</span>
          </h3>
          <div className="space-y-2">
            {fulfilledRequests.map((req) => (
              <div
                key={req.id}
                className="p-3.5 rounded-2xl bg-white border border-slate-200 text-xs flex justify-between items-center shadow-xs"
              >
                <div>
                  <span className="font-mono font-bold text-[#0F3D46] mr-2">
                    {req.claim.claimNumber}
                  </span>
                  <span className="font-semibold text-[#243B53]">
                    {req.documentType} uploaded on {formatDate(req.uploadedAt || req.requestedAt)}
                  </span>
                </div>
                <span className="text-[11px] font-bold text-[#065F46] bg-[#ECFDF5] px-2.5 py-0.5 rounded-full border border-[#A7F3D0]">
                  Resolved
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
