'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/types/auth';
import { ShieldCheck, User, Building2, ArrowRight, AlertCircle, Database } from 'lucide-react';

export default function RegisterPage() {
  const { register, isSupabaseLive } = useAuth();
  const [role, setRole] = useState<UserRole>('customer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [orgName, setOrgName] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);
    const result = await register(name, email, role, orgName, password);
    setIsLoading(false);
    if (!result.success && result.error) {
      setErrorMessage(result.error);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 sm:p-6 bg-[#F5F8FA]">
      <div className="w-full max-w-lg space-y-6">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xl">
          {/* Supabase Connection Status Badge */}
          <div className="flex justify-center mb-4">
            {isSupabaseLive ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] shadow-sm">
                <span className="h-2 w-2 rounded-full bg-[#10B981] animate-pulse" />
                <Database className="w-3.5 h-3.5" />
                <span>Supabase PostgreSQL & Auth Connected</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-[#E8F7F4] text-[#0F3D46] border border-[#14B8A6]/30">
                <span className="h-2 w-2 rounded-full bg-[#14B8A6]" />
                <span>Demo Sandbox Mode</span>
              </span>
            )}
          </div>

          <div className="text-center mb-6">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-[#0F3D46] flex items-center justify-center text-white shadow-md mb-3">
              <ShieldCheck className="w-7 h-7 text-[#14B8A6]" />
            </div>
            <h1 className="text-2xl font-black text-[#0F3D46]">
              Create ClaimSense AI Account
            </h1>
            <p className="text-xs text-[#243B53]/70 mt-1">
              Select your organization or personal claimant role
            </p>
          </div>

          {/* Role Tabs */}
          <div className="grid grid-cols-3 gap-2 p-1.5 bg-[#F5F8FA] border border-slate-200 rounded-2xl mb-6">
            {[
              { r: 'customer', label: 'Patient', icon: User },
              { r: 'hospital', label: 'Hospital', icon: Building2 },
              { r: 'insurance', label: 'Insurer', icon: ShieldCheck },
            ].map(({ r, label, icon: Icon }) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setRole(r as UserRole);
                  setErrorMessage(null);
                }}
                className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  role === r
                    ? 'bg-[#14B8A6] text-white shadow-sm'
                    : 'text-[#243B53] hover:text-[#0F3D46]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="mb-4 p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#B91C1C] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-[#EF4444]" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#243B53] mb-1">
                {role === 'customer' ? 'Full Name *' : 'Administrator Full Name *'}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Dr. Rajesh Verma / Aarav Sharma"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] outline-none focus:ring-2 focus:ring-[#14B8A6]"
              />
            </div>

            {role !== 'customer' && (
              <div>
                <label className="block text-xs font-bold text-[#243B53] mb-1">
                  {role === 'hospital' ? 'Hospital / Facility Name *' : 'Insurance Company Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder="e.g. Apollo Super Speciality Hospital"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] outline-none focus:ring-2 focus:ring-[#14B8A6]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#243B53] mb-1">
                Official Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] outline-none focus:ring-2 focus:ring-[#14B8A6]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#243B53] mb-1">
                Password *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] outline-none focus:ring-2 focus:ring-[#14B8A6]"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-[#14B8A6] hover:bg-[#0d9488] text-white font-black text-xs shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{isLoading ? 'Creating Supabase Account...' : 'Create Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        <div className="text-center text-xs text-[#243B53]/70">
          Already have an account?{' '}
          <Link href="/login" className="font-bold text-[#14B8A6] hover:underline">
            Sign In here
          </Link>
        </div>
      </div>
    </div>
  );
}
