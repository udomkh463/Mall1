import { env, type D1Database } from "./local-env";
import catalog from "../../data/catalog.json";
import categoryData from "../../data/categories.json";
import type { Address, CartItem, Coupon, Order, OrderStatus, Product, Settings, User } from "./types";
import { ApiError, calculateTotals, cartItems, customerInput, integerValue, moneyCents, safeImage, textValue } from "./validation";
import { orderStatements, statusStatements } from "./order-sql";
import { CONTENT_BY_KEY, EMPTY_SITE_CONTENT, normalizeContent, ContentValidationError, validateContentUpdate, type SiteContent } from "../content";
import { contentRequestBody } from "./content-request";
import { contentSaveStatement } from "./content-sql";
import { readTelegramUser, telegramConfig, saveTelegramConfig, telegramJsonBody } from './telegram';

// Identity headers are injected and verified by the gateway. Never trust a
// user ID from request JSON. ADMIN_EMAIL is a server-side runtime configuration.
type Runtime = { DB?: D1Database; ADMIN_EMAIL?: string; TELEGRAM_CLIENT_ID?: string };
const runtime = () => env as Runtime;
export const DEFAULT_SETTINGS: Settings = {
  brand: "169 Mall", phone: "", telegram: "", facebook: "",
  freeShippingThreshold: 25, deliveryFee: 1.5,
  heroTitle: "ទិញងាយៗ រីករាយរាល់ថ្ងៃ",
  heroSubtitle: "ស្វែងរកទំនិញដែលអ្នកចូលចិត្ត សម្រាប់ជីវិតប្រចាំថ្ងៃ",
  announcement: "សាកល្បងទិញទំនិញ និងទទួលបានការបញ្ចុះតម្លៃ 10% ជាមួយកូដ WELCOME10",
  sampleMode: true,
};
const DEFAULT_COUPONS: Coupon[] = [{code:"WELCOME10",type:"percent",value:10,minSpend:5,active:true}];
const categories = new Set(categoryData.map(c => c.id));
const initialProducts = (catalog as Product[]).map(p => ({...p, active:true}));

function db(): D1Database {
  const database = runtime().DB;
  if (!database) throw new ApiError(503, "Database is not ready. Please try again after the store deployment finishes.", "STORAGE_UNAVAILABLE");
  return database;
}
export function readChatGPTUser(request: Request): User | null {
  const userId = request.headers.get("oai-authenticated-user-id");
  const email = request.headers.get("oai-authenticated-user-email");
  if (userId && email) {
    let name = request.headers.get("oai-authenticated-user-full-name") || "";
    if (request.headers.get("oai-authenticated-user-full-name-encoding") === "percent-encoded-utf-8") {
      try {name=decodeURIComponent(name);} catch {name="";}
    }
    return {userId,email,displayName:name || email,provider:'chatgpt'};
  }
  if (process.env.NODE_ENV !== "production") {
    const cookies = (request.headers.get("cookie") || "").split(";").map(v => v.trim());
    if (cookies.includes("__sites_local_auth=1")) {
      return {userId:"local_seedy",email:"seedy@sites.test",displayName:"Seedy",provider:"chatgpt"};
    }
  }
  return null;
}
export async function readUser(request: Request): Promise<User | null> {
  return await readTelegramUser(request) || readChatGPTUser(request);
}
async function requireUser(request: Request): Promise<User> {
  const user = await readUser(request);
  if (!user) throw new ApiError(401, "Please sign in to save your cart and place a test order.", "SIGN_IN_REQUIRED");
  return user;
}
function isAdmin(user: User | null): boolean {
  const email = runtime().ADMIN_EMAIL?.trim().toLowerCase();
  return !!email && !!user && user.provider === 'chatgpt' && user.email.trim().toLowerCase() === email;
}
function requireAdmin(request: Request): User {
  // Customer cookies never establish owner identity, even when both providers
  // are signed in within the same browser. Only Sites-verified headers do.
  const user = readChatGPTUser(request);
  if (!user) throw new ApiError(401, "Please sign in with the store owner's ChatGPT account.", "SIGN_IN_REQUIRED");
  if (!isAdmin(user)) throw new ApiError(403, "This account does not have store management access.", "ADMIN_REQUIRED");
  return user;
}
export async function sessionData(request: Request) {
  const gatewayUser = readChatGPTUser(request);
  const owner = isAdmin(gatewayUser);
  const user = await readUser(request);
  return {user, isAdmin: owner, adminUser: owner ? gatewayUser : null, adminConfigured: !!runtime().ADMIN_EMAIL?.trim()};
}
async function body(request: Request): Promise<Record<string, any>> {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin)
    throw new ApiError(403, "Please submit this form from the store website.", "ORIGIN_MISMATCH");
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json"))
    throw new ApiError(415, "Use JSON for this request.", "JSON_REQUIRED");
  if (Number(request.headers.get("content-length")) > 100000) throw new ApiError(413, "This form is too large.");
  const raw = await request.text();
  if (raw.length > 100000) throw new ApiError(413, "This form is too large.");
  let result;
  try {result=JSON.parse(raw);} catch {throw new ApiError(400,"This form contains invalid JSON.");}
  if (!result || typeof result !== "object" || Array.isArray(result)) throw new ApiError(400,"A JSON object is required.");
  return result;
}
export async function api(action: () => Promise<unknown>, status = 200): Promise<Response> {
  try {return Response.json(await action(), {status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});}
  catch(error) {
    if (error instanceof ApiError) return Response.json({error:error.message,code:error.code},{status:error.status,headers:{"Cache-Control":"no-store"}});
    console.error("Commerce API failure", error instanceof Error ? error.message : "Unknown database error");
    return Response.json({error:"Unable to save or load store data. Please try again.",code:"SERVER_ERROR"},{status:500,headers:{"Cache-Control":"no-store"}});
  }
}
type PayloadRow = {payload:string};
type OrderRow = PayloadRow & {id:string;status:OrderStatus;updated_at:string};
function orderFromRow(row: OrderRow): Order {return {...JSON.parse(row.payload),id:row.id,status:row.status,updatedAt:row.updated_at};}

