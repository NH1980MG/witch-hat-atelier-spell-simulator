import {performanceMatch} from './duel-performance-scenarios.mjs?v=2';
import {stepMatch} from '../duel/ink-duel-engine.mjs?v=performance-6';
import {DuelRenderer} from '../duel/ink-duel-renderer.mjs?v=performance-6';
import {createDuelPhysics} from '../duel/ink-duel-world.mjs';
const output=document.querySelector('#metrics'),view=new DuelRenderer(document.querySelector('#arena'));
const physics=await createDuelPhysics();
let s,samples=[],paper=[],gpu=[],ticks=0,last=performance.now(),kind;
const draw=view.drawPaper.bind(view);view.drawPaper=s=>{const start=performance.now();draw(s);paper.push(performance.now()-start);};
const render=view.renderer.render.bind(view.renderer);view.renderer.render=(...args)=>{const start=performance.now();render(...args);gpu.push(performance.now()-start);};
function reset(detailed){s=performanceMatch(detailed);samples=[];paper=[];gpu=[];ticks=0;kind=detailed?'Traits détaillés':'Combat normal';}
document.querySelector('#normal').onclick=()=>reset(false);document.querySelector('#detailed').onclick=()=>reset(true);
const p95=list=>[...list].sort((a,b)=>a-b)[Math.floor(list.length*.95)]?.toFixed(2)||'0';
function frame(now){const start=performance.now();stepMatch(s,1/60,physics);const simulation=performance.now()-start;view.update(s,1/60);samples.push({simulation,total:performance.now()-start,frame:now-last});last=now;ticks++;
 if(ticks%60===0){output.textContent=`${kind} — ${ticks} images\nSimulation p95 : ${p95(samples.map(x=>x.simulation))} ms\nPapier p95 : ${p95(paper)} ms\nSoumission WebGL p95 : ${p95(gpu)} ms\nTotal CPU p95 : ${p95(samples.map(x=>x.total))} ms\nIntervalle images p95 : ${p95(samples.map(x=>x.frame))} ms\n${view.particles.length} particules ; ${s.strokes.reduce((n,st)=>n+st.segments.length,0)} segments`;}if(samples.length>600){samples.shift();paper=paper.slice(-200);gpu=gpu.slice(-600);}requestAnimationFrame(frame);}
reset(false);requestAnimationFrame(frame);
