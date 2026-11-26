export type UserRole = 'customer' | 'hospital' | 'insurance';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  avatarUrl?: string;
  organizationId?: string;
  organizationName?: string;
  policyNumber?: string;
  abhaId?: string; // Ayushman Bharat Health Account / Health ID
  designation?: string;
  createdAt: string;
}

export interface Organization {
  id: string;
  name: string;
  type: 'hospital' | 'insurance' | 'tpa';
  registrationNumber: string;
  address: string;
  contactEmail: string;
  contactPhone: string;
  nabhAccredited?: boolean;
  irdaNumber?: string;
}

export interface AuthState {
  user: UserProfile | null;
  organization: Organization | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

