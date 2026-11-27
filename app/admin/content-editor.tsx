"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, ExternalLink, FileText, Image as ImageIcon, RefreshCw, RotateCcw, Save, Search, ShieldCheck, SlidersHorizontal, Type, X } from "lucide-react";
import { CONTENT_DEFINITIONS, EMPTY_SITE_CONTENT, contentLimit, contentPlaceholders, normalizeContent, safeContentUrl } from "@/lib/content";
import type { ContentDefinition, SiteContent } from "@/lib/content/types";
import { useSiteContent } from "@/app/content-provider";
import { loginPath } from "@/lib/auth-paths";

const PAGE_SIZE = 18;
const GROUP_NAMES: Record<string, string> = {
  navigation: "ម៉ឺនុយ និងប៊ូតុងទូទៅ", home: "ទំព័រដើម", storefront: "មុខហាង",
  catalog: "បញ្ជីទំនិញ", categories: "ប្រភេទទំនិញ", category: "ប្រភេទទំនិញ",
  products: "ទំនិញ", product: "ព័ត៌មានទំនិញ", cart: "កន្ត្រកទំនិញ", checkout: "ការបញ្ជាទិញ",
  account: "គណនីអតិថិជន", profile: "ព័ត៌មានគណនី", orders: "ប្រវត្តិបញ្ជាទិញ",
  addresses: "អាសយដ្ឋាន", coupons: "គូប៉ុង", support: "ជំនួយ និងទំនាក់ទំនង",
  help: "ជំនួយ", tutorial: "ការណែនាំ", promotions: "ប្រម៉ូសិន", login: "ការចូលគណនី",
  admin: "ផ្ទាំង Admin", media: "រូបភាព", general: "អត្ថបទទូទៅ", common: "អត្ថបទទូទៅ",
  messages: "សារ និងការជូនដំណឹង", points: "ពិន្ទុរង្វាន់", telegram: "ការភ្ជាប់ Telegram",
};

const groupName = (group: string) => GROUP_NAMES[group] || group;
const hasValue = (values: Record<string, string>, key: string) => Object.prototype.hasOwnProperty.call(values, key);
const valueOf = (values: Record<string, string>, field: ContentDefinition) => hasValue(values, field.key) ? values[field.key] : field.defaultValue;
function normalize(values: Record<string, string>) {
  return Object.fromEntries(CONTENT_DEFINITIONS.filter(field => typeof values[field.key] === "string" && values[field.key] !== field.defaultValue).map(field => [field.key, values[field.key]]));
}
const tokens = contentPlaceholders;
const canPreviewImage = safeContentUrl;
function responseError(data: unknown, fallback: string) {
  if (!data || typeof data !== "object") return fallback;
  const detail = (data as {error?: unknown}).error;
  if (typeof detail === "string") return detail;
  if (detail && typeof detail === "object" && typeof (detail as {message?:unknown}).message === "string") return (detail as {message:string}).message;
  return fallback;
}

type Props = { readOnly: boolean; accessLoading: boolean; onDirtyChange: (dirty: boolean) => void };
type ConfirmAction = "discard" | "reset" | "reload";

