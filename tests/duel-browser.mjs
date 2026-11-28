import {createMatch,stepMatch,advanceMatch,command} from '../duel/ink-duel-engine.mjs';
import {compileDuelRecipe} from '../duel/ink-duel-catalog.mjs';
import {DuelRenderer} from '../duel/ink-duel-renderer.mjs';
const result=document.querySelector('#result');
window.addEventListener('error',e=>result.textContent='ERREUR : '+e.message);
let s;
const view=new DuelRenderer(document.querySelector('#arena'));
function packet(sigil,power){const recipe=compileDuelRecipe({sigil,signs:[]});const e={id:s.nextId++,owner:0,source:-s.nextId,x:24,y:14,px:24,py:14,angle:0,vx:0,vy:0,radius:2,life:10,age:0,travel:0,recipe,power,color:recipe.color};s.effects.push(e);return e;}
function reset(){s=createMatch({ai:false});command(s,{type:'start'});}
document.querySelector('#fire').onclick=()=>{reset();const f=packet('Feu',.1);packet('Eau',2);stepMatch(s,.05);result.textContent=`${f.life===0?'PASS':'FAIL'} — Feu éteint avant dégâts ; vapeur visible ; ${s.effects.length} effet restant.`;};
document.querySelector('#wind').onclick=()=>{reset();const f=packet('Fumee',1);packet('Vent',1);stepMatch(s,.05);result.textContent=`${f.vx>0&&f.power<1?'PASS':'FAIL'} — Fumée alliée déplacée : vitesse ${f.vx.toFixed(2)}, puissance ${f.power.toFixed(2)}.`;};
document.querySelector('#bot').onclick=()=>{s=createMatch();advanceMatch(s,90);result.textContent=`${s.players[0].hp<300&&s.players[1].hp>0?'PASS':'FAIL'} — 90 secondes simulées : PV joueur ${s.players[0].hp.toFixed(1)}, bot ${s.players[1].hp.toFixed(1)} ; ${s.seals.length} cercles, ${s.strokes.length} traits.`;};
reset();result.textContent='Prêt — moteur et rendu Three.js chargés.';
let last=performance.now();function frame(now){view.update(s,Math.min(.05,(now-last)/1000),now/1000);last=now;requestAnimationFrame(frame);}requestAnimationFrame(frame);
