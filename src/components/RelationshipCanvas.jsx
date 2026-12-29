import React,{useMemo,useRef,useState} from 'react';
import {relationshipGroup} from '../lib/model.js';
const palette={Family:'#c49a67',Romantic:'#bd718b',Friendship:'#7e9e91','Professional & social':'#8095bd',Conflict:'#bd6c64',Custom:'#a28ac2'};
const initial=(i,n)=>({x:600+Math.cos(i*2*Math.PI/Math.max(n,1))*Math.min(390,130+n*18),y:350+Math.sin(i*2*Math.PI/Math.max(n,1))*Math.min(235,90+n*10)});
export default function RelationshipCanvas({characters,relationships,mode='graph',map={},onMove,onSelectCharacter,onSelectRelationship,selectedId,onAddRelationship,onUpdateMap}){
 const svg=useRef(null),drag=useRef(null),[zoom,setZoom]=useState(1),[pan,setPan]=useState({x:0,y:0}),[dragging,setDragging]=useState(false),[multi,setMulti]=useState([]),[showLabels,setShowLabels]=useState(true);
 const positions=useMemo(()=>Object.fromEntries(characters.map((c,i)=>[c.id,c.position||initial(i,characters.length)])),[characters]);
 const visibleRels=mode==='family'?relationships.filter(r=>relationshipGroup(r.category)==='Family'):relationships;
 const getPos=id=>positions[id]||{x:600,y:350};
 const pairOffsets={};visibleRels.forEach(r=>{const key=[r.from,r.to].sort().join(':');pairOffsets[key]=(pairOffsets[key]||0)+1;});
 function point(e){const rect=svg.current.getBoundingClientRect();return {x:(e.clientX-rect.left)*(1200/rect.width),y:(e.clientY-rect.top)*(720/rect.height)};}
 function startNode(e,c){e.stopPropagation();if(e.shiftKey){setMulti(old=>old.includes(c.id)?old.filter(x=>x!==c.id):[...old,c.id]);return;}setMulti([c.id]);drag.current={type:'node',id:c.id,last:point(e)};svg.current.setPointerCapture?.(e.pointerId);onSelectCharacter?.(c.id);}
 function move(e){if(!drag.current)return;const p=point(e),d=drag.current;if(d.type==='node'){const dx=(p.x-d.last.x)/zoom,dy=(p.y-d.last.y)/zoom;const c=characters.find(x=>x.id===d.id);if(c)onMove(c.id,{x:(c.position?.x??getPos(c.id).x)+dx,y:(c.position?.y??getPos(c.id).y)+dy});}else if(d.type==='pan')setPan(v=>({x:v.x+p.x-d.last.x,y:v.y+p.y-d.last.y}));drag.current.last=p;}
 function end(){drag.current=null;}
 function startPan(e){if(e.target!==svg.current && e.target.tagName!=='rect')return;drag.current={type:'pan',last:point(e)};setDragging(true);}
 function wheel(e){e.preventDefault();setZoom(v=>Math.max(.45,Math.min(2.2,v*(e.deltaY>0?.92:1.08))));}
 const familyEdges=visibleRels.filter(r=>relationshipGroup(r.category)==='Family');
 const familyNodes=mode==='family'?new Set(familyEdges.flatMap(r=>[r.from,r.to])):null;
 return <div className="canvas-wrap">
  <div className="canvas-tools">
   <div className="tool-cluster"><button className="tool" onClick={()=>setZoom(v=>Math.min(2.2,v+.12))} title="Zoom in">＋</button><span className="zoom-label">{Math.round(zoom*100)}%</span><button className="tool" onClick={()=>setZoom(v=>Math.max(.45,v-.12))} title="Zoom out">−</button><button className="tool" onClick={()=>{setZoom(1);setPan({x:0,y:0})}}>Fit</button></div>
   <div className="tool-cluster"><button className="tool" onClick={()=>setShowLabels(v=>!v)}>{showLabels?'Hide labels':'Show labels'}</button><button className="tool" onClick={()=>onUpdateMap?.({grid:!map.grid})}>{map.grid===false?'Grid off':'Grid on'}</button><button className="tool" onClick={()=>onUpdateMap?.({background:map.background==='parchment'?'midnight':'parchment'})}>Canvas tone</button></div>
  </div>
  <svg ref={svg} className={`relationship-svg ${map.background==='parchment'?'parchment':''}`} viewBox="0 0 1200 720" onPointerDown={startPan} onPointerMove={move} onPointerUp={()=>{end();setDragging(false)}} onPointerCancel={end} onWheel={wheel}>
   <defs><pattern id="myth-grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M 32 0 L 0 0 0 32" fill="none" stroke="currentColor" strokeOpacity=".10" strokeWidth="1"/></pattern><filter id="node-shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="7" stdDeviation="8" floodColor="#000" floodOpacity=".38"/></filter><marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="#c49a67"/></marker></defs>
   <rect width="1200" height="720" fill={map.background==='parchment'?'#d8c9aa':'#121119'}/>
   {map.grid!==false&&<rect width="1200" height="720" fill="url(#myth-grid)"/>}
   <g transform={`translate(${pan.x} ${pan.y}) translate(600 360) scale(${zoom}) translate(-600 -360)`}>
    {visibleRels.filter(r=>characters.some(c=>c.id===r.from)&&characters.some(c=>c.id===r.to)).map((r,i)=>{const a=getPos(r.from),b=getPos(r.to),same=visibleRels.filter(x=>[x.from,x.to].sort().join(':')===[r.from,r.to].sort().join(':')),offset=(same.indexOf(r)-(same.length-1)/2)*30,dx=b.x-a.x,dy=b.y-a.y,len=Math.max(1,Math.hypot(dx,dy)),nx=-dy/len,ny=dx/len,cx=(a.x+b.x)/2+nx*offset,cy=(a.y+b.y)/2+ny*offset,color=r.color||palette[relationshipGroup(r.category)]||palette.Custom;const d=`M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`;return <g key={r.id} onClick={e=>{e.stopPropagation();onSelectRelationship(r.id)}} className="edge-group"><path d={d} fill="none" stroke="transparent" strokeWidth="20"/><path d={d} fill="none" stroke={color} strokeWidth={r.thickness||2} strokeDasharray={r.style==='dashed'?'8 7':undefined} markerEnd={r.direction==='one-way'?'url(#arrow)':undefined} opacity=".9"/><circle cx={cx} cy={cy} r="4" fill={color}/>{showLabels&&<text x={cx} y={cy-10} className="edge-label" textAnchor="middle">{r.title||r.category}</text>}</g>})}
    {characters.filter(c=>!familyNodes||familyNodes.has(c.id)).map((c,i)=>{const p=getPos(c.id),size=c.size==='small'?46:c.size==='large'?68:56,shape=c.shape||'circle',active=selectedId===c.id||multi.includes(c.id);return <g key={c.id} transform={`translate(${p.x} ${p.y})`} onPointerDown={e=>startNode(e,c)} onClick={e=>{e.stopPropagation();onSelectCharacter?.(c.id)}} className={`node-group ${active?'selected':''}`} style={{cursor:'grab'}}>
      {shape==='diamond'?<rect x={-size/2} y={-size/2} width={size} height={size} rx="8" transform="rotate(45)" fill={c.color||'#806b4e'} stroke={active?'#f0d39a':'#d6b77b'} strokeWidth={active?3:1.4} filter="url(#node-shadow)"/>:shape==='square'?<rect x={-size/2} y={-size/2} width={size} height={size} rx="12" fill={c.color||'#806b4e'} stroke={active?'#f0d39a':'#d6b77b'} strokeWidth={active?3:1.4} filter="url(#node-shadow)"/>:<circle r={size/2} fill={c.color||'#806b4e'} stroke={active?'#f0d39a':'#d6b77b'} strokeWidth={active?3:1.4} filter="url(#node-shadow)"/>}
      {c.portrait?<clipPath id={`clip-${c.id}`}><circle r={size/2-4}/></clipPath>:null}{c.portrait?<image href={c.portrait} x={-size/2+4} y={-size/2+4} width={size-8} height={size-8} preserveAspectRatio="xMidYMid slice" clipPath={`url(#clip-${c.id})`}/>:<text textAnchor="middle" dominantBaseline="central" className="node-initial">{(c.name||'?').split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase()}</text>}
      <text y={size/2+18} textAnchor="middle" className="node-name">{c.name||'Unnamed'}</text>{c.role&&<text y={size/2+33} textAnchor="middle" className="node-role">{c.role}</text>}
     </g>})}
   </g>
   {!characters.length&&<text x="600" y="340" textAnchor="middle" className="empty-canvas-title">Your world begins here</text>}
   {!characters.length&&<text x="600" y="370" textAnchor="middle" className="empty-canvas-sub">Add characters to begin mapping their connections.</text>}
   {mode==='family'&&characters.length>0&&!familyEdges.length&&<text x="600" y="350" textAnchor="middle" className="empty-canvas-sub">No family relationships have been defined yet.</text>}
  </svg>
  <div className="canvas-footer"><span>{characters.length} characters · {visibleRels.length} connections</span><span>Drag nodes to arrange · Shift-click to multi-select · Scroll to zoom</span></div>
 </div>;
}
