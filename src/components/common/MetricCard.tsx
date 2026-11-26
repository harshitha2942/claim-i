import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive?: boolean;
  };
  colorScheme?: 'blue' | 'teal' | 'amber' | 'rose' | 'purple' | 'emerald';
  onClick?: () => void;
}

export function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  colorScheme = 'teal',
  onClick,
}: MetricCardProps) {
  const schemes = {
    teal: {
      iconBg: 'bg-[#E8F7F4] text-[#0F3D46] border border-[#14B8A6]/30',
      accent: 'border-l-4 border-l-[#14B8A6]',
    },
    blue: {
      iconBg: 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]',
      accent: 'border-l-4 border-l-[#3B82F6]',
    },
    amber: {
      iconBg: 'bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]',
      accent: 'border-l-4 border-l-[#F59E0B]',
    },
    rose: {
      iconBg: 'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]',
      accent: 'border-l-4 border-l-[#EF4444]',
    },
    purple: {
      iconBg: 'bg-[#F5F3FF] text-[#6D28D9] border border-[#DDD6FE]',
      accent: 'border-l-4 border-l-[#8B5CF6]',
    },
    emerald: {
      iconBg: 'bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]',
      accent: 'border-l-4 border-l-[#10B981]',
    },
  };

  const currentScheme = schemes[colorScheme] || schemes.teal;

  return (
    <div
      onClick={onClick}
      className={`bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm transition-all duration-200 ${currentScheme.accent} ${
        onClick ? 'cursor-pointer hover:shadow-md hover:border-[#14B8A6]/60' : ''
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] font-bold text-[#243B53]/70 uppercase tracking-wider">
          {title}
        </span>
        <div className={`p-2 rounded-xl shadow-xs ${currentScheme.iconBg}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <div className="text-2xl font-black text-[#0F3D46] tracking-tight">
          {value}
        </div>
        {trend && (
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
              trend.isPositive
                ? 'bg-[#ECFDF5] text-[#065F46]'
                : 'bg-[#FEF2F2] text-[#B91C1C]'
            }`}
          >
            {trend.value}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="mt-1 text-xs text-[#243B53]/70 font-medium">
          {subtitle}
        </p>
      )}
    </div>
  );
}
