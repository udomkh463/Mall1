import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import {readFileSync,writeFileSync,mkdtempSync,readdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import ts from 'typescript';
const temp=mkdtempSync(join(tmpdir(),'dom-mall-backend-'));
for(const name of ['validation','order-sql']) {
  const source=readFileSync(new URL(`../lib/server/${name}.ts`,import.meta.url),'utf8');
  const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText.replace('from "./validation"','from "./validation.mjs"');
  writeFileSync(join(temp,`${name}.mjs`),js);
}
const {cartItems,calculateTotals,moneyCents,customerInput}=await import(pathToFileURL(join(temp,'validation.mjs')));
const {orderStatements,statusStatements}=await import(pathToFileURL(join(temp,'order-sql.mjs')));
process.on('exit',()=>rmSync(temp,{recursive:true,force:true}));
const product={id:1,name:'Test product',active:true,stock:5,price:0.1,variants:['red','blue']};
const settings={freeShippingThreshold:25,deliveryFee:1.5};
function database(){const db=new DatabaseSync(':memory:');for(const name of readdirSync(new URL('../drizzle/',import.meta.url)).filter(n=>n.endsWith('.sql')))db.exec(readFileSync(new URL(`../drizzle/${name}`,import.meta.url),'utf8'));return db;}
function batch(db,statements){db.exec('BEGIN IMMEDIATE');try{for(const s of statements)db.prepare(s.sql).run(...s.args);db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}}
function makeOrder(id,items=[{productId:1,quantity:1,variant:'red'}]){return {id,number:`DM-${id}`,userId:'test-user',status:'pending',items,total:1.6,createdAt:'2026-11-27T00:00:00Z',updatedAt:'2026-11-27T00:00:00Z'};}
test('money calculations use integer cents and discount cannot make totals negative',()=>{
 assert.equal(moneyCents(8.9),890);
 assert.throws(()=>moneyCents(0.001));assert.throws(()=>moneyCents(-1));assert.throws(()=>moneyCents(NaN));
 const totals=calculateTotals([{productId:1,quantity:3,variant:'red'}],[product],settings);
 assert.equal(totals.subtotal,0.3);assert.equal(totals.total,1.8);
 const discounted=calculateTotals([{productId:1,quantity:3,variant:'red'}],[product],settings,{code:'TEST',type:'fixed',value:10,minSpend:0,active:true});
 assert.equal(discounted.discount,0.3);assert.equal(discounted.total,1.5);
});
test('duplicates and variants share one finite product inventory',()=>{
 assert.throws(()=>cartItems([{productId:1,quantity:3,variant:'red'},{productId:1,quantity:3,variant:'blue'}],[product]),e=>e.code==='OUT_OF_STOCK');
 assert.deepEqual(cartItems([{productId:1,quantity:2,variant:'red'},{productId:1,quantity:1,variant:'red'}],[product]),[{productId:1,quantity:3,variant:'red'}]);
 assert.throws(()=>cartItems([{productId:1,quantity:1.2,variant:'red'}],[product]));
 assert.throws(()=>cartItems([{productId:1,quantity:1,variant:'invalid'}],[product]));
});
test('delivery data is required and invalid phone numbers rejected',()=>{
 assert.throws(()=>customerInput({name:'A',phone:'bad',address:'Road',city:'City'}));
 assert.equal(customerInput({name:' A ',phone:'+855 12 345 678',address:'Road',city:'City'}).name,'A');
});
test('two stale checkout requests cannot sell the last item twice',()=>{
 const db=database();batch(db,orderStatements(makeOrder('first'),'request-first',new Map([[1,1]])));
 batch(db,orderStatements(makeOrder('second'),'request-second',new Map([[1,1]])));
 assert.equal(db.prepare('SELECT count(*) AS n FROM orders').get().n,1);
 assert.equal(db.prepare('SELECT stock FROM inventory WHERE product_id=1').get().stock,0);db.close();
});
test('repeated idempotency key inserts and decrements only once',()=>{
 const db=database();batch(db,orderStatements(makeOrder('first'),'same-request',new Map([[1,5]])));
 batch(db,orderStatements(makeOrder('retry'),'same-request',new Map([[1,5]])));
 assert.equal(db.prepare('SELECT count(*) AS n FROM orders').get().n,1);
 assert.equal(db.prepare('SELECT stock FROM inventory WHERE product_id=1').get().stock,4);db.close();
});
test('unavailable item leaves all stock unchanged and retains the cart',()=>{
 const db=database();db.prepare('INSERT INTO carts(user_id,items,updated_at) VALUES(?,?,?)').run('test-user','[]','now');
 const order=makeOrder('mixed',[{productId:1,quantity:1,variant:'red'},{productId:2,quantity:1,variant:'one'}]);
 batch(db,orderStatements(order,'mixed-request',new Map([[1,3],[2,0]])));
 assert.equal(db.prepare('SELECT count(*) AS n FROM orders').get().n,0);
 assert.equal(db.prepare('SELECT stock FROM inventory WHERE product_id=1').get().stock,3);
 assert.equal(db.prepare('SELECT count(*) AS n FROM carts').get().n,1);db.close();
});
test('repeated concurrent cancellation restores inventory only once',()=>{
 const db=database(),order=makeOrder('cancel');batch(db,orderStatements(order,'cancel-request',new Map([[1,5]])));
 batch(db,statusStatements(order,'cancelled','later'));batch(db,statusStatements(order,'cancelled','later-again'));
 assert.equal(db.prepare('SELECT stock FROM inventory WHERE product_id=1').get().stock,5);
 assert.equal(db.prepare('SELECT status FROM orders').get().status,'cancelled');db.close();
});
