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
  const [isLoading, setIsLoading] = useState(() => Boolean(getStoredAuth()?.accessToken));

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
    } catch {
      clearStoredAuth();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    syncProfile();
  }, [syncProfile]);

  const login = async (credentials) => {
    const res = await authApi.login(credentials);
    const payload = res?.data;
    setStoredAuth(payload);
    setUser(payload.user);
    return payload.user;
  };

  const register = async (data) => {
    const res = await authApi.register(data);
    const payload = res?.data;
    setStoredAuth(payload);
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
