// Integration checks for an isolated local Sites preview. Never use against a deployed store.
import assert from 'node:assert/strict';
const base=process.argv[2];
if(!base)throw new Error('Pass the exact local preview URL.');
const origin=new URL(base).origin;
if(new URL(base).hostname.endsWith('.chatgpt.site'))throw new Error('Refusing to run fixture-writing tests on production.');
const qa={id:'qa-admin-local',email:'qa@dommall.test'};
const alice={id:'qa-customer-a',email:'customer-a@dommall.test'};
const bob={id:'qa-customer-b',email:'customer-b@dommall.test'};
let count=0;
async function request(path,{method='GET',user=null,body,expected=200,originOverride}={}){
 const headers={};if(user){headers['oai-authenticated-user-id']=user.id;headers['oai-authenticated-user-email']=user.email;}
 if(body!==undefined){headers['content-type']='application/json';headers.origin=originOverride||origin;}
 const res=await fetch(new URL(path,base),{method,headers,body:body===undefined?undefined:JSON.stringify(body)});
 const text=await res.text();let data;try{data=JSON.parse(text);}catch{throw new Error(`${method} ${path}: non-JSON ${res.status}: ${text.slice(0,200)}`);}
 assert.equal(res.status,expected,`${method} ${path}: ${JSON.stringify(data)}`);return data;
}
function passed(label){count++;console.log(`PASS ${label}`);}
let originalSettings,originalCoupons,productId;
try {
 const store=await request('/api/store');assert.ok(store.products.length>=20);assert.equal(store.settings.sampleMode,true);passed('catalog and sample settings are available');
 const guest=await request('/api/account');assert.equal(guest.user,null);
 await request('/api/cart',{expected:401});await request('/api/admin',{expected:401});await request('/api/admin',{user:alice,expected:403});
 await request('/api/orders',{method:'POST',body:{},expected:401});passed('anonymous writes and non-admin management are denied');
 const admin=await request('/api/admin',{user:qa});originalSettings=admin.settings;originalCoupons=admin.coupons;
 await request('/api/admin/settings',{method:'PUT',user:qa,body:{brand:'Should never save'},originOverride:'https://unrelated.invalid',expected:403});passed('cross-origin mutations are rejected');
 await request('/api/account/profile',{method:'PUT',user:alice,body:{name:'QA customer A',phone:'012345678'}});
 await request('/api/account/addresses',{method:'PUT',user:alice,body:{addresses:[{id:'qa-address',name:'QA customer A',phone:'012345678',address:'Local test address',city:'ភ្នំពេញ',note:'Test only',isDefault:true}]}});
 await request('/api/account/favorites',{method:'PUT',user:alice,body:{favorites:[1,2]}});
 const a=await request('/api/account',{user:alice}),b=await request('/api/account',{user:bob});
 assert.equal(a.profile.name,'QA customer A');assert.equal(a.addresses.length,1);assert.deepEqual(a.favorites,[1,2]);assert.notEqual(b.profile.name,a.profile.name);assert.equal(b.addresses.length,0);assert.equal(b.favorites.length,0);
 const first=store.products[0];await request('/api/cart',{method:'PUT',user:alice,body:{items:[{productId:first.id,quantity:2,variant:first.variants[0]}]}});
 assert.equal((await request('/api/cart',{user:alice})).items.length,1);assert.equal((await request('/api/cart',{user:bob})).items.length,0);passed('profiles, addresses, favorites and carts persist with user isolation');
 productId=Date.now();const draft={name:'QA local inventory product',enName:'QA local inventory product',category:'home',price:4.25,originalPrice:null,image:'/images/laptop-stand.webp',stock:3,description:'Local HTTP fixture only',variants:['standard'],active:true};
 let product=(await request(`/api/admin/products/${productId}`,{method:'PUT',user:qa,body:draft})).product;assert.equal(product.price,4.25);
 product=(await request(`/api/admin/products/${productId}`,{method:'PUT',user:qa,body:{price:4.5}})).product;assert.equal(product.price,4.5);assert.equal(product.stock,3);passed('admin can create and edit a persistent product');
 await request('/api/admin/settings',{method:'PUT',user:qa,body:{deliveryFee:2,freeShippingThreshold:25,sampleMode:false}});
 const coupon={code:'QA_HTTP_FIXED',type:'fixed',value:1,minSpend:0,active:true};await request('/api/admin/coupons',{method:'PUT',user:qa,body:{coupons:[...originalCoupons.filter(c=>c.code!==coupon.code),coupon]}});
 const changed=await request('/api/store');assert.equal(changed.settings.deliveryFee,2);assert.equal(changed.settings.sampleMode,true);assert.ok(changed.coupons.some(c=>c.code===coupon.code));passed('settings and coupons persist while live-payment mode stays disabled');
 const payload={items:[{productId,quantity:2,variant:'standard'}],customer:{name:'QA customer A',phone:'012345678',address:'Local test address',city:'ភ្នំពេញ',note:'Local test only'},coupon:coupon.code,paymentMethod:'cod',idempotencyKey:`http-qa-${productId}`};
 const order=(await request('/api/orders',{method:'POST',user:alice,body:payload,expected:201})).order;
 assert.equal(order.subtotal,9);assert.equal(order.discount,1);assert.equal(order.deliveryFee,2);assert.equal(order.total,10);assert.equal(order.isTest,true);assert.equal(order.paymentStatus,'unpaid');
 const duplicate=(await request('/api/orders',{method:'POST',user:alice,body:payload,expected:201})).order;assert.equal(duplicate.id,order.id);
 assert.equal((await request('/api/store')).products.find(p=>p.id===productId).stock,1);
 const insufficient=await request('/api/orders',{method:'POST',user:alice,body:{...payload,idempotencyKey:`http-qa-stock-${productId}`},expected:409});assert.equal(insufficient.code,'OUT_OF_STOCK');
 assert.ok(!(await request('/api/account',{user:bob})).orders.some(o=>o.id===order.id));assert.ok((await request('/api/account',{user:alice})).orders.some(o=>o.id===order.id));passed('checkout uses server prices, reserves stock once, and isolates order history');
 await request(`/api/admin/orders/${order.id}`,{method:'PATCH',user:qa,body:{status:'confirmed'}});
 await request(`/api/admin/orders/${order.id}`,{method:'PATCH',user:qa,body:{status:'pending'},expected:409});
 await request(`/api/admin/orders/${order.id}`,{method:'PATCH',user:qa,body:{status:'cancelled'}});
 await request(`/api/admin/orders/${order.id}`,{method:'PATCH',user:qa,body:{status:'cancelled'}});
 assert.equal((await request('/api/store')).products.find(p=>p.id===productId).stock,3);passed('status transitions and repeat cancellation preserve stock');
} finally {
 if(originalSettings)await request('/api/admin/settings',{method:'PUT',user:qa,body:originalSettings});
 if(originalCoupons)await request('/api/admin/coupons',{method:'PUT',user:qa,body:{coupons:originalCoupons}});
 if(productId)await request(`/api/admin/products/${productId}`,{method:'PUT',user:qa,body:{active:false}});
}
console.log(`${count} HTTP integration groups passed. Local settings restored and QA product hidden.`);
