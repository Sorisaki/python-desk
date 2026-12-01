"use strict";
// Bounded integer model; no DOM, storage, or dependencies.
function createModel(){
  const range = n => Number.isInteger(n) && n >= -2 && n <= 2;
  const pair = v => Array.isArray(v) && v.length === 2 && v.every(range) && range(v[0]) && range(v[1]);
  const clean = n => n === 0 ? 0 : n;
  function transform(A, v) {
    if (!Array.isArray(A) || A.length !== 2 || !pair(A[0]) || !pair(A[1]) || !pair(v)) throw new RangeError("Expected a 2-by-2 matrix and pair of integers in [-2,2].");
    return [clean(A[0][0]*v[0]+A[0][1]*v[1]),clean(A[1][0]*v[0]+A[1][1]*v[1])];
  }
  function frame(A,v) {
    const result=transform(A,v), first=transform(A,[1,0]), second=transform(A,[0,1]);
    const segments=[];
    for(let k=-2;k<=2;k++){
      for(const [start,end] of [[[k,-2],[k,2]],[[-2,k],[2,k]]]){
        segments.push({source:[start,end],image:[transform(A,start),transform(A,end)]});
      }
    }
    // Both panels share a symmetric viewport, derived from the entire source patch, never from the hidden result.
    const extent=Math.max(3, 2*(Math.abs(first[0])+Math.abs(second[0]))+0.8, 2*(Math.abs(first[1])+Math.abs(second[1]))+0.8);
    const scaledFirst=first.map(n=>clean(n*v[0])),scaledSecond=second.map(n=>clean(n*v[1]));
    return {first,second,result,segments,extent,scaledFirst,scaledSecond};
  }
  function screen(point,extent){
    const scale=150/extent;
    return [180+point[0]*scale,180-point[1]*scale];
  }
  return Object.freeze({transform,frame,screen});
}
globalThis.LinearGrid = createModel();
