import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { groupService, cartService } from '../services';
import { useAuth } from './AuthContext';

const CircleContext = createContext(null);

export const CircleProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [circles, setCircles] = useState([]);
  const [discoverable, setDiscoverable] = useState([]);
  const [activeCircleId, setActiveCircleId] = useState(
    () => localStorage.getItem('campusbite_active_circle') || ''
  );
  const [activeCart, setActiveCart] = useState(null);
  const [activeBreakdown, setActiveBreakdown] = useState(null);
  const [loadingCircles, setLoadingCircles] = useState(false);

  const refreshCircles = useCallback(async () => {
    if (!isAuthenticated) {
      setCircles([]);
      setDiscoverable([]);
      setActiveCart(null);
      setActiveBreakdown(null);
      return [];
    }
    setLoadingCircles(true);
    try {
      const res = await groupService.list();
      const list = res.groups || [];
      setCircles(list);
      setDiscoverable(res.discoverableGroups || []);
      if (list.length > 0) {
        setActiveCircleId((prev) => {
          const valid = list.some((c) => c.id === prev);
          const next = valid ? prev : list[0].id;
          localStorage.setItem('campusbite_active_circle', next);
          return next;
        });
      }
      return list;
    } catch {
      return [];
    } finally {
      setLoadingCircles(false);
    }
  }, [isAuthenticated]);

  const refreshActiveCart = useCallback(
    async (groupIdOverride) => {
      const gid = groupIdOverride || activeCircleId;
      if (!isAuthenticated || !gid) {
        setActiveCart(null);
        setActiveBreakdown(null);
        return null;
      }
      try {
        const res = await cartService.get(gid);
        setActiveCart(res.cart);
        setActiveBreakdown(res.breakdown);
        return res;
      } catch {
        return null;
      }
    },
    [isAuthenticated, activeCircleId]
  );

  useEffect(() => {
    refreshCircles();
  }, [refreshCircles]);

  useEffect(() => {
    if (activeCircleId && isAuthenticated) {
      refreshActiveCart(activeCircleId);
    }
  }, [activeCircleId, isAuthenticated, refreshActiveCart]);

  const selectCircle = useCallback((id) => {
    setActiveCircleId(id);
    if (id) localStorage.setItem('campusbite_active_circle', id);
  }, []);

  const activeCircle = circles.find((c) => c.id === activeCircleId) || circles[0] || null;

  return (
    <CircleContext.Provider
      value={{
        circles,
        discoverable,
        activeCircle,
        activeCircleId: activeCircle?.id || '',
        activeCart,
        activeBreakdown,
        loadingCircles,
        selectCircle,
        refreshCircles,
        refreshActiveCart,
        setActiveCart,
        setActiveBreakdown,
      }}
    >
      {children}
    </CircleContext.Provider>
  );
};

export const useCircle = () => useContext(CircleContext);
