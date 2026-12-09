import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabaseService } from '../services/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login'); // 'login' | 'signup'
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const initAuth = async () => {
      try {
        const validSession = await supabaseService.validateSession();
        if (!active) return;
        if (validSession?.user) {
          setUser(validSession.user);
          setSession(validSession);
          const p = await supabaseService.getProfile(validSession.user.id);
          if (active) setProfile(p);
        } else {
          setUser(null);
          setSession(null);
          setProfile(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    initAuth();

    const handleStorageChange = (e) => {
      if (e.key === 'unframe_auth_session') {
        if (!e.newValue) {
          setUser(null);
          setSession(null);
          setProfile(null);
        } else {
          initAuth();
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);

    return () => {
      active = false;
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const addCredits = (amount = 100, newTier = null) => {
    setProfile((prev) => {
      const current = prev?.credits_remaining ?? 30;
      const updated = {
        ...(prev || {}),
        credits_remaining: current + amount,
        tier: newTier || prev?.tier || 'Pro Creator'
      };
      if (user?.id) {
        supabaseService.updateProfile(user.id, {
          credits_remaining: updated.credits_remaining,
          tier: updated.tier
        }).catch(() => {});
      }
      return updated;
    });
  };

  const deductCredits = (amount = 1) => {
    let success = false;
    setProfile((prev) => {
      const current = prev?.credits_remaining ?? 30;
      if (current >= amount) {
        success = true;
        const updated = {
          ...(prev || {}),
          credits_remaining: current - amount
        };
        if (user?.id) {
          supabaseService.updateProfile(user.id, {
            credits_remaining: updated.credits_remaining
          }).catch(() => {});
        }
        return updated;
      }
      return prev;
    });
    return success;
  };

  const updateProfile = async (updates) => {
    if (!user?.id) return { profile: null, error: 'Not authenticated' };
    const res = await supabaseService.updateProfile(user.id, updates);
    if (res.profile) {
      setProfile(res.profile);
      if (updates.full_name && user) {
        setUser((prev) => ({
          ...prev,
          user_metadata: { ...(prev?.user_metadata || {}), full_name: updates.full_name }
        }));
      }
    }
    return res;
  };

  const login = async (email, password) => {
    const { user: u, session: s, error } = await supabaseService.signInWithPassword(email, password);
    if (error) throw new Error(error);
    setUser(u);
    setSession(s);
    if (u) {
      const p = await supabaseService.getProfile(u.id);
      setProfile(p);
    }
    setIsAuthModalOpen(false);
    return u;
  };

  const signup = async (email, password, fullName) => {
    const { user: u, session: s, requiresEmailVerification, error } = await supabaseService.signUp(email, password, fullName);
    if (error) throw new Error(error);
    if (requiresEmailVerification || !s) {
      return { user: u, requiresEmailVerification: true };
    }
    setUser(u);
    setSession(s);
    if (u) {
      const p = await supabaseService.getProfile(u.id);
      setProfile(p);
    }
    setIsAuthModalOpen(false);
    return { user: u, requiresEmailVerification: false };
  };

  const logout = async () => {
    await supabaseService.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
  };

  const value = {
    user,
    session,
    profile,
    loading,
    isAuthModalOpen,
    authModalMode,
    isUpgradeModalOpen,
    openUpgradeModal: () => setIsUpgradeModalOpen(true),
    closeUpgradeModal: () => setIsUpgradeModalOpen(false),
    isAccountModalOpen,
    openAccountModal: () => setIsAccountModalOpen(true),
    closeAccountModal: () => setIsAccountModalOpen(false),
    addCredits,
    deductCredits,
    openAuthModal: (initialMode = 'login') => {
      setAuthModalMode(initialMode);
      setIsAuthModalOpen(true);
    },
    closeAuthModal: () => setIsAuthModalOpen(false),
    login,
    signup,
    logout,
    updateProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
