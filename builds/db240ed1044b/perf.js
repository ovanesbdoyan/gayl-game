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
 el.querySelectorAll('button')[1].onclick=()=>{el.querySelectorAll('input[type=checkbox]').forEach(b=>b.checked=false);el.onchange();rows=[]}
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

function mountRagdoll(){
 const api=window.gaylPerformance
 const box=document.createElement('section')
 box.style.cssText="line-height:2.2;border-bottom:1px solid #789;padding:6px 0 10px;white-space:normal"
 box.innerHTML=`<strong>Adaptive Ragdoll & Knockdown</strong><br>
 <select aria-label="Вид">${['Wolf','Mouse','Hare','Fox','Badger','Roe','Buck','Boar'].map(n=>'<option>'+n+'</option>').join('')}</select>
 <select aria-label="Удар"><option value="1">Справа</option><option value="-1">Слева</option><option value="2">Спереди</option><option value="-2">Сзади</option></select><br>
 ${[['Импульс',1,10,4],['Масса ×',.5,2,1],['Демпфирование ×',.5,2,1],['Угол ×',.5,1.2,1]].map(([label,min,max,val])=>'<label>'+label+' <input type="range" step=".1" min="'+min+'" max="'+max+'" value="'+val+'" oninput="this.nextSibling.value=this.value"><output>'+val+'</output></label><br>').join('')}
 <button data-test="impact">Удар</button> <button data-test="drop">Туша</button> <button data-test="grab">Поднять</button> <button data-test="release">Отпустить</button>
 <div style="color:#ffc885"></div><canvas width="300" height="112" style="background:#091517;width:100%"></canvas>`
 const host=document.getElementById('gaylPerf')
 host.insertBefore(box,host.querySelector('pre'))
 if(new URLSearchParams(location.search).has('ragdoll')){
  host.open=true
  host.className='ragdollDock'
  const style=document.createElement('style')
  style.textContent=`
   #gaylPerf.ragdollDock {
    --edge:max(8px,env(safe-area-inset-left));
    left:var(--edge)!important;top:max(8px,env(safe-area-inset-top));bottom:auto!important;
    transform:none!important;box-sizing:border-box;width:min(340px,calc(38vw - var(--edge)))!important;
    max-height:calc(100dvh - 20px - env(safe-area-inset-top) - env(safe-area-inset-bottom))!important;
    padding:0 10px!important;overscroll-behavior:contain;overflow-wrap:anywhere;
    border:1px solid #627671;box-shadow:0 4px 16px #0004;scroll-padding-top:44px
   }
   .ragdollDock summary{position:sticky;top:0;z-index:1;background:#101e20;padding:10px 0;color:#ffd28a;line-height:16px}
   .ragdollDock summary::before{content:"Ragdoll · "}
   .ragdollDock section label{display:flex;align-items:center;gap:4px}
   .ragdollDock section label+br{display:none}
   .ragdollDock section input{flex:1;min-width:36px;accent-color:#efbc79}
   .ragdollDock section output{min-width:3ch;text-align:right}
   .ragdollDock :is(button,select){background:#28393c;border:1px solid #486062;border-radius:5px;color:#fff2cd;padding:5px;margin:2px 0;cursor:pointer}
   .ragdollDock pre{font-size:11px;white-space:pre-wrap}
   @media(max-width:620px) and (orientation:portrait){
    #gaylPerf.ragdollDock{width:55vw!important;max-height:28dvh!important}
   }
   @media(max-width:560px) and (orientation:landscape){
    .ragdollDock section label{flex-wrap:wrap}
    .ragdollDock section input{order:3;flex-basis:100%}
   }`
  document.head.append(style)
 }
 box.onchange=e=>e.stopPropagation()
 box.onclick=e=>{
  const cmd=e.target.dataset.test
  if(cmd)api.request=JSON.stringify([cmd,...[...box.querySelectorAll('select,input')].map(x=>x.value)])
 }
 api.request=''
 api.showRig=json=>{
  const [label,lines]=JSON.parse(json)
  box.querySelector('div').textContent=label
  const c=box.querySelector('canvas').getContext('2d')
  c.clearRect(0,0,300,112)
  for(const [x,y,u,v,active] of lines){
   c.strokeStyle=active?'#f6c26d':'#a4d2bd';c.lineWidth=active?3:1
   c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();c.beginPath();c.arc(u,v,active?3:1.5,0,Math.PI*2);c.stroke()
  }
 }
}
if(window.gaylPerformance){if(document.body)mountRagdoll();else addEventListener('DOMContentLoaded',mountRagdoll)}
