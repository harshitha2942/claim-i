'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { Building2, Phone, Mail, MapPin } from 'lucide-react';

export function HospitalProfileView() {
  const { user, organization } = useAuth();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-black text-[#0F3D46]">
          Hospital Organization Profile & TPA Registration
        </h2>
        <p className="text-xs text-[#243B53]/70">
          Accreditation credentials, Rohini ID, TPA desk contact, and empanelled insurance tie-ups
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-slate-100">
          <div className="w-20 h-20 rounded-2xl bg-[#E8F7F4] flex items-center justify-center text-[#14B8A6] border border-[#14B8A6]/30 shrink-0">
            <Building2 className="w-10 h-10" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-black text-[#0F3D46]">
                {organization?.name || 'Apollo Super Speciality Hospital, New Delhi'}
              </h3>
              <span className="text-[10px] font-bold px-3 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]">
                NABH Accredited
              </span>
            </div>
            <p className="text-xs text-[#243B53]/70 mt-1 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#14B8A6]" />
              {organization?.address || 'Sarita Vihar, Delhi Mathura Road, New Delhi 110076'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 text-xs">
          <div>
            <span className="text-[#243B53]/60 font-semibold block mb-1">State Hospital Registration No.</span>
            <span className="font-mono font-bold text-[#0F3D46]">
              {organization?.registrationNumber || 'DL-HOSP-2018-9941'}
            </span>
          </div>

          <div>
            <span className="text-[#243B53]/60 font-semibold block mb-1">ROHINI Healthcare Provider ID</span>
            <span className="font-mono font-bold text-[#0F3D46]">
              ROHINI-890214-DEL
            </span>
          </div>

          <div>
            <span className="text-[#243B53]/60 font-semibold block mb-1">TPA Claims Coordinator</span>
            <span className="font-bold text-[#0F3D46]">
              {user?.name || 'Dr. Rajesh Verma (TPA Desk)'}
            </span>
          </div>

          <div>
            <span className="text-[#243B53]/60 font-semibold block mb-1">TPA Contact Email</span>
            <span className="font-semibold text-[#243B53] flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#14B8A6]" />
              {organization?.contactEmail || 'claims@apollohospitals.org'}
            </span>
          </div>

          <div>
            <span className="text-[#243B53]/60 font-semibold block mb-1">24x7 Cashless Helpdesk</span>
            <span className="font-semibold text-[#243B53] flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#14B8A6]" />
              {organization?.contactPhone || '+91 11 2692 5858'}
            </span>
          </div>

          <div>
            <span className="text-[#243B53]/60 font-semibold block mb-1">Empanelled Insurers</span>
            <span className="font-semibold text-[#243B53]">
              Star Health, HDFC ERGO, Care Health, ICICI Lombard, Niva Bupa
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
