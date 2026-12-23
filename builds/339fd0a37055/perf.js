// Studio • opt in with ?perf=1. Never persist masks or transmit measurements.
if(new URLSearchParams(location.search).get('perf')==='1'){
 const el=document.createElement('details')
 el.id='gaylPerf'
 el.style.cssText='position:fixed;bottom:7px;left:50%;transform:translateX(-50%);padding:6px 12px;background:#101e20ed;color:#fff2cd;font:12px monospace;border-radius:9px;z-index:2147483647;max-height:75vh;overflow:auto;width:min(350px,85vw)'
 el.innerHTML='<summary style="cursor:pointer">Performance · запуск</summary><canvas width="320" height="72" style="width:100%;height:72px;display:block" aria-label="Миллисекунды кадра за последние 160 кадров"></canvas><pre></pre>Временно скрыть<br>'+['Тени','Обновление отражения','Деревья','Поляны'].map((x,i)=>'<label><input type=checkbox value="'+(1<<i)+'">'+x+'</label> ').join('')+'<p><button>JSON ↓</button> <button>Сброс</button></p>'
 if(document.body)document.body.append(el)
 else addEventListener('DOMContentLoaded',()=>document.body.append(el))
 let last=0,frames=[],rows=[]
 const reset=()=>{last=0;frames=[]}
 document.addEventListener('visibilitychange',reset)
 el.onchange=()=>{api.mask=[...el.querySelectorAll(':scope > label > input[type=checkbox]:checked')].reduce((m,b)=>m|Number(b.value),0);reset()}
 el.querySelector('button').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify({path:location.pathname,rows})],{type:'application/json'}))
  a.download='GAYL-performance.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 el.querySelectorAll('button')[1].onclick=()=>{el.querySelectorAll(':scope > label > input[type=checkbox]').forEach(b=>b.checked=false);el.onchange();rows=[]}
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
  const row={ms:Math.round(last),mask:api.mask,n,FPS:fmt(1000/avg(a)),Frame:fmt(avg(a)),P50:fmt(a[Math.ceil(.5*n)-1]),Peak:fmt(a[n-1]),'Over 50 ms':a.filter(x=>x>50).length,'Over 100 ms':a.filter(x=>x>100).length,Low01:n>=1000?fmt(1000/avg(a.slice(-Math.ceil(n*.001)))):null,P95:fmt(a[Math.ceil(.95*n)-1]),P99:fmt(a[Math.ceil(.99*n)-1]),Low1:n>=100?fmt(1000/avg(a.slice(-Math.ceil(n*.01)))):null,
   'Physics script ms':fmt(avg(frames.map(f=>f[1]))),'Process script ms':fmt(avg(frames.map(f=>f[2]))),...JSON.parse(json),'JS MiB':performance.memory?fmt(performance.memory.usedJSHeapSize/1048576):null}
  rows.push(row);if(rows.length>1800)rows.shift()
  el.firstChild.textContent='Performance · '+row.FPS+' FPS · '+row.Frame+' ms'+(api.mask?' ⚠ '+api.mask:'')
  if(el.open){
   const g=el.querySelector('canvas').getContext('2d')
   g.fillStyle='#081317';g.fillRect(0,0,320,72)
   frames.slice(-160).forEach(([ms],i)=>{
    g.fillStyle=ms>50?'#ef977c':ms>33.33?'#f4ca7f':'#7bbdac'
    g.fillRect(i*2,72,1.7,-Math.min(72,ms))
   })
   for(const n of [16.67,33.33]){
    g.fillStyle='#e3eee8aa';g.fillRect(0,72-n,320,1);g.fillText(n+' ms',260,69-n)
   }
  }
  if(el.open)el.querySelector('pre').textContent=Object.entries(row).map(([k,v])=>k.padEnd(20)+(v??'—')).join('\n')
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
 <label>Удар по волку <select aria-label="Точка удара"><option value="0">Грудь</option><option value="1">Таз</option><option value="2">Голова</option><option value="3">Спина</option><option value="4">Левое плечо</option><option value="5">Правое плечо</option></select></label><br>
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

