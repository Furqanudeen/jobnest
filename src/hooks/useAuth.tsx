import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { UserProfile, UserRole } from '../types';

const DEMO_USER_KEY = 'jobnest-demo-user';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (fullName: string, email: string, password: string, role: UserRole) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      supabase.auth.getSession().then(async ({ data }) => {
        const authUser = data.session?.user;
        if (authUser) {
          const { data: profile } = await supabase!
            .from('profiles')
            .select('*')
            .eq('id', authUser.id)
            .maybeSingle();
          setUser({
            id: authUser.id,
            fullName: profile?.full_name ?? authUser.email?.split('@')[0] ?? 'User',
            email: authUser.email ?? '',
            role: (profile?.role as UserRole) ?? 'seeker',
            headline: profile?.headline ?? '',
            location: profile?.location ?? '',
            skills: profile?.skills ?? [],
            experienceYears: profile?.experience_years ?? 0,
            resumeName: profile?.resume_name ?? undefined,
            resumePath: profile?.resume_path ?? undefined,
            portfolioUrl: profile?.portfolio_url ?? '',
          });
        }
        setLoading(false);
      });
    } else {
      const saved = localStorage.getItem(DEMO_USER_KEY);
      if (saved) setUser(JSON.parse(saved));
      setLoading(false);
    }
  }, []);

  const persistDemo = (profile: UserProfile | null) => {
    setUser(profile);
    if (profile) localStorage.setItem(DEMO_USER_KEY, JSON.stringify(profile));
    else localStorage.removeItem(DEMO_USER_KEY);
  };

  const signIn = async (email: string, password: string) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (data.user) {
        const { data: p } = await supabase.from('profiles').select('*').eq('id', data.user.id).maybeSingle();
        setUser({
          id: data.user.id,
          fullName: p?.full_name ?? email.split('@')[0],
          email,
          role: (p?.role as UserRole) ?? 'seeker',
          skills: p?.skills ?? [],
          experienceYears: p?.experience_years ?? 0,
        });
      }
      return;
    }

    const existingRaw = localStorage.getItem(`jobnest-account:${email.toLowerCase()}`);
    if (existingRaw) {
      persistDemo(JSON.parse(existingRaw));
      return;
    }
    const role: UserRole = email.toLowerCase().includes('employer') || email.toLowerCase().includes('hr')
      ? 'employer'
      : 'seeker';
    persistDemo({
      id: `demo-${email.toLowerCase()}`,
      fullName: email.split('@')[0],
      email,
      role,
      skills: ['React', 'TypeScript'],
      experienceYears: 2,
      companyName: role === 'employer' ? 'BrightCode Tech' : undefined,
    });
  };

  const signUp = async (fullName: string, email: string, password: string, role: UserRole) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName, role } },
      });
      if (error) throw error;
      return;
    }
    const created: UserProfile = {
      id: `demo-${email.toLowerCase()}`,
      fullName,
      email,
      role,
      skills: [],
      experienceYears: 0,
      companyName: role === 'employer' ? `${fullName}'s Company` : undefined,
    };
    localStorage.setItem(`jobnest-account:${email.toLowerCase()}`, JSON.stringify(created));
    persistDemo(created);
  };

  const signInWithGoogle = async () => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signInWithOAuth({ provider: 'google' });
      if (error) throw error;
      return;
    }
    persistDemo({
      id: 'demo-google-seeker',
      fullName: 'Aarav Sharma',
      email: 'aarav.sharma@gmail.com',
      role: 'seeker',
      headline: 'Frontend Engineer',
      location: 'Bengaluru, IN',
      skills: ['React', 'TypeScript', 'Tailwind CSS'],
      experienceYears: 3,
    });
  };

  const signOut = async () => {
    if (isSupabaseConfigured && supabase) await supabase.auth.signOut();
    persistDemo(null);
  };

  const updateProfile = async (patch: Partial<UserProfile>) => {
    if (!user) return;
    const next = { ...user, ...patch };
    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('profiles')
        .update({
          full_name: next.fullName,
          headline: next.headline,
          location: next.location,
          skills: next.skills,
          experience_years: next.experienceYears,
          resume_name: next.resumeName,
          resume_path: next.resumePath,
          portfolio_url: next.portfolioUrl,
        })
        .eq('id', user.id);
    }
    localStorage.setItem(`jobnest-account:${next.email.toLowerCase()}`, JSON.stringify(next));
    persistDemo(next);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signInWithGoogle, signOut, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
