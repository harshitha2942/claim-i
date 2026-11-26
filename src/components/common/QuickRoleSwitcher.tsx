'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/types/auth';
import { User, Building2, ShieldCheck, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function QuickRoleSwitcher() {
  const { user, switchRole } = useAuth();
  const router = useRouter();

  const roles: { role: UserRole; label: string; icon: any; path: string; desc: string }[] = [
    {
      role: 'customer',
      label: 'Patient Portal',
      icon: User,
      path: '/patient',
      desc: 'Aarav Sharma (Claimant)',
    },
    {
      role: 'hospital',
      label: 'Hospital TPA Desk',
      icon: Building2,
      path: '/hospital',
      desc: 'Apollo Super Speciality',
    },
    {
      role: 'insurance',
      label: 'Insurance Reviewer',
      icon: ShieldCheck,
      path: '/insurance',
      desc: 'Dr. Priya Nair (Adjudicator)',
    },
  ];

  return (
    <div className="bg-[#0b2b31] border-b border-[#071e23] text-xs text-[#E8F7F4]/80 px-3 sm:px-4 py-1.5 sm:py-2 flex flex-wrap items-center justify-between gap-2 sm:gap-3 shadow-inner">
      <div className="flex items-center gap-1.5 sm:gap-2">
        <span className="flex h-2 w-2 relative shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#14B8A6] opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#14B8A6]"></span>
        </span>
        <span className="font-semibold text-white flex items-center gap-1 text-[11px] sm:text-xs">
          <Sparkles className="w-3.5 h-3.5 text-[#14B8A6] shrink-0" />
          <span className="hidden xs:inline">Demo </span>Quick-Role:
        </span>
        <span className="text-[#E8F7F4]/70 hidden md:inline text-[11px]">
          Switch perspectives to test claim workflows
        </span>
      </div>

      <div className="w-full sm:w-auto flex items-center justify-between sm:justify-start gap-1 sm:gap-1.5 bg-[#0F3D46] p-1 rounded-xl border border-[#17525e] overflow-x-auto">
        {roles.map(({ role, label, icon: Icon, path, desc }) => {
          const isActive = user?.role === role;
          return (
            <button
              key={role}
              onClick={() => {
                switchRole(role);
                router.push(path);
              }}
              title={desc}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-[#14B8A6] text-white shadow-sm font-bold'
                  : 'text-[#E8F7F4] hover:text-white hover:bg-[#154a54]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{label}</span>
              {isActive && (
                <span className="bg-[#0F3D46] text-[9px] px-1 py-0.2 rounded text-white ml-0.5 hidden lg:inline font-bold">
                  Active
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