// Living Wolf · Motion Studio controls. No persistence, no panel in the game.
if (new URLSearchParams(location.search).has('living') && new URLSearchParams(location.search).has('motion')) {
 const host=document.createElement('div')
 host.id='livingDock'
 const root=host.attachShadow({mode:'open'})
 const opts=(id,label,names)=>`<label>${label}<select id="${id}">${names.split('|').map((n,i)=>`<option value="${i}">${n}</option>`).join('')}</select></label>`
 const slider=(id,label,max,step,min=0,start=0)=>`<label>${label}<output>${start}</output></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${start}" aria-label="${label}">`
 root.innerHTML=`<style>
 :host{position:fixed;top:max(10px,env(safe-area-inset-top));left:max(10px,env(safe-area-inset-left));z-index:100000;color:#f3f3e7;font:13px/1.4 system-ui;touch-action:pan-y;user-select:none}
 details{width:clamp(215px,25vw,298px);max-width:88vw;max-height:93dvh;overflow:auto;background:#102124ef;border:1px solid #576e67;border-radius:14px;box-shadow:0 6px 28px #0004;scrollbar-width:thin;overscroll-behavior:contain}
 summary{position:sticky;top:0;background:#162829;color:#ffd08c;cursor:pointer;letter-spacing:.08em;padding:12px;font-weight:700;z-index:1}
 main{padding:0 12px 12px}label,section{display:flex;align-items:center;justify-content:space-between;gap:4px;margin-top:7px}
 button,select{color:inherit;font:inherit;min-width:0;background:#294040;border:1px solid #45615e;border-radius:7px;padding:6px;cursor:pointer}button{flex:auto}select{max-width:67%}
 button:hover,button.on{background:#ffd08c;color:#152325}
 input[type=range]{width:100%;margin:3px 0;touch-action:none}input{accent-color:#f4bc71}
 output,b{color:#ffce87}article{padding:8px;margin-top:9px;background:#0a1617;border-radius:8px;font-variant-numeric:tabular-nums}
 small{color:#aac5c2}hr{border:0;border-top:1px solid #405353;margin:11px 0}
 .feet{display:grid;grid-template-columns:1fr 1fr;gap:3px;margin:6px 0;font-size:11px}.feet span{border-radius:4px;background:#27383a;padding:4px}.feet .down{color:#bfeac9;background:#244836}
 @media(max-width:740px){details{max-height:44dvh}summary{padding:8px}}
 </style><details open><summary>GAYL　/　WOLF STUDIO</summary><main>
 <section><button data-key="film" data-value="0">A · Игра</button><button data-key="film" data-value="1" class="on">B · Этюд</button></section>
 ${opts("mode","Движение","Цикл|Покой|Шаг|Рысь|Галоп|Подкрадывание|Укус|Разворот|Кентер|Спринт|Еда|Вой|Покой 2")}
 ${opts("ground","Рельеф","Ровно|Камни|Подъём|Спуск|Поперёк|Тропа")}
 ${opts("view","Камера","Профиль|Спереди|Сзади|Сверху|Погоня")}
 <section><button data-key="pause">Пауза</button><button data-key="step">Шаг +1</button><select id="rate" aria-label="Воспроизведение"><option value="0">1×</option><option value="1">½×</option><option value="2">¼×</option></select></section>
 <article id="readout">Загружаю модель…</article>
 <label>Скелет · центр масс · цели IK<input id="debug" type="checkbox"></label>
 <section><button data-key="jump">Прыжок</button><button data-key="reverse">180°</button><button data-key="bump">Удар</button></section>
 ${opts("zone","Контакт","Грудь|Таз|Голова|Спина|Левое плечо|Правое плечо")}
 ${opts("direction","Удар","Сбоку|Вдоль тела|По диагонали|Под углом")}
 ${slider("strength","Импульс",10,.5,3,5)}
 <section><button data-key="fall" data-value="-5">Справа</button><button data-key="fall" data-value="5">Слева</button></section><hr>
 ${slider("speed","Скорость, м/с",12,.1,-.1,-.1)}<small>Авто — скорость выбранного аллюра</small>
 ${slider("turn","Поворот, °/с",150,5,-150)}
 ${slider("mass","Нагрузка, кг",145,1)}
 ${slider("fatigue","Усталость",1,.05)}
 ${slider("injury","Хромота",1,.05)}
 ${opts("sore","Лапа","Передняя Л|Передняя П|Задняя Л|Задняя П")}
 ${slider("zoom","Масштаб кадра",1.8,.05,.7,1)}
 ${Object.entries({weight:"Перенос веса",tail:"Вторичные реакции",ik:"Адаптация лап",lock:"Фиксация опор"}).map(([id,t])=>`<label>${t}<input type="checkbox" id="${id}" checked></label>`).join('')}
 <hr><small>Жёлтый — центр масс. Зелёный — зафиксированная лапа. Голубой — цель. Перемещение задаёт контроллер.</small>
 </main></details>`
 const get=s=>root.querySelector(s)
 const send=(k,v)=>{api.request=JSON.stringify({...JSON.parse(api.request||'{}'),[k]:v})}
 const api=window.livingWolf={request:'',docked:false,sync(raw){
  const [state,v,hz,us,peak,feet,mood,paused,balance,goal,phase]=JSON.parse(raw)
  get('[data-key=pause]').textContent=paused?'Пуск':'Пауза'
  get('#readout').innerHTML=`<b>${state} · ${mood}</b><br>${v.toFixed(1)} м/с · ${hz.toFixed(2)} Гц · ${hz>.1?(v/hz).toFixed(2):'0'} м<div class="feet">${feet.map(([s,lock,w],i)=>`<span class="${lock?'down':''}">${['ПЛ','ПП','ЗЛ','ЗП'][i]} ${s} ${w}%</span>`).join('')}</div><small>Баланс ${Math.round(balance*100)}% · фаза ${phase.toFixed(2)}<br>Сдвиг ≤ ${peak.toFixed(2)} мм · ${us} мкс</small>`
 }}
 if(new URLSearchParams(location.search).has('tail')){
  get('summary').textContent='GAYL　/　ДИНАМИКА ХВОСТА'
  get('main section').outerHTML=`
  <section>${['A','B','C','D'].map((n,i)=>`<button class="${i===2?'on':''}" data-key="dyn_variant" data-value="${i}">${n}</button>`).join('')}</section>
  <small>A Исходный · B Свободный<br>C Естественный · D Собранный</small>
  <article id="tailStats">Подготовка…</article>
  ${opts('dyn_pose','Поза','Авто|Покой|Настороженность|Интерес|Охота|Угроза|Страх|Подчинение|Усталость|Отдых|Поднять|Виляние')}
  <label>Звенья<select id="dyn_links"><option>6</option><option selected>10</option><option>14</option></select></label>
  <section><button data-key="restart">С начала</button><button data-key="save">Сохранить</button><button data-key="load">Вернуть</button></section>
  <small id="notice">Цикл · шаг, рысь, галоп, поворот и остановка</small>`
  for(const [i,name] of ['Сидеть','Лежать','Сон'].entries())get('#mode').add(new Option(name,13+i))
  get('#view').options[4].text='¾'
  get('#view').add(new Option('Свободная',5))
  get('#view').add(new Option('Погоня',6))
  get('#view').value=4
  get('#view').parentElement.insertAdjacentHTML('afterend',slider('orbit','Азимут',180,2,-180,46)+slider('elevation','Высота камеры',85,1,-10,15))
  const controls={show_chain:'Цель и цепочка',show_contacts:'Коллайдеры',show_trace:'След кончика',obstacle:'Препятствие',water:'Вода · сопротивление',dyn_enabled:'Динамика',dyn_clip:'Примесь клипа',dyn_contact:'Столкновения',dyn_spring:'Упругость',dyn_damp:'Демпфирование'}
  get('#debug').parentElement.insertAdjacentHTML('afterend',Object.entries(controls).map(([id,t])=>`<label>${t}<input type="checkbox" id="${id}" ${id.startsWith('dyn_')&&id!=='dyn_clip'?'checked':''}></label>`).join('')+'<small>Оранжевый — цель, голубой — расчёт</small>')
  get('main').insertAdjacentHTML('beforeend','<hr><b>Физика хвоста</b>'+slider('breeze','Ветер',2.5,.05,0,.32)+Object.entries({mass:'Масса',gravity:'Гравитация',inertia:'Инерция',baseK:'Жёсткость основания',midK:'Жёсткость середины',tipK:'Жёсткость кончика',baseD:'Затухание основания',midD:'Затухание середины',tipD:'Затухание кончика',tone:'Тонус',active:'Активная поза',passive:'Пассивная реакция',limit:'Угол',wind:'Влияние ветра',water:'Вязкость воды'}).map(([id,t])=>slider('dyn_'+id,t,2,.05,['mass','limit'].includes(id)?.25:0,1)).join('')+slider('dyn_height','Подъём',.65,.025,-.65)+slider('dyn_side','Направление',1,.05,-1)+slider('dyn_radius','Радиус',.09,.002,.02,.048)+slider('dyn_steps','Макс. подшагов',5,1,1,3)+slider('dyn_iterations','Итерации',4,1,1,2))
  Object.defineProperty(api,'tailInfo',{set(v){get('#tailStats').textContent=v}})
  root.addEventListener('click',e=>{
   const {key,value}=e.target.dataset
   if(!key)return
   if(key==='dyn_variant')root.querySelectorAll('[data-key=dyn_variant]').forEach(b=>b.classList.toggle('on',b===e.target))
   if(key==='restart')send('mode',Number(get('#mode').value))
   const id='gayl.tail.studio.v1'
   if(key==='save'){
    const values={variant:get('[data-key=dyn_variant].on').dataset.value}
    root.querySelectorAll('[id^=dyn_]').forEach(el=>values[el.id]=el.type==='checkbox'?el.checked:el.value)
    localStorage.setItem(id,JSON.stringify(values));get('#notice').textContent='Профиль сохранён в браузере'
   }
   if(key==='load'){
    const values=JSON.parse(localStorage.getItem(id)||'null')
    if(!values){get('#notice').textContent='Нет сохранённого профиля';return}
    for(const [k,v] of Object.entries(values)){
     if(k==='variant'){get('[data-key=dyn_variant][data-value="'+v+'"]').click();continue}
     const el=get('#'+k)
     if(el.type==='checkbox')el.checked=v;else el.value=v
     el.dispatchEvent(new Event('input',{bubbles:true}))
    }
    get('#notice').textContent='Профиль восстановлен'
   }
  })
 }
 if(new URLSearchParams(location.search).has('face')){
  get('summary').textContent='GAYL　/　ВЗГЛЯД И МИМИКА'
  get('main').innerHTML=`
   <section><button data-key="film" data-value="0">A · До</button><button class="on" data-key="film" data-value="1">B · После</button></section>
   ${opts("expr","Мимика","Покой|Открыть и закрыть|Лёгкий оскал|Сильный оскал|Асимметрия|Вручную|Укус|Захват|Дыхание|Зевок|Рычание|Живой взгляд|Моргание|Прищур|Принюхивание|Сон")}
   <section><button data-key="pause">Пауза</button><button data-key="step">+1 кадр</button>${opts("rate","","1×|½×|¼×")}</section>
   <article id="faceStats">Подготовка…</article>
   <div id="biteSetup">
   ${opts("prey","Размер","Мышь|Заяц|Лисица|Кабан|Олень")}
   ${opts("part","Зона","Корпус|Шея|Нога|Лапа")}
   ${slider("point","Глубина от сустава · см",16,.5,11,14.5)}
   <label>Метки раскрытия<input id="marks" type="checkbox" checked></label>
   <small>Метки показывают раскрытие. Толщина расчётная. Укус замедлен в 2,5 раза.</small>
   </div>
   <div id="effort">${slider("force","Усилие",1,.01,0,.55)}</div>
   <hr><b>Камера</b>
   <section>${["Анфас","¾","Профиль","Снизу"].map((v,i)=>`<button data-cam="${i}">${v}</button>`).join('')}</section>
   ${slider("yawFace","Поворот",120,1,-120,12)}
   ${slider("pitchFace","Наклон",40,1,-65,0)}
   ${slider("zoomFace","Поле зрения",.8,.01,.22,.37)}
   <hr><b>Ручная настройка</b>
   ${['Левое веко','Правое веко','Взгляд ↔','Взгляд ↕','Ноздри','Переносица','Щёки'].map((v,i)=>slider('eye_'+i,v,1,.01,i===2||i===3?-1:0,0)).join('')}
   ${slider("opening","Челюсть · рад",.56,.01,0,0)}
   ${slider("snarlL","Левая губа",1,.01,0,0)}
   ${slider("snarlR","Правая губа",1,.01,0,0)}
   <section><button data-save="1">Запомнить</button><button data-save="2">Вернуть</button><button data-save="3">Сброс</button></section>
   <small id="notice">A показывает исходную модель в покое.</small>
   <div hidden>${slider("speed","",1,1)}</div>`
  get('#expr').value=11;get('#biteSetup').hidden=true;get('#effort').hidden=true;get('#rate').style.maxWidth='100%';get('#rate').parentElement.style.minWidth='55px'
  Object.defineProperty(api,'faceInfo',{set(v){
   const i=v.lastIndexOf(' · ')
   get('#faceStats').textContent=v.slice(0,i)
   get('[data-key=pause]').textContent=v.slice(i+3)
  }})
  get('#part').value=1
  get('#prey').value=1
  get('#faceStats').style.whiteSpace='pre-line'
  get('#expr').addEventListener('input',()=>{
   const mode=Number(get('#expr').value)
   get('#biteSetup').hidden=![6,7].includes(mode)
   get('#effort').hidden=![6,7,8,10].includes(mode)
  })
  const fields=['opening','snarlL','snarlR',...Array.from({length:7},(_,i)=>'eye_'+i)]
  const set=(k,v)=>{const e=get('#'+k);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}
  root.addEventListener('input',e=>{if(fields.includes(e.target.id)&&get('#expr').value!=='5')set('expr',5)})
  root.addEventListener('click',e=>{
   const {cam,save}=e.target.dataset
   if(cam){set('yawFace',[0,48,90,24][cam]);set('pitchFace',[0,-5,0,-43][cam])}
   if(!save)return
   const key='gayl.facial.v2'
   if(save==='1'){
    localStorage.setItem(key,JSON.stringify(fields.map(k=>get('#'+k).value)))
    get('#notice').textContent='Ручные настройки сохранены'
   }else if(save==='2'){
    const data=JSON.parse(localStorage.getItem(key)||'null')
    if(data)fields.forEach((k,i)=>set(k,data[i]))
    get('#notice').textContent=data?'Настройки восстановлены':'Нет сохранённых настроек'
   }else{
    fields.forEach((k,i)=>set(k,0))
    set('expr',0)
    get('[data-key=film][data-value="1"]').click()
   }
  })
 }
 const fur=new URLSearchParams(location.search).has('fur')
 if(fur||new URLSearchParams(location.search).has('organic')){
  get('summary').textContent=fur?'GAYL　/　ЖИВАЯ ШЕРСТЬ':'GAYL　/　ЖИВОЕ ДВИЖЕНИЕ'
  get('main').innerHTML=fur?`
   <section>${['A','B','C','D'].map((x,i)=>`<button class="${i===2?'on':''}" data-key="level" data-value="${i}">${x}</button>`).join('')}</section>
   <small id="levelName">C · Естественное движение</small>
   ${opts("view","Камера","Сбоку|Спереди|Сзади|Сверху|Игровая|Три четверти|Грива")}
   ${opts("route","Движение","Разгон и поворот|Покой|Шаг|Рысь|Галоп|Подкрадывание|Укус|Поворот|Кентер|Спринт|Еда|Вой")}
   ${opts("only","Влияние","Вместе|Только ветер|Только тело")}
   <section><button data-key="pause">Пауза</button><button data-key="step">+1 кадр</button><button data-key="restart">Сначала</button></section>
   <article id="furStats" style="white-space:pre-line">Загрузка…</article>
   <label>Маска кончиков<input type="checkbox" id="mask"></label>
   <label>Порывы<input type="checkbox" id="gust"></label>
   ${slider("breeze","Сила ветра",3,.05,0,1.65)}${slider("degrees","Направление °",360,5)}
   <small>0° поперёк старта · 90° навстречу. Стрелка показывает поток, ⊙ к камере, ⊗ от камеры.</small>
   ${opts("rate","Время","1×|½×|¼×")}${opts("light","Свет","День|Ночь|Контровой")}
   ${slider("zoom","Масштаб кадра",1.6,.05,.5,1)}
   <section><button data-key="jump">Прыжок</button><button data-key="fall">Падение</button></section>
   <article id="readout"></article>
   ${['wind','motion','inertia','stiff','damping','spread'].map((k,i)=>slider(k,['Влияние ветра','Движение тела','Инерция','Жёсткость','Затухание','Вариация'][i],2,.05,i===3||i===4?.45:0,1)).join('')}
   ${slider("limit","Предел, мм",20,1,0,16)}
   <hr><b>Подвижность по зонам</b>
   ${['mane','chest','back','flank','brush'].map((k,i)=>slider(k,['Грива','Грудь','Спина','Бока','Хвост'][i],1.5,.01,0,[1,.9,.58,.51,1][i])).join('')}
   <section><button data-store="save">Сохранить</button><button data-store="load">Вернуть</button><button data-store="reset">Сброс</button></section>
   <small id="omNote"></small><div hidden>${slider("speed","",1,1)}</div>`:`
   <section>${['A','B','C','D'].map((x,i)=>`<button class="${i===2?'on':''}" data-key="level" data-value="${i}">${x}</button>`).join('')}</section>
   <small id="levelName">C · Движение и реакции</small>
   ${opts("pair","Сравнить","Один волк|Разные seed|Один seed|Справа база A")}
   ${opts("route","Движение","Смена аллюров|Покой|Шаг|Рысь|Галоп|Подкрадывание|Укус|Поворот|Кентер|Спринт|Еда|Вой")}
   ${opts("view","Камера","Сбоку|Спереди|Сзади|Сверху|Игровая|Три четверти")}
   <section><button data-key="pause">Пауза</button><button data-key="step">+1 кадр</button><button data-key="restart">Сначала</button></section>
   ${opts("rate","Время","1×|½×|¼×")}
   <article id="omStats" style="white-space:pre-line">Подготовка…</article>
   <article id="readout"></article>
   ${opts("react","Стимул","Авто|Звук|Движение|Запах")}
   <small>Тестовый сигнал. A — база, B — вариации, C — реакции, D — усиление.</small>
   ${opts("ground","Рельеф","Ровно|Камни|Подъём|Спуск|Уклон|Тропа")}
   ${opts("track","След кости","Нет|Голова|Шея|Грудь|Хвост")}
   <section><button data-key="jump">Прыжок</button><button data-key="fall">Падение</button></section>
   ${slider("zoom","Масштаб кадра",1.6,.05,.6,1)}
   ${slider("seed","Seed",999,1,1,37)}
   ${slider("tempo","Темп вариаций",2,.05,.3,1)}
   ${Object.entries({head:'Голова',neck:'Шея',body:'Корпус',steps:'Длина шага',breathing:'Дыхание',ears:'Уши',tone:'Тонус хвоста'}).map(([k,v])=>slider(k,v,1.5,.05,0,1)).join('')}
   ${slider("fatigue","Усталость",1,.05)}${slider("injury","Хромота",1,.05)}${slider("mass","Нагрузка · кг",20,1)}
   ${Object.entries({drift:'Плавные отклонения',context:'Реакции',blink:'Моргание',ik:'IK',debug:'Скелет и опоры'}).map(([k,v])=>`<label>${v}<input type="checkbox" id="${k}" ${k==='debug'?'':'checked'}></label>`).join('')}
   <section><button data-store="save">Сохранить</button><button data-store="load">Вернуть</button><button data-store="reset">Сброс</button></section>
   <small id="omNote"></small><div hidden>${slider("speed","",1,1)}</div>`
  if(fur){
   get('#view').value=5
   get('#route').value=3
   Object.defineProperty(api,'furInfo',{set(v){get('#furStats').textContent=v}})
  }else{
  get('#pair').value=1;get('#route').value=3;get('#view').value=1
  Object.defineProperty(api,'organicInfo',{set(v){get('#omStats').textContent=v}})
  }
  const inputs=[...root.querySelectorAll('select,input')].filter(e=>e.id!=='speed')
  const state=()=>({level:get('[data-key=level].on').dataset.value,fields:inputs.map(e=>e.type==='checkbox'?e.checked:e.value)})
  const defaults=state()
  root.addEventListener('click',e=>{
   const {key,value,store}=e.target.dataset
   if(key==='level'){
    root.querySelectorAll('[data-key=level]').forEach(b=>b.classList.toggle('on',b===e.target))
    get('#levelName').textContent=fur?['A · Исходная шерсть','B · Едва заметно','C · Естественное движение','D · Выраженное движение'][value]:['A · Базовое движение','B · Только вариации','C · Движение и реакции','D · Усиленный тест'][value]
   }
   if(!store)return
   const id=fur?'gayl.fur.01':'gayl.organic.01'
   if(store==='save'){localStorage.setItem(id,JSON.stringify(state()));get('#omNote').textContent='Сохранено в этом браузере';return}
   const profile=store==='reset'?defaults:JSON.parse(localStorage.getItem(id)||'null')
   if(!profile){get('#omNote').textContent='Нет сохранённого профиля';return}
   get('[data-key=level][data-value="'+profile.level+'"]').click()
   inputs.forEach((el,i)=>{if(el.type==='checkbox')el.checked=profile.fields[i];else el.value=profile.fields[i];el.dispatchEvent(new Event('input',{bubbles:true}))})
   send('restart',1)
   get('#omNote').textContent=store==='reset'?'Профиль сброшен':'Профиль восстановлен'
  })
 }
 function size(){api.docked=get('details').open&&innerWidth>740}
 get("#speed").previousElementSibling.querySelector("output").value="Авто"
 if(innerWidth<=740)get('details').open=false
 get('details').ontoggle=size
 addEventListener('resize',size)
 size()
 get('main').oninput=e=>{
  let el=e.target
  if(el.id==='direction'){
   const names=[['Справа','Слева'],['Сзади','Спереди'],['Сзади справа','Спереди слева'],['Снизу справа','Сверху слева']][el.value]
   root.querySelectorAll('[data-key=fall]').forEach((b,i)=>b.textContent=names[i])
  }
  if(el.type==='range')el.previousElementSibling.querySelector('output').value=el.id==='speed'&&el.value<0?'Авто':el.value
  if(el.id==='mode'){get('#speed').value=-.1;get('#speed').previousElementSibling.querySelector('output').value='Авто'}
  send(el.id,el.type==='checkbox'?el.checked:Number(el.value))
 }
 get('main').onclick=e=>{
  const {key,value}=e.target.dataset
  if(!key)return
  e.target.blur()
  if(key==='film')root.querySelectorAll('[data-key=film]').forEach(b=>b.classList.toggle('on',b===e.target))
  send(key,key==='film'?value==='1':Number(value||1))
 }
 document.addEventListener('DOMContentLoaded',()=>document.body.append(host),{once:true})
}

