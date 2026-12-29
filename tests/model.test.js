import test from 'node:test';
import assert from 'node:assert/strict';
import {blankWorkspace,normalizeWorkspace,createCharacter,createRelationship,countConnections,toCSV,parseCSV} from '../src/lib/model.js';

test('blank workspace contains all persisted collections',()=>{const w=blankWorkspace();for(const key of ['universes','stories','collections','characters','relationships','groups','notes','maps'])assert.ok(Array.isArray(w[key]));});
test('character factory creates unique ids and defaults',()=>{const a=createCharacter({name:'A'}),b=createCharacter({name:'B'});assert.notEqual(a.id,b.id);assert.equal(a.name,'A');assert.deepEqual(a.tags,[]);});
test('relationship factory supports one-sided and multiple edges',()=>{const a=createRelationship({direction:'one-way'}),b=createRelationship({direction:'mutual'});assert.equal(a.direction,'one-way');assert.notEqual(a.id,b.id);});
test('normalizer rejects relationship references to missing characters',()=>{const w=blankWorkspace();w.relationships=[createRelationship({from:'missing',to:'also-missing'})];assert.throws(()=>normalizeWorkspace(w),/missing character/);});
test('normalizer fills defaults while retaining valid data',()=>{const w=blankWorkspace();w.characters=[createCharacter({name:'Mira'})];const restored=normalizeWorkspace({characters:w.characters});assert.equal(restored.characters[0].name,'Mira');assert.deepEqual(restored.relationships,[]);});
test('connection analytics count both endpoints',()=>{const a=createCharacter({name:'A'}),b=createCharacter({name:'B'}),c=createCharacter({name:'C'});const rels=[createRelationship({from:a.id,to:b.id}),createRelationship({from:c.id,to:a.id})];const rows=countConnections([a,b,c],rels);assert.equal(rows[0].id,a.id);assert.equal(rows[0].connectionCount,2);assert.equal(rows.find(x=>x.id===c.id).connectionCount,1);});
test('CSV round trip preserves commas, quotes and newlines',()=>{const rows=[{name:'Vale, Seraphine',notes:'She said "hello"\nand left',tags:['one','two']}];const parsed=parseCSV(toCSV(rows));assert.equal(parsed[0].name,rows[0].name);assert.equal(parsed[0].notes,rows[0].notes);assert.equal(parsed[0].tags,JSON.stringify(rows[0].tags));});
