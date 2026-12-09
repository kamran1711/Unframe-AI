/**
 * Zero-dependency Supabase Client (REST / Auth)
 * Communicates directly with Supabase PostgREST and GoTrue Auth APIs.
 * Requires VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in frontend/.env
 */

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

const getHeaders = (accessToken = null) => {
  const headers = {
    'apikey': SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
  };
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  } else {
    headers['Authorization'] = `Bearer ${SUPABASE_ANON_KEY}`;
  }
  return headers;
};

export const supabaseService = {
  isConfigured: () => Boolean(SUPABASE_URL && SUPABASE_ANON_KEY),

  createMockSession: (email, fullName = '') => {
    const effectiveName = fullName || (email ? email.split('@')[0] : 'Studio Creator');
    const mockUser = {
      id: 'usr_' + Math.random().toString(36).substring(2, 9),
      email,
      user_metadata: { full_name: effectiveName }
    };
    const mockSession = {
      access_token: 'mock_jwt_token_' + Date.now(),
      user: mockUser
    };
    const mockProfile = {
      id: mockUser.id,
      email,
      full_name: effectiveName,
      credits_remaining: 30,
      tier: 'free',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    localStorage.setItem('unframe_auth_session', JSON.stringify(mockSession));
    localStorage.setItem(`unframe_profile_${mockUser.id}`, JSON.stringify(mockProfile));
    return { user: mockUser, session: mockSession, error: null };
  },

  // =========================================================================
  // AUTH METHODS (GoTrue API)
  // =========================================================================

  signUp: async (email, password, fullName = '') => {
    const normalizedEmail = (email || '').trim().toLowerCase();
    const effectiveName = fullName.trim() || normalizedEmail.split('@')[0];

    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return { user: null, session: null, error: 'Please enter a valid email address.' };
    }
    if (!password || password.length < 6) {
      return { user: null, session: null, error: 'Password must be at least 6 characters long.' };
    }

    // Explicit Demo account works only in local development mode
    if (import.meta.env.DEV && normalizedEmail === 'demo@unframe.ai') {
      return supabaseService.createMockSession(normalizedEmail, effectiveName || 'Studio Demo User');
    }

    if (!supabaseService.isConfigured()) {
      return { user: null, session: null, error: 'Supabase authentication is not configured.' };
    }

    try {
      const redirectTo =
        typeof window !== 'undefined' && window.location?.origin
          ? `${window.location.origin}/login`
          : '';
      const signupUrl = redirectTo
        ? `${SUPABASE_URL}/auth/v1/signup?redirect_to=${encodeURIComponent(redirectTo)}`
        : `${SUPABASE_URL}/auth/v1/signup`;

      const res = await fetch(signupUrl, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          email: normalizedEmail,
          password,
          data: { full_name: effectiveName }
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.msg || data.error_description || data.message || 'Signup failed');
      }

      const user = data.user || (data.id ? data : null);
      if (!user) {
        throw new Error('Signup succeeded but user payload was missing.');
      }

      // If email confirmation is enabled in Supabase, access_token is omitted until verified
      if (!data.access_token) {
        return { user, session: null, requiresEmailVerification: true, error: null };
      }

      if (!user.user_metadata) user.user_metadata = {};
      user.user_metadata.full_name = user.user_metadata.full_name || effectiveName;

      const session = {
        access_token: data.access_token,
        refresh_token: data.refresh_token || null,
        user
      };

      localStorage.setItem('unframe_auth_session', JSON.stringify(session));

      const initialProfile = {
        id: user.id,
        email: normalizedEmail,
        full_name: effectiveName,
        credits_remaining: 30,
        tier: 'free',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      localStorage.setItem(`unframe_profile_${user.id}`, JSON.stringify(initialProfile));

      return { user, session, requiresEmailVerification: false, error: null };
    } catch (err) {
      if (err.name === 'TypeError' || (err.message && err.message.includes('fetch'))) {
        return {
          user: null,
          session: null,
          error: 'Unable to reach Supabase Auth server. Verify VITE_SUPABASE_URL and your network connection.'
        };
      }
      return { user: null, session: null, error: err.message };
    }
  },

  signInWithPassword: async (email, password) => {
    const normalizedEmail = (email || '').trim().toLowerCase();

    if (!normalizedEmail || !password) {
      return { user: null, session: null, error: 'Email and password are required.' };
    }

    // Explicit Demo account works only in local development mode
    if (import.meta.env.DEV && normalizedEmail === 'demo@unframe.ai') {
      return supabaseService.createMockSession(normalizedEmail, 'Studio Demo User');
    }

    if (!supabaseService.isConfigured()) {
      return { user: null, session: null, error: 'Supabase authentication is not configured.' };
    }

    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ email: normalizedEmail, password })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error_description || data.msg || data.message || 'Invalid email or password');
      }

      const user = data.user || (data.id ? data : null);
      if (!user || !data.access_token) {
        throw new Error('Authentication server did not return a valid session token.');
      }

      const session = {
        access_token: data.access_token,
        refresh_token: data.refresh_token || null,
        user
      };

      localStorage.setItem('unframe_auth_session', JSON.stringify(session));
      return { user, session, error: null };
    } catch (err) {
      if (err.name === 'TypeError' || (err.message && err.message.includes('fetch'))) {
        return {
          user: null,
          session: null,
          error: 'Unable to reach Supabase Auth server. Verify VITE_SUPABASE_URL and your network connection.'
        };
      }
      return { user: null, session: null, error: err.message };
    }
  },

  signOut: async () => {
    const session = supabaseService.getSession();
    if (session?.access_token && supabaseService.isConfigured()) {
      try {
        await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
          method: 'POST',
          headers: getHeaders(session.access_token)
        });
      } catch (e) {
        console.warn('Supabase logout error:', e);
      }
    }
    localStorage.removeItem('unframe_auth_session');
    return { error: null };
  },

  getSession: () => {
    try {
      const raw = localStorage.getItem('unframe_auth_session');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && !parsed.user && parsed.id) {
        return { access_token: parsed.access_token, user: parsed };
      }
      return parsed;
    } catch {
      return null;
    }
  },

  getUser: () => {
    const session = supabaseService.getSession();
    return session?.user || null;
  },

  validateSession: async () => {
    // Handle Supabase email verification / OAuth redirect hash (#access_token=...)
    if (typeof window !== 'undefined' && window.location?.hash && window.location.hash.includes('access_token=')) {
      try {
        const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
        const hashToken = hashParams.get('access_token');
        const hashRefresh = hashParams.get('refresh_token');
        if (hashToken && supabaseService.isConfigured()) {
          const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
            headers: getHeaders(hashToken)
          });
          if (res.ok) {
            const verifiedUser = await res.json();
            const newSession = {
              access_token: hashToken,
              refresh_token: hashRefresh || null,
              user: verifiedUser
            };
            localStorage.setItem('unframe_auth_session', JSON.stringify(newSession));
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
            return newSession;
          }
        }
      } catch {
        // Fall through to standard session check
      }
    }

    const session = supabaseService.getSession();
    if (!session?.access_token || !session?.user?.id) {
      localStorage.removeItem('unframe_auth_session');
      return null;
    }

    const isLocalDemoToken = session.access_token.startsWith('mock_jwt_token_');

    if (isLocalDemoToken) {
      if (import.meta.env.DEV) {
        return session;
      }
      localStorage.removeItem('unframe_auth_session');
      return null;
    }

    if (!supabaseService.isConfigured()) {
      localStorage.removeItem('unframe_auth_session');
      return null;
    }

    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
        headers: getHeaders(session.access_token)
      });
      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem('unframe_auth_session');
        return null;
      }
      if (res.ok) {
        const verifiedUser = await res.json();
        const updatedSession = { ...session, user: verifiedUser };
        localStorage.setItem('unframe_auth_session', JSON.stringify(updatedSession));
        return updatedSession;
      }
      return session;
    } catch {
      // Offline / network failure: keep cached session
      return session;
    }
  },

  // =========================================================================
  // PROFILES & CREDITS
  // =========================================================================

  getProfile: async (userId) => {
    if (!userId) {
      return {
        id: 'usr_guest',
        credits_remaining: 30,
        tier: 'free',
        full_name: 'Studio Guest'
      };
    }

    const session = supabaseService.getSession();
    const sessionName =
      session?.user?.user_metadata?.full_name ||
      (session?.user?.email ? session.user.email.split('@')[0] : 'Studio Creator');

    const defaultProfile = {
      id: userId,
      email: session?.user?.email || '',
      credits_remaining: 30,
      tier: 'free',
      full_name: sessionName
    };

    const cached = localStorage.getItem(`unframe_profile_${userId}`);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed && parsed.full_name && parsed.full_name !== 'Studio Creator') {
          return parsed;
        }
        if (sessionName && (!parsed?.full_name || parsed?.full_name === 'Studio Creator')) {
          parsed.full_name = sessionName;
          localStorage.setItem(`unframe_profile_${userId}`, JSON.stringify(parsed));
          return parsed;
        }
        return parsed || defaultProfile;
      } catch (e) {}
    }

    if (!supabaseService.isConfigured()) {
      localStorage.setItem(`unframe_profile_${userId}`, JSON.stringify(defaultProfile));
      return defaultProfile;
    }

    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${userId}&select=*`, {
        headers: getHeaders(session?.access_token)
      });
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const prof = {
          ...defaultProfile,
          ...data[0],
          full_name: data[0].full_name || sessionName
        };
        localStorage.setItem(`unframe_profile_${userId}`, JSON.stringify(prof));
        return prof;
      } else {
        // Profile row does not exist yet; insert default profile row
        fetch(`${SUPABASE_URL}/rest/v1/profiles`, {
          method: 'POST',
          headers: {
            ...getHeaders(session?.access_token),
            'Prefer': 'resolution=merge-duplicates,return=representation'
          },
          body: JSON.stringify(defaultProfile)
        }).catch(() => {});
        localStorage.setItem(`unframe_profile_${userId}`, JSON.stringify(defaultProfile));
        return defaultProfile;
      }
    } catch {
      localStorage.setItem(`unframe_profile_${userId}`, JSON.stringify(defaultProfile));
      return defaultProfile;
    }
  },

  updateProfile: async (userId, updates) => {
    if (!userId) return { profile: null, error: 'User ID missing' };

    try {
      const current = await supabaseService.getProfile(userId);
      const updated = {
        ...current,
        ...updates,
        id: userId,
        updated_at: new Date().toISOString()
      };

      // Save to local cache immediately
      localStorage.setItem(`unframe_profile_${userId}`, JSON.stringify(updated));

      // Also update active session user_metadata if full_name is present
      const session = supabaseService.getSession();
      if (session?.user && updates.full_name) {
        session.user.user_metadata = {
          ...(session.user.user_metadata || {}),
          full_name: updates.full_name
        };
        localStorage.setItem('unframe_auth_session', JSON.stringify(session));
      }

      // Sync to Supabase PostgREST
      if (supabaseService.isConfigured() && session?.access_token) {
        try {
          const patchRes = await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${userId}`, {
            method: 'PATCH',
            headers: {
              ...getHeaders(session.access_token),
              'Prefer': 'return=representation'
            },
            body: JSON.stringify(updates)
          });

          // If no rows updated (e.g. initial row missing), upsert full profile
          if (!patchRes.ok) {
            await fetch(`${SUPABASE_URL}/rest/v1/profiles`, {
              method: 'POST',
              headers: {
                ...getHeaders(session.access_token),
                'Prefer': 'resolution=merge-duplicates,return=representation'
              },
              body: JSON.stringify(updated)
            });
          }

          // Also update GoTrue user metadata
          if (updates.full_name) {
            fetch(`${SUPABASE_URL}/auth/v1/user`, {
              method: 'PUT',
              headers: getHeaders(session.access_token),
              body: JSON.stringify({
                data: { full_name: updates.full_name }
              })
            }).catch(() => {});
          }
        } catch (netErr) {
          console.warn('Supabase profile remote sync note (cached locally):', netErr);
        }
      }

      return { profile: updated, error: null };
    } catch (err) {
      console.error('Failed to update profile:', err);
      return { profile: null, error: err.message };
    }
  }
};
