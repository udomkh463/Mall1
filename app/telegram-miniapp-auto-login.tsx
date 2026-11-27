'use client';

import { useEffect } from 'react';
import { useSession } from './session-provider';

type MiniAppWindow = Window & { Telegram?: { WebApp?: { initData?: string; ready?: () => void; expand?: () => void } } };
function webApp() { return (window as MiniAppWindow).Telegram?.WebApp; }

const SDK_URL = 'https://telegram.org/js/telegram-web-app.js';

/** Inside Telegram only: a verified Mini App launch creates or resumes the customer account. */
export default function TelegramMiniAppAutoLogin() {
  const { user, loading } = useSession();
  useEffect(() => {
    if (loading || user?.provider === 'telegram' || location.pathname.startsWith('/admin')) return;
    let cancelled = false;
    async function authenticate() {
      const initData = webApp()?.initData;
      if (cancelled || !initData) return;
      webApp()?.ready?.();
      try {
        const response = await fetch('/api/auth/telegram/miniapp', {
          method: 'POST', cache: 'no-store', credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ initData }),
        });
        if (cancelled || !response.ok) return;
        const result: unknown = await response.json();
        if (result && typeof result === 'object' && 'ok' in result && result.ok === true) {
          // Refresh server-side account/cart state with the new HttpOnly session cookie.
          location.reload();
        }
      } catch {
        // Never sign in from unverified user IDs or silently fall back to a forged identity.
      }
    }
    if (webApp()) { void authenticate(); return () => { cancelled = true; }; }
    const existing = document.querySelector<HTMLScriptElement>('script[data-dommall-miniapp]');
    const script = existing || document.createElement('script');
    const onLoad = () => void authenticate();
    script.addEventListener('load', onLoad);
    if (!existing) {
      script.dataset.dommallMiniapp = 'true';
      script.src = SDK_URL;
      script.async = true;
      document.head.appendChild(script);
    }
    return () => { cancelled = true; script.removeEventListener('load', onLoad); };
  }, [loading, user?.provider]);
  return null;
}
