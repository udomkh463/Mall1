'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { User } from '@/lib/server/types';

export type Session = { user: User | null; adminUser: User | null; isAdmin: boolean; adminConfigured: boolean };
type SessionContextValue = Session & { loading: boolean; error: string | null; refresh: () => Promise<void> };
const EMPTY_SESSION: Session = { user: null, adminUser: null, isAdmin: false, adminConfigured: false };
const SessionContext = createContext<SessionContextValue>({ ...EMPTY_SESSION, loading: true, error: null, refresh: async () => {} });

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>(EMPTY_SESSION);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);
  const refresh = useCallback(async () => {
    controller.current?.abort();
    const request = new AbortController();
    controller.current = request;
    try {
      const response = await fetch('/api/session', { cache: 'no-store', credentials: 'same-origin', signal: request.signal });
      if (!response.ok) throw new Error('SESSION_UNAVAILABLE');
      const raw: unknown = await response.json();
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('SESSION_UNAVAILABLE');
      const data = raw as Record<string, unknown>;
      if (typeof data.isAdmin !== 'boolean' || typeof data.adminConfigured !== 'boolean') throw new Error('SESSION_UNAVAILABLE');
      const parseUser = (value: unknown): User | null => {
        const candidate = value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null;
        return candidate && typeof candidate.userId === 'string' && typeof candidate.email === 'string' && typeof candidate.displayName === 'string' ? candidate as User : null;
      };
      const user = parseUser(data.user);
      const adminUser = parseUser(data.adminUser);
      setSession({ user, adminUser, isAdmin: !!adminUser && data.isAdmin, adminConfigured: data.adminConfigured });
      setError(null);
    } catch (problem) {
      if (request.signal.aborted) return;
      setError(problem instanceof Error ? problem.message : 'SESSION_UNAVAILABLE');
    } finally { if (!request.signal.aborted) setLoading(false); }
  }, []);
  useEffect(() => {
    void refresh();
    const visible = () => { if (document.visibilityState === 'visible') void refresh(); };
    window.addEventListener('focus', visible);
    window.addEventListener('pageshow', visible);
    document.addEventListener('visibilitychange', visible);
    const timer = window.setInterval(visible, 30_000);
    return () => {
      controller.current?.abort();
      window.clearInterval(timer);
      window.removeEventListener('focus', visible);
      window.removeEventListener('pageshow', visible);
      document.removeEventListener('visibilitychange', visible);
    };
  }, [refresh]);
  return <SessionContext.Provider value={{ ...session, loading, error, refresh }}>{children}</SessionContext.Provider>;
}
export function useSession() { return useContext(SessionContext); }
