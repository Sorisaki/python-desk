# Repeat the geometry measurement

**Verified method.** Run on a disposable full-map view, default fit, all pathways and all content, no explicit selection. The [recorded sample](geometry.md) uses 1366 × 768. Read the DOM without changing it. This recipe works on the rendered path data. A path crossing counts once at its centreline irrespective of dash gaps or paint order. The region is an editorial measurement window, not an app field.

**Inferred review procedure.** In browser DevTools on the map (or in a permitted read-only browser inspection), run this expression. Compare counts and the actual pairs. SVG screen transformation is uniform at the two desktop fits. Do not compare after panning or with a cropped camera. PDF/image pixels and viewBox units are different.

```js
(() => {
  const svg = document.querySelector('.atlas-svg')
  const m = svg.getScreenCTM()
  const labels = [...svg.querySelectorAll('.atlas-node-label,.atlas-region-label text')]
    .map(el => ({ name: el.textContent, box: el.getBoundingClientRect() }))
  const paths = [...svg.querySelectorAll('.atlas-edge')].map(el => {
    const [a,b,c,d,e,f] = el.getAttribute('d').match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi).map(Number)
    const points = Array.from({length:129}, (_,i) => {
      const t=i/128, h=1-t
      return [h*h*a+2*h*t*c+t*t*e,h*h*b+2*h*t*d+t*t*f]
    })
    return { ends:[el.dataset.from,el.dataset.to], points }
  })
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]], cross=(a,b)=>a[0]*b[1]-a[1]*b[0]
  const crossings=[], contacts=[], overlaps=[]
  for (const [i,p] of paths.entries()) {
    for (const q of paths.slice(0,i)) {
      if (q.ends.some(x=>p.ends.includes(x))) continue
      for (let j=1;j<129;j++) for (let k=1;k<129;k++) {
        const a=p.points[j-1], b=q.points[k-1], u=sub(p.points[j],a), v=sub(q.points[k],b)
        const den=cross(u,v), w=sub(b,a)
        if (!den) continue
        const t=cross(w,v)/den, z=cross(w,u)/den
        if (t>0 && t<=1 && z>0 && z<=1) crossings.push([p.ends,q.ends,a[0]+t*u[0],a[1]+t*u[1]])
      }
    }
    for (const {name,box} of labels) if (p.points.some(([x,y])=>{
      const pt=new DOMPoint(x,y).matrixTransform(m)
      return pt.x>=box.left && pt.x<=box.right && pt.y>=box.top && pt.y<=box.bottom
    })) contacts.push([p.ends,name])
  }
  for (const [i,a] of labels.entries()) for (const b of labels.slice(0,i)) {
    if (Math.min(a.box.right,b.box.right)>Math.max(a.box.left,b.box.left) &&
        Math.min(a.box.bottom,b.box.bottom)>Math.max(a.box.top,b.box.top)) overlaps.push([a.name,b.name])
  }
  return {scale:m.a,crossings,central:crossings.filter(([, ,x,y])=>x>=530&&x<=875&&y>=250&&y<=550),contacts,overlaps}
})()
```

**Verified limitation.** 128 equal parameter intervals approximate each quadratic. Endpoint-sharing pairs are excluded from crossing counts. Contact uses sampled points in inclusive whole-text rectangles, includes incident edges and multiline whitespace, and can miss very short contacts. Label overlap requires positive area. The stored measurement used an equivalent screen/viewBox coordinate conversion; identical fonts and viewport matter. No conclusion about actual reader confusion follows from a count alone.
