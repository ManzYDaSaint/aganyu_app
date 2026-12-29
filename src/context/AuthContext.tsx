import React, { createContext, useContext, useEffect, useState } from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import { apiFetch } from "../lib/api";

export interface SeekerMe {
  id: string;
  email: string;
  role: "JOB_SEEKER" | "EMPLOYER" | string;
  profile?: {
    id: string;
    full_name?: string;
    phone?: string;
    location?: string;
    visibility?: "PUBLIC" | "ANONYMOUS" | "HIDDEN";
  };
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  me: SeekerMe | null;
  isLoading: boolean;
  isEmployerBlocked: boolean;
  refreshMe: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  session: null,
  user: null,
  me: null,
  isLoading: true,
  isEmployerBlocked: false,
  refreshMe: async () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [me, setMe] = useState<SeekerMe | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEmployerBlocked, setIsEmployerBlocked] = useState(false);

  const refreshMe = async () => {
    try {
      const data = await apiFetch<SeekerMe>("/api/me");
      const role = (data.role ?? "").toUpperCase();
      if (role !== "JOB_SEEKER") {
        setIsEmployerBlocked(true);
        setMe(null);
      } else {
        setIsEmployerBlocked(false);
        setMe(data);
      }
    } catch {
      setMe(null);
    }
  };

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(async ({ data: { session: initial } }) => {
      if (!mounted) return;
      setSession(initial);
      if (initial) {
        await refreshMe();
      }
      if (mounted) setIsLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      if (nextSession) {
        await refreshMe();
      } else {
        setMe(null);
        setIsEmployerBlocked(false);
      }
      if (mounted) setIsLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore network errors on logout; clear local session regardless
    }
    await supabase.auth.signOut();
    setMe(null);
    setSession(null);
    setIsEmployerBlocked(false);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        me,
        isLoading,
        isEmployerBlocked,
        refreshMe,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
