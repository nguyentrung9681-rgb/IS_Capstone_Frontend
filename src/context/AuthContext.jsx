import { useCallback, useEffect, useState } from 'react';
import { authApi } from '@/api/authApi';
import { profileApi } from '@/api/profileApi';
import {
  clearStoredAuth,
  getStoredAuth,
  setStoredAuth,
} from '@/api/axiosClient';
import { AuthContext } from '@/context/authContextInstance';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredAuth()?.user || null);
  // Only block UI if we have a token without cached user info
  const [isLoading, setIsLoading] = useState(() => {
    const stored = getStoredAuth();
    return Boolean(stored?.accessToken && !stored?.user);
  });

  const syncProfile = useCallback(async () => {
    const stored = getStoredAuth();
    if (!stored?.accessToken) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const res = await profileApi.getProfile();
      const profile = res?.data;
      if (profile) {
        setUser(profile);
        setStoredAuth({ ...stored, user: profile });
      }
    } catch (err) {
      // Only clear session if server explicitly rejected auth (401/403), not on transient network/cold-start timeout
      const status = err?.response?.status;
      if (status === 401 || status === 403) {
        clearStoredAuth();
        setUser(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    syncProfile();
  }, [syncProfile]);

  const login = async (credentials, rememberMe = false) => {
    const res = await authApi.login(credentials);
    const payload = res?.data;
    setStoredAuth(payload, rememberMe);
    setUser(payload.user);
    return payload.user;
  };

  const register = async (data) => {
    const res = await authApi.register(data);
    const payload = res?.data;
    setStoredAuth(payload, false);
    setUser(payload.user);
    return payload.user;
  };

  const logout = async () => {
    const stored = getStoredAuth();
    try {
      if (stored?.accessToken) {
        await authApi.logout(stored.refreshToken || null);
      }
    } catch {
      // Clear local session even if server token already expired
    } finally {
      clearStoredAuth();
      setUser(null);
    }
  };

  const updateLocalUser = (updatedUser) => {
    setUser(updatedUser);
    const stored = getStoredAuth();
    if (stored) {
      setStoredAuth({ ...stored, user: updatedUser });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        register,
        logout,
        updateLocalUser,
        refreshProfile: syncProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
