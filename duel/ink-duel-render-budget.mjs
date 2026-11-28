// Keep fractional emissions so low quality / faded effects do not round up
// to at least one new particle per effect on every display frame.
export function particleEmission(credit,dt,rate){
  const total=credit+Math.max(0,dt)*Math.max(0,rate),count=Math.floor(total+1e-9);
  return {count,credit:Math.max(0,total-count)};
}
