import {createMatch,command,advanceMatch} from '../duel/ink-duel-engine.mjs?v=performance-6';
import {makeStroke} from '../duel/ink-duel-strokes.mjs';
export function performanceMatch(detailed=false){
  const s=createMatch({ai:false});
  for(const [x,y,sigil] of [[25,14,'Feu'],[23,17,'Vent'],[24,11,'Eau']]){
    const r=command(s,{type:'place',owner:1,x,y,recipe:{sigil,signs:['Colonne','Projection']}});
    if(!r.ok)throw Error(r.message);
  }
  command(s,{type:'start'});for(const seal of s.seals)command(s,{type:'activate',owner:1,id:seal.id});
  advanceMatch(s,2);
  if(detailed)for(let i=0;i<24;i++){
    const x=16+(i%8)*1.5,y=8+Math.floor(i/8)*6;
    const points=Array.from({length:401},(_,j)=>({x:x+j/400,y:y+Math.sin(j*.03)*.3}));
    s.strokes.push(makeStroke(s.nextId++,i%2,points));
  }
  return s;
}
