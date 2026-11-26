'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { NotificationDropdown } from '../common/NotificationDropdown';
import {
  ShieldCheck,
  User,
  Building2,
  LogOut,
  ChevronDown,
  Sparkles,
  Activity,
  Menu,
  X,
  Home,
  CheckCircle2,
} from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';

export function Navbar() {
  const { user, organization, logout, switchRole, isAuthenticated } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  // Lock background scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [mobileMenuOpen]);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const getRoleBadge = () => {
    switch (user?.role) {
      case 'hospital':
        return {
          label: 'Hospital TPA',
          icon: Building2,
          className: 'bg-[#E8F7F4] text-[#0F3D46] border-[#14B8A6]/40',
        };
      case 'insurance':
        return {
          label: 'Insurance Reviewer',
          icon: ShieldCheck,
          className: 'bg-[#E8F7F4] text-[#0F3D46] border-[#14B8A6]/40',
        };
      default:
        return {
          label: 'Patient Member',
          icon: User,
          className: 'bg-[#E8F7F4] text-[#0F3D46] border-[#14B8A6]/40',
        };
    }
  };

  const roleBadge = getRoleBadge();
  const RoleIcon = roleBadge.icon;

  const getDashboardPath = () => {
    if (user?.role === 'customer') return '/patient';
    if (user?.role === 'hospital') return '/hospital';
    if (user?.role === 'insurance') return '/insurance';
    return '/login';
  };

  return (
    <nav className="sticky top-0 z-40 bg-[#0F3D46] text-white shadow-md border-b border-[#0a2c32]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="h-10 w-10 rounded-xl bg-[#14B8A6] flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="font-extrabold text-xl tracking-tight text-white flex items-center gap-1.5">
                  ClaimSense <span className="text-[#14B8A6] font-black">AI</span>
                </span>
                <span className="hidden sm:block text-[10px] uppercase font-semibold text-[#E8F7F4]/80 tracking-wider">
                  Healthcare Claim Verification
                </span>
              </div>
            </Link>

            {/* Quick Navigation Links */}
            <div className="hidden md:flex items-center gap-1 pl-4 border-l border-[#194e58] text-sm font-medium text-[#E8F7F4]">
              <Link
                href="/"
                className="px-3 py-1.5 rounded-lg hover:text-white hover:bg-[#154a54] transition-colors"
              >
                Overview
              </Link>
              {isAuthenticated && (
                <Link
                  href={getDashboardPath()}
                  className="px-3 py-1.5 rounded-lg text-white bg-[#154a54] hover:bg-[#1a5763] transition-colors flex items-center gap-1.5 font-semibold"
                >
                  <Activity className="w-4 h-4 text-[#14B8A6]" />
                  <span>My Dashboard</span>
                </Link>
              )}
            </div>
          </div>

          {/* Right Side Controls */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                {/* Active Role Badge */}
                <div
                  className={`hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold shadow-sm ${roleBadge.className}`}
                >
                  <RoleIcon className="w-3.5 h-3.5 text-[#14B8A6]" />
                  <span>{roleBadge.label}</span>
                </div>

                {/* Notifications Dropdown */}
                <NotificationDropdown />

                {/* User Profile Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-[#154a54] transition-colors"
                  >
                    <img
                      src={user?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&h=120&q=80'}
                      alt={user?.name || 'User'}
                      className="w-8 h-8 rounded-lg object-cover ring-2 ring-[#14B8A6]"
                    />
                    <div className="text-left hidden lg:block leading-tight">
                      <p className="text-xs font-bold text-white">
                        {user?.name}
                      </p>
                      <p className="text-[11px] text-[#E8F7F4]/70 truncate max-w-[140px]">
                        {organization?.name || user?.designation || user?.email}
                      </p>
                    </div>
                    <ChevronDown className="w-4 h-4 text-[#E8F7F4]/70" />
                  </button>

                  {profileOpen && (
                    <div
                      onMouseLeave={() => setProfileOpen(false)}
                      className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-xl bg-white border border-slate-200 shadow-2xl py-2 z-50 text-[#243B53] animate-in fade-in slide-in-from-top-2"
                    >
                      <div className="px-4 py-2 border-b border-slate-100 bg-[#F5F8FA]">
                        <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                          Signed in as
                        </p>
                        <p className="text-sm font-bold text-[#0F3D46] mt-0.5 truncate">
                          {user?.name}
                        </p>
                        <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                      </div>

                      <div className="py-1">
                        <Link
                          href={getDashboardPath()}
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs text-[#243B53] font-semibold hover:bg-[#E8F7F4] hover:text-[#0F3D46]"
                        >
                          <Activity className="w-4 h-4 text-[#14B8A6]" />
                          <span>Go to Role Dashboard</span>
                        </Link>
                      </div>

                      <div className="border-t border-slate-100 py-1">
                        <p className="px-4 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          Quick Switch Role
                        </p>
                        <button
                          onClick={() => {
                            switchRole('customer');
                            setProfileOpen(false);
                            router.push('/patient');
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-1.5 text-xs text-[#243B53] hover:bg-[#E8F7F4] hover:text-[#0F3D46]"
                        >
                          <User className="w-3.5 h-3.5 text-[#14B8A6]" />
                          <span>Patient View</span>
                        </button>
                        <button
                          onClick={() => {
                            switchRole('hospital');
                            setProfileOpen(false);
                            router.push('/hospital');
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-1.5 text-xs text-[#243B53] hover:bg-[#E8F7F4] hover:text-[#0F3D46]"
                        >
                          <Building2 className="w-3.5 h-3.5 text-[#14B8A6]" />
                          <span>Hospital TPA View</span>
                        </button>
                        <button
                          onClick={() => {
                            switchRole('insurance');
                            setProfileOpen(false);
                            router.push('/insurance');
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-1.5 text-xs text-[#243B53] hover:bg-[#E8F7F4] hover:text-[#0F3D46]"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-[#14B8A6]" />
                          <span>Insurance Reviewer View</span>
                        </button>
                      </div>

                      <div className="border-t border-slate-100 pt-1">
                        <button
                          onClick={() => {
                            setProfileOpen(false);
                            logout();
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#EF4444] hover:bg-[#FEF2F2]"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-3 sm:px-4 py-2 text-xs font-semibold text-white hover:text-[#14B8A6] rounded-lg hover:bg-[#154a54] transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="hidden sm:inline-block px-4 py-2 text-xs font-bold text-white bg-[#14B8A6] hover:bg-[#0d9488] rounded-lg shadow-sm transition-all"
                >
                  Create Account
                </Link>
              </div>
            )}

            {/* Mobile Hamburger Menu Toggle Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-white hover:bg-[#154a54] transition-colors focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6 text-[#14B8A6]" />
              ) : (
                <Menu className="w-6 h-6 text-white" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-16 z-50 bg-[#0F3D46] border-t border-[#194e58] flex flex-col justify-between overflow-y-auto p-5 animate-in fade-in slide-in-from-top-4 duration-200">
          <div className="space-y-6">
            {/* Quick user badge/card */}
            {isAuthenticated ? (
              <div className="bg-[#154a54] p-4 rounded-2xl border border-[#14B8A6]/30 flex items-center gap-3">
                <img
                  src={user?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&h=120&q=80'}
                  alt={user?.name || 'User'}
                  className="w-11 h-11 rounded-xl object-cover ring-2 ring-[#14B8A6] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-white truncate max-w-[140px] block">
                      {user?.name}
                    </span>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${roleBadge.className}`}>
                      {roleBadge.label}
                    </span>
                  </div>
                  <p className="text-xs text-[#E8F7F4]/70 truncate mt-0.5">
                    {organization?.name || user?.email}
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-[#154a54] p-4 rounded-2xl border border-[#14B8A6]/30 text-center">
                <p className="text-sm font-bold text-white mb-1">ClaimSense AI Platform</p>
                <p className="text-xs text-[#E8F7F4]/70 mb-3">Sign in or switch perspectives to test workflows</p>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2.5 px-3 rounded-xl bg-white text-[#0F3D46] text-xs font-bold text-center hover:bg-[#E8F7F4]"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2.5 px-3 rounded-xl bg-[#14B8A6] text-white text-xs font-bold text-center hover:bg-[#0d9488]"
                  >
                    Register
                  </Link>
                </div>
              </div>
            )}

            {/* Navigation Links */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#14B8A6] px-3 block mb-1">
                Portals & Navigation
              </span>
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold transition-colors ${
                  pathname === '/'
                    ? 'bg-[#14B8A6] text-white shadow-sm'
                    : 'text-[#E8F7F4] hover:bg-[#154a54] hover:text-white'
                }`}
              >
                <Home className="w-5 h-5 text-[#14B8A6]" />
                <span>Overview & Landing</span>
              </Link>

              <Link
                href="/patient"
                onClick={() => {
                  switchRole('customer');
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-bold transition-colors ${
                  pathname.startsWith('/patient')
                    ? 'bg-[#14B8A6] text-white shadow-sm'
                    : 'text-[#E8F7F4] hover:bg-[#154a54] hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <User className="w-5 h-5 text-[#14B8A6]" />
                  <span>Patient Portal</span>
                </div>
                {user?.role === 'customer' && (
                  <span className="text-[10px] bg-[#0F3D46] text-white font-bold px-2 py-0.5 rounded-full">Active</span>
                )}
              </Link>

              <Link
                href="/hospital"
                onClick={() => {
                  switchRole('hospital');
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-bold transition-colors ${
                  pathname.startsWith('/hospital')
                    ? 'bg-[#14B8A6] text-white shadow-sm'
                    : 'text-[#E8F7F4] hover:bg-[#154a54] hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Building2 className="w-5 h-5 text-[#14B8A6]" />
                  <span>Hospital TPA Desk</span>
                </div>
                {user?.role === 'hospital' && (
                  <span className="text-[10px] bg-[#0F3D46] text-white font-bold px-2 py-0.5 rounded-full">Active</span>
                )}
              </Link>

              <Link
                href="/insurance"
                onClick={() => {
                  switchRole('insurance');
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-bold transition-colors ${
                  pathname.startsWith('/insurance')
                    ? 'bg-[#14B8A6] text-white shadow-sm'
                    : 'text-[#E8F7F4] hover:bg-[#154a54] hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#14B8A6]" />
                  <span>Insurance Reviewer</span>
                </div>
                {user?.role === 'insurance' && (
                  <span className="text-[10px] bg-[#0F3D46] text-white font-bold px-2 py-0.5 rounded-full">Active</span>
                )}
              </Link>
            </div>

            {/* Quick Switch Perspective */}
            <div className="space-y-2 pt-3 border-t border-[#194e58]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#14B8A6] px-3 block">
                Quick Role Switching
              </span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => {
                    switchRole('customer');
                    setMobileMenuOpen(false);
                    router.push('/patient');
                  }}
                  className={`p-2.5 rounded-xl border text-center transition-all ${
                    user?.role === 'customer'
                      ? 'bg-[#14B8A6] text-white border-[#14B8A6] font-bold shadow-sm'
                      : 'bg-[#154a54] text-[#E8F7F4] border-[#1e5d69] hover:bg-[#1a5763]'
                  }`}
                >
                  <User className="w-4 h-4 mx-auto mb-1 text-white" />
                  <span className="text-[11px] block leading-tight font-medium">Patient</span>
                </button>

                <button
                  onClick={() => {
                    switchRole('hospital');
                    setMobileMenuOpen(false);
                    router.push('/hospital');
                  }}
                  className={`p-2.5 rounded-xl border text-center transition-all ${
                    user?.role === 'hospital'
                      ? 'bg-[#14B8A6] text-white border-[#14B8A6] font-bold shadow-sm'
                      : 'bg-[#154a54] text-[#E8F7F4] border-[#1e5d69] hover:bg-[#1a5763]'
                  }`}
                >
                  <Building2 className="w-4 h-4 mx-auto mb-1 text-white" />
                  <span className="text-[11px] block leading-tight font-medium">Hospital</span>
                </button>

                <button
                  onClick={() => {
                    switchRole('insurance');
                    setMobileMenuOpen(false);
                    router.push('/insurance');
                  }}
                  className={`p-2.5 rounded-xl border text-center transition-all ${
                    user?.role === 'insurance'
                      ? 'bg-[#14B8A6] text-white border-[#14B8A6] font-bold shadow-sm'
                      : 'bg-[#154a54] text-[#E8F7F4] border-[#1e5d69] hover:bg-[#1a5763]'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 mx-auto mb-1 text-white" />
                  <span className="text-[11px] block leading-tight font-medium">Reviewer</span>
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="pt-6 border-t border-[#194e58] mt-6">
            {isAuthenticated ? (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold text-[#EF4444] bg-[#FEF2F2] hover:bg-[#FEE2E2] transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            ) : (
              <p className="text-center text-[11px] text-[#E8F7F4]/60">
                ClaimSense AI • Healthcare Adjudication Engine
              </p>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
