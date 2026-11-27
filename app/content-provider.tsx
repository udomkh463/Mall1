'use client';

import {createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode} from 'react';
import {EMPTY_SITE_CONTENT, normalizeContent, renderContent, type ContentParams, type SiteContent} from '@/lib/content';

const STORAGE_KEY = 'dommall.site-content.v1';
const UPDATE_EVENT = 'dommall:content-updated';
const CHANNEL_NAME = 'dommall-site-content';

type SiteContentContextValue = {
  content: SiteContent;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  applyContent: (content: SiteContent) => void;
  t: (key: string, params?: ContentParams) => string;
};

const SiteContentContext = createContext<SiteContentContextValue>({
  content: EMPTY_SITE_CONTENT,
  loading: true,
  error: null,
  refresh: async () => {},
  applyContent: () => {},
  t: (key, params) => renderContent(EMPTY_SITE_CONTENT, key, params),
});

export function SiteContentProvider({children}: {children: ReactNode}) {
  const [content, setContent] = useState<SiteContent>(EMPTY_SITE_CONTENT);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const current = useRef(content);
  const mounted = useRef(false);
  const inFlight = useRef<Promise<void> | null>(null);
  const abort = useRef<AbortController | null>(null);
  const channel = useRef<BroadcastChannel | null>(null);

  const accept = useCallback((value: unknown, cache = false) => {
    const next = normalizeContent(value);
    if (!next || !mounted.current || next.revision < current.current.revision) return;
    current.current = next;
    setContent(next);
    setError(null);
    setLoading(false);
    // This cache contains public website copy only, never account/session data.
    if (cache) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* Storage may be unavailable in embedded/private browsers. */ }
    }
  }, []);

  const refresh = useCallback(async () => {
    if (inFlight.current) return inFlight.current;
    const controller = new AbortController();
    abort.current = controller;
    const run = async () => {
      try {
        const response = await fetch('/api/content', {cache: 'no-store', credentials: 'same-origin', signal: controller.signal});
        const data: unknown = await response.json();
        const payload = data && typeof data === 'object' ? data as {error?: unknown; content?: unknown} : {};
        if (!response.ok) throw new Error(typeof payload.error === 'string' ? payload.error : 'មិនអាចផ្ទុកអត្ថបទបាន។');
        if (!normalizeContent(payload.content)) throw new Error('កំណែអត្ថបទមិនត្រឹមត្រូវ។');
        accept(payload.content, true);
      } catch (failure) {
        if (!controller.signal.aborted && mounted.current) {
          setError(failure instanceof Error ? failure.message : 'មិនអាចផ្ទុកអត្ថបទបាន។');
        }
      } finally {
        if (abort.current === controller) {
          if (mounted.current) setLoading(false);
          abort.current = null;
          inFlight.current = null;
        }
      }
    };
    const promise = run();
    inFlight.current = promise;
    return promise;
  }, [accept]);

  const applyContent = useCallback((next: SiteContent) => {
    const valid = normalizeContent(next);
    if (!valid) return;
    accept(valid, true);
    window.dispatchEvent(new CustomEvent(UPDATE_EVENT, {detail: valid}));
    try { channel.current?.postMessage(valid); } catch { /* A closed channel does not affect the saved server content. */ }
  }, [accept]);

  useEffect(() => {
    mounted.current = true;
    try {
      const cached = localStorage.getItem(STORAGE_KEY);
      if (cached) accept(JSON.parse(cached));
    } catch { /* Start from the compiled defaults if this cache is invalid. */ }
    const onFocus = () => { if (document.visibilityState === 'visible') void refresh(); };
    const onUpdate = (event: Event) => accept((event as CustomEvent<unknown>).detail);
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try { accept(JSON.parse(event.newValue)); } catch { /* Ignore malformed browser cache data. */ }
    };
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        const nextChannel = new BroadcastChannel(CHANNEL_NAME);
        nextChannel.onmessage = event => accept(event.data);
        channel.current = nextChannel;
      } catch { /* Storage events and focus refresh remain available. */ }
    }
    window.addEventListener('focus', onFocus);
    window.addEventListener('pageshow', onFocus);
    window.addEventListener(UPDATE_EVENT, onUpdate);
    window.addEventListener('storage', onStorage);
    document.addEventListener('visibilitychange', onFocus);
    const timer = window.setInterval(onFocus, 30_000);
    void refresh();
    return () => {
      mounted.current = false;
      abort.current?.abort();
      abort.current = null;
      inFlight.current = null;
      window.clearInterval(timer);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('pageshow', onFocus);
      window.removeEventListener(UPDATE_EVENT, onUpdate);
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', onFocus);
      channel.current?.close();
      channel.current = null;
    };
  }, [accept, refresh]);

  const t = useCallback((key: string, params?: ContentParams) => renderContent(content, key, params), [content]);
  const value = useMemo(() => ({content, loading, error, refresh, applyContent, t}), [content, loading, error, refresh, applyContent, t]);
  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>;
}

export function useSiteContent(): SiteContentContextValue {
  return useContext(SiteContentContext);
}
