'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/types/auth';
import {
  ShieldCheck,
  User,
  Building2,
  ArrowRight,
  Sparkles,
  AlertCircle,
  Database
} from 'lucide-react';

export default function LoginPage() {
  const { login, isSupabaseLive } = useAuth();
  const [selectedRole, setSelectedRole] = useState<UserRole>('customer');
  const [email, setEmail] = useState('aarav.sharma@gmail.com');
  const [password, setPassword] = useState('demo123456');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setErrorMessage(null);
    if (role === 'customer') {
      setEmail('aarav.sharma@gmail.com');
    } else if (role === 'hospital') {
      setEmail('tpa.desk@apollohospitals.org');
    } else {
      setEmail('priya.nair@starhealth.in');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);
    const result = await login(selectedRole, email, password);
    setIsLoading(false);
    if (!result.success && result.error) {
      if (result.error.toLowerCase().includes('email not confirmed')) {
        setErrorMessage('Email not confirmed in Supabase. Check your inbox for confirmation link, or disable "Confirm email" in your Supabase project settings. For instant evaluation, use the 1-Click Demo Profiles below.');
      } else {
        setErrorMessage(result.error);
      }
    }
  };

  const handleQuickDemoLogin = (role: UserRole) => {
    handleRoleSelect(role);
    login(role);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 sm:p-6 bg-[#F5F8FA]">
      <div className="w-full max-w-xl space-y-6">
        {/* Card */}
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
              Sign In to ClaimSense AI
            </h1>
            <p className="text-xs text-[#243B53]/70 mt-1">
              Select your role to access your dedicated verification dashboard
            </p>
          </div>

          {/* Role Tabs */}
          <div className="grid grid-cols-3 gap-2 p-1.5 bg-[#F5F8FA] border border-slate-200 rounded-2xl mb-6">
            {[
              { role: 'customer', label: 'Patient', icon: User },
              { role: 'hospital', label: 'Hospital', icon: Building2 },
              { role: 'insurance', label: 'Insurer', icon: ShieldCheck },
            ].map(({ role, label, icon: Icon }) => (
              <button
                key={role}
                type="button"
                onClick={() => handleRoleSelect(role as UserRole)}
                className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  selectedRole === role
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

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#243B53] mb-1">
                Authorized Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] outline-none focus:ring-2 focus:ring-[#14B8A6]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#243B53] mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-[#243B53] outline-none focus:ring-2 focus:ring-[#14B8A6]"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-[#14B8A6] hover:bg-[#0d9488] text-white font-black text-xs shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <span>Authenticating with Supabase...</span>
              ) : (
                <>
                  <span>Sign In as {selectedRole.toUpperCase()}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* 1-Click Academic Demo Presets */}
          <div className="mt-8 pt-6 border-t border-slate-100">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#243B53]/60 uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5 text-[#14B8A6]" />
              <span>1-Click Academic Demo Profiles:</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('customer')}
                className="p-3 rounded-2xl bg-[#E8F7F4] border border-[#14B8A6]/30 text-left hover:border-[#14B8A6] transition-colors"
              >
                <div className="text-[11px] font-black text-[#0F3D46]">
                  Demo Patient
                </div>
                <div className="text-[10px] text-[#243B53]/70 truncate">Aarav Sharma</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemoLogin('hospital')}
                className="p-3 rounded-2xl bg-[#E8F7F4] border border-[#14B8A6]/30 text-left hover:border-[#14B8A6] transition-colors"
              >
                <div className="text-[11px] font-black text-[#0F3D46]">
                  Demo Hospital
                </div>
                <div className="text-[10px] text-[#243B53]/70 truncate">Apollo Super Speciality</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemoLogin('insurance')}
                className="p-3 rounded-2xl bg-[#E8F7F4] border border-[#14B8A6]/30 text-left hover:border-[#14B8A6] transition-colors"
              >
                <div className="text-[11px] font-black text-[#0F3D46]">
                  Demo Reviewer
                </div>
                <div className="text-[10px] text-[#243B53]/70 truncate">Dr. Priya Nair, MD</div>
              </button>
            </div>
          </div>
        </div>

        <div className="text-center text-xs text-[#243B53]/70">
          Don't have an account?{' '}
          <Link href="/register" className="font-bold text-[#14B8A6] hover:underline">
            Register here
          </Link>
        </div>
      </div>
    </div>
  );
}
