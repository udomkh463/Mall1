'use client';

import { useState } from 'react';
import { LoaderCircle, LogOut } from 'lucide-react';
import { signOutPath } from '@/lib/auth-paths';
import { useSiteContent } from './content-provider';
import './customer-signout.css';

export default function CustomerSignOut({ returnTo = '/login' }: { returnTo?: string }) {
  const { t } = useSiteContent();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function signOut() {
    if (busy) return;
    setBusy(true);
    setError(false);
    const request = new AbortController();
    const timeout = setTimeout(() => request.abort(), 20_000);
    try {
      const response = await fetch('/api/auth/telegram/logout', {
        method: 'POST', credentials: 'same-origin', cache: 'no-store',
        headers: { 'Content-Type': 'application/json' }, body: '{}', signal: request.signal,
      });
      if (!response.ok) throw new Error('SIGN_OUT_FAILED');
      try {
        for (const key of ['dommall-cart', 'dommall-favorites', 'dommall-recent']) window.localStorage.removeItem(key);
      } catch { /* Signing out does not depend on browser storage being available. */ }
      window.location.assign(signOutPath(returnTo));
    } catch {
      setError(true);
      setBusy(false);
    } finally { clearTimeout(timeout); }
  }

  return <div className="customer-signout">
    <button type="button" onClick={() => void signOut()} disabled={busy}>
      {busy ? <LoaderCircle size={17} className="customer-signout-spin" /> : <LogOut size={17} />}
      {t(busy ? 'telegram.signingOut' : 'login.signOut')}
    </button>
    {error && <p role="alert">{t('telegram.signOutError')}</p>}
  </div>;
}
