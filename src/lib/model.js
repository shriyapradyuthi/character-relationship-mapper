export const STORAGE_KEY = 'mythos-workspace-v1';
export const RELATIONSHIP_GROUPS = {
  Family:['Parent','Child','Sibling','Half-sibling','Step-sibling','Cousin','Grandparent','Spouse','Extended family'],
  Romantic:['Partner','Ex-partner','Crush','Unrequited love','Secret relationship','Forbidden relationship','Love triangle'],
  Friendship:['Best friend','Close friend','Friend','Acquaintance','Former friend'],
  'Professional & social':['Colleague','Mentor','Student','Teacher','Leader','Follower','Ally'],
  Conflict:['Enemy','Rival','Betrayal','Former enemy']
};
export const CATEGORIES=['Main character','Supporting character','Antagonist','Protagonist','Minor character'];
export const uid=()=>globalThis.crypto?.randomUUID?.() ?? `id-${Date.now()}-${Math.random().toString(36).slice(2,9)}`;
export const blankWorkspace=()=>({version:1,updatedAt:new Date().toISOString(),universes:[],stories:[],collections:[],characters:[],relationships:[],groups:[],notes:[],maps:[],customFields:[],customRelationshipTypes:[],customCategories:[],tags:[],settings:{theme:'dark',defaultMode:'graph',grid:true,background:'midnight'}});
export function normalizeWorkspace(data){
  if(!data || typeof data!=='object' || Array.isArray(data)) throw new Error('The selected file is not a valid Mythos project.');
  const base=blankWorkspace();
  for(const key of Object.keys(base)) if(key in data) base[key]=data[key];
  for(const key of ['universes','stories','collections','characters','relationships','groups','notes','maps','customFields','customRelationshipTypes','customCategories','tags']) if(!Array.isArray(base[key])) throw new Error(`Invalid project data: ${key} must be a list.`);
  const ids=new Set(base.characters.map(c=>c.id));
  for(const rel of base.relationships) if(!ids.has(rel.from)||!ids.has(rel.to)) throw new Error(`Relationship "${rel.title||'Untitled'}" refers to a missing character.`);
  return base;
}
export function createCharacter(values={}){return {id:uid(),name:'',aliases:'',age:'',dob:'',gender:'',pronouns:'',species:'Human',nationality:'',occupation:'',role:'',portrait:'',physical:'',hair:'',eyes:'',height:'',features:'',clothing:'',traits:'',strengths:'',weaknesses:'',likes:'',dislikes:'',habits:'',fears:'',motivations:'',goals:'',values:'',backstory:'',familyHistory:'',education:'',experiences:'',secrets:'',abilities:'',skills:'',affiliations:'',category:'Supporting character',tags:[],notes:'',custom:{},universeId:'',storyIds:[],collectionId:'',color:'#a98a55',shape:'circle',size:'medium',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),...values};}
export function createRelationship(values={}){return {id:uid(),from:'',to:'',category:'Friendship',title:'Friend',status:'Active',direction:'mutual',description:'',history:'',emotional:'',trust:50,affection:50,conflict:0,power:50,secrets:'',custom:{},style:'solid',color:'',thickness:2,...values};}
export function countConnections(characters,relationships){return characters.map(c=>({...c,connectionCount:relationships.filter(r=>r.from===c.id||r.to===c.id).length})).sort((a,b)=>b.connectionCount-a.connectionCount);}
export function relationshipGroup(category){for(const [group,items] of Object.entries(RELATIONSHIP_GROUPS)) if(items.includes(category)||group===category)return group;return 'Custom';}
export function toCSV(rows){if(!rows.length)return '';const headers=[...new Set(rows.flatMap(r=>Object.keys(r)))];const cell=v=>`"${String(Array.isArray(v)||typeof v==='object'&&v!==null?JSON.stringify(v):v??'').replaceAll('"','""')}"`;return [headers.map(cell).join(','),...rows.map(r=>headers.map(h=>cell(r[h])).join(','))].join('\r\n');}
export function parseCSV(text){const rows=[];let row=[],field='',quoted=false;for(let i=0;i<text.length;i++){const c=text[i];if(quoted){if(c==='"'&&text[i+1]==='"'){field+='"';i++;}else if(c==='"')quoted=false;else field+=c;}else if(c==='"')quoted=true;else if(c===','){row.push(field);field='';}else if(c==='\n'){row.push(field.replace(/\r$/,''));rows.push(row);row=[];field='';}else field+=c;}if(field.length||row.length){row.push(field.replace(/\r$/,''));rows.push(row);}if(!rows.length)return [];const headers=rows.shift().map(h=>h.trim());return rows.filter(r=>r.some(v=>v.trim())).map(r=>Object.fromEntries(headers.map((h,i)=>[h,r[i]??''])));}
export function downloadFile(name,content,type='application/json'){const blob=new Blob([content],{type});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);}
