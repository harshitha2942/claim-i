'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { ShieldCheck, Phone, Mail } from 'lucide-react';

export function PatientProfile() {
  const { user } = useAuth();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-black text-[#0F3D46]">
          Subscriber Profile & Coverage Information
        </h2>
        <p className="text-xs text-[#243B53]/70">
          Personal identification, policy coverage limits, and linked ABHA account details
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-slate-100">
          <img
            src={user?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&h=120&q=80'}
            alt={user?.name}
            className="w-20 h-20 rounded-2xl object-cover ring-4 ring-[#E8F7F4] border-2 border-[#14B8A6]"
          />
          <div className="text-center sm:text-left">
            <div className="flex items-center gap-2 justify-center sm:justify-start">
              <h3 className="text-lg font-black text-[#0F3D46]">
                {user?.name || 'Aarav Sharma'}
              </h3>
              <span className="text-[10px] font-bold px-3 py-0.5 rounded-full bg-[#E8F7F4] text-[#0F3D46] border border-[#14B8A6]/30">
                Primary Policyholder
              </span>
            </div>
            <p className="text-xs text-[#243B53]/70 mt-1">
              ABHA ID: <span className="font-mono font-bold text-[#0F3D46]">{user?.abhaId || '91-4452-1920-3321'}</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 text-xs">
          <div>
            <span className="text-[#243B53]/60 font-semibold block mb-1">Email Address</span>
            <span className="font-bold text-[#0F3D46] flex items-center gap-1.5">
              <Mail className="w-4 h-4 text-[#14B8A6]" />
              {user?.email}
            </span>
          </div>

          <div>
            <span className="text-[#243B53]/60 font-semibold block mb-1">Registered Phone</span>
            <span className="font-bold text-[#0F3D46] flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-[#14B8A6]" />
              {user?.phone || '+91 98201 44521'}
            </span>
          </div>

          <div>
            <span className="text-[#243B53]/60 font-semibold block mb-1">Health Insurance Policy Number</span>
            <span className="font-mono font-black text-[#14B8A6] text-sm flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              {user?.policyNumber || 'STAR-COMP-2024-88912'}
            </span>
          </div>

          <div>
            <span className="text-[#243B53]/60 font-semibold block mb-1">Total Sum Insured</span>
            <span className="font-black text-[#0F3D46] text-sm">
              ₹10,00,000 (10 Lakhs)
            </span>
          </div>

          <div>
            <span className="text-[#243B53]/60 font-semibold block mb-1">Room Rent Entitlement</span>
            <span className="font-bold text-[#243B53]">
              1% of SI (₹10,000/day for Normal Room; 2% for ICU)
            </span>
          </div>

          <div>
            <span className="text-[#243B53]/60 font-semibold block mb-1">Pre-Existing Diseases Waiting Period</span>
            <span className="font-bold text-[#243B53]">
              24 Months (Currently active 28 months - Cleared)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
