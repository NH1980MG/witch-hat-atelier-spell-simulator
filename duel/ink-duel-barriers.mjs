const cross=(x,y,u,v)=>x*v-y*u;
function firstHit(a,b,strokes,source){
  const dx=b.x-a.x,dy=b.y-a.y;let hit=null;
  for(const stroke of strokes.query?strokes.query(a,b):strokes){
    if(source!=null&&stroke.sealId===source)continue;
    for(const seg of stroke.segments){
      if(seg.hp<=0)continue;
      const sx=seg.b.x-seg.a.x,sy=seg.b.y-seg.a.y,den=cross(dx,dy,sx,sy);
      if(Math.abs(den)<1e-12)continue;
      const ax=seg.a.x-a.x,ay=seg.a.y-a.y,t=cross(ax,ay,sx,sy)/den,u=cross(ax,ay,dx,dy)/den;
      if(t>=0&&t<=1&&u>=-1e-9&&u<=1+1e-9&&(!hit||t<hit.t))hit={t,sx,sy,seg};
    }
  }
  return hit;
}
export function inkBlocks(a,b,strokes,source){
  const hit=firstHit(a,b,strokes,source);
  return !!hit&&hit.t>1e-7&&hit.t<1-1e-7;
}
export function moveAlongInk(e,dt,strokes){
  const contacts=new Set();let remaining=dt;
  // Swept intersections prevent tunnelling even at high speed. Keep each
  // packet's energy; alternate head-on packets between the two tangent sides.
  for(let i=0;i<4&&remaining>1e-8;i++){
    const speed=Math.hypot(e.vx,e.vy);if(!speed)break;
    const end={x:e.x+e.vx*remaining,y:e.y+e.vy*remaining},hit=firstHit(e,end,strokes,e.source);
    if(!hit){e.x=end.x;e.y=end.y;break;}
    contacts.add(hit.seg);
    const t=Math.max(0,hit.t-1e-5/(speed*remaining));
    e.x+=e.vx*remaining*t;e.y+=e.vy*remaining*t;remaining*=1-hit.t;
    const len=Math.hypot(hit.sx,hit.sy),flip=hit.sx<0||(hit.sx===0&&hit.sy<0)?-1:1;
    const tx=hit.sx/len*flip,ty=hit.sy/len*flip,dot=e.vx*tx+e.vy*ty;
    const direction=Math.abs(dot)>1e-6?Math.sign(dot):(e.id%2?-1:1);
    e.vx=tx*speed*direction;e.vy=ty*speed*direction;e.angle=Math.atan2(e.vy,e.vx);
  }
  return contacts;
}

// Rebuilt per simulation step: no stale geometry after moves, erasing or repairs.
// Candidate order matches the original scan, including ties at shared endpoints.
export function createInkIndex(strokes){
  const size=2,cells=new Map(),entries=[],bySegment=new Map();
  for(const stroke of strokes)for(const seg of stroke.segments){
    const padding=1e-9*(1+Math.max(Math.abs(seg.b.x-seg.a.x),Math.abs(seg.b.y-seg.a.y)));
    const entry={stroke,seg,order:entries.length,minX:Math.min(seg.a.x,seg.b.x)-padding,maxX:Math.max(seg.a.x,seg.b.x)+padding,minY:Math.min(seg.a.y,seg.b.y)-padding,maxY:Math.max(seg.a.y,seg.b.y)+padding};
    entries.push(entry);bySegment.set(seg,entry);
    for(let x=Math.floor((entry.minX-1e-9)/size);x<=Math.floor((entry.maxX+1e-9)/size);x++)for(let y=Math.floor((entry.minY-1e-9)/size);y<=Math.floor((entry.maxY+1e-9)/size);y++){
      const key=`${x},${y}`;let bucket=cells.get(key);if(!bucket)cells.set(key,bucket=[]);bucket.push(entry);
    }
  }
  function box(minX,minY,maxX,maxY,contacts){
    const found=new Set(),left=Math.floor((minX-1e-9)/size),right=Math.floor((maxX+1e-9)/size),top=Math.floor((minY-1e-9)/size),bottom=Math.floor((maxY+1e-9)/size);
    const accepts=e=>e.maxX>=minX-1e-9&&e.minX<=maxX+1e-9&&e.maxY>=minY-1e-9&&e.minY<=maxY+1e-9;
    if((right-left+1)*(bottom-top+1)>cells.size){for(const e of entries)if(accepts(e))found.add(e);}
    else for(let x=left;x<=right;x++)for(let y=top;y<=bottom;y++)for(const e of cells.get(`${x},${y}`)||[])if(accepts(e))found.add(e);
    for(const seg of contacts||[]){const e=bySegment.get(seg);if(e)found.add(e);}
    const groups=[],groupMap=new Map();
    for(const e of [...found].sort((a,b)=>a.order-b.order)){
      let group=groupMap.get(e.stroke);if(!group){group={sealId:e.stroke.sealId,owner:e.stroke.owner,id:e.stroke.id,segments:[]};groupMap.set(e.stroke,group);groups.push(group);}group.segments.push(e.seg);
    }
    return groups;
  }
  const query=(a,b)=>box(Math.min(a.x,b.x),Math.min(a.y,b.y),Math.max(a.x,b.x),Math.max(a.y,b.y));
  return {query,near:(p,r,contacts)=>box(p.x-r,p.y-r,p.x+r,p.y+r,contacts),
    withoutSources:(a,b)=>({query:(from,to)=>query(from,to).filter(st=>st.sealId!==a&&st.sealId!==b)})};
}
