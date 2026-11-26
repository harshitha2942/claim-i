import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { ClaimStatus } from "@/types/claim";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateString: string): string {
  if (!dateString) return 'N/A';
  try {
    const d = new Date(dateString);
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(d);
  } catch {
    return dateString;
  }
}

export function formatDateTime(dateTimeString: string): string {
  if (!dateTimeString) return 'N/A';
  try {
    const d = new Date(dateTimeString);
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return dateTimeString;
  }
}

/**
 * Status Colours:
 * - Approved / Success: Green #10B981 (light bg: #ECFDF5 / bg-emerald-50)
 * - Processing: Amber #F59E0B (light bg: #FFFBEB / bg-amber-50)
 * - Rejected / Failed: Red #EF4444 (light bg: #FEF2F2 / bg-red-50)
 * - Pending: Blue #3B82F6 (light bg: #EFF6FF / bg-blue-50)
 */
export function getStatusBadgeConfig(status: ClaimStatus): {
  label: string;
  bg: string;
  text: string;
  border: string;
  dot: string;
} {
  switch (status) {
    // Approved / Success: Green #10B981
    case 'Approved':
    case 'approved':
    case 'Approved by Reviewer':
    case 'approved_by_reviewer':
    case 'ready_for_review':
      return {
        label: status === 'ready_for_review' ? 'Ready for Review' : 'Approved',
        bg: 'bg-[#ECFDF5]',
        text: 'text-[#065F46]',
        border: 'border-[#A7F3D0]',
        dot: 'bg-[#10B981]',
      };

    case 'partially_approved':
      return {
        label: 'Partially Approved',
        bg: 'bg-[#ECFDF5]',
        text: 'text-[#065F46]',
        border: 'border-[#A7F3D0]',
        dot: 'bg-[#10B981]',
      };

    // Processing: Amber #F59E0B
    case 'Processing':
    case 'processing':
    case 'Document Processing':
    case 'ocr_processing':
    case 'extracted':
    case 'verifying':
    case 'under_assessment':
    case 'Under Assessment':
      return {
        label: status === 'ocr_processing' ? 'OCR Processing' : status === 'extracted' ? 'Data Extracted' : status === 'verifying' ? 'Verifying Rules' : 'Processing',
        bg: 'bg-[#FFFBEB]',
        text: 'text-[#B45309]',
        border: 'border-[#FDE68A]',
        dot: 'bg-[#F59E0B] animate-pulse',
      };

    // Rejected / Failed: Red #EF4444
    case 'Rejected':
    case 'rejected':
    case 'Rejected by Reviewer':
    case 'rejected_by_reviewer':
    case 'Documents Rejected':
    case 'documents_rejected':
    case 'investigation_required':
      return {
        label: status === 'investigation_required' ? 'Investigation Flagged' : status.toLowerCase().includes('document') ? 'Documents Rejected' : 'Rejected',
        bg: 'bg-[#FEF2F2]',
        text: 'text-[#B91C1C]',
        border: 'border-[#FECACA]',
        dot: 'bg-[#EF4444]',
      };

    // Pending: Blue #3B82F6
    case 'Submitted':
    case 'submitted':
    case 'Under Officer Review':
    case 'under_officer_review':
    case 'pending_manual_review':
    case 'Additional Documents Required':
    case 'additional_documents_required':
    case 'documents_missing':
      return {
        label: status === 'documents_missing' ? 'Documents Missing' : status === 'additional_documents_required' || status === 'Additional Documents Required' ? 'Additional Documents Required' : status === 'under_officer_review' || status === 'Under Officer Review' ? 'Under Officer Review' : 'Submitted',
        bg: 'bg-[#EFF6FF]',
        text: 'text-[#1D4ED8]',
        border: 'border-[#BFDBFE]',
        dot: 'bg-[#3B82F6]',
      };

    default:
      return {
        label: status,
        bg: 'bg-[#F5F8FA]',
        text: 'text-[#243B53]',
        border: 'border-slate-200',
        dot: 'bg-[#243B53]',
      };
  }
}
