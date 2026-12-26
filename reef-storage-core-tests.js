'use strict';
const assert=require('node:assert/strict');
const {createLocalAdapter,createIndexedDbAdapter}=require('./reef-storage-core.js');
function memoryStorage(){const values=new Map();return{getItem(k){return values.has(k)?values.get(k):null},setItem(k,v){values.set(k,String(v))},removeItem(k){values.delete(k)}}}

function fakeDb(){
 const data={s:new Map([['data',{v:1}]]),p:new Map([['p1',{id:'p1',fish:'Clownfish'}]])};
 const db={transaction(name,mode){const tx={error:null};const store={get(key){return request(()=>data[name].get(key))},getAll(){return request(()=>Array.from(data[name].values()))},put(value,key){return request(()=>{const k=key===undefined?value.id:key;data[name].set(k,value);return k})},delete(key){return request(()=>{data[name].delete(key)})},clear(){return request(()=>{data[name].clear()})}};tx.objectStore=()=>store;function request(action){const r={};setTimeout(()=>{try{r.result=action();if(r.onsuccess)r.onsuccess();if(tx.oncomplete)tx.oncomplete()}catch(e){r.error=e;if(r.onerror)r.onerror();if(tx.onerror)tx.onerror()}},0);return r}return tx},data};return db;
}
let passed=0;
async function test(name,fn){try{await fn();passed++;console.log('PASS '+name)}catch(e){console.error('FAIL '+name+' — '+e.message);process.exitCode=1}}
(async()=>{
await test('creates an adapter over a Storage-compatible provider',()=>assert.ok(createLocalAdapter(memoryStorage())));
await test('returns null for a missing raw key',()=>assert.equal(createLocalAdapter(memoryStorage()).getRaw('missing'),null));
await test('writes and reads raw strings without changing them',()=>{const a=createLocalAdapter(memoryStorage());a.setRaw('reef-log','[1,2]');assert.equal(a.getRaw('reef-log'),'[1,2]')});
await test('rejects non-string raw values',()=>assert.throws(()=>createLocalAdapter(memoryStorage()).setRaw('reef-log',{}),/must be strings/));
await test('removes only the requested key',()=>{const s=memoryStorage(),a=createLocalAdapter(s);a.setRaw('reef-log','x');a.setRaw('reef-experimental','y');a.remove('reef-log');assert.equal(a.getRaw('reef-log'),null);assert.equal(a.getRaw('reef-experimental'),'y')});
await test('returns the supplied fallback only when a key is missing',()=>assert.deepEqual(createLocalAdapter(memoryStorage()).getJSON('missing',{ok:true}),{ok:true}));
await test('parses existing JSON',()=>{const a=createLocalAdapter(memoryStorage());a.setRaw('reef-log','[{"d":"2026-12-22"}]');assert.deepEqual(a.getJSON('reef-log',[]),[{d:'2026-12-22'}])});
await test('does not silently replace malformed stored JSON with a fallback',()=>{const a=createLocalAdapter(memoryStorage());a.setRaw('reef-log','{broken');assert.throws(()=>a.getJSON('reef-log',[]),/Stored JSON is invalid/)});
await test('serialises JSON values',()=>{const a=createLocalAdapter(memoryStorage());a.setJSON('reef-tank',{litL:425});assert.equal(a.getRaw('reef-tank'),'{"litL":425}')});
await test('rejects values that cannot produce JSON',()=>assert.throws(()=>createLocalAdapter(memoryStorage()).setJSON('reef-log',undefined),/did not produce JSON/));
await test('propagates provider quota errors without hiding them',()=>{const s=memoryStorage();s.setItem=()=>{throw new Error('quota exceeded')};assert.throws(()=>createLocalAdapter(s).setRaw('reef-log','[]'),/quota exceeded/)});
await test('rejects an incompatible provider',()=>assert.throws(()=>createLocalAdapter({}),/compatible Storage provider/));
await test('reads an IndexedDB record by key',async()=>{const a=createIndexedDbAdapter(fakeDb());assert.deepEqual(await a.get('s','data'),{v:1})});
await test('reads all records from an IndexedDB store',async()=>{const a=createIndexedDbAdapter(fakeDb());assert.deepEqual(await a.getAll('p'),[{id:'p1',fish:'Clownfish'}])});
await test('writes keyed and key-path IndexedDB records',async()=>{const db=fakeDb(),a=createIndexedDbAdapter(db);await a.put('s',{v:2},'data');await a.put('p',{id:'p2',fish:'Tang'});assert.deepEqual(db.data.s.get('data'),{v:2});assert.deepEqual(db.data.p.get('p2'),{id:'p2',fish:'Tang'})});
await test('deletes an IndexedDB record',async()=>{const db=fakeDb(),a=createIndexedDbAdapter(db);await a.delete('p','p1');assert.equal(db.data.p.has('p1'),false)});
await test('clears only the selected IndexedDB store',async()=>{const db=fakeDb(),a=createIndexedDbAdapter(db);await a.clear('p');assert.equal(db.data.p.size,0);assert.equal(db.data.s.size,1)});
await test('rejects missing IndexedDB keys',async()=>{const a=createIndexedDbAdapter(fakeDb());await assert.rejects(()=>a.get('s'),/key is required/);await assert.rejects(()=>a.delete('s'),/key is required/)});
await test('rejects an incompatible IndexedDB provider',()=>assert.throws(()=>createIndexedDbAdapter({}),/open IndexedDB database/));
console.log('\\n'+passed+'/19 storage-core tests passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
