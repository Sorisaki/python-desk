"use strict";
(() => {
  const {frame,screen}=globalThis.LinearGrid;
  const by=id=>document.getElementById(id);
  const ids=["a","b","c","d","x","y"];
  const svgNS="http://www.w3.org/2000/svg";
  const fmt=p=>"("+p.join(", ")+")";
  const presets={identity:[1,0,0,1],shear:[1,1,0,1],rotation:[0,-1,1,0],reflection:[1,0,0,-1],collapse:[1,0,0,0]};
  let revealed=false;
  const put=(id,text)=>{by(id).textContent=text;};
  function element(svg,tag,attributes,content){
    const e=document.createElementNS(svgNS,tag);
    for(const [k,v] of Object.entries(attributes))e.setAttribute(k,String(v));
    if(content!==undefined)e.textContent=content;
    svg.append(e);return e;
  }
  function line(svg,p,q,cls){
    element(svg,"line",{x1:p[0],y1:p[1],x2:q[0],y2:q[1],class:cls});
  }
  function arrow(svg,p,q,cls){
    const dx=q[0]-p[0],dy=q[1]-p[1],len=Math.hypot(dx,dy);
    if(!len){element(svg,"circle",{cx:p[0],cy:p[1],r:5,class:cls+" zero"});return;}
    line(svg,p,q,"arrow "+cls);
    const h=Math.min(11,len*.55), w=h*.48, ux=dx/len,uy=dy/len;
    const back=[q[0]-h*ux,q[1]-h*uy];
    const left=[back[0]-w*uy,back[1]+w*ux],right=[back[0]+w*uy,back[1]-w*ux];
    element(svg,"polygon",{points:[q,left,right].map(p=>p.join(",")).join(" "),class:cls+" head"});
  }
  function draw(svg,f,input,v,show){
    svg.replaceChildren();
    const to=p=>screen(p,f.extent),o=to([0,0]);
    line(svg,[30,180],[330,180],"axis");line(svg,[180,30],[180,330],"axis");
    const tickStep=f.extent>5?2:1;
    for(let k=tickStep;k<=Math.floor(f.extent);k+=tickStep)for(const n of [-k,k]){
      const xp=to([n,0]),yp=to([0,n]);
      line(svg,[xp[0],176],[xp[0],184],"axis");line(svg,[176,yp[1]],[184,yp[1]],"axis");
      element(svg,"text",{x:xp[0],y:196,"text-anchor":"middle",class:"tick"},n);
      element(svg,"text",{x:171,y:yp[1]+3,"text-anchor":"end",class:"tick"},n);
    }
    element(svg,"text",{x:338,y:184,class:"tick"},"x");element(svg,"text",{x:184,y:22,class:"tick"},"y");
    for(const seg of f.segments){
      const [p,q]=(input?seg.source:seg.image).map(to);
      if(p[0]===q[0]&&p[1]===q[1])element(svg,"circle",{cx:p[0],cy:p[1],r:2,class:"gridpoint"});
      else line(svg,p,q,"gridline");
    }
    element(svg,"circle",{cx:o[0],cy:o[1],r:2.5,class:"origin"});
    if(input||show)arrow(svg,o,to(input?v:f.result),"vector");
    // Draw basis arrows on top. Coincident arrows can overlap; the text identifies both.
    arrow(svg,o,to(input?[1,0]:f.first),"first");arrow(svg,o,to(input?[0,1]:f.second),"second");
  }
  function state(){
    const [a,b,c,d,x,y]=ids.map(id=>Number(by(id).value));return {A:[[a,b],[c,d]],v:[x,y]};
  }
  function render(){
    const {A,v}=state(),f=frame(A,v);
    ids.forEach(id=>{put(id+"-value",by(id).value);if("abcd".includes(id))put("m-"+id,by(id).value);});
    put("basis-text","Matrix rows: "+fmt(A[0])+", "+fmt(A[1])+". Ae₁ = "+fmt(f.first)+"; Ae₂ = "+fmt(f.second)+".");
    put("source-text","e₁ = (1, 0); e₂ = (0, 1); v = "+fmt(v)+".");
    put("image-text","Ae₁ = "+fmt(f.first)+"; Ae₂ = "+fmt(f.second)+"; "+(revealed?"Av = "+fmt(f.result)+".":"Av not yet revealed."));
    put("scale-text","Same coordinate scale in both panels. Only the source patch −2 ≤ x, y ≤ 2 is drawn, not the entire plane.");
    draw(by("source"),f,true,v,true);draw(by("image"),f,false,v,revealed);
    by("answer").hidden=!revealed;
    if(revealed){
      const p=[Number(by("px").value),Number(by("py").value)];
      put("calculation","A"+fmt(v)+" = "+v[0]+" × "+fmt(f.first)+" + "+v[1]+" × "+fmt(f.second)+" = "+fmt(f.scaledFirst)+" + "+fmt(f.scaledSecond)+" = "+fmt(f.result)+".");
      put("comparison","Your prediction: "+fmt(p)+". Actual image: "+fmt(f.result)+". "+(p.every((n,i)=>n===f.result[i])?"The coordinates agree.":"Compare the two contributions with your prediction."));
    }else{put("calculation","");put("comparison","");}
  }
  function invalidate(clearPrediction){
    const wasRevealed=revealed;revealed=false;
    if(clearPrediction){by("px").value="";by("py").value="";}
    put("status",wasRevealed?"Rule, vector or prediction changed. Predict again before revealing.":"");
    render();
  }
  ids.forEach(id=>by(id).addEventListener("input",()=>invalidate(true)));
  ["px","py"].forEach(id=>by(id).addEventListener("input",()=>invalidate(false)));
  document.querySelectorAll("[data-preset]").forEach(button=>button.addEventListener("click",()=>{
    ["a","b","c","d"].forEach((id,i)=>{by(id).value=presets[button.dataset.preset][i];});
    invalidate(true);
  }));
  by("reveal").addEventListener("click",()=>{
    for(const id of ["px","py"])if(!by(id).reportValidity())return;
    revealed=true;render();const {A,v}=state();
    put("status","Image revealed: "+fmt(frame(A,v).result)+". Column calculation follows.");
  });
  render();
})();
