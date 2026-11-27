"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { LayoutDashboard, Package, ClipboardList, Ticket, Settings, ShoppingBag, Store, Search, Plus, Pencil, X, Check, RefreshCw, AlertCircle, ShieldCheck, Eye, Box, Truck, CreditCard, MapPin, Phone, UserRound, Tag, Save, CheckCircle2, CircleHelp, SlidersHorizontal, ChevronDown, Type, LogIn, LogOut } from "lucide-react";
import initialCatalog from "../../data/catalog.json";
import categories from "../../data/categories.json";
import { useSiteContent } from "@/app/content-provider";
import { useSession } from "@/app/session-provider";
import LoginScreen from "@/app/login/login-screen";
import { loginPath, signOutPath } from "@/lib/auth-paths";
import { ADMIN_TEXT_KEYS } from "@/lib/content/admin";
import type { ContentParams } from "@/lib/content/types";
import ContentEditor from "./content-editor";
import "./admin.css";

type Product = { id: number; name: string; enName: string; category: string; price: number; originalPrice: number | null; stock: number; image: string; description: string; variants: string[]; active?: boolean; slug?: string };
type OrderStatus = "pending" | "confirmed" | "shipping" | "completed" | "cancelled";
type Order = { id: string; orderNumber?: string; number?: string; createdAt: string; status: OrderStatus; customer: { name: string; phone: string; address: string; city?: string; note?: string }; items: { productId: number; name?: string; image?: string; quantity: number; variant?: string; price?: number; unitPrice?: number; lineTotal?: number }[]; subtotal?: number; shipping?: number; shippingFee?: number; deliveryFee?: number; discount?: number; total: number; coupon?: string; paymentMethod?: string; isTest?: boolean; sampleMode?: boolean };
type SettingsType = { brand: string; phone: string; telegram: string; facebook: string; freeShippingThreshold: number; deliveryFee: number; heroTitle: string; heroSubtitle: string; announcement: string; sampleMode: boolean };
type Coupon = { code: string; type: "percent" | "fixed"; value: number; minSpend: number; active: boolean };
type Section = "overview" | "products" | "orders" | "coupons" | "settings" | "content";
const DEFAULT_SETTINGS: SettingsType = { brand: "DOM MALL", phone: "", telegram: "", facebook: "", freeShippingThreshold: 25, deliveryFee: 1.5, heroTitle: "ទិញកាន់តែស្រួល សន្សំកាន់តែច្រើន", heroSubtitle: "ទំនិញសម្រាប់គ្រប់ថ្ងៃ នៅកន្លែងតែមួយ", announcement: "សូមស្វាគមន៍មកកាន់ DOM MALL", sampleMode: true };
const STATUS: Record<OrderStatus, string> = { pending: "រង់ចាំបញ្ជាក់", confirmed: "បានបញ្ជាក់", shipping: "កំពុងដឹកជញ្ជូន", completed: "បានបញ្ចប់", cancelled: "បានបោះបង់" };
const NAV = [{id:"overview", name:"ទិដ្ឋភាពទូទៅ", short:"ទិដ្ឋភាព", en:"Overview", icon:LayoutDashboard},{id:"products",name:"គ្រប់គ្រងទំនិញ",short:"ទំនិញ",en:"Products",icon:Package},{id:"orders",name:"ការបញ្ជាទិញ",short:"បញ្ជាទិញ",en:"Orders",icon:ClipboardList},{id:"coupons",name:"គូប៉ុងបញ្ចុះតម្លៃ",short:"គូប៉ុង",en:"Coupons",icon:Ticket},{id:"content",name:"កែអត្ថបទគេហទំព័រ",short:"កែអត្ថបទ",en:"Content",icon:Type},{id:"settings",name:"ការកំណត់ហាង",short:"ការកំណត់",en:"Settings",icon:Settings}] as const;
const money = (n: number | undefined) => new Intl.NumberFormat("en-US", {style:"currency",currency:"USD"}).format(Number(n)||0);
const date = (n: string) => n ? new Date(n).toLocaleDateString("en-GB", {day:"2-digit",month:"short",year:"numeric"}) : "—";
const NEXT_STATUS: Record<OrderStatus, OrderStatus[]> = {pending:["pending","confirmed","cancelled"],confirmed:["confirmed","shipping","cancelled"],shipping:["shipping","completed"],completed:["completed"],cancelled:["cancelled"]};
const productDefaults: Omit<Product,"id"> = {name:"",enName:"",category:"home",price:0,originalPrice:null,stock:0,image:"/images/kitchen-knife-set.webp",description:"",variants:["ស្តង់ដារ"],active:true};

function useAdminCopy() {
  const { t } = useSiteContent();
  return (source: string, params?: ContentParams) => Object.prototype.hasOwnProperty.call(ADMIN_TEXT_KEYS, source) ? t(ADMIN_TEXT_KEYS[source], params) : source;
}

async function api(url: string, method="GET", body?: unknown) {
  const res = await fetch(url, {method, headers:body === undefined ? undefined : {"Content-Type":"application/json"}, ...(body===undefined?{}:{body:JSON.stringify(body)})});
  const json: any = await res.json().catch(()=>({}));
  if(!res.ok) { const message = typeof json.error === "string" ? json.error : json.error?.message || json.message || "មិនអាចរក្សាទុកបាន។ សូមព្យាយាមម្ដងទៀត។"; throw Object.assign(new Error(message), {status:res.status}); }
  return json;
}

