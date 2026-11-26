import { UserProfile, Organization } from '@/types/auth';

export const MOCK_USERS: Record<string, UserProfile> = {
  patient: {
    id: 'usr-patient-001',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@gmail.com',
    role: 'customer',
    phone: '+91 98201 44521',
    policyNumber: 'STAR-COMP-2024-88912',
    abhaId: '91-4452-1920-3321',
    avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&h=120&q=80',
    createdAt: '2024-01-15T09:30:00Z',
  },
  hospital: {
    id: 'usr-hosp-002',
    name: 'Dr. Rajesh Verma (TPA Desk)',
    email: 'tpa.desk@apollohospitals.org',
    role: 'hospital',
    phone: '+91 11 2692 5858',
    organizationId: 'org-hosp-apollo',
    organizationName: 'Apollo Super Speciality Hospital, New Delhi',
    designation: 'Senior Medical Claims Superintendent',
    avatarUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=120&h=120&q=80',
    createdAt: '2023-11-10T14:20:00Z',
  },
  insurance: {
    id: 'usr-ins-003',
    name: 'Dr. Priya Nair, MD',
    email: 'priya.nair@starhealth.in',
    role: 'insurance',
    phone: '+91 44 2828 8800',
    organizationId: 'org-ins-star',
    organizationName: 'Star Health & Allied Insurance Co.',
    designation: 'Chief Medical Claims Adjudicator',
    avatarUrl: 'https://images.unsplash.com/photo-1594824813596-f9478f72c3d5?auto=format&fit=crop&w=120&h=120&q=80',
    createdAt: '2023-08-01T11:00:00Z',
  },
};

export const MOCK_ORGANIZATIONS: Record<string, Organization> = {
  'org-hosp-apollo': {
    id: 'org-hosp-apollo',
    name: 'Apollo Super Speciality Hospital, New Delhi',
    type: 'hospital',
    registrationNumber: 'DL-HOSP-2018-9941',
    address: 'Sarita Vihar, Delhi Mathura Road, New Delhi 110076',
    contactEmail: 'claims@apollohospitals.org',
    contactPhone: '+91 11 2692 5858',
    nabhAccredited: true,
  },
  'org-ins-star': {
    id: 'org-ins-star',
    name: 'Star Health & Allied Insurance Co.',
    type: 'insurance',
    registrationNumber: 'IRDAI-REG-129',
    address: '1 New Tank Street, Valluvarkottam High Road, Nungambakkam, Chennai 600034',
    contactEmail: 'adjudications@starhealth.in',
    contactPhone: '+91 44 2828 8800',
    irdaNumber: 'IRDA/NL-HLT/SHAI/P-H/V.II/129/13-14',
  },
};

