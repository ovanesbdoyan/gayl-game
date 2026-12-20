// Studio • opt in with ?perf=1. Never persist masks or transmit measurements.
if(new URLSearchParams(location.search).get('perf')==='1'){
 const el=document.createElement('details')
 el.id='gaylPerf'
 el.style.cssText='position:fixed;bottom:7px;left:50%;transform:translateX(-50%);padding:6px 12px;background:#101e20ed;color:#fff2cd;font:12px monospace;border-radius:9px;z-index:2147483647;max-height:75vh;overflow:auto;width:min(350px,85vw)'
 el.innerHTML='<summary style="cursor:pointer">Performance · запуск</summary><pre></pre>Временно скрыть<br>'+['Тени','Обновление отражения','Деревья','Поляны'].map((x,i)=>'<label><input type=checkbox value="'+(1<<i)+'">'+x+'</label> ').join('')+'<p><button>JSON ↓</button> <button>Сброс</button></p>'
 if(document.body)document.body.append(el)
 else addEventListener('DOMContentLoaded',()=>document.body.append(el))
 let last=0,frames=[],rows=[]
 const reset=()=>{last=0;frames=[]}
 document.addEventListener('visibilitychange',reset)
 el.onchange=()=>{api.mask=[...el.querySelectorAll(':checked')].reduce((m,b)=>m|Number(b.value),0);reset()}
 el.querySelector('button').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify({path:location.pathname,rows})],{type:'application/json'}))
  a.download='GAYL-performance.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 el.querySelectorAll('button')[1].onclick=()=>{el.querySelectorAll('input').forEach(b=>b.checked=false);el.onchange();rows=[]}
 const avg=a=>a.reduce((x,y)=>x+y,0)/a.length
 const fmt=n=>Number(n.toFixed(2))
 const api=window.gaylPerformance={mask:0,frame(physics,process){
  if(document.hidden)return
  const now=performance.now()
  if(last)frames.push([now-last,physics,process])
  last=now
  if(frames.length>1800)frames.shift()
 },sample(json){
  if(!frames.length)return
  const a=frames.map(f=>f[0]).sort((x,y)=>x-y),n=a.length
  const row={ms:Math.round(last),mask:api.mask,n,FPS:fmt(1000/avg(a)),Frame:fmt(avg(a)),P95:fmt(a[Math.ceil(.95*n)-1]),P99:fmt(a[Math.ceil(.99*n)-1]),Low1:n>=100?fmt(1000/avg(a.slice(-Math.ceil(n*.01)))):null,
   'Physics script ms':fmt(avg(frames.map(f=>f[1]))),'Process script ms':fmt(avg(frames.map(f=>f[2]))),...JSON.parse(json),'JS MiB':performance.memory?fmt(performance.memory.usedJSHeapSize/1048576):null}
  rows.push(row);if(rows.length>1800)rows.shift()
  el.firstChild.textContent='Performance · '+row.FPS+' FPS · '+row.Frame+' ms'+(api.mask?' ⚠ '+api.mask:'')
  if(el.open)el.querySelector('pre').textContent=Object.entries(row).map(([k,v])=>k.padEnd(20)+(v??'—')).join('\n')+'\nGPU / VRAM / Nav     —'
 }}
}
