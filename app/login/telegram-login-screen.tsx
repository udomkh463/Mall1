'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, ChevronLeft, CircleHelp, LoaderCircle, RefreshCw, Send, ShieldCheck, UserRound } from 'lucide-react';
import { isAdminPath, safeRelativeReturnPath, signInPath } from '@/lib/auth-paths';
import { useSiteContent } from '../content-provider';
import { useSession } from '../session-provider';
import CustomerSignOut from '../customer-signout';
import './telegram-login.css';

type TelegramResult = { id_token?: string; error?: string } | null | undefined;
type TelegramLoginApi = {
  auth(options: { client_id: number; scope: string[]; nonce: string }, callback: (result: TelegramResult) => void): void;
};
declare global {
  interface Window { Telegram?: { Login?: TelegramLoginApi } }
}
type Challenge = { nonce: string; clientId: string; expiresAt: number };
type Phase = 'loading' | 'ready' | 'unavailable' | 'authorizing' | 'verifying' | 'error';
const SCRIPT_URL = 'https://oauth.telegram.org/js/telegram-login.js?6';
let sdkPromise: Promise<TelegramLoginApi> | null = null;

function loadTelegramSdk(): Promise<TelegramLoginApi> {
  if (window.Telegram?.Login?.auth) return Promise.resolve(window.Telegram.Login);
  if (sdkPromise) return sdkPromise;
  sdkPromise = new Promise<TelegramLoginApi>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-dommall-telegram-login]');
    const script = existing || document.createElement('script');
    let settled = false;
    const finish = (failed = false) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      script.removeEventListener('load', loaded);
      script.removeEventListener('error', failedLoad);
      if (!failed && window.Telegram?.Login?.auth) resolve(window.Telegram.Login);
      else { script.remove(); sdkPromise = null; reject(new Error('SDK_UNAVAILABLE')); }
    };
    const loaded = () => finish();
    const failedLoad = () => finish(true);
    const timeout = window.setTimeout(failedLoad, 15_000);
    script.addEventListener('load', loaded, { once: true });
    script.addEventListener('error', failedLoad, { once: true });
    if (!existing) {
      script.src = SCRIPT_URL;
      script.async = true;
      script.dataset.dommallTelegramLogin = 'true';
      document.head.appendChild(script);
    }
  });
  return sdkPromise;
}