if(window.gaylPerformance && new URLSearchParams(location.search).has('carcass')){
 const setup=()=>{
  const api=window.gaylPerformance, host=document.querySelector('#gaylPerf')
  const box=document.createElement('section')
  host.open=true
  api.isCarcass=true;host.style.cssText+=';position:fixed;left:10px;top:10px;bottom:auto;transform:none;max-height:85dvh;width:min(310px,78vw);background:#101e20ed'
  box.innerHTML=`<b>GAYL · Анатомия</b><br><select><option>Buck</option><option>Mouse</option><option>Roe</option><option>Boar</option><option>Badger</option><option>Fox</option><option>Hare</option><option>Stoat</option><option>Squirrel</option><option>Hedgehog</option><option>Golden</option><option>SeaEagle</option><option>Raven</option><option>Mallard</option></select>
  <select></select><br>Возраст, с <input type=number min=0 max=900 value=0 style="width:54px"> Seed <input type=number value=42 style="width:58px">
  <p></p><label><input type=checkbox> Якоря</label><div style="white-space:pre-wrap"></div><hr>`
  const [animal,preset,age,seed,anchors]=box.querySelectorAll('select,input')
  const list=()=>{preset.innerHTML=Object.entries({whole:'Целая',almost:'Почти целая',front:'Перед',rear:'Задняя часть',...['Buck','Roe','Fox','Badger','Boar'].includes(animal.value)?{head:'Голова',leg:'Нога',traces:'Остатки тканей'}:{},ribs:'Объедена',bones:'Кости'}).map(([id,label])=>'<option value="'+id+'">'+label+'</option>').join('')}
  animal.onchange=list;list();preset.value='ribs'
  const cmd=id=>{api.mealRequest=JSON.stringify([id,animal.value,preset.value,age.value,seed.value])}
  for(const [id,label] of Object.entries({spawn:'Создать',view:'Камера',front:'Спереди',rear:'Сзади',eat:'Есть · E',cancel:'Прервать',last:'Последняя',reload:'Выгрузить ↔ вернуть'})){
   const b=document.createElement('button');b.textContent=label;b.onclick=()=>cmd(id);b.style.cssText='padding:6px;margin:2px;color:#fff3cf;background:#314343;border:1px solid #486062;border-radius:5px';box.querySelector('p').append(b)
  }
  box.onchange=e=>e.stopPropagation()
  host.querySelector("section").hidden=true;host.insertBefore(box,host.children[1])
  const layer=document.createElement('div');layer.style='position:fixed;inset:0;pointer-events:none;z-index:9999';document.body.append(layer)
  api.showMeal=raw=>{
   const [label,dots]=JSON.parse(raw)
   box.querySelector('div').textContent=label
   layer.replaceChildren()
   if(anchors.checked&&host.open)for(const [x,y,on,id] of dots){
    const p=document.createElement('span');p.textContent='● '+id;p.style='font:11px monospace;position:absolute;text-shadow:1px 1px black;left:'+x*100+'%;top:'+y*100+'%;color:'+(on?'#ffd067':'white');layer.append(p)
   }
  }
  cmd('spawn')
 }
 if(document.body)setup();else addEventListener('DOMContentLoaded',setup)
}
