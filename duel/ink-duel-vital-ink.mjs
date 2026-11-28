// player.hp is the single, serializable reserve used for life and every ink cost.
export function finishIfInkEmpty(s){
  if(s.phase==='ended')return true;
  if(!s.players.some(p=>p.hp<=0))return false;
  for(const p of s.players)p.hp=Math.max(0,p.hp);
  s.phase='ended';
  s.winner=s.players[0].hp<=0?(s.players[1].hp<=0?'draw':1):0;
  return true;
}
