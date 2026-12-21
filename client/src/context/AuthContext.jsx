import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('campusbite_token'));
  const [loading, setLoading] = useState(true);
  const [systemStatus, setSystemStatus] = useState(null);

  const loadSystemStatus = useCallback(async () => {
    try {
      const res = await authService.systemStatus();
      setSystemStatus(res);
    } catch {
      setSystemStatus({
        database: { mode: 'unknown', connected: false },
        swiggyMcp: { connected: false, mode: 'demo-mode', label: 'DEMO DATA – Not live Swiggy information' },
        aiEngine: { mode: 'rule-based', label: 'Transparent Rule-Based Matcher' },
      });
    }
  }, []);

  useEffect(() => {
    loadSystemStatus();
  }, [loadSystemStatus]);

  useEffect(() => {
    const verify = async () => {
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }
      try {
        const res = await authService.me();
        setUser(res.user);
      } catch {
        localStorage.removeItem('campusbite_token');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    verify();
  }, [token]);

  const login = async (email, password) => {
    const res = await authService.login({ email, password });
    localStorage.setItem('campusbite_token', res.token);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const register = async (payload) => {
    const res = await authService.register(payload);
    localStorage.setItem('campusbite_token', res.token);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    localStorage.removeItem('campusbite_token');
    setToken(null);
    setUser(null);
  };

  const updateUser = (nextUser) => {
    setUser(nextUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user),
        systemStatus,
        refreshSystemStatus: loadSystemStatus,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