export default function ContentEditor({ readOnly, accessLoading, onDirtyChange }: Props) {
  const { applyContent } = useSiteContent();
  const [base, setBase] = useState<SiteContent>(EMPTY_SITE_CONTENT);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [conflict, setConflict] = useState(false);
  const [authError, setAuthError] = useState(false);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("all");
  const [modifiedOnly, setModifiedOnly] = useState(false);
  const [page, setPage] = useState(0);
  const [confirm, setConfirm] = useState<ConfirmAction | null>(null);
  const [invalidKey, setInvalidKey] = useState<string | null>(null);
  const loadedRef = useRef(false);
  const fieldsRef = useRef<HTMLDivElement>(null);

  const dirtyKeys = useMemo(() => new Set(CONTENT_DEFINITIONS.filter(field => valueOf(base.values, field) !== valueOf(draft, field)).map(field => field.key)), [base.values, draft]);
  const dirtyCount = dirtyKeys.size;
  const changedCount = Object.keys(normalize(draft)).length;
  const groups = useMemo(() => [...new Set(CONTENT_DEFINITIONS.map(field => field.group))], []);
  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return CONTENT_DEFINITIONS.filter(field => (group === "all" || field.group === group)
      && (!modifiedOnly || hasValue(draft, field.key) || dirtyKeys.has(field.key))
      && (!needle || [field.label, field.defaultValue, valueOf(draft, field), field.key, groupName(field.group)].some(value => value.toLocaleLowerCase().includes(needle))));
  }, [query, group, modifiedOnly, draft, dirtyKeys]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const activePage = Math.min(page, pageCount - 1);
  const visibleFields = filtered.slice(activePage * PAGE_SIZE, (activePage + 1) * PAGE_SIZE);
  const disabled = readOnly || accessLoading || loading || saving || !loaded || authError;

  useEffect(() => { onDirtyChange(dirtyCount > 0); }, [dirtyCount, onDirtyChange]);
  useEffect(() => () => onDirtyChange(false), [onDirtyChange]);
  useEffect(() => {
    if (invalidKey) {
      const index = filtered.findIndex(field => field.key === invalidKey);
      if (index >= 0) setPage(Math.floor(index / PAGE_SIZE));
    } else setPage(0);
  }, [query, group, modifiedOnly, invalidKey]);
  useEffect(() => {
    if (!dirtyCount) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirtyCount]);
  useEffect(() => {
    if (accessLoading) return;
    if (readOnly) { setLoading(false); return; }
    if (loadedRef.current) { setLoading(false); return; }
    const controller = new AbortController();
    void loadContent(controller.signal);
    return () => controller.abort();
  }, [readOnly, accessLoading]);

  async function loadContent(signal?: AbortSignal) {
    setLoading(true); setError(""); setSuccess(""); setAuthError(false);
    try {
      const response = await fetch("/api/admin/content", { cache: "no-store", credentials: "same-origin", signal });
      const data = await response.json() as {content?: unknown; error?: unknown};
      if (!response.ok) {
        if (response.status === 401 || response.status === 403) setAuthError(true);
        throw new Error(response.status === 401 ? "សូមចូលគណនីម្ចាស់ហាង ដើម្បីកែអត្ថបទ។" : response.status === 403 ? "គណនីនេះមិនមានសិទ្ធិកែអត្ថបទហាងទេ។ សូមប្រើគណនីម្ចាស់ហាង។" : responseError(data, "មិនអាចផ្ទុកអត្ថបទបាន។ សូមព្យាយាមម្ដងទៀត។"));
      }
      const content = normalizeContent(data.content);
      if (!content) throw new Error("ទិន្នន័យអត្ថបទមិនត្រឹមត្រូវ។ សូមផ្ទុកឡើងវិញ។");
      loadedRef.current = true;
      setBase(content); setDraft(normalize(content.values)); setLoaded(true); setConflict(false); setInvalidKey(null);
      applyContent(content);
    } catch (caught) {
      if (signal?.aborted) return;
      setError(caught instanceof Error ? caught.message : "មិនអាចផ្ទុកអត្ថបទបាន។");
    } finally { if (!signal?.aborted) setLoading(false); }
  }

  function updateField(field: ContentDefinition, value: string) {
    setDraft(previous => {
      const next = { ...previous };
      if (value === field.defaultValue) delete next[field.key]; else next[field.key] = value;
      return next;
    });
    setSuccess(""); setInvalidKey(null);
  }

  function changePage(next: number) {
    setPage(next);
    window.requestAnimationFrame(() => fieldsRef.current?.scrollIntoView({ block: "start", behavior: "auto" }));
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (disabled || !dirtyCount || conflict) return;
    setError(""); setSuccess(""); setInvalidKey(null);
    const values = normalize(draft);
    for (const field of CONTENT_DEFINITIONS) {
      if (!hasValue(values, field.key)) continue;
      const value = values[field.key];
      const limit = contentLimit(field);
      const message = !field.allowEmpty && field.defaultValue !== "" && !value.trim() ? "សូមបំពេញអត្ថបទ ឬចុច «លំនាំដើម»។"
        : value.length > limit ? `អត្ថបទនេះអាចមានច្រើនបំផុត ${limit} តួអក្សរ។`
        : value && (field.kind === "image" || field.kind === "url") && !safeContentUrl(value) ? "សូមប្រើតំណ HTTPS ឬផ្លូវរូបភាពដែលចាប់ផ្តើមដោយ /។"
        : tokens(value).join("|") !== tokens(field.defaultValue).join("|") ? "សូមរក្សាសញ្ញាព័ត៌មានប្រែប្រួល {…} ឱ្យដូចលំនាំដើម។" : "";
      if (message) {
        setInvalidKey(field.key); setError(`${field.label}៖ ${message}`); setQuery(""); setModifiedOnly(false); setGroup(field.group);
        setPage(Math.floor(CONTENT_DEFINITIONS.filter(item => item.group === field.group).findIndex(item => item.key === field.key) / PAGE_SIZE));
        return;
      }
    }
    setSaving(true);
    try {
      const response = await fetch("/api/admin/content", { method: "PUT", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ revision: base.revision, values }) });
      const data = await response.json() as {content?: unknown; error?: unknown};
      if (!response.ok) {
        if (response.status === 409) { setConflict(true); throw new Error("មានការកែប្រែថ្មីពីផ្ទាំង ឬឧបករណ៍ផ្សេង។ សេចក្ដីព្រាងរបស់អ្នកនៅដដែល។ សូមពិនិត្យ និងផ្ទុកកំណែថ្មីមុនរក្សាទុកម្ដងទៀត។"); }
        if (response.status === 401 || response.status === 403) setAuthError(true);
        throw new Error(response.status === 401 ? "សម័យចូលគណនីបានបញ្ចប់។ សូមចូលគណនីឡើងវិញ ដើម្បីរក្សាទុក។" : response.status === 403 ? "គណនីនេះមិនមានសិទ្ធិរក្សាទុកការកែប្រែទេ។" : responseError(data, "មិនអាចរក្សាទុកអត្ថបទបាន។ សេចក្ដីព្រាងរបស់អ្នកនៅដដែល។"));
      }
      const content = normalizeContent(data.content);
      if (!content) throw new Error("មិនអាចបញ្ជាក់លទ្ធផលរក្សាទុកបាន។ សូមផ្ទុកកំណែថ្មីមុនសាកម្ដងទៀត។");
      setBase(content); setDraft(normalize(content.values)); setConflict(false);
      applyContent(content);
      setSuccess("បានរក្សាទុកអត្ថបទហើយ។ ទំព័រហាងនឹងបង្ហាញការកែប្រែនេះ។");
    } catch (caught) { setError(caught instanceof Error ? caught.message : "មិនអាចរក្សាទុកបាន។"); }
    finally { setSaving(false); }
  }

  function confirmAction() {
    const action = confirm; setConfirm(null); setSuccess("");
    if (action === "reset") { setDraft({}); if (!conflict) setError(""); setInvalidKey(null); }
    if (action === "discard") { setDraft(normalize(base.values)); if (!conflict) setError(""); setInvalidKey(null); }
    if (action === "reload") void loadContent();
  }

  if (accessLoading) return <section className="admin-panel cms-loading" aria-busy="true"><RefreshCw className="admin-spin" size={26} /><p>កំពុងពិនិត្យសិទ្ធិគ្រប់គ្រង…</p></section>;
  if (readOnly) return <section className="admin-panel cms-access"><span><ShieldCheck size={34} /></span><h2>កែអត្ថបទគេហទំព័រ</h2><p>ចូលគណនីម្ចាស់ហាង ដើម្បីកែម៉ឺនុយ ប៊ូតុង អត្ថបទណែនាំ និងព័ត៌មានតាមទំព័រ។</p><a className="admin-btn admin-btn-primary" href={loginPath("/admin#content")} target="_top">ចូលគណនីម្ចាស់ហាង</a></section>;

  return <form className="cms-editor" onSubmit={save} noValidate>
    <div className="cms-heading"><div><span className="cms-kicker"><Type size={17} /> មាតិកាគេហទំព័រ</span><h2>កែអត្ថបទគ្រប់ទំព័រ</h2><p>ស្វែងរកអត្ថបទ កែតាមតម្រូវការ ហើយរក្សាទុក ដើម្បីបង្ហាញក្នុងហាងរបស់អ្នក។</p></div><a href="/" target="_blank" rel="noopener noreferrer" className="admin-btn admin-btn-white"><ExternalLink size={17} />មើលហាង</a></div>
    <div className="cms-summary"><div><FileText size={20} /><span><b>{CONTENT_DEFINITIONS.length}</b> វាលអាចកែបាន</span></div><div><SlidersHorizontal size={20} /><span><b>{groups.length}</b> ផ្នែក</span></div><div><CheckCircle2 size={20} /><span><b>{changedCount}</b> វាលបានប្ដូរពីលំនាំដើម</span></div></div>
    <section className="admin-panel cms-guidance"><div><Type size={20} /><p>អត្ថបទក្នុងវាលទាំងនេះនឹងបង្ហាញជាអក្សរធម្មតា។ សញ្ញាដូចជា <code>{"{count}"}</code> ឬ <code>{"{amount}"}</code> ត្រូវរក្សាទុក ដើម្បីបង្ហាញលេខ ឬតម្លៃដោយស្វ័យប្រវត្តិ។</p></div><div><ImageIcon size={20} /><p>សម្រាប់អក្សរដែលជាប់ក្នុងរូបភាព សូមប្ដូរតំណរូបភាពនៅវាលរូបភាព។ ឈ្មោះ និងការពិពណ៌នាទំនិញកែបានក្នុងផ្នែក «គ្រប់គ្រងទំនិញ»។</p></div></section>
    <section className="admin-panel cms-filter-panel"><div className="cms-filters"><label className="admin-search cms-search"><Search size={20} /><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="ស្វែងរកពាក្យ អត្ថបទ ឬទីតាំង…" aria-label="ស្វែងរកអត្ថបទគេហទំព័រ" /></label><label className="cms-group-label"><span>ជ្រើសរើសផ្នែក</span><span className="admin-select-wrap"><select value={group} onChange={event => setGroup(event.target.value)}><option value="all">គ្រប់ផ្នែក</option>{groups.map(name => <option value={name} key={name}>{groupName(name)}</option>)}</select><ChevronDown size={16} /></span></label><label className="cms-modified-filter"><input type="checkbox" checked={modifiedOnly} onChange={event => setModifiedOnly(event.target.checked)} />បង្ហាញតែវាលបានកែ</label></div><div className="cms-results-line"><span>{filtered.length} វាលត្រូវនឹងការស្វែងរក</span><button type="button" className="admin-text-btn" disabled={disabled || !Object.keys(draft).length} onClick={() => setConfirm("reset")}><RotateCcw size={15} />ស្ដារលំនាំដើមទាំងអស់</button></div></section>
    {error && <div className="cms-message cms-message-error" role="alert"><AlertCircle size={20} /><div><p>{error}</p>{conflict && <button type="button" className="admin-btn admin-btn-white" onClick={() => setConfirm("reload")}>ផ្ទុកកំណែថ្មី</button>}{authError && <a href={loginPath("/admin#content")} target="_top" className="admin-btn admin-btn-white">ចូលគណនីឡើងវិញ</a>}{!loaded && !authError && <button type="button" className="admin-btn admin-btn-white" onClick={() => void loadContent()} disabled={loading}>សាកម្ដងទៀត</button>}</div></div>}
    {success && <div className="cms-message cms-message-success" role="status"><CheckCircle2 size={20} /><p>{success}</p></div>}
    {loading ? <section className="admin-panel cms-loading" aria-busy="true"><RefreshCw className="admin-spin" size={28} /><p>កំពុងផ្ទុកអត្ថបទដែលបានរក្សាទុក…</p></section> : loaded && <>
      <div className="cms-fields" ref={fieldsRef}>{visibleFields.map(field => {
        const value = valueOf(draft, field), changed = hasValue(draft, field.key), dirty = dirtyKeys.has(field.key);
        const fieldId = `cms-field-${field.key.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
        const variableTokens = tokens(field.defaultValue), image = field.kind === "image";
        const limit = contentLimit(field);
        return <section className={`admin-panel cms-field-card ${dirty ? "is-dirty" : ""} ${invalidKey === field.key ? "is-invalid" : ""}`} key={field.key}>
          <div className="cms-field-heading"><div><span className="cms-field-group">{image ? <ImageIcon size={15} /> : <Type size={15} />}{groupName(field.group)}</span><label htmlFor={fieldId}>{field.label}</label></div><div className="cms-field-actions">{dirty && <span className="cms-unsaved-tag">មិនទាន់រក្សាទុក</span>}{changed && !dirty && <span className="cms-custom-tag">បានកែ</span>}<button type="button" onClick={() => updateField(field, field.defaultValue)} disabled={disabled || !changed} aria-label={`ស្ដារលំនាំដើម៖ ${field.label}`} title="ស្ដារអត្ថបទលំនាំដើម"><RotateCcw size={15} /><span>លំនាំដើម</span></button></div></div>
          {image && <div className="cms-image-preview">{canPreviewImage(value) ? <img src={value} alt={`រូបភាពសាកមើល៖ ${field.label}`} loading="lazy" onError={event => { event.currentTarget.style.display = "none"; }} onLoad={event => { event.currentTarget.style.display = "block"; }} /> : <ImageIcon size={32} />}<span>រូបភាពសាកមើល</span></div>}
          {field.multiline || (!image && field.kind !== "url" && (value.length > 100 || field.defaultValue.length > 100)) ? <textarea id={fieldId} value={value} onChange={event => updateField(field, event.target.value)} rows={4} maxLength={limit} disabled={disabled} aria-invalid={invalidKey === field.key} aria-describedby={`${fieldId}-help`} spellCheck={false} /> : <input id={fieldId} value={value} onChange={event => updateField(field, event.target.value)} maxLength={limit} disabled={disabled} type="text" inputMode={image || field.kind === "url" ? "url" : "text"} aria-invalid={invalidKey === field.key} aria-describedby={`${fieldId}-help`} spellCheck={false} />}
          <div id={`${fieldId}-help`} className="cms-field-help"><span>{variableTokens.length > 0 ? <>រក្សាសញ្ញា៖ {variableTokens.map(token => <code key={token}>{`{${token}}`}</code>)}</> : image || field.kind === "url" ? "ប្រើតំណ HTTPS ឬផ្លូវរូបភាពក្នុងគេហទំព័រ។" : "រក្សាទុក ដើម្បីបង្ហាញអត្ថបទនេះក្នុងគេហទំព័រ។"}</span><span>{value.length.toLocaleString()} / {limit.toLocaleString()}</span></div>
          <details className="cms-default"><summary>មើលអត្ថបទលំនាំដើម និងលេខសម្គាល់</summary><p>{field.defaultValue || "(ទទេ)"}</p><code>{field.key}</code></details>
        </section>;
      })}</div>
      {!filtered.length && <section className="admin-panel cms-no-results"><Search size={30} /><h3>រកមិនឃើញអត្ថបទ</h3><p>សូមសាកពាក្យផ្សេង ឬជ្រើស «គ្រប់ផ្នែក»។</p><button type="button" className="admin-btn admin-btn-white" onClick={() => { setQuery(""); setGroup("all"); setModifiedOnly(false); }}>សម្អាតការស្វែងរក</button></section>}
      {filtered.length > PAGE_SIZE && <nav className="cms-pagination" aria-label="ទំព័របញ្ជីអត្ថបទ"><button type="button" className="admin-btn admin-btn-white" disabled={activePage === 0} onClick={() => changePage(activePage - 1)}><ChevronLeft size={18} />មុន</button><span>ទំព័រ {activePage + 1} / {pageCount}</span><button type="button" className="admin-btn admin-btn-white" disabled={activePage >= pageCount - 1} onClick={() => changePage(activePage + 1)}>បន្ទាប់<ChevronRight size={18} /></button></nav>}
    </>}
    <div className="cms-save-bar"><div><span className={`cms-save-indicator ${dirtyCount ? "is-dirty" : ""}`} />{saving ? <strong>កំពុងរក្សាទុក…</strong> : dirtyCount ? <strong>{dirtyCount} វាលមិនទាន់រក្សាទុក</strong> : <strong>{loaded ? "ការកែប្រែត្រូវបានរក្សាទុក" : "រង់ចាំផ្ទុកអត្ថបទ"}</strong>}<small>កំណែ {base.revision}</small></div><div><button type="button" className="admin-btn admin-btn-white" disabled={disabled || !dirtyCount} onClick={() => setConfirm("discard")}>បោះបង់ការកែប្រែ</button><button type="submit" className="admin-btn admin-btn-primary" disabled={disabled || !dirtyCount || conflict}>{saving ? <RefreshCw size={18} className="admin-spin" /> : <Save size={18} />}រក្សាទុកអត្ថបទ</button></div></div>
    {confirm && <ContentConfirm action={confirm} onCancel={() => setConfirm(null)} onConfirm={confirmAction} />}
  </form>;
}

function ContentConfirm({ action, onCancel, onConfirm }: { action: ConfirmAction; onCancel: () => void; onConfirm: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.querySelector<HTMLButtonElement>("button")?.focus();
    return () => { document.body.style.overflow = previousOverflow; previous?.focus(); };
  }, []);
  const title = action === "reset" ? "ស្ដារអត្ថបទលំនាំដើមទាំងអស់?" : action === "reload" ? "ផ្ទុកកំណែថ្មីពីហាង?" : "បោះបង់ការកែប្រែដែលមិនទាន់រក្សាទុក?";
  const text = action === "reset" ? "វាលទាំងអស់នឹងត្រឡប់ទៅលំនាំដើមក្នុងសេចក្ដីព្រាង។ ចុចរក្សាទុក ដើម្បីអនុវត្តលើគេហទំព័រ។" : action === "reload" ? "សេចក្ដីព្រាងបច្ចុប្បន្ននឹងត្រូវជំនួសដោយអត្ថបទដែលបានរក្សាទុកចុងក្រោយពីហាង។" : "អត្ថបទនឹងត្រឡប់ទៅកំណែដែលអ្នកបានផ្ទុកចុងក្រោយ។ គេហទំព័រមិនត្រូវបានកែប្រែទេ។";
  return <div className="admin-modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onCancel()}><div className="admin-modal cms-confirm" ref={ref} role="alertdialog" aria-modal="true" aria-labelledby="cms-confirm-title" aria-describedby="cms-confirm-description" onKeyDown={event => { if (event.key === "Escape") onCancel(); if (event.key === "Tab") { const buttons = ref.current?.querySelectorAll<HTMLButtonElement>("button"); if (buttons?.length) { const first = buttons[0], last = buttons[buttons.length - 1]; if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); } } } }}><div className="admin-modal-head"><h2 id="cms-confirm-title">{title}</h2><button type="button" className="admin-icon-btn" onClick={onCancel} aria-label="បិទ"><X size={19} /></button></div><p id="cms-confirm-description">{text}</p><div className="cms-confirm-actions"><button type="button" className="admin-btn admin-btn-white" onClick={onCancel}>រក្សាសេចក្ដីព្រាង</button><button type="button" className="admin-btn admin-btn-primary" onClick={onConfirm}>{action === "reset" ? "ស្ដារលំនាំដើម" : action === "reload" ? "ផ្ទុកកំណែថ្មី" : "បោះបង់ការកែប្រែ"}</button></div></div></div>;
}
