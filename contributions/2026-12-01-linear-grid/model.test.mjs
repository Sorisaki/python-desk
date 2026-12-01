import test from "node:test";
import "./model.js";
function registerTests(test, model) {
  const {transform,frame,screen}=model;
  const equal=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw new Error("Expected "+JSON.stringify(b)+"; got "+JSON.stringify(a));};
  const check=(condition,message)=>{if(!condition)throw new Error(message);};
  const throws=f=>{let hit=false;try{f();}catch(e){hit=e instanceof RangeError;}check(hit,"Expected RangeError");};
  const cases=[
    ["identity",[[1,0],[0,1]],[2,-1],[2,-1]],
    ["scale",[[2,0],[0,-1]],[-2,1],[-4,-1]],
    ["reflection",[[1,0],[0,-1]],[1,2],[1,-2]],
    ["shear",[[1,1],[0,1]],[1,2],[3,2]],
    ["rotation",[[0,-1],[1,0]],[2,-1],[1,2]],
    ["collapse",[[1,2],[1,2]],[2,-1],[0,0]],
    ["zero",[[0,0],[0,0]],[2,2],[0,0]],
    ["boundary",[[2,-2],[-2,2]],[-2,2],[-8,8]],
    ["column trap",[[2,-1],[1,0]],[1,2],[0,1]]
  ];
  for(const [name,A,v,want] of cases)test("reference: "+name,()=>equal(transform(A,v),want));
  test("invalid inputs are rejected",()=>{
    for(const [A,v] of [[[[1,0]], [1,1]], [[[1],[0,1]],[1,1]], [[[1,0],[0,1]],[1,3]], [[[1,0],[0,1]],[1,NaN]], [[[1,0],[0,1]],[1,0.5]], [[[1,0],[0,1]],["1",0]], [[[1,0],[0,Infinity]],[0,0]], [[[1,0],[0,1]],Array(2)]])throws(()=>transform(A,v));
  });
  test("hand-checked transformed grid, columns and contributions",()=>{
    const f=frame([[1,1],[0,1]],[1,2]);
    equal(f.first,[1,0]);equal(f.second,[1,1]);equal(f.result,[3,2]);equal(f.scaledFirst,[1,0]);equal(f.scaledSecond,[2,2]);
    equal(f.segments[0],{source:[[-2,-2],[-2,2]],image:[[-4,-2],[0,2]]});
    equal(f.segments[5],{source:[[-2,0],[2,0]],image:[[-2,0],[2,0]]});
    equal(f.segments.length,10);
    const collapsed=frame([[1,0],[0,0]],[0,2]);equal(collapsed.segments[0].image,[[-2,0],[-2,0]]);
  });
  test("screen convention: upward y, common scale and origin",()=>{
    equal(screen([0,0],3),[180,180]);equal(screen([1,2],3),[230,80]);equal(screen([-2,-1],3),[80,230]);
  });
  test("exhaustive bounded integer contract against repeated unit steps",()=>{
    const ints=[-2,-1,0,1,2];let count=0;
    // Separate oracle: walk along the two column directions one integer step at a time.
    function walk(A,[x,y]){
      let p=[0,0];
      for(const [n,col] of [[x,[A[0][0],A[1][0]]],[y,[A[0][1],A[1][1]]]])for(let i=0;i<Math.abs(n);i++)p=[p[0]+Math.sign(n)*col[0],p[1]+Math.sign(n)*col[1]];
      return p;
    }
    for(const a of ints)for(const b of ints)for(const c of ints)for(const d of ints){
      const A=[[a,b],[c,d]], f=frame(A,[0,0]);
      equal(f.first,[a,c]);equal(f.second,[b,d]);equal(f.result,[0,0]);
      for(const segment of f.segments)for(let i=0;i<2;i++){
        equal(segment.image[i],walk(A,segment.source[i]));
        const pos=screen(segment.image[i],f.extent);check(pos.every(x=>x>=30&&x<=330),"Grid endpoint outside plot");
      }
      for(const x of ints)for(const y of ints){equal(transform(A,[x,y]),walk(A,[x,y])); count++;}
    }
    equal(count,15625);
  });
  test("reference cases kill transpose, sign and missing-column mutants",()=>{
    const mutants=[
      (A,[x,y])=>[A[0][0]*x+A[1][0]*y,A[0][1]*x+A[1][1]*y],
      (A,[x,y])=>[A[0][0]*x+A[0][1]*y,-(A[1][0]*x+A[1][1]*y)],
      (A,[x])=>[A[0][0]*x,A[1][0]*x]
    ];
    for(const mutant of mutants)check(cases.some(([,A,v,want])=>JSON.stringify(mutant(A,v))!==JSON.stringify(want)),"Mutant survived");
  });
}
registerTests(test, globalThis.LinearGrid);
