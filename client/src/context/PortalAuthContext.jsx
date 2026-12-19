import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  portalLogin as apiLogin,
  portalRegister as apiRegister,
  getPortalMe,
  getPortalToken,
  setPortalToken,
} from '../services/portalService';

const PortalAuthContext = createContext(null);

export function PortalAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const hydrate = useCallback(async () => {
    const token = getPortalToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const profile = await getPortalMe();
      setUser(profile);
    } catch {
      setPortalToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const login = async (email, password) => {
    const data = await apiLogin(email, password);
    setPortalToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await apiRegister(payload);
    setPortalToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    setPortalToken(null);
    setUser(null);
  };

  return (
    <PortalAuthContext.Provider value={{ user, setUser, loading, login, register, logout, refresh: hydrate }}>
      {children}
    </PortalAuthContext.Provider>
  );
}

export function usePortalAuth() {
  return useContext(PortalAuthContext);
}