export async function contentData(): Promise<{content: SiteContent}> {
  const row = await db().prepare("SELECT payload FROM configuration WHERE key='content'").first<PayloadRow>();
  if (!row) return {content: EMPTY_SITE_CONTENT};
  let value: unknown;
  try { value = JSON.parse(row.payload); }
  catch { throw new ApiError(503, "មិនអាចអានការកំណត់អត្ថបទបាន។ សូមសាកម្ដងទៀត។", "CONTENT_UNAVAILABLE"); }
  const content = normalizeContent(value);
  if (!content) throw new ApiError(503, "ការកំណត់អត្ថបទមានកំណែមិនត្រឹមត្រូវ។", "CONTENT_UNAVAILABLE");
  return {content};
}

export async function adminContentData(request: Request): Promise<{content: SiteContent}> {
  requireAdmin(request);
  return contentData();
}

export async function adminTelegramData(request: Request) {
  requireAdmin(request);
  return { ...await telegramConfig(), origin: new URL(request.url).origin };
}

export async function updateTelegramSettings(request: Request) {
  requireAdmin(request);
  const input = await telegramJsonBody(request);
  return { ...await saveTelegramConfig(input), origin: new URL(request.url).origin };
}

export async function saveContent(request: Request): Promise<{content: SiteContent}> {
  requireAdmin(request);
  const input = await contentRequestBody(request);
  let update: ReturnType<typeof validateContentUpdate>;
  try { update = validateContentUpdate(input, CONTENT_BY_KEY); }
  catch (error) {
    if (error instanceof ContentValidationError) throw new ApiError(error.status, error.message, error.code);
    throw error;
  }
  const content: SiteContent = {schemaVersion: 1, revision: update.revision + 1, values: update.values};
  const statement = contentSaveStatement(update.revision, content);
  const saved = await db().prepare(statement.sql).bind(...statement.args).first<PayloadRow>();
  if (!saved) {
    throw new ApiError(409, "អត្ថបទត្រូវបានកែពីផ្ទាំង ឬឧបករណ៍ផ្សេង។ សូមផ្ទុកកំណែថ្មី រួចបញ្ចូលការកែរបស់អ្នកម្ដងទៀត។", "CONTENT_CHANGED");
  }
  return {content};
}

