'use strict';
const assert=require('node:assert/strict');
const {createLocalAdapter}=require('./reef-storage-core.js');
function memoryStorage(){const values=new Map();return{getItem(k){return values.has(k)?values.get(k):null},setItem(k,v){values.set(k,String(v))},removeItem(k){values.delete(k)}}}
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
console.log('\n'+passed+'/12 storage-core tests passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
