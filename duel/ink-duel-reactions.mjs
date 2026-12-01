import {inkBlocks} from './ink-duel-barriers.mjs?v=reactions-7';
const has=(e,op)=>e.recipe.ops.includes(op);
const wind=e=>['wind','whorling-wind','guidance'].includes(e.recipe.family)||['pull','push','gather'].some(op=>has(e,op));
const cooling=e=>e.recipe.family==='water'&&!e.recipe.solid||has(e,'cool');
const flame=e=>['fire','unburning-fire'].includes(e.recipe.family);
// Only matter and air drift with wind or cold; light, stasis and other meta fields stay put.
const FLUIDS=new Set(['fire','unburning-fire','water','wind','whorling-wind','air','smoke']);
const fluid=e=>FLUIDS.has(e.recipe.family)&&!e.recipe.solid;
const affects=(a,b)=>(wind(a)||has(a,'cool'))&&fluid(b)||cooling(a)&&flame(b)||a.recipe.family==='time-stop'&&b.recipe.family!=='time-stop'||a.recipe.family==='smoke'&&b.recipe.family==='light';
function weaken(e,amount){
  e.basePower=Math.max(0,(e.basePower??e.power)-amount);
  e.power=Math.max(0,e.basePower*(e.fade??1));
  if(e.power<.005)e.life=0;
}
// One stable pair pass before damage. No team exemptions: friendly effects react too.
export function reactEffects(s,dt,ink=s.strokes){
  const live=s.effects.filter(e=>e.life>0).sort((a,b)=>a.id-b.id);
  for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){
    const a=live[i],b=live[j];
    if(a.life<=0||b.life<=0||Math.hypot(a.x-b.x,a.y-b.y)>=a.radius+b.radius)continue;
    if(!affects(a,b)&&!affects(b,a))continue;
    const barriers=ink.withoutSources?ink.withoutSources(a.source,b.source):ink.filter(st=>st.sealId!==a.source&&st.sealId!==b.source);
    if(inkBlocks(a,b,barriers,null))continue;
    for(const [field,other] of [[a,b],[b,a]]){
      const family=field.recipe.family;
      if(family==='time-stop'&&other.recipe.family!=='time-stop'&&(other.immuneUntil??0)<=s.time){other.stoppedUntil=s.time+1.5;other.immuneUntil=s.time+9.5;}
      if(other.stoppedUntil>s.time||field.stoppedUntil>s.time)continue;
      if(wind(field)&&fluid(other)){
        const pull=family==='guidance'||has(field,'pull')||has(field,'gather');
        const angle=family==='whorling-wind'?Math.atan2(other.y-field.y,other.x-field.x)+Math.PI/2:pull?Math.atan2(field.y-other.y,field.x-other.x):has(field,'push')?Math.atan2(other.y-field.y,other.x-field.x):field.angle;
        const force=Math.min(3,field.power)*dt*5;
        other.vx+=Math.cos(angle)*force;other.vy+=Math.sin(angle)*force;
        if(other.recipe.family==='smoke')weaken(other,dt*field.power);
      }
      if(has(field,'cool')&&fluid(other)){other.vx*=Math.exp(-dt*3*field.power);other.vy*=Math.exp(-dt*3*field.power);}
      if(cooling(field)&&flame(other)){
        const amount=Math.min(other.basePower??other.power,field.basePower??field.power,dt*8*field.power);
        weaken(other,amount);weaken(field,amount*.5);
        if(!other.reacted){other.reacted=true;s.events.push({type:'steam',x:other.x,y:other.y,color:'#dce7e8',amount:1});}
      }
      if(family==='smoke'&&other.recipe.family==='light')weaken(other,dt*field.power*2);
    }
  }
  if(s.events.length>100)s.events.splice(0,s.events.length-100);
}
