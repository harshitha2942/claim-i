'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useClaims } from '@/context/ClaimsContext';
import { useAuth } from '@/context/AuthContext';
import { Bell, Check, Clock, AlertTriangle, ShieldAlert, Info, ExternalLink } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';
import { useRouter } from 'next/navigation';

export function NotificationDropdown() {
  const { notifications, markNotificationAsRead, markAllNotificationsAsRead, setActiveClaimId } = useClaims();
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && event.target && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter notifications for active role or all
  const filteredNotifications = notifications.filter((n) => {
    if (!user) return true;
    if (n.targetRole === 'all') return true;
    return n.targetRole === user.role;
  });

  const unreadCount = filteredNotifications.filter((n) => !n.isRead).length;

  const handleNotificationClick = (claimId: string, notifId: string) => {
    markNotificationAsRead(notifId);
    setActiveClaimId(claimId);
    setIsOpen(false);
    if (user?.role === 'customer') {
      router.push('/patient?tab=claims');
    } else if (user?.role === 'hospital') {
      router.push('/hospital?tab=claims');
    } else {
      router.push('/insurance?tab=claims');
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-xl text-white hover:bg-[#154a54] transition-colors"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5 text-[#E8F7F4]" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#EF4444] text-[10px] font-bold text-white shadow-sm ring-2 ring-[#0F3D46]">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white border border-slate-200 shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-[#F5F8FA]">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm text-[#0F3D46]">
                Notifications
              </h3>
              {unreadCount > 0 && (
                <span className="bg-[#E8F7F4] text-[#0F3D46] text-xs px-2 py-0.5 rounded-full font-bold border border-[#14B8A6]/40">
                  {unreadCount} new
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllNotificationsAsRead}
                className="text-xs text-[#14B8A6] hover:text-[#0d9488] font-bold flex items-center gap-1"
              >
                <Check className="w-3.5 h-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
            {filteredNotifications.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-xs">
                No notifications right now
              </div>
            ) : (
              filteredNotifications.map((notif) => {
                const getIcon = () => {
                  switch (notif.type) {
                    case 'alert':
                      return <ShieldAlert className="w-4 h-4 text-[#EF4444] shrink-0" />;
                    case 'warning':
                      return <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0" />;
                    case 'success':
                      return <Check className="w-4 h-4 text-[#10B981] shrink-0" />;
                    default:
                      return <Info className="w-4 h-4 text-[#3B82F6] shrink-0" />;
                  }
                };

                return (
                  <div
                    key={notif.id}
                    onClick={() => handleNotificationClick(notif.claimId, notif.id)}
                    className={`p-3.5 hover:bg-[#F5F8FA] cursor-pointer transition-colors ${
                      !notif.isRead ? 'bg-[#E8F7F4]/50' : ''
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="mt-0.5">{getIcon()}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1 mb-0.5">
                          <p className="text-xs font-bold text-[#243B53] truncate">
                            {notif.title}
                          </p>
                          <span className="text-[10px] text-slate-400 whitespace-nowrap">
                            {formatDateTime(notif.createdAt).split(',')[0]}
                          </span>
                        </div>
                        <p className="text-xs text-[#243B53]/80 line-clamp-2">
                          {notif.message}
                        </p>
                        <div className="mt-1.5 flex items-center justify-between text-[11px]">
                          <span className="font-mono text-[#14B8A6] font-bold">
                            {notif.claimNumber}
                          </span>
                          <span className="text-[#243B53]/60 hover:text-[#0F3D46] font-semibold flex items-center gap-0.5">
                            View <ExternalLink className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
