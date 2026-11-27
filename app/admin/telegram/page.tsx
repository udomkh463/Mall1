'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Check, ChevronLeft, CircleAlert, Copy, ExternalLink, LoaderCircle, Save, Send, ShieldCheck } from 'lucide-react';
import { useSiteContent } from '@/app/content-provider';
import { useSession } from '@/app/session-provider';
import LoginScreen from '@/app/login/login-screen';
import './telegram-admin.css';

type TelegramSettings = { enabled: boolean; clientId: string | null; origin: string };

export default function TelegramAdminPage() {
  const session = useSession();
  const { t } = useSiteContent();
  const [settings, setSettings] = useState<TelegramSettings | null>(null);
  const [clientId, setClientId] = useState('');
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/admin/telegram', { cache: 'no-store', credentials: 'same-origin', signal });
      if (!response.ok) throw new Error(response.status === 401 || response.status === 403 ? 'telegramAdmin.authError' : 'telegramAdmin.loadError');
      const value: TelegramSettings = await response.json();
      if (typeof value.enabled !== 'boolean' || typeof value.origin !== 'string' || (value.clientId !== null && typeof value.clientId !== 'string')) throw new Error('telegramAdmin.loadError');
      setSettings(value);
      setClientId(value.clientId || '');
      setEnabled(value.enabled);
    } catch (problem) {
      if (!signal?.aborted) setError(problem instanceof Error && problem.message.startsWith('telegramAdmin.') ? problem.message : 'telegramAdmin.loadError');
    } finally { if (!signal?.aborted) setLoading(false); }
  }, []);

  useEffect(() => {
    if (!session.isAdmin) return;
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [session.isAdmin, load]);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!settings || saving) return;
    const id = clientId.trim();
    if ((enabled || id) && (!/^[1-9]\d{0,15}$/.test(id) || !Number.isSafeInteger(Number(id)))) { setError('telegramAdmin.invalidId'); return; }
    setSaving(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/admin/telegram', {
        method: 'PUT', cache: 'no-store', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clientId: id, enabled }),
      });
      if (!response.ok) throw new Error(response.status === 401 || response.status === 403 ? 'telegramAdmin.authError' : response.status === 400 ? 'telegramAdmin.invalidId' : 'telegramAdmin.saveError');
      const value: TelegramSettings = await response.json();
      setSettings(value); setClientId(value.clientId || ''); setEnabled(value.enabled);
      setNotice('telegramAdmin.saved');
    } catch (problem) { setError(problem instanceof Error && problem.message.startsWith('telegramAdmin.') ? problem.message : 'telegramAdmin.saveError'); }
    finally { setSaving(false); }
  }

  async function copy(value: string) {
    try { await navigator.clipboard.writeText(value); setNotice('telegramAdmin.copied'); }
    catch { setNotice('telegramAdmin.copyManual'); }
  }

  if (session.loading && !session.isAdmin) return <main className="login-page"><section className="login-card" role="status"><div className="login-status"><LoaderCircle className="login-spin" size={23}/>{t('login.checking')}</div></section></main>;
  if (!session.isAdmin) return <LoginScreen ownerMode defaultReturnTo="/admin/telegram"/>;

  return <main className="telegram-admin-page">
    <div className="telegram-admin-frame">
      <a className="telegram-admin-back" href="/admin#settings"><ChevronLeft size={18}/>{t('telegramAdmin.back')}</a>
      <header className="telegram-admin-heading"><span className="telegram-admin-logo"><Send size={31}/></span><div><span className="telegram-admin-eyebrow"><ShieldCheck size={15}/>{t('telegramAdmin.owner')}</span><h1>{t('telegramAdmin.title')}</h1><p>{t('telegramAdmin.description')}</p></div></header>
      {error && <div className="telegram-admin-message is-error" role="alert"><CircleAlert size={20}/><div>{t(error)}{!settings && <button type="button" onClick={() => void load()}>{t('telegramAdmin.retry')}</button>}</div></div>}
      {notice && <div className="telegram-admin-message" role="status"><Check size={20}/><span>{t(notice)}</span></div>}
      {loading ? <div className="telegram-admin-loading" role="status"><LoaderCircle className="login-spin" size={22}/>{t('login.checking')}</div> : settings && <div className="telegram-admin-grid">
        <section className="telegram-admin-card telegram-admin-instructions" aria-labelledby="telegram-setup-title">
          <h2 id="telegram-setup-title">{t('telegramAdmin.setupTitle')}</h2>
          <ol>
            <li><p>{t('telegramAdmin.stepOne')}</p><a className="telegram-admin-link" href="https://t.me/botfather?startapp" target="_blank" rel="noopener noreferrer">{t('telegramAdmin.openBotFather')}<ExternalLink size={15}/></a></li>
            <li><p>{t('telegramAdmin.stepTwo')}</p>{[{ label: 'telegramAdmin.origin', value: settings.origin }, { label: 'telegramAdmin.loginUrl', value: settings.origin + '/login' }].map(item => <div className="telegram-admin-url" key={item.label}><span>{t(item.label)}</span><div><code dir="ltr">{item.value}</code><button type="button" onClick={() => void copy(item.value)} aria-label={t('telegramAdmin.copy') + ' ' + t(item.label)}><Copy size={16}/><span>{t('telegramAdmin.copy')}</span></button></div></div>)}</li>
            <li><p>{t('telegramAdmin.stepThree')}</p></li>
          </ol>
          <a className="telegram-admin-docs" href="https://core.telegram.org/bots/telegram-login" target="_blank" rel="noopener noreferrer">{t('telegramAdmin.docs')}<ExternalLink size={14}/></a>
        </section>
        <form className="telegram-admin-card telegram-admin-form" onSubmit={save}>
          <div className="telegram-admin-form-title"><h2>{t('telegramAdmin.title')}</h2><span className={settings.enabled ? 'telegram-admin-state is-active' : 'telegram-admin-state'}>{t(settings.enabled ? 'telegramAdmin.active' : 'telegramAdmin.inactive')}</span></div>
          <label className="telegram-admin-field" htmlFor="telegram-client-id">{t('telegramAdmin.clientId')}<input id="telegram-client-id" inputMode="numeric" autoComplete="off" value={clientId} onChange={event => setClientId(event.target.value)} maxLength={16} placeholder="123456789" required={enabled} disabled={saving} aria-describedby="telegram-client-help"/><small id="telegram-client-help">{t('telegramAdmin.clientIdHelp')}</small></label>
          <label className="telegram-admin-toggle"><input type="checkbox" checked={enabled} onChange={event => setEnabled(event.target.checked)} disabled={saving}/><span><strong>{t('telegramAdmin.enabled')}</strong><small>{t('telegramAdmin.enabledHelp')}</small></span></label>
          <button className="telegram-admin-save" type="submit" disabled={saving}>{saving ? <LoaderCircle className="login-spin" size={18}/> : <Save size={18}/>} {t(saving ? 'telegramAdmin.saving' : 'telegramAdmin.save')}</button>
          <a className="telegram-admin-test" href="/login" target="_blank" rel="noopener noreferrer">{t('telegramAdmin.testLogin')}<ExternalLink size={15}/></a>
        </form>
      </div>}
    </div>
  </main>;
}
