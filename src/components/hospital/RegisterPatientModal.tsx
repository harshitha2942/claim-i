'use client';

import React, { useState } from 'react';
import { X, UserPlus, CheckCircle2 } from 'lucide-react';

interface RegisterPatientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPatientRegistered: (patient: any) => void;
}

export function RegisterPatientModal({
  isOpen,
  onClose,
  onPatientRegistered,
}: RegisterPatientModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'Male',
    phone: '',
    email: '',
    abhaId: '',
    policyNumber: '',
    insuranceCompany: 'Star Health & Allied Insurance Co.',
    admissionDate: new Date().toISOString().split('T')[0],
    roomCategory: 'Single Deluxe Room',
  });

  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSuccess(true);
    setTimeout(() => {
      onPatientRegistered(formData);
      setIsSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0F3D46]/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header in Deep Medical Teal */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-[#F5F8FA] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#E8F7F4] text-[#0F3D46] border border-[#14B8A6]/30">
              <UserPlus className="w-5 h-5 text-[#14B8A6]" />
            </div>
            <div>
              <h3 className="font-black text-sm text-[#0F3D46]">
                Register In-Hospital Patient (TPA Desk)
              </h3>
              <p className="text-xs text-[#243B53]/70">
                Link patient to insurance policy and generate admission IPD record
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#243B53] mb-1">
                Patient Full Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Ramesh Kumar"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] focus:ring-2 focus:ring-[#14B8A6] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#243B53] mb-1">
                Age *
              </label>
              <input
                type="number"
                required
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                placeholder="e.g. 45"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] focus:ring-2 focus:ring-[#14B8A6] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#243B53] mb-1">
                Gender *
              </label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] focus:ring-2 focus:ring-[#14B8A6] outline-none"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#243B53] mb-1">
                Ayushman Bharat Health ID (ABHA)
              </label>
              <input
                type="text"
                value={formData.abhaId}
                onChange={(e) => setFormData({ ...formData, abhaId: e.target.value })}
                placeholder="91-XXXX-XXXX-XXXX"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-mono text-[#0F3D46] focus:ring-2 focus:ring-[#14B8A6] outline-none"
              />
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
                placeholder="STAR-COMP-2024-XXXXX"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-mono font-bold text-[#0F3D46] focus:ring-2 focus:ring-[#14B8A6] outline-none"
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
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] focus:ring-2 focus:ring-[#14B8A6] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#243B53] mb-1">
                Allocated Room Category
              </label>
              <select
                value={formData.roomCategory}
                onChange={(e) => setFormData({ ...formData, roomCategory: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] focus:ring-2 focus:ring-[#14B8A6] outline-none"
              >
                <option value="Single Deluxe Room">Single Deluxe Room (₹9,500/day)</option>
                <option value="Twin Sharing Room">Twin Sharing Room (₹6,500/day)</option>
                <option value="ICU / CCU">Intensive Care Unit (₹18,000/day)</option>
                <option value="Suite">Suite Room (₹18,000/day)</option>
              </select>
            </div>
          </div>

          {isSuccess && (
            <div className="p-3 bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] rounded-xl text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
              <span>Patient registered successfully with IPD Admission record.</span>
            </div>
          )}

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
              className="px-5 py-2 rounded-xl bg-[#14B8A6] hover:bg-[#0d9488] text-white font-bold text-xs shadow-sm transition-all"
            >
              Register & Create Admission
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
