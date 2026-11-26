'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useClaims } from '@/context/ClaimsContext';
import { InsuranceOverview } from '@/components/insurance/InsuranceOverview';
import { ClaimsTable } from '@/components/insurance/ClaimsTable';
import { ClaimReviewDetail } from '@/components/insurance/ClaimReviewDetail';
import { PolicyRAGViewer } from '@/components/insurance/PolicyRAGViewer';
import { DocumentRequestsList } from '@/components/hospital/DocumentRequestsList';
import {
  LayoutDashboard,
  FileText,
  Layers,
  FileQuestion,
  Clock,
  LogOut,
  Bell,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';
import { formatDateTime } from '@/lib/utils';

function InsuranceDashboardContent() {
  const searchParams = useSearchParams();
  const { user, organization, logout, switchRole } = useAuth();
  const { notifications } = useClaims();

  const [activeTab, setActiveTab] = useState('overview');
  const [selectedClaimId, setSelectedClaimId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  // Ensure insurance reviewer role
  useEffect(() => {
    if (user && user.role !== 'insurance') {
      switchRole('insurance');
    }
  }, []);

  const navItems = [
    { id: 'overview', label: 'Adjudication Overview', icon: LayoutDashboard },
    { id: 'claims', label: 'Claims Queue', icon: FileText },
    { id: 'policy_rag', label: 'Policy Knowledge Base', icon: Layers },
    { id: 'requests', label: 'Document Queries', icon: FileQuestion },
    { id: 'notifications', label: 'Notifications & Alerts', icon: Bell },
  ];

  return (
    <div className="min-h-screen bg-[#F5F8FA] flex flex-col md:flex-row">
      {/* Mobile Sticky Tab Navigation */}
      <div className="md:hidden bg-white border-b border-slate-200 px-3 py-2.5 overflow-x-auto no-scrollbar flex items-center gap-2 sticky top-16 z-30 shadow-xs">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id && !selectedClaimId;
          return (
            <button
              key={item.id}
              onClick={() => {
                setSelectedClaimId(null);
                setActiveTab(item.id);
              }}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all ${
                isActive
                  ? 'bg-[#14B8A6] text-white shadow-sm'
                  : 'bg-[#F5F8FA] text-[#243B53] hover:bg-[#E8F7F4]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Desktop Sidebar Navigation */}
      <aside className="hidden md:flex md:w-64 bg-white border-r border-slate-200 p-4 flex-col justify-between shrink-0 shadow-sm">
        <div className="space-y-6">
          <div className="px-3.5 py-3 bg-[#E8F7F4] rounded-2xl border border-[#14B8A6]/30">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#0F3D46] block">
              Insurance Adjudicator
            </span>
            <span className="font-black text-sm text-[#0F3D46] block truncate">
              {organization?.name || 'Star Health Insurance'}
            </span>
            <span className="text-[11px] text-[#243B53]/80 truncate block">
              {user?.name || 'Dr. Priya Nair, MD'}
            </span>
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id && !selectedClaimId;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setSelectedClaimId(null);
                    setActiveTab(item.id);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-[#14B8A6] text-white shadow-sm'
                      : 'text-[#243B53] hover:text-[#0F3D46] hover:bg-[#E8F7F4]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-6 border-t border-slate-100">
          <button
            onClick={logout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-bold text-[#EF4444] hover:bg-[#FEF2F2] transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Pane */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          {selectedClaimId ? (
            <ClaimReviewDetail
              claimId={selectedClaimId}
              onBack={() => setSelectedClaimId(null)}
            />
          ) : (
            <>
              {activeTab === 'overview' && (
                <InsuranceOverview
                  onNavigateToClaims={(filter) => {
                    if (filter) setStatusFilter(filter);
                    setActiveTab('claims');
                  }}
                  onSelectClaim={(id) => setSelectedClaimId(id)}
                />
              )}

              {activeTab === 'claims' && (
                <ClaimsTable
                  onSelectClaim={(id) => setSelectedClaimId(id)}
                  initialStatusFilter={statusFilter}
                />
              )}

              {activeTab === 'policy_rag' && <PolicyRAGViewer />}

              {activeTab === 'requests' && <DocumentRequestsList />}

              {activeTab === 'notifications' && (
                <div className="max-w-3xl mx-auto space-y-4">
                  <h2 className="text-xl font-black text-[#0F3D46]">
                    Adjudicator System Notifications
                  </h2>
                  <div className="space-y-2">
                    {notifications.map((notif) => (
                      <div
                        key={notif.id}
                        className="p-4 rounded-2xl bg-white border border-slate-200 flex items-start gap-3 shadow-sm"
                      >
                        <div className="mt-0.5">
                          {notif.type === 'alert' ? (
                            <AlertTriangle className="w-4 h-4 text-[#EF4444]" />
                          ) : notif.type === 'success' ? (
                            <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                          ) : (
                            <Clock className="w-4 h-4 text-[#3B82F6]" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-xs font-bold text-[#0F3D46]">
                              {notif.title}
                            </h4>
                            <span className="text-[10px] text-slate-400">
                              {formatDateTime(notif.createdAt)}
                            </span>
                          </div>
                          <p className="text-xs text-[#243B53] mt-0.5">
                            {notif.message}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default function InsurancePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-xs text-[#243B53]/70">Loading Adjudication Workbench...</div>}>
      <InsuranceDashboardContent />
    </Suspense>
  );
}