async function requestJSON(path: string, signal: AbortSignal, body?: unknown): Promise<Record<string, unknown>> {
  const request = new AbortController();
  const abort = () => request.abort();
  signal.addEventListener('abort', abort, { once: true });
  if (signal.aborted) request.abort();
  const timeout = setTimeout(abort, 20_000);
  try {
    const response = await fetch(path, {
      method: body === undefined ? 'GET' : 'POST', cache: 'no-store', credentials: 'same-origin', signal: request.signal,
      ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
    const value: unknown = await response.json();
    const result = value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
    if (!response.ok) throw new Error(typeof result.code === 'string' ? result.code : 'CONNECTION_FAILED');
    return result;
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener('abort', abort);
  }
}

function messageFor(error: unknown): string {
  const code = error instanceof Error ? error.message : '';
  if (code === 'TELEGRAM_NOT_CONFIGURED') return 'telegram.unavailable';
  if (code === 'SDK_UNAVAILABLE') return 'telegram.sdkError';
  if (code === 'TELEGRAM_CHALLENGE_EXPIRED') return 'telegram.expired';
  if (code === 'TELEGRAM_TOKEN_INVALID') return 'telegram.verificationError';
  if (code === 'TELEGRAM_KEYS_UNAVAILABLE') return 'telegram.serviceError';
  return 'telegram.connectionError';
}

export default function TelegramLoginScreen() {
  const { t, content } = useSiteContent();
  const { user, loading: sessionLoading, error: sessionError, refresh } = useSession();
  const [destination, setDestination] = useState('/#account');
  const [storeBrand, setStoreBrand] = useState('');
  const [phase, setPhase] = useState<Phase>('loading');
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const challenge = useRef<Challenge | null>(null);
  const sdk = useRef<TelegramLoginApi | null>(null);
  const controller = useRef<AbortController | null>(null);
  const attempt = useRef(0);
  const mounted = useRef(false);
  const authTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const brand = Object.prototype.hasOwnProperty.call(content.values, 'login.brand') ? t('login.brand') : (storeBrand || t('login.brand'));

  const stopTimer = useCallback(() => {
    if (authTimer.current) { clearTimeout(authTimer.current); authTimer.current = null; }
  }, []);

  const prepare = useCallback(async () => {
    controller.current?.abort();
    stopTimer();
    const currentAttempt = ++attempt.current;
    const request = new AbortController();
    controller.current = request;
    challenge.current = null;
    setPhase('loading');
    setErrorKey(null);
    try {
      const config = await requestJSON('/api/auth/telegram/config', request.signal);
      if (!config.enabled) {
        if (mounted.current && attempt.current === currentAttempt) setPhase('unavailable');
        return;
      }
      const [loginSdk, next] = await Promise.all([
        loadTelegramSdk(), requestJSON('/api/auth/telegram/challenge', request.signal, {}),
      ]);
      if (!mounted.current || request.signal.aborted || attempt.current !== currentAttempt) return;
      if (typeof next.nonce !== 'string' || typeof next.clientId !== 'string' || !/^\d+$/.test(next.clientId) ||
          !Number.isSafeInteger(Number(next.clientId)) || Number(next.clientId) <= 0 || typeof next.expiresAt !== 'number') throw new Error('CONNECTION_FAILED');
      sdk.current = loginSdk;
      challenge.current = next as Challenge;
      setPhase('ready');
    } catch (error) {
      if (!mounted.current || request.signal.aborted || attempt.current !== currentAttempt) return;
      if (error instanceof Error && error.message === 'TELEGRAM_NOT_CONFIGURED') setPhase('unavailable');
      else { setErrorKey(messageFor(error)); setPhase('error'); }
    }
  }, [stopTimer]);

  useEffect(() => {
    mounted.current = true;
    const next = safeRelativeReturnPath(new URLSearchParams(window.location.search).get('return_to') || '/#account');
    const pathname = decodeURIComponent(new URL(next, window.location.origin).pathname).replace(/\/+$/, '');
    setDestination(isAdminPath(next) || pathname === '/login' ? '/#account' : next);
    const request = new AbortController();
    requestJSON('/api/store', request.signal).then(value => {
      const settings = value.settings;
      if (settings && typeof settings === 'object' && 'brand' in settings && typeof settings.brand === 'string') setStoreBrand(settings.brand);
    }).catch(() => {});
    return () => {
      mounted.current = false;
      ++attempt.current;
      controller.current?.abort();
      request.abort();
      stopTimer();
    };
  }, [stopTimer]);

  useEffect(() => {
    if (!sessionLoading && !user) void prepare();
  }, [sessionLoading, user?.userId, prepare]);

  function startTelegram() {
    if (phase !== 'ready' || !sdk.current || !challenge.current) return;
    if (challenge.current.expiresAt * 1000 <= Date.now() + 5000) {
      setErrorKey('telegram.expired'); setPhase('error'); return;
    }
    const selectedChallenge = challenge.current;
    const currentAttempt = ++attempt.current;
    setErrorKey(null);
    setPhase('authorizing');
    stopTimer();
    authTimer.current = setTimeout(() => {
      if (!mounted.current || attempt.current !== currentAttempt) return;
      ++attempt.current;
      setErrorKey('telegram.popupTimeout');
      setPhase('error');
    }, 90_000);
    let callbackHandled = false;
    try {
      // Keep this call directly in the click event so browsers can open the
      // official Telegram popup. The challenge and SDK are prepared beforehand.
      sdk.current.auth({ client_id: Number(selectedChallenge.clientId), scope: ['profile'], nonce: selectedChallenge.nonce }, result => {
        if (!mounted.current || attempt.current !== currentAttempt || callbackHandled) return;
        callbackHandled = true;
        stopTimer();
        if (!result || result.error || typeof result.id_token !== 'string') {
          setErrorKey(!result || result.error === 'popup_closed' ? 'telegram.cancelled' : 'telegram.authorizationError');
          setPhase('error');
          return;
        }
        setPhase('verifying');
        const request = new AbortController();
        controller.current = request;
        void requestJSON('/api/auth/telegram/verify', request.signal, { idToken: result.id_token }).then(value => {
          if (!mounted.current || attempt.current !== currentAttempt || request.signal.aborted) return;
          if (value.ok !== true) throw new Error('TELEGRAM_TOKEN_INVALID');
          window.location.assign(destination);
        }).catch(error => {
          if (!mounted.current || attempt.current !== currentAttempt || request.signal.aborted) return;
          setErrorKey(messageFor(error)); setPhase('error');
        });
      });
    } catch {
      stopTimer();
      setErrorKey('telegram.authorizationError'); setPhase('error');
    }
  }

  const pending = phase === 'authorizing' || phase === 'verifying';
  return <main className="telegram-login-page">
    <div className="telegram-login-frame">
      <a className="telegram-login-back" href="/" target="_top" aria-label={t('login.back')}><ChevronLeft size={23} /><span>{t('login.back')}</span></a>
      <section className="telegram-login-main" aria-labelledby="telegram-login-title">
        <div className="telegram-login-emblem" aria-hidden="true"><Send size={35} fill="white" strokeWidth={1.5} /></div>
        <p className="telegram-login-brand">{brand}</p>
        <div className="telegram-login-divider"><span>{t('telegram.caption')}</span></div>
        <h1 id="telegram-login-title">{t('telegram.title')}</h1>
        <p className="telegram-login-description">{t('telegram.description')}</p>
        {sessionLoading ? <p className="telegram-login-status" role="status"><LoaderCircle className="telegram-login-spin" size={20} />{t('login.checking')}</p> : user ? <>
          <div className="telegram-login-identity"><UserRound size={25} /><div><strong>{user.displayName}</strong><span>{t(user.provider === 'telegram' ? 'telegram.accountProvider' : 'telegram.existingAccount')}</span></div><CheckCircle2 size={20} /></div>
          <a className="customer-telegram-button" href={destination} target="_top">{t('login.continue')}</a>
          <CustomerSignOut returnTo={'/login?return_to=' + encodeURIComponent(destination)} />
        </> : <>
          {sessionError && <div className="telegram-login-notice" role="alert"><CircleHelp size={20} /><div><p>{t('login.connectionError')}</p><button type="button" onClick={() => void refresh()}>{t('login.retry')}</button></div></div>}
          {phase === 'unavailable' ? <>
            <div className="telegram-login-notice" role="status" id="telegram-config-message"><CircleHelp size={21} /><div><strong>{t('telegram.setupTitle')}</strong><p>{t('telegram.unavailable')}</p><button type="button" onClick={() => void prepare()}><RefreshCw size={14} />{t('telegram.checkAgain')}</button></div></div>
            <button type="button" className="customer-telegram-button" disabled aria-describedby="telegram-config-message"><Send size={20} />{t('telegram.continue')}</button>
          </> : <>
            <button type="button" className="customer-telegram-button" disabled={phase !== 'ready'} aria-busy={phase === 'loading' || pending} onClick={startTelegram}>
              {phase === 'loading' || pending ? <LoaderCircle size={21} className="telegram-login-spin" /> : <Send size={20} />}
              {t(phase === 'loading' ? 'telegram.preparing' : phase === 'authorizing' ? 'telegram.waiting' : phase === 'verifying' ? 'telegram.verifying' : 'telegram.continue')}
            </button>
            {pending && <p className="telegram-login-wait" role="status">{t(phase === 'authorizing' ? 'telegram.confirmInTelegram' : 'telegram.creatingAccount')}</p>}
            {phase === 'authorizing' && <button className="telegram-login-text-button" type="button" onClick={() => void prepare()}>{t('telegram.cancelAndRetry')}</button>}
            {errorKey && <div className="telegram-login-notice is-error" role="alert"><CircleHelp size={20} /><div><p>{t(errorKey)}</p><button type="button" onClick={() => void prepare()}><RefreshCw size={14} />{t('login.retry')}</button></div></div>}
          </>}
          <p className="telegram-login-new-account">{t('telegram.newAccount')}</p>
          <div className="telegram-login-alternative"><span>{t('telegram.alternative')}</span><a href={signInPath(destination)} target="_top">{t('login.continueChatGPT')}</a></div>
        </>}
        <div className="telegram-login-trust"><ShieldCheck size={21} /><p>{t('telegram.security')}</p></div>
        <details className="telegram-login-help"><summary>{t('telegram.helpTitle')}</summary><p>{t('telegram.helpBody')}</p><a href="/#support" target="_top">{t('login.helpLink')}</a></details>
      </section>
      <footer className="telegram-login-footer"><a href="/" target="_top">{t('telegram.browse')}</a><a href="/#support" target="_top">{t('login.helpLink')}</a></footer>
    </div>
  </main>;
}