export async function storeData(includeInactive = false) {
  const database = db();
  const [overrides, stock, config] = await Promise.all([
    database.prepare("SELECT id,payload FROM product_overrides").all<{id:number;payload:string}>(),
    database.prepare("SELECT product_id,stock FROM inventory").all<{product_id:number;stock:number}>(),
    database.prepare("SELECT key,payload FROM configuration").all<{key:string;payload:string}>(),
  ]);
  const products = new Map<number, Product>(initialProducts.map(p=>[p.id,{...p}]));
  for (const item of overrides.results) products.set(item.id,{...products.get(item.id),...JSON.parse(item.payload)} as Product);
  for (const item of stock.results) {const product=products.get(item.product_id);if(product)product.stock=item.stock;}
  const settings = {...DEFAULT_SETTINGS};
  let coupons = DEFAULT_COUPONS;
  for (const item of config.results) {
    if(item.key==="settings") Object.assign(settings,JSON.parse(item.payload),{sampleMode:true});
    if(item.key==="coupons") coupons=JSON.parse(item.payload);
  }
  return {products:[...products.values()].filter(p=>includeInactive||p.active),settings,coupons};
}
export async function accountData(request: Request) {
  const user = await readUser(request);
  if (!user) return {user:null,isAdmin:false,profile:{name:"",phone:""},addresses:[],orders:[],favorites:[]};
  const database=db();
  const [account,orders]=await Promise.all([
    database.prepare("SELECT profile,addresses,favorites FROM accounts WHERE user_id=?").bind(user.userId).first<{profile:string;addresses:string;favorites:string}>(),
    database.prepare("SELECT id,payload,status,updated_at FROM orders WHERE user_id=? ORDER BY created_at DESC LIMIT 200").bind(user.userId).all<OrderRow>(),
  ]);
  return {user,isAdmin:isAdmin(readChatGPTUser(request)),profile:{name:user.displayName,phone:"",...JSON.parse(account?.profile||"{}")},addresses:JSON.parse(account?.addresses||"[]"),orders:orders.results.map(orderFromRow),favorites:JSON.parse(account?.favorites||"[]")};
}
export async function saveAccount(request: Request, field: "profile" | "addresses" | "favorites") {
  const user=await requireUser(request), input=await body(request), database=db();
  let value: unknown;
  if(field==="profile") value={name:textValue(input.name,"Name",100),phone:textValue(input.phone,"Phone",30,false)};
  else if(field==="addresses") {
    if(!Array.isArray(input.addresses)||input.addresses.length>20)throw new ApiError(400,"Save up to 20 delivery addresses.");
    let hasDefault=false;
    value=input.addresses.map((item:Record<string,unknown>)=>{
      const address:Address={...customerInput(item),id:textValue(item.id,"Address ID",100),isDefault:!!item.isDefault&&!hasDefault};
      if(address.isDefault)hasDefault=true;return address;
    });
    if(new Set((value as Address[]).map(a=>a.id)).size!==(value as Address[]).length)throw new ApiError(400,"Address IDs must be unique.");
  } else {
    if(!Array.isArray(input.favorites)||input.favorites.length>200)throw new ApiError(400,"Save up to 200 favorite products.");
    value=[...new Set(input.favorites.map((id:unknown)=>integerValue(id,"Product ID",1,Number.MAX_SAFE_INTEGER)))];
  }
  // field is a fixed server-owned union, never untrusted SQL text.
  await database.prepare(`INSERT INTO accounts(user_id,${field},updated_at) VALUES(?,?,?) ON CONFLICT(user_id) DO UPDATE SET ${field}=excluded.${field},updated_at=excluded.updated_at`).bind(user.userId,JSON.stringify(value),new Date().toISOString()).run();
  return {[field]:value};
}
export async function getCart(request: Request) {
  const user=await requireUser(request);
  const row=await db().prepare("SELECT items,updated_at FROM carts WHERE user_id=?").bind(user.userId).first<{items:string;updated_at:string}>();
  return {items:JSON.parse(row?.items||"[]"),updatedAt:row?.updated_at||null};
}
export async function saveCart(request: Request) {
  const user=await requireUser(request), input=await body(request);
  const {products}=await storeData();
  const items=cartItems(input.items,products),updatedAt=new Date().toISOString();
  await db().prepare("INSERT INTO carts(user_id,items,updated_at) VALUES(?,?,?) ON CONFLICT(user_id) DO UPDATE SET items=excluded.items,updated_at=excluded.updated_at").bind(user.userId,JSON.stringify(items),updatedAt).run();
  return {items,updatedAt};
}
export async function createOrder(request: Request) {
  const user=await requireUser(request), input=await body(request), database=db();
  const idempotencyKey=textValue(input.idempotencyKey,"Request ID",120);
  if(!/^[\w-]{8,120}$/.test(idempotencyKey))throw new ApiError(400,"Use a unique request ID of at least 8 characters.");
  const previous=await database.prepare("SELECT id,payload,status,updated_at FROM orders WHERE user_id=? AND idempotency_key=?").bind(user.userId,idempotencyKey).first<OrderRow>();
  if(previous)return {order:orderFromRow(previous)};
  if(input.paymentMethod!=="cod")throw new ApiError(400,"Only test cash-on-delivery orders are available. No payment is collected.","PAYMENT_NOT_AVAILABLE");
  const {products,settings,coupons}=await storeData();
  const items=cartItems(input.items,products,false),customer=customerInput(input.customer);
  const code=textValue(input.coupon??"","Coupon",40,false).toUpperCase();
  const coupon=code?coupons.find(c=>c.code===code):undefined;
  if(code&&!coupon)throw new ApiError(400,"Coupon code was not found.","INVALID_COUPON");
  const {totalCents: _totalCents,...totals}=calculateTotals(items,products,settings,coupon);
  const now=new Date().toISOString(),id=crypto.randomUUID();
  const byId=new Map(products.map(p=>[p.id,p]));
  const order:Order={id,number:`DM-${Date.now().toString(36).toUpperCase()}-${id.slice(0,4).toUpperCase()}`,userId:user.userId,status:"pending",paymentStatus:"unpaid",paymentMethod:"cod",isTest:true,items:items.map(item=>({...item,name:byId.get(item.productId)!.name,image:byId.get(item.productId)!.image,price:byId.get(item.productId)!.price})),customer,coupon:code||null,...totals,createdAt:now,updatedAt:now};
  const statements=orderStatements(order,idempotencyKey,new Map(products.map(p=>[p.id,p.stock]))).map(s=>database.prepare(s.sql).bind(...s.args));
  // D1 batch is one transaction. A concurrent last-item order can insert only
  // while all quantities are available; decrements require that exact order ID.
  await database.batch(statements);
  const saved=await database.prepare("SELECT id,payload,status,updated_at FROM orders WHERE user_id=? AND idempotency_key=?").bind(user.userId,idempotencyKey).first<OrderRow>();
  if(!saved)throw new ApiError(409,"Stock changed while checking out. Please review your cart and try again.","OUT_OF_STOCK");
  return {order:orderFromRow(saved)};
}
export async function adminData(request: Request) {
  requireAdmin(request);
  const [store,rows,summary]=await Promise.all([
    storeData(true),
    db().prepare("SELECT id,payload,status,updated_at FROM orders ORDER BY created_at DESC LIMIT 1000").all<OrderRow>(),
    db().prepare("SELECT COUNT(*) AS totalOrders,COALESCE(SUM(CASE WHEN status='completed' THEN total_cents ELSE 0 END),0) AS totalSalesCents,COALESCE(SUM(CASE WHEN status='pending' THEN 1 ELSE 0 END),0) AS pendingOrders FROM orders").first<{totalOrders:number;totalSalesCents:number;pendingOrders:number}>(),
  ]);
  const orders=rows.results.map(orderFromRow);
  return {...store,orders,stats:{totalOrders:summary?.totalOrders||0,totalSales:(summary?.totalSalesCents||0)/100,pendingOrders:summary?.pendingOrders||0,totalProducts:store.products.length}};
}
export async function saveProduct(request: Request, rawId: string) {
  requireAdmin(request);
  const input=await body(request),id=integerValue(Number(rawId),"Product ID",1,Number.MAX_SAFE_INTEGER);
  const {products}=await storeData(true);
  const existing=products.find(p=>p.id===id);
  const merged:Record<string,any>={slug:`product-${id}`,enName:"",originalPrice:null,stock:0,description:"",variants:["ស្តង់ដារ"],active:true,...existing,...input,id,isSample:true};
  if(!categories.has(merged.category))throw new ApiError(400,"Choose a valid product category.");
  if(!Array.isArray(merged.variants)||merged.variants.length<1||merged.variants.length>20)throw new ApiError(400,"Choose 1–20 product options.");
  if(typeof merged.active!=="boolean")throw new ApiError(400,"Product visibility must be true or false.");
  const product:Product={id,slug:textValue(merged.slug,"Slug",120),name:textValue(merged.name,"Product name",250),enName:textValue(merged.enName,"English name",250,false),category:merged.category,price:moneyCents(merged.price,"Price")/100,originalPrice:merged.originalPrice===null?null:moneyCents(merged.originalPrice,"Original price")/100,image:safeImage(merged.image),stock:integerValue(merged.stock,"Stock",0,1000000),description:textValue(merged.description,"Description",5000,false),descriptionEn:textValue(merged.descriptionEn??"","English description",5000,false),variants:[...new Set(merged.variants.map((value:unknown)=>textValue(value,"Product option",100))) ] as string[],active:merged.active,isSample:true,sourceUrl:existing?.sourceUrl};
  const statements=[db().prepare("INSERT INTO product_overrides(id,payload,updated_at) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,updated_at=excluded.updated_at").bind(id,JSON.stringify(product),new Date().toISOString())];
  // A name/price edit must not reset inventory consumed by a concurrent order.
  if(!existing||input.stock!==undefined)statements.push(db().prepare("INSERT INTO inventory(product_id,stock) VALUES(?,?) ON CONFLICT(product_id) DO UPDATE SET stock=excluded.stock").bind(id,product.stock));
  await db().batch(statements);
  return {product};
}
export async function saveOrderStatus(request: Request, id: string) {
  requireAdmin(request);const input=await body(request),database=db();
  const row=await database.prepare("SELECT id,payload,status,updated_at FROM orders WHERE id=?").bind(id).first<OrderRow>();
  if(!row)throw new ApiError(404,"Order was not found.","NOT_FOUND");
  const current=orderFromRow(row),target=input.status as OrderStatus;
  const transitions:Record<OrderStatus,OrderStatus[]>={pending:["confirmed","cancelled"],confirmed:["shipping","cancelled"],shipping:["completed"],completed:[],cancelled:[]};
  if(target===current.status)return {order:current};
  if(!transitions[current.status]?.includes(target))throw new ApiError(409,"This order status cannot be changed that way. Confirm, ship, then complete the order; only unshipped orders can be cancelled.","INVALID_TRANSITION");
  const statements=statusStatements(current,target,new Date().toISOString()).map(s=>database.prepare(s.sql).bind(...s.args));
  await database.batch(statements);
  const updated=await database.prepare("SELECT id,payload,status,updated_at FROM orders WHERE id=?").bind(id).first<OrderRow>();
  if(updated?.status!==target)throw new ApiError(409,"Order status changed. Refresh and try again.","ORDER_CHANGED");
  return {order:orderFromRow(updated)};
}
export async function saveSettings(request: Request) {
  requireAdmin(request);const input=await body(request),{settings}=await storeData(true);
  const next={...settings};
  for(const key of ["brand","phone","telegram","facebook","heroTitle","heroSubtitle","announcement"] as const)if(input[key]!==undefined)next[key]=textValue(input[key],key,key==="phone"?30:key==="brand"?80:1000,key==="brand");
  for(const key of ["deliveryFee","freeShippingThreshold"] as const)if(input[key]!==undefined)next[key]=moneyCents(input[key],key)/100;
  for(const key of ["telegram","facebook"] as const)if(next[key]){let url;try{url=new URL(next[key]);}catch{throw new ApiError(400,`${key} must be an HTTPS link.`);}if(url.protocol!=="https:")throw new ApiError(400,`${key} must be an HTTPS link.`);}
  next.sampleMode=true;
  await db().prepare("INSERT INTO configuration(key,payload) VALUES('settings',?) ON CONFLICT(key) DO UPDATE SET payload=excluded.payload").bind(JSON.stringify(next)).run();
  return {settings:next};
}
export async function saveCoupons(request: Request) {
  requireAdmin(request);const input=await body(request);
  if(!Array.isArray(input.coupons)||input.coupons.length>100)throw new ApiError(400,"Save up to 100 coupons.");
  const coupons:Coupon[]=input.coupons.map((v:Record<string,any>)=>{
    const code=textValue(v.code,"Coupon code",40).toUpperCase();
    if(!/^[A-Z0-9_-]+$/.test(code))throw new ApiError(400,"Coupon codes use letters, digits, dashes and underscores.");
    if(v.type!=="percent"&&v.type!=="fixed")throw new ApiError(400,"Choose a percentage or fixed discount.");
    const value=moneyCents(v.value,"Discount")/100;
    if(v.type==="percent"&&value>100)throw new ApiError(400,"Percentage discounts cannot exceed 100%.");
    if(typeof v.active!=="boolean")throw new ApiError(400,"Coupon status must be true or false.");
    return {code,type:v.type,value,minSpend:moneyCents(v.minSpend,"Minimum spend")/100,active:v.active};
  });
  if(new Set(coupons.map(c=>c.code)).size!==coupons.length)throw new ApiError(400,"Each coupon code must be unique.");
  await db().prepare("INSERT INTO configuration(key,payload) VALUES('coupons',?) ON CONFLICT(key) DO UPDATE SET payload=excluded.payload").bind(JSON.stringify(coupons)).run();
  return {coupons};
}
