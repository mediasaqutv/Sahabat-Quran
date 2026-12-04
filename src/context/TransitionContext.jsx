import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const TransitionContext = createContext(null);

function prefersReducedMotion() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function splitTarget(to) {
  const str = typeof to === 'string' ? to : to.pathname || '/';
  const [pathWithSearch, hash = ''] = str.split('#');
  const [pathname = '/'] = pathWithSearch.split('?');
  return {
    pathname: pathname || '/',
    hash: hash ? `#${hash}` : '',
    full: str,
  };
}

export function TransitionProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const timersRef = useRef([]);

  const [state, setState] = useState({
    phase: 'idle', // 'idle' | 'in' | 'hold' | 'out'
    runId: 0,
  });

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const navigateWithTransition = useCallback(
    (to) => {
      const target = splitTarget(to);
      const currentPath = location.pathname;

      // Jika masih di halaman yang sama, cukup smooth scroll tanpa transisi awan
      if (target.pathname === currentPath) {
        if (target.hash) {
          const el = document.getElementById(target.hash.slice(1));
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
            navigate(target.full, { replace: true });
            return;
          }
        }
        if (target.full !== `${location.pathname}${location.search}${location.hash}`) {
          navigate(target.full);
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }

      if (prefersReducedMotion()) {
        navigate(target.full);
        return;
      }

      clearTimers();

      // Fase 1: Awan menggulung masuk menutupi layar
      setState((prev) => ({
        phase: 'in',
        runId: prev.runId + 1,
      }));

      // Fase 2: Saat awan menutup penuh, ganti halaman di balik awan
      const t1 = window.setTimeout(() => {
        navigate(target.full);
        setState((prev) => ({
          ...prev,
          phase: 'hold',
        }));
      }, 420);

      // Fase 3: Awan menyibak & terbang melewati kamera membuka halaman baru
      const t2 = window.setTimeout(() => {
        setState((prev) => ({
          ...prev,
          phase: 'out',
        }));
      }, 500);

      // Fase 4: Selesai, bersihkan overlay
      const t3 = window.setTimeout(() => {
        setState((prev) => ({
          ...prev,
          phase: 'idle',
        }));
      }, 1050);

      timersRef.current = [t1, t2, t3];
    },
    [clearTimers, location.hash, location.pathname, location.search, navigate]
  );

  return (
    <TransitionContext.Provider
      value={{
        ...state,
        isTransitioning: state.phase !== 'idle',
        navigateWithTransition,
      }}
    >
      {children}
    </TransitionContext.Provider>
  );
}

export function usePageTransition() {
  const ctx = useContext(TransitionContext);
  if (!ctx) {
    throw new Error('usePageTransition harus digunakan di dalam TransitionProvider');
  }
  return ctx;
}
