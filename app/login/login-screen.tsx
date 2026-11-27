'use client';
import { useEffect, useState } from 'react';
import { CheckCircle2, ChevronLeft, CircleHelp, ExternalLink, LogIn, LogOut, RefreshCw, ShieldCheck, ShoppingBag, Smartphone, UserRound } from 'lucide-react';
import { isAdminPath, loginPath, safeRelativeReturnPath, signInPath, signOutPath } from '@/lib/auth-paths';
import { useSiteContent } from '../content-provider';
import { useSession } from '../session-provider';
import './login.css';

export default function LoginScreen({ ownerMode = false, defaultReturnTo = ownerMode ? '/admin#content' : '/#account' }: { ownerMode?: boolean; defaultReturnTo?: string }) {
  const { t, content } = useSiteContent();
  const { user: customer, adminUser, isAdmin, adminConfigured, loading, error, refresh } = useSession();
  const user = ownerMode ? (adminUser || (customer?.provider !== 'telegram' ? customer : null)) : customer;
  const [returnTo, setReturnTo] = useState(defaultReturnTo);
  const [storeBrand, setStoreBrand] = useState('');
  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get('return_to');
    const next = value ? safeRelativeReturnPath(value) : defaultReturnTo;
    const path = decodeURIComponent(new URL(next, window.location.origin).pathname).replace(/\/+$/, '');
    const isLogin = path === '/login' || path === '/admin/login';
    setReturnTo(isLogin || isAdminPath(next) !== ownerMode ? defaultReturnTo : next);
    const controller = new AbortController();
    fetch('/api/store', { cache: 'no-store', signal: controller.signal }).then(r => r.ok ? r.json() : null).then((raw: unknown) => {
      if (!raw || typeof raw !== 'object' || !('settings' in raw)) return;
      const settings = raw.settings;
      if (settings && typeof settings === 'object' && 'brand' in settings && typeof settings.brand === 'string') setStoreBrand(settings.brand);
    }).catch(() => {});
    return () => controller.abort();
  }, [defaultReturnTo, ownerMode]);
  const destination = returnTo;
  const brand = Object.prototype.hasOwnProperty.call(content.values, 'login.brand') ? t('login.brand') : (storeBrand || t('login.brand'));
  const wrongOwner = !!user && ownerMode && !isAdmin;
  return <main className="login-page">
    <div className="login-frame">
      <a className="login-back" href="/" target="_top"><ChevronLeft size={18} />{t('login.back')}</a>
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-brand"><img src={t('login.logo')} alt="" /><span>{brand}<small>{t('login.brandCaption')}</small></span></div>
        <div className="login-intro-icon">{ownerMode ? <ShieldCheck size={31} /> : <ShoppingBag size={31} />}</div>
        <h1 id="login-title">{ownerMode ? t('login.ownerTitle') : t('login.title')}</h1>
        <p className="login-intro">{ownerMode ? t('login.ownerDescription') : t('login.description')}</p>
        {loading ? <div className="login-status" role="status"><RefreshCw className="login-spin" size={20}/>{t('login.checking')}</div> : <>
          {error && <div className="login-warning" role="alert"><CircleHelp size={20}/><div><p>{t('login.connectionError')}</p><button type="button" onClick={() => void refresh()}>{t('login.retry')}</button></div></div>}
          {user && <div className="login-identity"><div className="login-user-icon"><UserRound size={23}/></div><div><strong>{user.displayName}</strong><span>{user.email}</span></div><CheckCircle2 size={19}/></div>}
          {wrongOwner && <div className="login-warning" role="alert"><ShieldCheck size={21}/><div><strong>{t('login.ownerRequired')}</strong><p>{t('login.wrongAccount')}</p></div></div>}
          {ownerMode && !adminConfigured && !error && <p className="login-setup-note">{t('login.ownerSetup')}</p>}
          {!user ? <a className="login-primary" href={signInPath(destination)} target="_top"><LogIn size={20}/>{t('login.continueChatGPT')}</a> : wrongOwner ? <a className="login-primary" href={signOutPath(loginPath(destination))} target="_top"><LogOut size={19}/>{t('login.switchAccount')}</a> : <a className="login-primary" href={destination} target="_top"><ExternalLink size={19}/>{ownerMode ? t('login.openAdmin') : t('login.continue')}</a>}
          {user && !wrongOwner && <a className="login-signout" href={signOutPath(loginPath(destination))} target="_top"><LogOut size={15}/>{t('login.signOut')}</a>}
        </>}
        <div className="login-device-note"><Smartphone size={21}/><p>{t('login.devices')}</p></div>
        <details className="login-help"><summary>{t('login.helpTitle')}</summary><p>{t(ownerMode ? 'login.helpBody' : 'login.customerHelpBody')}</p><a href="/#/support">{t('login.helpLink')}</a></details>
      </section>
      <p className="login-footer">{t(ownerMode ? 'login.footer' : 'login.customerFooter')}</p>
    </div>
  </main>;
}
