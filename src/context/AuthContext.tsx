'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, Organization, UserRole, AuthState } from '@/types/auth';
import { MOCK_USERS, MOCK_ORGANIZATIONS } from '@/data/mockUsers';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

interface AuthContextType extends AuthState {
  isSupabaseLive: boolean;
  login: (role: UserRole, email?: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  switchRole: (role: UserRole) => void;
  register: (
    name: string,
    email: string,
    role: UserRole,
    organizationName?: string,
    password?: string
  ) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Helper to resolve redirect route
  const getRoleRoute = (role: UserRole) => {
    switch (role) {
      case 'hospital':
        return '/hospital';
      case 'insurance':
        return '/insurance';
      default:
        return '/patient';
    }
  };

  // Sync Supabase Auth session & local fallback
  useEffect(() => {
    let isMounted = true;

    async function initAuth() {
      if (supabase && isSupabaseConfigured) {
        try {
          const { data: { session }, error } = await supabase.auth.getSession();
          if (session?.user && isMounted) {
            // Attempt to fetch profile from public.profiles
            const { data: profile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .maybeSingle();

            if (profile) {
              const userProfile: UserProfile = {
                id: profile.id,
                name: profile.name,
                email: profile.email,
                role: (profile.role as UserRole) || 'customer',
                phone: profile.phone,
                avatarUrl: profile.avatar_url,
                organizationId: profile.organization_id,
                organizationName: profile.organization_name,
                policyNumber: profile.policy_number,
                abhaId: profile.abha_id,
                designation: profile.designation,
                createdAt: profile.created_at,
              };
              setUser(userProfile);
              localStorage.setItem('claimsense_role', userProfile.role);
            } else {
              // Construct from user metadata
              const role = (session.user.user_metadata?.role as UserRole) || 'customer';
              const userProfile: UserProfile = {
                id: session.user.id,
                name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
                email: session.user.email || '',
                role: role,
                organizationName: session.user.user_metadata?.organization_name,
                createdAt: session.user.created_at,
              };
              setUser(userProfile);
              localStorage.setItem('claimsense_role', role);
            }
          } else {
            // Fall back to saved demo role if no active Supabase session
            loadSavedLocalRole();
          }
        } catch (err) {
          console.warn('Supabase auth initialization fallback:', err);
          loadSavedLocalRole();
        }
      } else {
        loadSavedLocalRole();
      }

      if (isMounted) setIsLoading(false);
    }

    function loadSavedLocalRole() {
      const savedRole = localStorage.getItem('claimsense_role') as UserRole | null;
      if (savedRole && MOCK_USERS[savedRole]) {
        setUser(MOCK_USERS[savedRole]);
        if (MOCK_USERS[savedRole].organizationId) {
          setOrganization(MOCK_ORGANIZATIONS[MOCK_USERS[savedRole].organizationId!] || null);
        }
      } else {
        setUser(MOCK_USERS.patient);
      }
    }

    initAuth();

    // Listen to Supabase Auth State changes
    let authListener: { unsubscribe: () => void } | null = null;
    if (supabase && isSupabaseConfigured) {
      const { data } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_OUT') {
          setUser(null);
          setOrganization(null);
          localStorage.removeItem('claimsense_role');
        } else if (session?.user) {
          const role = (session.user.user_metadata?.role as UserRole) || 'customer';
          setUser({
            id: session.user.id,
            name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
            email: session.user.email || '',
            role,
            organizationName: session.user.user_metadata?.organization_name,
            createdAt: session.user.created_at,
          });
          localStorage.setItem('claimsense_role', role);
        }
      });
      authListener = data.subscription;
    }

    return () => {
      isMounted = false;
      if (authListener) authListener.unsubscribe();
    };
  }, []);

  const login = async (
    role: UserRole,
    email?: string,
    password?: string
  ): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);

    // 1. If Supabase is live and credentials provided, attempt real Supabase Auth
    if (supabase && isSupabaseConfigured && email && password) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password.trim(),
        });

        if (error) {
          // If demo accounts are clicked with simulated credentials, gracefully fallback to demo user
          const isDemoEmail = Object.values(MOCK_USERS).some((u) => u.email.toLowerCase() === email.toLowerCase());
          if (isDemoEmail) {
            const fallbackUser = MOCK_USERS[role] || MOCK_USERS.patient;
            setUser(fallbackUser);
            localStorage.setItem('claimsense_role', role);
            if (fallbackUser.organizationId) {
              setOrganization(MOCK_ORGANIZATIONS[fallbackUser.organizationId] || null);
            }
            setIsLoading(false);
            router.push(getRoleRoute(role));
            return { success: true };
          }

          setIsLoading(false);
          return { success: false, error: error.message };
        }

        if (data.user) {
          const userRole = (data.user.user_metadata?.role as UserRole) || role;
          const userProfile: UserProfile = {
            id: data.user.id,
            name: data.user.user_metadata?.name || data.user.email?.split('@')[0] || 'User',
            email: data.user.email || '',
            role: userRole,
            organizationName: data.user.user_metadata?.organization_name,
            createdAt: data.user.created_at,
          };

          setUser(userProfile);
          localStorage.setItem('claimsense_role', userRole);
          setIsLoading(false);
          router.push(getRoleRoute(userRole));
          return { success: true };
        }
      } catch (err: any) {
        console.warn('Supabase signin error, using local fallback:', err);
      }
    }

    // 2. Demo Preset Fallback
    const selectedUser = MOCK_USERS[role] || MOCK_USERS.patient;
    const finalUser = email ? { ...selectedUser, email } : selectedUser;

    setUser(finalUser);
    localStorage.setItem('claimsense_role', role);

    if (finalUser.organizationId) {
      setOrganization(MOCK_ORGANIZATIONS[finalUser.organizationId] || null);
    } else {
      setOrganization(null);
    }

    setIsLoading(false);
    router.push(getRoleRoute(role));
    return { success: true };
  };

  const register = async (
    name: string,
    email: string,
    role: UserRole,
    orgName?: string,
    password?: string
  ): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);

    if (supabase && isSupabaseConfigured) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password: (password || 'SecurePassword123!').trim(),
          options: {
            data: {
              name: name.trim(),
              role,
              organization_name: orgName?.trim() || null,
            },
          },
        });

        if (error) {
          setIsLoading(false);
          return { success: false, error: error.message };
        }

        if (data.user) {
          // Attempt to insert profile in case table exists
          try {
            await supabase.from('profiles').upsert({
              id: data.user.id,
              name: name.trim(),
              email: email.trim(),
              role,
              organization_name: orgName?.trim() || null,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            });
          } catch {
            // Profile trigger handles it automatically
          }

          const newUser: UserProfile = {
            id: data.user.id,
            name,
            email,
            role,
            organizationName: orgName,
            createdAt: data.user.created_at,
          };

          setUser(newUser);
          localStorage.setItem('claimsense_role', role);
          setIsLoading(false);
          router.push(getRoleRoute(role));
          return { success: true };
        }
      } catch (err: any) {
        console.warn('Supabase registration error:', err);
      }
    }

    // Local state fallback
    const newUser: UserProfile = {
      id: `usr-${Date.now()}`,
      name,
      email,
      role,
      organizationName: orgName,
      createdAt: new Date().toISOString(),
    };

    setUser(newUser);
    localStorage.setItem('claimsense_role', role);
    setIsLoading(false);
    router.push(getRoleRoute(role));
    return { success: true };
  };

  const switchRole = (role: UserRole) => {
    const selectedUser = MOCK_USERS[role] || MOCK_USERS.patient;
    setUser(selectedUser);
    localStorage.setItem('claimsense_role', role);
    if (selectedUser.organizationId) {
      setOrganization(MOCK_ORGANIZATIONS[selectedUser.organizationId] || null);
    } else {
      setOrganization(null);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    if (supabase && isSupabaseConfigured) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.warn('Supabase signout warning:', err);
      }
    }
    setUser(null);
    setOrganization(null);
    localStorage.removeItem('claimsense_role');
    setIsLoading(false);
    router.push('/login');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        organization,
        isAuthenticated: !!user,
        isLoading,
        isSupabaseLive: isSupabaseConfigured,
        login,
        logout,
        switchRole,
        register,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
