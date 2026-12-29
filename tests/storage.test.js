import test from 'node:test';
import assert from 'node:assert/strict';
import {loadWorkspace,saveWorkspace,storageUsage} from '../src/lib/storage.js';
import {STORAGE_KEY,blankWorkspace,createCharacter} from '../src/lib/model.js';
class MemoryStorage{constructor(){this.values=new Map();}get length(){return this.values.size;}key(i){return [...this.values.keys()][i]??null;}getItem(k){return this.values.get(k)??null;}setItem(k,v){this.values.set(k,String(v));}removeItem(k){this.values.delete(k);}}
globalThis.localStorage=new MemoryStorage();
test('saveWorkspace writes and loadWorkspace restores the project',()=>{const w=blankWorkspace();w.characters.push(createCharacter({name:'Ilyra'}));assert.equal(saveWorkspace(w).ok,true);assert.equal(localStorage.getItem(STORAGE_KEY)!==null,true);assert.equal(loadWorkspace().characters[0].name,'Ilyra');});
test('storageUsage returns an estimate in bytes',()=>{localStorage.setItem('extra','1234');assert.ok(storageUsage()>0);});
test('loadWorkspace recovers safely from malformed stored JSON',()=>{const original=console.error;console.error=()=>{};try{localStorage.setItem(STORAGE_KEY,'{broken');assert.deepEqual(loadWorkspace().characters,[]);}finally{console.error=original;}});
test('saveWorkspace reports storage quota errors without crashing',()=>{const original=localStorage.setItem;localStorage.setItem=()=>{const error=new Error('quota');error.name='QuotaExceededError';throw error;};try{const result=saveWorkspace(blankWorkspace());assert.equal(result.ok,false);assert.match(result.error,/storage is full/i);}finally{localStorage.setItem=original;}});
