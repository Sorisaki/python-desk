# Synthetic query baseline

**Verified.** From the app folder in PowerShell, an in-memory projection using 8 extra courses × 30 units × 5 blocks produced `nodes=25 count=1200 returned=14 median_ms=0.62 p95_ms=0.86` (Node v24.22.3, one local run, 20 warm-ups, 100 measured calls). This measures graph construction plus one all-match query, never learner records, network, HTML or rendering. Prior Forum timing used a similar workload. **Inferred.** R06 standardizes the following workload with paired local runs and an investigation budget.

```powershell
@'
import { atlasGraph, atlasSearch, roadmapCourses } from './public/roadmap-graph.mjs'
import { makeCourse } from './public/course.mjs'
const courses=roadmapCourses()
for(let c=0;c<8;c++){
 const units=[], chapters=[]
 for(let u=0;u<30;u++){
  const id='fixture-'+c+'-'+u
  chapters.push({id,version:1,title:'Fixture chapter',blocks:Array.from({length:5},(_,b)=>({id:id+'-'+b,objective:'measuredlesson '+b}))})
  units.push({id:id+'-unit',title:'Fixture unit',members:[id]})
 }
 courses.push({id:'fixture-'+c,title:'Fixture '+c,path:'/fixture-'+c,course:makeCourse(chapters,units),units})
}
const run=()=>{const graph=atlasGraph(courses),r=atlasSearch(graph,courses,'measuredlesson');if(graph.nodes.length!==25||r.count!==1200||r.matches.length!==14)throw Error('wrong workload')}
for(let n=0;n<20;n++)run()
let times=[];for(let n=0;n<100;n++){const start=performance.now();run();times.push(performance.now()-start)}
times.sort((a,b)=>a-b);console.log('nodes=25 count=1200 returned=14 median_ms='+times[49].toFixed(2)+' p95_ms='+times[94].toFixed(2))
'@ | .\windows\node.exe --input-type=module
```

**Unknown.** Browser mount/interaction p95 at scale, slowdown from localStorage history, low-end device latency and physical touch frame pacing. Use S4 to measure the browser separately before introducing a cache.
