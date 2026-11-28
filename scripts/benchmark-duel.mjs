import {performanceMatch} from '../tests/duel-performance-scenarios.mjs';
import {stepMatch} from '../duel/ink-duel-engine.mjs';
for(const detailed of [false,true]){
  const s=performanceMatch(detailed),samples=[];
  for(let i=0;i<180;i++){const start=performance.now();stepMatch(s);samples.push(performance.now()-start);}
  samples.sort((a,b)=>a-b);
  console.log(JSON.stringify({scenario:detailed?'detailed-ink':'normal',segments:s.strokes.reduce((n,st)=>n+st.segments.length,0),effects:s.effects.length,medianMs:samples[90],p95Ms:samples[171]}));
}