export default function AdminPage() {
  const copy = useAdminCopy();
  const { t } = useSiteContent();
  const categoryName = (id: string) => categories.some(category => category.id === id) ? t(`categories.${id}.name`) : id;
  const session = useSession();
  const [contentDirty, setContentDirty] = useState(false);
  const [pendingSection, setPendingSection] = useState<Section | null>(null);
  const sectionRef = useRef<Section>("overview");
  const dirtyRef = useRef(false);
  dirtyRef.current = contentDirty;
  const [section,setSection]=useState<Section>("overview");
  const [products,setProducts]=useState<Product[]>(initialCatalog);
  const [orders,setOrders]=useState<Order[]>([]);
  const [coupons,setCoupons]=useState<Coupon[]>([]);
  const [settings,setSettings]=useState<SettingsType>(DEFAULT_SETTINGS);
  const [loading,setLoading]=useState(true);
  const [readOnly,setReadOnly]=useState(true);
  const [needsAuth,setNeedsAuth]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [query,setQuery]=useState("");
  const [category,setCategory]=useState("all");
  const [orderStatus,setOrderStatus]=useState("all");
  const [editing,setEditing]=useState<Product | "new" | null>(null);
  const [viewOrder,setViewOrder]=useState<Order|null>(null);
  const [couponEditor,setCouponEditor]=useState<Coupon|"new"|null>(null);
  const [saving,setSaving]=useState(false);
  const [modalError,setModalError]=useState("");
  const [confirmStatus,setConfirmStatus]=useState<OrderStatus|null>(null);

  const currentReturn = `/admin#${section}`;
  const canManage = !readOnly && !session.loading && !session.error && session.isAdmin;
  function changeSection(next: Section) {
    if (next === sectionRef.current) return;
    if (sectionRef.current === "content" && dirtyRef.current) { setPendingSection(next); return; }
    applySection(next);
  }
  function applySection(next: Section) {
    sectionRef.current = next;
    setSection(next);
    window.history.replaceState(null, "", `/admin#${next}`);
  }
  useEffect(() => {
    const readHash = () => {
      const next = window.location.hash.slice(1) as Section;
      if (!NAV.some(item => item.id === next)) return;
      if (sectionRef.current === "content" && dirtyRef.current && next !== "content") {
        setPendingSection(next);
        window.history.replaceState(null, "", "/admin#content");
      } else { sectionRef.current = next; setSection(next); }
    };
    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, []);

  async function load() {
    setLoading(true);setError("");
    try {
      const data = await api("/api/admin");
      setProducts(data.products || initialCatalog);setOrders(data.orders || []);setCoupons(data.coupons || []);setSettings({...DEFAULT_SETTINGS,...data.settings,sampleMode:true});setReadOnly(false);setNeedsAuth(false);
    } catch (e:any) {
      setReadOnly(true);setNeedsAuth(e.status===401 || e.status===403);
      setOrders([]);
      setError(e.status===401 ? "សូមចូលគណនីម្ចាស់ហាង ដើម្បីកែប្រែ និងរក្សាទុកទិន្នន័យ។" : e.status===403 ? "គណនីនេះមិនមានសិទ្ធិគ្រប់គ្រងហាងទេ។ សូមចូលដោយគណនីម្ចាស់ហាង។" : "កំពុងបង្ហាញទិន្នន័យគំរូ។ មិនអាចភ្ជាប់ទៅប្រព័ន្ធគ្រប់គ្រងបាននៅពេលនេះ។");
      try { const data=await api("/api/store");if(data.products)setProducts(data.products);if(data.settings)setSettings({...DEFAULT_SETTINGS,...data.settings,sampleMode:true});if(data.coupons)setCoupons(data.coupons); } catch { /* Keep readable catalog, never simulate persisted changes. */ }
    } finally {setLoading(false);}
  }
  useEffect(() => {
    if (session.loading) return;
    if (session.isAdmin) { void load(); return; }
    setReadOnly(true);
    setOrders([]);
    setViewOrder(null);
    setEditing(null);
    setCouponEditor(null);
    setPendingSection(null);
    setContentDirty(false);
    dirtyRef.current = false;
  }, [session.isAdmin, session.loading]);
  useEffect(()=>{if(notice){const timer=setTimeout(()=>setNotice(""),5000);return()=>clearTimeout(timer);}},[notice]);
  useEffect(()=>{setQuery("");setCategory("all");},[section]);
  const filteredProducts=useMemo(()=>products.filter(p=>(category==="all" || p.category===category) && `${p.name} ${p.enName} ${p.id}`.toLowerCase().includes(query.toLowerCase())),[products,category,query]);
  const filteredOrders=useMemo(()=>orders.filter(o=>(orderStatus==="all" || o.status===orderStatus) && `${o.orderNumber||o.number||o.id} ${o.customer?.name||""} ${o.customer?.phone||""}`.toLowerCase().includes(query.toLowerCase())),[orders,orderStatus,query]);
  const lowStock=products.filter(p=>p.stock<10 && p.active!==false);
  const totalValue=orders.filter(o=>o.status!=="cancelled").reduce((sum,o)=>sum+(Number(o.total)||0),0);
  const pending=orders.filter(o=>o.status==="pending").length;
  const nav=NAV.find(n=>n.id===section)!;

  async function saveProduct(product: Omit<Product,"id"> & {id?:number}) {
    if(!canManage)return;setSaving(true);setModalError("");
    try {
      await api(product.id ? `/api/admin/products/${product.id}` : `/api/admin/products/${Date.now()}`,"PUT",product);
      await load();setEditing(null);setNotice("បានរក្សាទុកព័ត៌មានទំនិញ។");
    } catch(e:any) {setModalError(e.message);} finally {setSaving(false);}
  }
  async function saveSettings(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();if(!canManage)return;setSaving(true);setError("");
    const f=new FormData(e.currentTarget);
    const next: SettingsType={brand:String(f.get("brand")||"").trim(),phone:String(f.get("phone")||"").trim(),telegram:String(f.get("telegram")||"").trim(),facebook:String(f.get("facebook")||"").trim(),freeShippingThreshold:Number(f.get("freeShippingThreshold")),deliveryFee:Number(f.get("deliveryFee")),heroTitle:String(f.get("heroTitle")||""),heroSubtitle:String(f.get("heroSubtitle")||""),announcement:String(f.get("announcement")||""),sampleMode:true};
    try {await api("/api/admin/settings","PUT",next);setSettings(next);setNotice("បានរក្សាទុកការកំណត់ហាង។");} catch(e:any) {setError(e.message);} finally {setSaving(false);}
  }
  async function saveCoupon(coupon: Coupon) {
    if(!canManage)return;setSaving(true);setModalError("");
    const next=coupons.filter(c=>c.code!==(couponEditor!=="new"&&couponEditor?couponEditor.code:coupon.code));next.push(coupon);
    try {await api("/api/admin/coupons","PUT",{coupons:next});await load();setCouponEditor(null);setNotice("បានរក្សាទុកគូប៉ុង។");} catch(e:any) {setModalError(e.message);} finally {setSaving(false);}
  }
  async function updateStatus(status: OrderStatus) {
    if(!viewOrder || !canManage)return;setSaving(true);setModalError("");
    try {const data=await api(`/api/admin/orders/${viewOrder.id}`,"PATCH",{status});const updated=data.order||{...viewOrder,status};setViewOrder(updated);setOrders(orders.map(o=>o.id===viewOrder.id?updated:o));setConfirmStatus(null);setNotice("បានធ្វើបច្ចុប្បន្នភាពការបញ្ជាទិញ។");} catch(e:any) {setModalError(e.message);} finally {setSaving(false);}
  }

  // A background owner refresh keeps this component and its editor draft mounted.
  // Only the initial identity check or a confirmed nonowner session gates the UI.
  if (session.loading && !session.isAdmin) return <main className="login-page"><section className="login-card" role="status" aria-busy="true"><div className="login-status"><RefreshCw className="login-spin" size={23}/>{t("login.checking")}</div></section></main>;
  if (!session.isAdmin) return <LoginScreen ownerMode defaultReturnTo={currentReturn}/>;

  return <div className="admin-app">
    <aside className="admin-sidebar">
      <a className="admin-brand" href="/"><span className="admin-brand-mark"><ShoppingBag size={25}/></span><span>{settings.brand}<small>{copy("SELLER CENTER")}</small></span></a>
      <div className="admin-sidebar-label">{copy("គ្រប់គ្រងហាងរបស់អ្នក")}</div>
      <nav className="admin-nav" aria-label={copy("ម៉ឺនុយគ្រប់គ្រង")}>{NAV.map(item=><button key={item.id} className={section===item.id?"active":""} onClick={()=>changeSection(item.id)} aria-label={copy(item.name)} title={copy(item.name)} aria-current={section===item.id?"page":undefined}><item.icon size={21}/><span className="admin-nav-full">{copy(item.name)}</span><span className="admin-nav-short">{copy(item.short)}</span>{item.id==="orders" && pending>0 && <b>{pending}</b>}</button>)}</nav>
      <div className="admin-sidebar-bottom"><div className="admin-private"><ShieldCheck size={20}/><div>{copy("សម្រាប់ម្ចាស់ហាង")}<small>{copy("Private management space")}</small></div></div><a className="admin-store-link" href="/"><Store size={20}/> {copy("មើលហាងរបស់អ្នក")}</a></div>
    </aside>
    <div className="admin-main">
      <header className="admin-header">
        <div className="admin-header-title"><span className="admin-eyebrow">{copy("DOM MALL / SELLER CENTER")}</span><h1>{copy(nav.name)}</h1></div>
        <div className="admin-header-actions"><button className="admin-icon-btn" title={copy("ផ្ទុកទិន្នន័យឡើងវិញ")} aria-label={copy("ផ្ទុកទិន្នន័យឡើងវិញ")} onClick={()=>{void load();void session.refresh();}} disabled={loading}><RefreshCw size={19} className={loading?"admin-spin":""}/></button><a className="admin-btn admin-btn-white" href="/" target="_blank" rel="noopener noreferrer"><Eye size={17}/><span>{copy("មើលហាង")}</span></a></div>
        <div className="admin-auth-actions"><span className={`admin-session-state ${session.isAdmin ? "is-owner" : ""}`}><ShieldCheck size={17}/><span>{session.loading ? copy("កំពុងពិនិត្យគណនី…") : session.error ? copy("មិនអាចពិនិត្យគណនីបាន") : session.isAdmin ? copy("ម្ចាស់ហាង") : session.user ? copy("គណនីអតិថិជន") : copy("មិនទាន់ចូលគណនី")}<small>{session.adminUser?.email || session.user?.email || ""}</small></span></span>{session.user ? <>{!session.isAdmin && <a href={loginPath(currentReturn)} target="_top" className="admin-btn admin-btn-primary"><LogIn size={17}/><span>{copy("ប្ដូរទៅគណនីម្ចាស់ហាង")}</span></a>}<a href={signOutPath(loginPath(currentReturn))} target="_top" className="admin-btn admin-btn-white" aria-label={copy("ចេញពីគណនី")}><LogOut size={17}/><span>{copy("ចេញពីគណនី")}</span></a></> : <a href={loginPath(currentReturn)} target="_top" className="admin-btn admin-btn-primary"><LogIn size={17}/><span>{copy("ចូលគណនីម្ចាស់ហាង")}</span></a>}</div>
      </header>
      <div className="admin-content">
        <div className="admin-sample-banner"><span className="admin-sample-icon"><Box size={19}/></span><div><strong>{copy("ហាងសាកល្បង")}</strong><span>{copy("ទំនិញ និងការបញ្ជាទិញសម្រាប់សាកល្បង។ មិនមានការទូទាត់ប្រាក់ពិតប្រាកដ។")}</span></div><span className="admin-pill">{copy("DEMO")}</span></div>
        {error && <div className="admin-alert" role="alert"><AlertCircle size={20}/><span>{copy(error)}</span>{needsAuth&&<a href={loginPath(currentReturn)} target="_top">{copy("ចូលគណនីម្ចាស់ហាង")}</a>}{!needsAuth&&readOnly&&<button onClick={load}>{copy("សាកម្ដងទៀត")}</button>}</div>}
        {section==="overview" && <>
          <div className="admin-welcome"><div><h2>{copy("ស្វាគមន៍មកកាន់ហាងរបស់អ្នក")}</h2><p>{copy("ទិន្នន័យទំនិញ និងការបញ្ជាទិញរបស់អ្នក នៅកន្លែងតែមួយ។")}</p></div><button className="admin-btn admin-btn-primary" disabled={!canManage||loading} onClick={()=>{setModalError("");setEditing("new");}}><Plus size={18}/> {copy("បន្ថែមទំនិញ")}</button></div>
          <div className="admin-stats"><Stat label={copy("ទំនិញសរុប")} en={copy("Total products")} value={products.length.toString()} icon={<Package/>} tone="orange"/><Stat label={copy("ការបញ្ជាទិញសាកល្បង")} en={copy("Test orders")} value={orders.length.toString()} icon={<ClipboardList/>} tone="blue"/><Stat label={copy("តម្លៃបញ្ជាទិញសាកល្បង")} en={copy("Test order value · not revenue")} value={money(totalValue)} icon={<CreditCard/>} tone="green"/><Stat label={copy("ទំនិញជិតអស់ស្តុក")} en={copy("Less than 10 available")} value={lowStock.length.toString()} icon={<Box/>} tone="purple"/></div>
          <div className="admin-overview-grid"><section className="admin-panel admin-recent"><div className="admin-panel-head"><div><h3>{copy("ការបញ្ជាទិញថ្មីៗ")}</h3><p>{copy("តាមដានការបញ្ជាទិញសាកល្បងរបស់ហាង។")}</p></div><button className="admin-text-btn" onClick={()=>changeSection("orders")}>{copy("មើលទាំងអស់")}</button></div>{orders.length?<div className="admin-recent-list">{orders.slice(0,5).map(o=><button key={o.id} className="admin-order-mini" onClick={()=>{setModalError("");setConfirmStatus(null);setViewOrder(o);}}><span className="admin-order-mini-icon"><ShoppingBag size={20}/></span><span><strong>{o.customer?.name||copy("អតិថិជន")}</strong><small>{o.orderNumber||o.number||o.id.slice(0,12)} · {date(o.createdAt)}</small></span><span className={`admin-status ${o.status}`}>{copy(STATUS[o.status])}</span><b>{money(o.total)}</b></button>)}</div>:<Empty icon={<ClipboardList size={32}/>} title={copy("មិនទាន់មានការបញ្ជាទិញ")} description={copy("បើកហាង បន្ថែមទំនិញទៅកន្ត្រក រួចសាកល្បងបញ្ជាទិញ ដើម្បីឃើញវានៅទីនេះ។")} action={<a href="/" className="admin-btn admin-btn-white">{copy("បើកហាង")}</a>}/>}</section>
          <section className="admin-panel"><div className="admin-panel-head"><div><h3>{copy("ទំនិញតាមប្រភេទ")}</h3><p>{copy("{count} ទំនិញក្នុងហាងរបស់អ្នក", {count:products.length})}</p></div><Tag size={20}/></div><div className="admin-category-bars">{categories.map(c=>({category:c,count:products.filter(p=>p.category===c.id).length})).filter(c=>c.count).sort((a,b)=>b.count-a.count).slice(0,6).map(({category:c,count})=><button key={c.id} onClick={()=>{changeSection("products");setTimeout(()=>setCategory(c.id),0);}}><span>{t(`categories.${c.id}.name`)}<b>{count}</b></span><i><em style={{width:`${count/Math.max(products.length,1)*100}%`}}/></i></button>)}</div></section></div>
          <section className="admin-quick-panel"><span className="admin-quick-icon"><SlidersHorizontal size={27}/></span><div><h3>{copy("រៀបចំហាងឱ្យទៅតាមម៉ាករបស់អ្នក")}</h3><p>{copy("កែឈ្មោះហាង ព័ត៌មានទំនាក់ទំនង បដាផ្សព្វផ្សាយ និងថ្លៃដឹកជញ្ជូន។")}</p></div><button className="admin-btn admin-btn-white" onClick={()=>changeSection("settings")}>{copy("ការកំណត់ហាង")}</button></section>
        </>}
        {section==="products" && <>
          <div className="admin-section-head"><div><h2>{copy("បញ្ជីទំនិញ")} <span className="admin-count">{products.length}</span></h2><p>{copy("គ្រប់គ្រងរូបភាព តម្លៃ ជម្រើស និងស្តុកទំនិញ។")}</p></div><button className="admin-btn admin-btn-primary" disabled={!canManage||loading} onClick={()=>{setModalError("");setEditing("new");}}><Plus size={18}/> {copy("បន្ថែមទំនិញ")}</button></div>
          <section className="admin-panel"><div className="admin-toolbar"><label className="admin-search"><Search size={19}/><input placeholder={copy("ស្វែងរកឈ្មោះ ឬលេខទំនិញ...")} aria-label={copy("ស្វែងរកទំនិញ")} value={query} onChange={e=>setQuery(e.target.value)}/></label><div className="admin-select-wrap"><select aria-label={copy("ជ្រើសរើសប្រភេទទំនិញ")} value={category} onChange={e=>setCategory(e.target.value)}><option value="all">{copy("គ្រប់ប្រភេទ")}</option>{categories.map(c=><option key={c.id} value={c.id}>{t(`categories.${c.id}.name`)}</option>)}</select><ChevronDown size={15}/></div></div>
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>{copy("ទំនិញ")}</th><th>{copy("ប្រភេទ")}</th><th>{copy("តម្លៃ")}</th><th>{copy("ស្តុក")}</th><th>{copy("ស្ថានភាព")}</th><th className="admin-cell-end">{copy("សកម្មភាព")}</th></tr></thead><tbody>{filteredProducts.map(p=><tr key={p.id}><td><div className="admin-product-cell"><img src={p.image} alt=""/><span><strong>{p.name}</strong><small>{p.enName} · #{String(p.id).padStart(4,"0")}</small></span></div></td><td><span className="admin-category-tag">{categoryName(p.category)}</span></td><td><b className="admin-price">{money(p.price)}</b>{p.originalPrice!==null&&p.originalPrice>p.price&&<small className="admin-old-price">{money(p.originalPrice)}</small>}</td><td><b className={p.stock<10?"admin-low-stock":""}>{p.stock}</b><small className="admin-stock-label">{copy("ឯកតា")}</small></td><td><span className={`admin-status ${p.active===false?"cancelled":p.stock===0?"pending":"completed"}`}>{p.active===false?copy("លាក់ពីហាង"):p.stock===0?copy("អស់ស្តុក"):copy("កំពុងបង្ហាញ")}</span></td><td className="admin-cell-end"><button className="admin-edit-btn" aria-label={copy("កែប្រែ {name}", {name:p.name})} disabled={!canManage} onClick={()=>{setModalError("");setEditing(p);}}><Pencil size={16}/><span>{copy("កែប្រែ")}</span></button></td></tr>)}</tbody></table></div>{!filteredProducts.length&&<Empty icon={<Search size={28}/>} title={copy("រកមិនឃើញទំនិញ")} description={copy("សូមសាកល្បងពាក្យស្វែងរក ឬប្រភេទទំនិញផ្សេងទៀត។")}/>}<div className="admin-table-footer">{copy("បង្ហាញ {count} ក្នុងចំណោម {total} ទំនិញ", {count:filteredProducts.length,total:products.length})}<span>{copy("តម្លៃគិតជាដុល្លារ (USD)")}</span></div></section>
        </>}
        {section==="orders" && <><div className="admin-section-head"><div><h2>{copy("ការបញ្ជាទិញសាកល្បង")} <span className="admin-count">{orders.length}</span></h2><p>{copy("ពិនិត្យព័ត៌មាន និងធ្វើបច្ចុប្បន្នភាពស្ថានភាពការបញ្ជាទិញ។")}</p></div></div><section className="admin-panel"><div className="admin-toolbar"><label className="admin-search"><Search size={19}/><input placeholder={copy("ស្វែងរកលេខបញ្ជាទិញ ឈ្មោះ ឬទូរសព្ទ...")} aria-label={copy("ស្វែងរកការបញ្ជាទិញ")} value={query} onChange={e=>setQuery(e.target.value)}/></label><div className="admin-select-wrap"><select value={orderStatus} aria-label={copy("ស្ថានភាពការបញ្ជាទិញ")} onChange={e=>setOrderStatus(e.target.value)}><option value="all">{copy("គ្រប់ស្ថានភាព")}</option>{Object.entries(STATUS).map(([k,v])=><option key={k} value={k}>{copy(v)}</option>)}</select><ChevronDown size={15}/></div></div>{filteredOrders.length?<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>{copy("លេខបញ្ជាទិញ")}</th><th>{copy("អតិថិជន")}</th><th>{copy("កាលបរិច្ឆេទ")}</th><th>{copy("តម្លៃសរុប")}</th><th>{copy("ស្ថានភាព")}</th><th/></tr></thead><tbody>{filteredOrders.map(o=><tr key={o.id}><td><strong className="admin-order-id">{o.orderNumber||o.number||o.id.slice(0,12)}</strong><small className="admin-stock-label">{copy("សាកល្បង · {count} ឯកតា", {count:o.items?.reduce((s,i)=>s+i.quantity,0)||0})}</small></td><td><strong>{o.customer?.name}</strong><small className="admin-stock-label">{o.customer?.phone}</small></td><td>{date(o.createdAt)}</td><td><b>{money(o.total)}</b></td><td><span className={`admin-status ${o.status}`}>{copy(STATUS[o.status])}</span></td><td className="admin-cell-end"><button className="admin-edit-btn" onClick={()=>{setModalError("");setConfirmStatus(null);setViewOrder(o);}}><Eye size={16}/> {copy("មើល")}</button></td></tr>)}</tbody></table></div>:<Empty icon={<ClipboardList size={32}/>} title={orders.length?copy("រកមិនឃើញការបញ្ជាទិញ"):copy("មិនទាន់មានការបញ្ជាទិញ")} description={orders.length?copy("សូមប្ដូរពាក្យស្វែងរក ឬស្ថានភាព។"):copy("ការបញ្ជាទិញសាកល្បងពីហាង នឹងបង្ហាញនៅទីនេះ។")}/>}</section></>}
        {section==="coupons" && <><div className="admin-section-head"><div><h2>{copy("គូប៉ុងបញ្ចុះតម្លៃ")} <span className="admin-count">{coupons.length}</span></h2><p>{copy("បង្កើតលេខកូដ និងកំណត់លក្ខខណ្ឌបញ្ចុះតម្លៃ។")}</p></div><button className="admin-btn admin-btn-primary" disabled={!canManage||loading} onClick={()=>{setModalError("");setCouponEditor("new");}}><Plus size={18}/> {copy("បន្ថែមគូប៉ុង")}</button></div><div className="admin-coupon-grid">{coupons.map(c=><section className={`admin-coupon-card ${c.active?"":"inactive"}`} key={c.code}><div className="admin-coupon-top"><span className="admin-coupon-icon"><Ticket size={27}/></span><span className={`admin-status ${c.active?"completed":"cancelled"}`}>{c.active?copy("កំពុងដំណើរការ"):copy("បានផ្អាក")}</span></div><h3>{c.code}</h3><p>{copy("បញ្ចុះតម្លៃ")} <strong>{c.type==="percent"?`${c.value}%`:money(c.value)}</strong></p><div className="admin-coupon-bottom"><span>{copy("បញ្ជាទិញចាប់ពី")} {money(c.minSpend)}</span><button className="admin-icon-btn" aria-label={copy("កែប្រែគូប៉ុង {code}", {code:c.code})} disabled={!canManage} onClick={()=>{setModalError("");setCouponEditor(c);}}><Pencil size={17}/></button></div></section>)}</div>{!coupons.length&&<section className="admin-panel"><Empty icon={<Ticket size={34}/>} title={copy("មិនទាន់មានគូប៉ុង")} description={copy("បង្កើតគូប៉ុងដំបូង ដើម្បីសាកល្បងការបញ្ចុះតម្លៃពេលបញ្ជាទិញ។")}/></section>}</>}
        {section==="settings" && <><div className="admin-section-head"><div><h2>{copy("រៀបចំព័ត៌មានហាង")}</h2><p>{copy("ព័ត៌មានទាំងនេះនឹងបង្ហាញនៅទំព័រមុខ និងពេលបញ្ជាទិញ។")}</p></div></div><form className="admin-settings-grid" onSubmit={saveSettings} key={JSON.stringify(settings)}><div className="admin-settings-main"><section className="admin-panel admin-form-panel"><div className="admin-form-section-title"><Store size={21}/><div><h3>{copy("ព័ត៌មានទូទៅ")}</h3><p>{copy("ឈ្មោះ និងវិធីទាក់ទងហាងរបស់អ្នក។")}</p></div></div><label className="admin-field">{copy("ឈ្មោះហាង")}<input name="brand" defaultValue={settings.brand} required maxLength={80} disabled={!canManage}/></label><div className="admin-form-row"><label className="admin-field">{copy("លេខទូរសព្ទ")}<input name="phone" type="tel" defaultValue={settings.phone} placeholder={copy("ឧ. 012 345 678")} maxLength={32} disabled={!canManage}/></label><label className="admin-field">{copy("តំណ Telegram")}<input name="telegram" defaultValue={settings.telegram} placeholder={copy("https://t.me/yourshop")} type="url" maxLength={255} disabled={!canManage}/></label></div><label className="admin-field">{copy("តំណ Facebook")}<input name="facebook" defaultValue={settings.facebook} placeholder="https://facebook.com/yourshop" type="url" maxLength={255} disabled={!canManage}/></label></section><section className="admin-panel admin-form-panel"><div className="admin-form-section-title"><Tag size={21}/><div><h3>{copy("អត្ថបទផ្សព្វផ្សាយ")}</h3><p>{copy("ប្ដូរខ្លឹមសារសម្រាប់ទំព័រមុខហាង។")}</p></div></div><label className="admin-field">{copy("ចំណងជើងបដា")}<input name="heroTitle" defaultValue={settings.heroTitle} maxLength={160} required disabled={!canManage}/></label><label className="admin-field">{copy("អត្ថបទបន្ថែម")}<textarea name="heroSubtitle" defaultValue={settings.heroSubtitle} rows={3} maxLength={400} disabled={!canManage}/></label><label className="admin-field">{copy("សេចក្ដីជូនដំណឹង")}<input name="announcement" defaultValue={settings.announcement} maxLength={300} disabled={!canManage}/></label></section></div><div><section className="admin-panel admin-form-panel"><div className="admin-form-section-title"><Truck size={22}/><div><h3>{copy("ការដឹកជញ្ជូន")}</h3><p>{copy("តម្លៃគិតជាដុល្លារ (USD)។")}</p></div></div><label className="admin-field">{copy("ថ្លៃដឹកជញ្ជូនធម្មតា ($)")}<input name="deliveryFee" type="number" step="0.01" min="0" max="9999" defaultValue={settings.deliveryFee} required disabled={!canManage}/></label><label className="admin-field">{copy("ដឹកឥតគិតថ្លៃចាប់ពី ($)")}<input name="freeShippingThreshold" type="number" step="0.01" min="0" max="99999" defaultValue={settings.freeShippingThreshold} required disabled={!canManage}/></label><div className="admin-hint"><CircleHelp size={17}/><p>{copy("ថ្លៃដឹកជញ្ជូនត្រូវបានគណនានៅពេលបញ្ជាទិញ។")}</p></div></section><div className="admin-payment-note"><ShieldCheck size={22}/><h3>{copy("របៀបសាកល្បង")}</h3><p>{copy("ការបញ្ជាទិញទាំងអស់ជាការសាកល្បង។ មិនទាន់ភ្ជាប់ប្រព័ន្ធទូទាត់ប្រាក់ ឬការដឹកជញ្ជូនពិតប្រាកដទេ។")}</p></div><button type="submit" className="admin-btn admin-btn-primary admin-full" disabled={!canManage||saving}>{saving?<RefreshCw size={18} className="admin-spin"/>:<Save size={18}/>} {saving?copy("កំពុងរក្សាទុក..."):copy("រក្សាទុកការកំណត់")}</button></div></form></>}
        {section==="settings" && <section className="admin-quick-panel"><span className="admin-quick-icon"><Settings size={25}/></span><div><h3>{t('telegramAdmin.title')}</h3><p>{t('telegramAdmin.description')}</p></div><a className="admin-btn admin-btn-white" href="/admin/telegram">{t('telegramAdmin.setupTitle')}</a></section>}
        {section==="content" && <ContentEditor readOnly={!canManage} accessLoading={loading || session.loading} onDirtyChange={setContentDirty} />}
        <footer className="admin-footer"><span>© {new Date().getFullYear()} {settings.brand} {copy("· Seller Center")}</span><span><ShieldCheck size={14}/> {copy("ទិន្នន័យគ្រប់គ្រងសម្រាប់ម្ចាស់ហាង")}</span></footer>
      </div>
    </div>
    {pendingSection && <Modal title={copy("ការកែប្រែមិនទាន់រក្សាទុក")} onClose={()=>setPendingSection(null)}><div className="admin-leave-content"><p>{copy("អ្នកមានសេចក្ដីព្រាងអត្ថបទមិនទាន់រក្សាទុក។ ត្រឡប់ទៅរក្សាទុក ឬបោះបង់សេចក្ដីព្រាងនេះ ដើម្បីប្ដូរផ្នែក។")}</p><div><button className="admin-btn admin-btn-white" onClick={()=>setPendingSection(null)}>{copy("បន្តកែអត្ថបទ")}</button><button className="admin-btn admin-btn-primary" onClick={()=>{const next=pendingSection;setPendingSection(null);setContentDirty(false);dirtyRef.current=false;applySection(next);}}>{copy("បោះបង់ និងប្ដូរផ្នែក")}</button></div></div></Modal>}
    {notice&&<div className="admin-toast" role="status"><CheckCircle2 size={20}/>{copy(notice)}<button aria-label={copy("បិទសារ")} onClick={()=>setNotice("")}><X size={16}/></button></div>}
    {editing&&<ProductEditor readOnly={!canManage} product={editing==="new"?null:editing} saving={saving} error={modalError} onClose={()=>!saving&&setEditing(null)} onSave={saveProduct}/>}
    {couponEditor&&<CouponEditor readOnly={!canManage} coupon={couponEditor==="new"?null:couponEditor} saving={saving} error={modalError} onClose={()=>!saving&&setCouponEditor(null)} onSave={saveCoupon}/>}
    {viewOrder&&<Modal title={copy("ព័ត៌មានការបញ្ជាទិញ")} subtitle={viewOrder.orderNumber||viewOrder.number||viewOrder.id} onClose={()=>!saving&&setViewOrder(null)}><div className="admin-order-detail"><div className="admin-order-summary-head"><span className={`admin-status ${viewOrder.status}`}>{copy(STATUS[viewOrder.status])}</span><small>{date(viewOrder.createdAt)} {copy("· ការបញ្ជាទិញសាកល្បង")}</small></div><div className="admin-customer-block"><h4><UserRound size={17}/> {copy("អតិថិជន")}</h4><strong>{viewOrder.customer?.name}</strong><p><Phone size={15}/>{viewOrder.customer?.phone}</p><p><MapPin size={15}/>{viewOrder.customer?.address}{viewOrder.customer?.city?`, ${viewOrder.customer.city}`:""}</p>{viewOrder.customer?.note&&<p className="admin-customer-note">{copy("ចំណាំ៖")} {viewOrder.customer.note}</p>}</div><div className="admin-order-items">{viewOrder.items?.map((item,i)=>{const p=products.find(p=>p.id===item.productId);return <div key={i}><img src={item.image||p?.image} alt=""/><span><strong>{item.name||p?.name||copy("ទំនិញ #{id}", {id:item.productId})}</strong><small>{item.variant||copy("ស្តង់ដារ")} · ×{item.quantity}</small></span><b>{money(item.lineTotal??(item.unitPrice??item.price??p?.price??0)*item.quantity)}</b></div>})}</div><div className="admin-order-totals"><p><span>{copy("តម្លៃទំនិញ")}</span><b>{money(viewOrder.subtotal)}</b></p><p><span>{copy("ថ្លៃដឹកជញ្ជូន")}</span><b>{money(viewOrder.deliveryFee??viewOrder.shippingFee??viewOrder.shipping)}</b></p><p><span>{copy("បញ្ចុះតម្លៃ")}</span><b>−{money(viewOrder.discount)}</b></p><p className="total"><span>{copy("សរុបសាកល្បង")}</span><b>{money(viewOrder.total)}</b></p></div><div className="admin-hint"><CreditCard size={18}/><p>{copy("ទូទាត់ពេលទទួលទំនិញ (សាកល្បង) · មិនបានគិតប្រាក់។")}</p></div>{modalError&&<div className="admin-form-error" role="alert">{copy(modalError)}</div>}<div className="admin-order-status-editor"><label>{copy("ប្ដូរស្ថានភាព")}<div className="admin-select-wrap"><select disabled={!canManage||saving||viewOrder.status==="cancelled"||viewOrder.status==="completed"} value={confirmStatus||viewOrder.status} onChange={e=>setConfirmStatus(e.target.value as OrderStatus)}>{NEXT_STATUS[viewOrder.status].map(key=><option key={key} value={key}>{copy(STATUS[key])}</option>)}</select><ChevronDown size={15}/></div></label><button className="admin-btn admin-btn-primary" disabled={!confirmStatus||confirmStatus===viewOrder.status||saving||!canManage} onClick={()=>confirmStatus&&updateStatus(confirmStatus)}>{saving?copy("កំពុងរក្សាទុក..."):copy("រក្សាទុកស្ថានភាព")}</button></div>{confirmStatus==="cancelled"&&<p className="admin-cancel-note">{copy("ការបោះបង់នឹងបញ្ចប់ការបញ្ជាទិញនេះ និងបន្ថែមទំនិញត្រឡប់ចូលស្តុកវិញ។")}</p>}</div></Modal>}
  </div>;
}

function Stat({label,en,value,icon,tone}:{label:string;en:string;value:string;icon:ReactNode;tone:string}) {return <section className="admin-stat"><div><span className={`admin-stat-icon ${tone}`}>{icon}</span><span className="admin-stat-en">{en}</span></div><strong>{value}</strong><p>{label}</p></section>}
function Empty({icon,title,description,action}:{icon:ReactNode;title:string;description:string;action?:ReactNode}) {return <div className="admin-empty"><span>{icon}</span><h3>{title}</h3><p>{description}</p>{action}</div>}
function Modal({title,subtitle,children,onClose}:{title:string;subtitle?:string;children:ReactNode;onClose:()=>void}) {
  const copy = useAdminCopy();
 const ref=useRef<HTMLDivElement>(null); const closeRef=useRef(onClose); closeRef.current=onClose;
 useEffect(()=>{const prev=document.activeElement as HTMLElement;const initial=ref.current?.querySelector<HTMLElement>('input,button,select,textarea');initial?.focus();const onKey=(e:KeyboardEvent)=>{if(e.key==="Escape")closeRef.current();if(e.key==="Tab"){const els=ref.current?.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href]');if(!els?.length)return;const first=els[0],last=els[els.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}};document.addEventListener("keydown",onKey);const prior=document.body.style.overflow;document.body.style.overflow="hidden";return()=>{document.removeEventListener("keydown",onKey);document.body.style.overflow=prior;prev?.focus();};},[]);
 return <div className="admin-modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><div className="admin-modal" ref={ref} role="dialog" aria-modal="true" aria-label={title}><div className="admin-modal-head"><div><h2>{title}</h2>{subtitle&&<p>{subtitle}</p>}</div><button className="admin-icon-btn" aria-label={copy("បិទ")} onClick={onClose}><X size={21}/></button></div>{children}</div></div>
}
function ProductEditor({product,readOnly,saving,error,onClose,onSave}:{product:Product|null;readOnly:boolean;saving:boolean;error:string;onClose:()=>void;onSave:(p:Omit<Product,"id">&{id?:number})=>void}) {
  const copy = useAdminCopy();
 const { t } = useSiteContent();
 const value=product||productDefaults;
 const [image,setImage]=useState(value.image);
 function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();if(readOnly||saving)return;const d=new FormData(e.currentTarget);onSave({...value,...(product?{id:product.id}:{}),name:String(d.get("name")||"").trim(),enName:String(d.get("enName")||"").trim(),category:String(d.get("category")),price:Number(d.get("price")),originalPrice:d.get("originalPrice")===""?null:Number(d.get("originalPrice")),stock:Number(d.get("stock")),image:String(d.get("image")||"").trim(),description:String(d.get("description")||""),variants:String(d.get("variants")||"ស្តង់ដារ").split(",").map(s=>s.trim()).filter(Boolean),active:d.get("active")==="on"});}
 return <Modal title={product?copy("កែប្រែទំនិញ"):copy("បន្ថែមទំនិញថ្មី")} subtitle={product?copy("លេខទំនិញ #{id}", {id:String(product.id).padStart(4,"0")}):copy("បំពេញព័ត៌មានខាងក្រោម ដើម្បីបង្ហាញទំនិញក្នុងហាង។")} onClose={onClose}><form onSubmit={submit} className="admin-modal-form"><fieldset disabled={saving||readOnly}><div className="admin-product-preview"><img src={image||"/images/kitchen-knife-set.webp"} alt={copy("រូបភាពទំនិញ")} onError={e=>{e.currentTarget.style.visibility="hidden";}} onLoad={e=>{e.currentTarget.style.visibility="visible";}}/><div><strong>{copy("រូបភាពទំនិញ")}</strong><p>{copy("ប្រើតំណរូបភាព HTTPS ឬរូបភាពដែលមានក្នុងហាង។")}</p></div></div><label className="admin-field">{copy("ឈ្មោះទំនិញ (ខ្មែរ)")}<input name="name" required maxLength={200} defaultValue={value.name}/></label><label className="admin-field">{copy("ឈ្មោះទំនិញ (English)")}<input name="enName" required maxLength={200} defaultValue={value.enName}/></label><div className="admin-form-row"><label className="admin-field">{copy("ប្រភេទ")}<div className="admin-select-wrap"><select name="category" defaultValue={value.category}>{categories.map(c=><option key={c.id} value={c.id}>{t(`categories.${c.id}.name`)}</option>)}</select><ChevronDown size={15}/></div></label><label className="admin-field">{copy("ចំនួនស្តុក")}<input name="stock" type="number" min="0" max="1000000" step="1" required defaultValue={value.stock}/></label></div><div className="admin-form-row"><label className="admin-field">{copy("តម្លៃលក់ ($)")}<input name="price" type="number" min="0.01" max="99999" step="0.01" required defaultValue={value.price||""}/></label><label className="admin-field">{copy("តម្លៃដើម ($) · ជាជម្រើស")}<input name="originalPrice" type="number" min="0" max="99999" step="0.01" defaultValue={value.originalPrice??""}/></label></div><label className="admin-field">{copy("តំណរូបភាព")}<input name="image" required maxLength={1000} value={image} onChange={e=>setImage(e.target.value)}/></label><label className="admin-field">{copy("ជម្រើសទំនិញ")}<input name="variants" defaultValue={value.variants.join(", ")} required maxLength={1000}/><small>{copy("ប្រើសញ្ញាក្បៀសដើម្បីបំបែកជម្រើស ឧ. ខ្មៅ, ស, ខៀវ")}</small></label><label className="admin-field">{copy("ការពិពណ៌នា")}<textarea name="description" rows={3} defaultValue={value.description} maxLength={4000} required/></label><label className="admin-check"><input type="checkbox" name="active" defaultChecked={value.active!==false}/><span>{copy("បង្ហាញទំនិញនេះក្នុងហាង")}</span></label></fieldset>{error&&<div className="admin-form-error" role="alert">{copy(error)}</div>}<div className="admin-modal-actions"><button type="button" className="admin-btn admin-btn-white" disabled={saving} onClick={onClose}>{copy("បោះបង់")}</button><button type="submit" className="admin-btn admin-btn-primary" disabled={saving||readOnly}>{saving?<RefreshCw className="admin-spin" size={17}/>:<Check size={17}/>} {saving?copy("កំពុងរក្សាទុក..."):copy("រក្សាទុកទំនិញ")}</button></div></form></Modal>;
}
function CouponEditor({coupon,readOnly,saving,error,onClose,onSave}:{coupon:Coupon|null;readOnly:boolean;saving:boolean;error:string;onClose:()=>void;onSave:(c:Coupon)=>void}) {
  const copy = useAdminCopy();
 const [type,setType]=useState(coupon?.type||"percent");
 function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();if(readOnly||saving)return;const d=new FormData(e.currentTarget);onSave({code:String(d.get("code")||"").trim().toUpperCase(),type:type as "percent"|"fixed",value:Number(d.get("value")),minSpend:Number(d.get("minSpend")),active:d.get("active")==="on"});}
 return <Modal title={coupon?copy("កែប្រែគូប៉ុង"):copy("បង្កើតគូប៉ុងថ្មី")} onClose={onClose}><form className="admin-modal-form" onSubmit={submit}><fieldset disabled={saving||readOnly}><label className="admin-field">{copy("លេខកូដគូប៉ុង")}<input name="code" required maxLength={32} pattern="[A-Za-z0-9_-]+" defaultValue={coupon?.code||""} placeholder={copy("WELCOME10")} className="admin-code-input"/></label><div className="admin-form-row"><label className="admin-field">{copy("ប្រភេទបញ្ចុះតម្លៃ")}<div className="admin-select-wrap"><select value={type} onChange={e=>setType(e.target.value as "percent"|"fixed")}><option value="percent">{copy("ភាគរយ (%)")}</option><option value="fixed">{copy("ទឹកប្រាក់ ($)")}</option></select><ChevronDown size={15}/></div></label><label className="admin-field">{copy("ចំនួនបញ្ចុះតម្លៃ ({unit})", {unit:type==="percent"?"%":"$"})}<input name="value" type="number" min="0.01" step="0.01" max={type==="percent"?100:99999} required defaultValue={coupon?.value||""}/></label></div><label className="admin-field">{copy("តម្លៃបញ្ជាទិញអប្បបរមា ($)")}<input name="minSpend" type="number" step="0.01" min="0" max="99999" required defaultValue={coupon?.minSpend||0}/></label><label className="admin-check"><input name="active" type="checkbox" defaultChecked={coupon?.active!==false}/> {copy("បើកឱ្យប្រើគូប៉ុង")}</label></fieldset>{error&&<div className="admin-form-error" role="alert">{copy(error)}</div>}<div className="admin-modal-actions"><button type="button" className="admin-btn admin-btn-white" disabled={saving} onClick={onClose}>{copy("បោះបង់")}</button><button type="submit" className="admin-btn admin-btn-primary" disabled={saving||readOnly}>{saving?copy("កំពុងរក្សាទុក..."):copy("រក្សាទុកគូប៉ុង")}</button></div></form></Modal>
}
