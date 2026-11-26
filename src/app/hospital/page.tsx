'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useClaims } from '@/context/ClaimsContext';
import { HospitalOverview } from '@/components/hospital/HospitalOverview';
import { RegisterPatientModal } from '@/components/hospital/RegisterPatientModal';
import { HospitalSubmitClaim } from '@/components/hospital/HospitalSubmitClaim';
import { HospitalClaimsTable } from '@/components/hospital/HospitalClaimsTable';
import { DocumentRequestsList } from '@/components/hospital/DocumentRequestsList';
import { UploadDocumentsView } from '@/components/patient/UploadDocumentsView';
import { HospitalProfileView } from '@/components/hospital/HospitalProfileView';
import { ClaimTrackerView } from '@/components/patient/ClaimTrackerView';
import {
  LayoutDashboard,
  UserPlus,
  PlusCircle,
  UploadCloud,
  FileText,
  FileQuestion,
  Bell,
  Building2,
  LogOut,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { formatDateTime } from '@/lib/utils';

function HospitalDashboardContent() {
  const searchParams = useSearchParams();
  const { user, organization, logout, switchRole } = useAuth();
  const { claims, notifications } = useClaims();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedClaimId, setSelectedClaimId] = useState<string | null>(null);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  // Ensure hospital role
  useEffect(() => {
    if (user && user.role !== 'hospital') {
      switchRole('hospital');
    }
  }, []);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'register_patient', label: 'Register Patient', icon: UserPlus },
    { id: 'submit', label: 'Submit Claim', icon: PlusCircle },
    { id: 'upload', label: 'Upload Documents', icon: UploadCloud },
    { id: 'claims', label: 'Hospital Claims', icon: FileText },
    { id: 'requests', label: 'Document Requests', icon: FileQuestion },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'profile', label: 'Hospital Profile', icon: Building2 },
  ];

  const handleNavClick = (tabId: string) => {
    if (tabId === 'register_patient') {
      setIsRegisterModalOpen(true);
    } else {
      setActiveTab(tabId);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F8FA] flex flex-col md:flex-row">
      {/* Mobile Sticky Tab Navigation */}
      <div className="md:hidden bg-white border-b border-slate-200 px-3 py-2.5 overflow-x-auto no-scrollbar flex items-center gap-2 sticky top-16 z-30 shadow-xs">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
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
              Hospital TPA Portal
            </span>
            <span className="font-black text-sm text-[#0F3D46] block truncate">
              {organization?.name || 'Apollo Super Speciality'}
            </span>
            <span className="text-[11px] text-[#243B53]/80 truncate block">
              {user?.name || 'Dr. Rajesh Verma'}
            </span>
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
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
          {activeTab === 'dashboard' && (
            <HospitalOverview
              onNavigate={(tab, claimId) => {
                if (claimId) setSelectedClaimId(claimId);
                setActiveTab(tab);
              }}
              onOpenRegisterModal={() => setIsRegisterModalOpen(true)}
            />
          )}

          {activeTab === 'submit' && (
            <HospitalSubmitClaim
              onSuccess={(newId) => {
                setSelectedClaimId(newId);
                setActiveTab('claims');
              }}
              onCancel={() => setActiveTab('dashboard')}
            />
          )}

          {activeTab === 'claims' && (
            selectedClaimId ? (
              <ClaimTrackerView
                claimId={selectedClaimId}
                onBack={() => setSelectedClaimId(null)}
              />
            ) : (
              <HospitalClaimsTable
                onSelectClaim={(id) => setSelectedClaimId(id)}
              />
            )
          )}

          {activeTab === 'upload' && <UploadDocumentsView />}

          {activeTab === 'requests' && <DocumentRequestsList />}

          {activeTab === 'notifications' && (
            <div className="max-w-3xl mx-auto space-y-4">
              <h2 className="text-xl font-black text-[#0F3D46]">
                Hospital Billing Desk Notifications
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
                        <Bell className="w-4 h-4 text-[#14B8A6]" />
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

          {activeTab === 'profile' && <HospitalProfileView />}
        </div>
      </main>

      {/* Patient Registration Modal */}
      <RegisterPatientModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        onPatientRegistered={(p) => {
          alert(`Registered patient ${p.name} with admission date ${p.admissionDate}. Proceed to submit claim.`);
          setActiveTab('submit');
        }}
      />
    </div>
  );
}

export default function HospitalPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-xs text-[#243B53]/70">Loading Hospital Portal...</div>}>
      <HospitalDashboardContent />
    </Suspense>
  );
}
