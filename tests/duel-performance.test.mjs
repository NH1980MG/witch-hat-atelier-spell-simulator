import test from 'node:test';
import assert from 'node:assert/strict';
import * as barriers from '../duel/ink-duel-barriers.mjs';
import {makeStroke} from '../duel/ink-duel-strokes.mjs';
function ink(){return [makeStroke(1,0,[{x:0,y:-3},{x:0,y:3}]),makeStroke(2,1,[{x:2,y:-3},{x:2,y:3}],1,9),makeStroke(3,0,[{x:100,y:100},{x:101,y:101}])];}
test('indexed ink preserves ray hits, destroyed segments, source exemptions and moved geometry',()=>{
 const strokes=ink();assert.equal(typeof barriers.createInkIndex,'function');
 for(let turn=0;turn<3;turn++){
  const index=barriers.createInkIndex(strokes);
  for(const source of [null,9])for(let y=-4;y<=4;y+=.25){const a={x:-3,y},b={x:4,y:y+.12};assert.equal(barriers.inkBlocks(a,b,index,source),barriers.inkBlocks(a,b,strokes,source));const base={id:3,x:-3,y,vx:35,vy:.2,source},aEffect={...base},bEffect={...base};const hitA=barriers.moveAlongInk(aEffect,.2,strokes),hitB=barriers.moveAlongInk(bEffect,.2,index);assert.deepEqual(bEffect,aEffect);assert.deepEqual([...hitB],[...hitA]);}
  if(turn===0)for(const seg of strokes[0].segments)seg.hp=0;
  if(turn===1)for(const seg of strokes[1].segments){seg.a.x+=3;seg.b.x+=3;}
 }
});
test('spatial lookup handles crossing cell borders, zero-length rays and long segments',()=>{
 assert.equal(typeof barriers.createInkIndex,'function');const strokes=[{id:1,segments:[{a:{x:-10,y:2},b:{x:10,y:2},hp:50}]}];const index=barriers.createInkIndex(strokes);
 for(const x of [-10-1e-8,-10,-2,0,2,10,10+1e-8])for(const [a,b]of [[{x,y:-3},{x,y:5}],[{x,y:2},{x,y:2}]])assert.equal(barriers.inkBlocks(a,b,index,null),barriers.inkBlocks(a,b,strokes,null));
});
test('particle quality scales real emission independently of frame rate',async()=>{
 const {particleEmission}=await import('../duel/ink-duel-render-budget.mjs');
 for(const fps of [30,60,120])for(const quality of [1,.5,.25])for(const fade of [1,.1,.01]){let credit=0,total=0;for(let i=0;i<fps*2;i++){const next=particleEmission(credit,1/fps,95*quality*fade);credit=next.credit;total+=next.count;}assert.ok(Math.abs(total-190*quality*fade)<=1,`${fps}Hz quality ${quality}, fade ${fade}: ${total}`);}
});
test('repetition still repairs destroyed ink through the spatial index',async()=>{
 const {createMatch,command,stepMatch}=await import('../duel/ink-duel-engine.mjs');const {compileDuelRecipe}=await import('../duel/ink-duel-catalog.mjs');const s=createMatch({ai:false}),recipe=compileDuelRecipe({sigil:'Repetition',signs:[]});
 const st=makeStroke(99,0,[{x:100,y:100},{x:100.1,y:100}]);for(const seg of st.segments){seg.hp=0;seg.lastHit=-10;}s.strokes.push(st);
 s.effects.push({id:100,source:101,owner:0,x:100,y:100,px:100,py:100,vx:0,vy:0,angle:0,radius:2,life:2,age:0,travel:0,power:1,recipe,color:recipe.color});command(s,{type:'start'});stepMatch(s,.05);assert.ok(st.segments[0].hp>0);
});
test('indexed reactions and equal-distance corner hits preserve original ordering',async()=>{
 const {reactEffects}=await import('../duel/ink-duel-reactions.mjs');const {compileDuelRecipe}=await import('../duel/ink-duel-catalog.mjs');const {ringPoints}=await import('../duel/ink-duel-strokes.mjs');
 for(const shield of [false,true]){const s={events:[],time:1,strokes:[makeStroke(1,0,ringPoints(10,10),1,10)],effects:[['Guidage',10,10],['Fumee',11,11]].map(([sigil,x,source],i)=>({id:i,source,x,y:10,angle:0,owner:0,vx:0,vy:0,radius:2,life:1,power:1,recipe:compileDuelRecipe({sigil,signs:[]})}))};if(shield)s.strokes.push(makeStroke(2,0,[{x:10.5,y:9},{x:10.5,y:11}]));const copy=structuredClone(s);reactEffects(s,.05);reactEffects(copy,.05,barriers.createInkIndex(copy.strokes));assert.deepEqual(copy,s);}
 const strokes=[makeStroke(1,0,[{x:0,y:0},{x:0,y:2}]),makeStroke(2,1,[{x:0,y:0},{x:2,y:0}])];const a={id:3,x:-1,y:-1,vx:2,vy:2},b={...a};const raw=barriers.moveAlongInk(a,1,strokes),indexed=barriers.moveAlongInk(b,1,barriers.createInkIndex(strokes));assert.deepEqual(b,a);assert.deepEqual([...indexed],[...raw]);
});
