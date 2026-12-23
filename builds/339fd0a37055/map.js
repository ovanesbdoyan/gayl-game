(()=>{
'use strict'
const base=new URL('.',document.currentScript.src), atlas=window.gaylAtlas, terrain=new Image(), studio=!!document.body.dataset.studio;
// Atlas paths are immutable. Retain their world coordinates across camera turns.
const roads=atlas.routes.map(points=>{
 const path=new Path2D()
 for(const [x,z] of points)path.lineTo(x,z)
 return path
})
const anatomyStudio=new URLSearchParams(location.search).has('carcass') && !!window.gaylPerformance;
const host=document.createElement('div');host.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2147483640';
document.body.append(host)
const root=host.attachShadow({mode:'open'}), $=id=>root.getElementById(id)
root.innerHTML=`<style>
:host{font:14px/1.45 system-ui;color:#eaeede;letter-spacing:.01em}
*{box-sizing:border-box}button,input,select{font:inherit;color:inherit;border:1px solid #627164;background:#21332c;border-radius:6px;padding:7px;max-width:100%;accent-color:#eabb74}
button{cursor:pointer}button:hover,button.em{background:#edd09a;color:#172923}label{display:inline-flex;align-items:center;gap:4px}small{color:#b8c8b7}h2{font:26px Georgia;margin:5px 0}h3{margin:6px 0;font-size:16px;color:#efd7a3}p{margin:6px 0}
#mini,#panel{position:absolute;pointer-events:auto}#mini{right:calc(max(12px,env(safe-area-inset-right)) + 60px);top:max(48px,8vh);border:2px solid #f1dfb3aa;border-radius:50%;overflow:hidden;box-shadow:0 3px 18px #1116;background:#1a2924;padding:0}
#mini.compact::after{content:'M';color:white}#panel{inset:0;background:#11241f;display:grid;grid-template-columns:1fr 320px;touch-action:none}
#plot{position:relative;overflow:hidden;min-height:0;background:#132923}canvas{width:100%;height:100%;display:block;touch-action:none}
#title,#tools,#legend{position:absolute;background:#142820ed;padding:10px 14px;border-radius:8px;box-shadow:0 4px 18px #0002}
#title{left:14px;top:14px;pointer-events:none}#title b{letter-spacing:3px;color:#ffe1a5}#tools{right:14px;top:14px;padding:5px}
#tools button{min-width:34px}#legend{bottom:14px;left:14px;pointer-events:none}
aside{padding:18px;overflow:auto;background:#12251f;touch-action:pan-y;overscroll-behavior:contain}
.row{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}details{border-top:1px solid #405349;padding:12px 0}summary{cursor:pointer;font-weight:600;color:#edd09a}#info{overflow-wrap:anywhere;margin-bottom:18px}#info b{color:#f5d09a}
[hidden]{display:none!important}#panel[hidden]{display:none}input[type=number]{width:70px}
@media(max-width:760px) and (orientation:portrait){#panel{grid-template-columns:1fr;grid-template-rows:56% 44%}aside{padding:12px}#title{font-size:11px}#title span{display:none}#legend{font-size:11px}}
@media(max-height:500px) and (orientation:landscape){#panel{grid-template-columns:1fr 240px}aside{padding:10px}#title span{display:none}#mini{max-width:80px;max-height:80px}}
#info .row{gap:4px}#info button{font-size:13px;padding:7px 6px}
#info .story{width:100%;display:flex;gap:10px;align-items:center;text-align:left;margin-bottom:6px;border:1px solid #394e40;background:#1c332a;padding:10px}
.story small{display:block;margin-top:3px;color:#aebeab}.story img{width:68px;height:46px;object-fit:cover;border-radius:4px}
#info .chosen,#info .story:hover{border-color:#edc985;background:#304839;color:#ffe5b0}
.entry{padding:10px;border:1px solid #a79361;border-radius:8px;margin-bottom:12px}
.entry img{width:100%;border-radius:5px}.entry p{line-height:1.5;color:#e4e5d4}
#info p{font-size:13px}aside>details:not(:last-child){display:none}#info details{padding:5px 0}
@media(max-width:600px){#title{display:none}#tools{top:5px;right:5px}#legend{bottom:5px;left:5px}}
#panel{inset:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);overflow:hidden}
#panel>*{min-width:0;min-height:0}
aside{scrollbar-gutter:stable;overflow-wrap:anywhere}
#tools{display:flex;gap:3px;max-width:calc(100% - 12px);flex-wrap:wrap}
#tools button{min-width:30px;padding:6px}
.story>*{min-width:0}.story img{flex-shrink:0}
@media(max-width:800px){#title{display:none}#tools{top:6px;right:6px}}
@media(max-width:540px) and (orientation:landscape){#panel{grid-template-columns:minmax(0,1fr) 43%}aside{padding:6px}#tools{gap:2px;padding:3px}#tools button{font-size:12px;padding:4px}}
#calendar{display:flex;align-items:center;gap:8px;margin-top:10px;color:#ebce91}
#calendar[hidden]{display:none}#month{flex:1;min-width:0;min-height:38px;padding:5px 8px;font-size:16px}

 #info .spots{display:grid;gap:5px;margin-top:9px}
 #info button.spot{display:flex;align-items:center;min-height:46px;gap:11px;text-align:left;font-size:15px;padding:6px 10px;line-height:1.2}
 #info button.spot span{border-radius:50%;background:#f8ce86;color:#112923;display:grid;place-items:center;min-width:26px;height:26px;font-weight:750}
 #info button.spot:first-child span{background:#99e2df}
 #info button.spot::after{content:'›';margin-left:auto;font-size:22px}
 #info button.spot.near{border-color:#eec37b}
 #info #spotHelp{color:#d0dccc;font-size:14px}
 #info .row button{min-height:36px}
 #tools button{min-height:36px;min-width:34px}
 #legend{max-width:calc(100% - 20px);white-space:nowrap;overflow:hidden}
 #panel.places #title{display:none}
 @media(pointer:coarse),(max-width:820px){
   #legend{padding:5px 8px;font-size:11px}
   #info .row button{min-height:40px}
   #panel.places aside>small{display:none}
   #panel.places h2{font-size:21px}
   #panel.places #calendar{display:none}
   #tools{top:4px;right:4px}
   #tools button{min-height:40px}
   #mini{right:calc(12px + env(safe-area-inset-right));top:max(56px,env(safe-area-inset-top))}
 }
 @media(max-width:350px) and (orientation:landscape){#tools #home{display:none}}
 </style>
<button id="mini" title="Карта · M"><canvas id="local"></canvas></button>
<div id="panel" hidden><div id="plot"><canvas id="map"></canvas>
<div id="title"><b>GAYL</b> <span> / Полевой атлас · 8 × 8 км</span><br><small id="clock"></small></div>
<div id="tools"><button id="minus">−</button> <button id="plus">+</button> <button id="home">Волк</button> <button id="all">Мир</button> <button id="close" class="em">×</button></div>
<div id="legend"></div></div>
<aside><small>G A Y L　 /　 ПОЛЕВОЙ АТЛАС</small><label id="calendar" hidden>Месяц<select id="month" aria-label="Выбрать месяц"></select></label><h2 id="booktitle">Локации</h2>
<div hidden><select id="filter"><option value="">Все точки</option><option>Eligible</option><option>Active</option><option>Rare</option><option>Planned</option><option>Cooldown</option><option>Invalid Placement</option></select><select id="jump"></select></div>
<div id="info"></div>
<details><summary>Библиотека · 46 сценариев</summary><div class="row"><select id="cat"><option value="">Категории</option></select><select id="rarity"><option value="">Редкость</option></select><select id="season"><option value="">Сезон</option></select><select id="weather"><option value="">Погода</option></select><select id="time"><option value="">Время</option></select></div><div id="lib"></div></details>
<details><summary>Проверка места</summary><p>Черновик. Выберите событие и нажмите «Указать», затем нажмите на карту.</p>
<div class="row"><select id="kind"></select><label>Радиус <input type=number min=1 max=65 id="radius" value=27></label></div>
<div class="row"><button id="pick">Указать</button><button id="validate">Проверить все</button><button id="approve">Принять в черновик</button><button id="reject">Сброс</button></div><p id="proposal"></p><div class="row"><button id="remove">Удалить черновик</button><button id="save">Экспорт JSON</button></div><input type=file id="load" accept=".json"><p id="status"></p></details>
<details><summary>Симуляция и диагностика</summary><div class="row"><button id="force">Тест</button><button id="stop">Завершить</button><button id="reset">Сброс таймера</button></div>
<label>Частота <input type=range min=0 max=2 step=.1 value=1 id="density"></label><p id="stats"></p><small>Тест требует подходящих животных и свободного места. Ферма, деревня и руины отмечены как резерв.</small></details>
<details><summary>Карта и миникарта</summary><div class="row"><label><input type=checkbox id="pause" checked>Пауза</label><label><input type=checkbox id="markers" checked>Маркеры</label><label><input type=checkbox id="debug" checked>Диагностика</label><label><input type=checkbox id="heat">Плотность</label><label><input type=checkbox id="north" checked>Север сверху</label><label><input type=checkbox id="show" checked>Миникарта</label></div>
<label>Размер <input id="size" type=range min=72 max=210 value=124></label><label>Радиус <input id="scale" type=range min=80 max=450 value=145></label><label>Видимость <input type=range id="alpha" min=.2 max=1 step=.05 value=.94></label></details>
</aside></div>`
let s={x:0,z:0,yaw:0,hour:12,weather:'—',dynamic:[],history:{},reports:{},journal:[],preview:{}},ready=studio,open=false,selected='',cx=0,cz=0,zoom=1,queue=[],draft={},pick=false,proposal=null,clickTargets=[],pin=new Map(),drag=0,displayed=''
const points=()=>s.forest?.items||[],cmd=(action,opts={})=>{if(!studio)queue.push(JSON.stringify({action,id:selected,...opts}))}
const months=['Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь','Январь','Февраль']
const picker=$('month')
for(const i of [10,11,0,1,2,3,4,5,6,7,8,9])picker.add(new Option(months[i],String(i)))
picker.onchange=()=>{cmd('month',{month:Number(picker.value)});picker.blur()}
function syncMonth(){
 const valid=Number.isInteger(s.month)&&!!months[s.month]&&!studio
 $('calendar').hidden=!valid
 if(valid&&root.activeElement!==picker&&picker.value!==String(s.month))picker.value=String(s.month)
}
const photos={},photoKey=id=>'gayl.fall.field.v1.'+id

const places=[{"key":"n","mark":"N","name":"Переправа у озера","x":-4234,"z":738,"group":"Природа"},{"key":"v","mark":"1","name":"Ивовая деревня","x":894,"z":1733,"group":"Поселения"},{"key":"s","mark":"2","name":"Лесопилка","x":1590,"z":1599,"group":"Поселения"},{"key":"w","mark":"3","name":"Дома лесорубов","x":1488,"z":1733,"group":"Поселения"},{"key":"k","mark":"4","name":"Хижина лесника","x":-2170,"z":-1463,"group":"Поселения"},{"key":"m","mark":"5","name":"Поместье","x":-526,"z":2197,"group":"Поселения"},{"key":"l","mark":"6","name":"Озёрное поместье","x":-4094,"z":781,"group":"Поселения"},{"key":"oak","mark":"7","name":"Дуб с расщелиной","x":-3323,"z":1659,"group":"Природа"},{"key":"arch","mark":"8","name":"Каменные ворота","x":-4074,"z":-951,"group":"Природа"},{"key":"cave","mark":"9","name":"Белая пещера","x":-2324,"z":1384,"group":"Природа"},{"key":"falls","mark":"10","name":"Вязовый каскад","x":227,"z":5105,"group":"Природа"},{"key":"pool","mark":"11","name":"Лесная заводь","x":-3634,"z":1425,"group":"Природа"},{"key":"peak","mark":"12","name":"Зубец над долиной","x":-1517,"z":925,"group":"Природа"},{"key":"heath","mark":"13","name":"Вересковая гряда","x":978,"z":-927,"group":"Природа"},{"key":"marsh","mark":"14","name":"Островки Дикого луга","x":-1974,"z":4717,"group":"Природа"},{"key":"glade","mark":"15","name":"Поляна наперстянок","x":-2713,"z":14,"group":"Природа"},{"key":"hollow","mark":"16","name":"Глухой овраг","x":-3571,"z":3027,"group":"Природа"},{"key":"chapel","mark":"17","name":"Часовня Святой Анны","x":-1534,"z":-564,"group":"История"},{"key":"mill","mark":"18","name":"Мельница на излучине","x":275,"z":-964,"group":"История"},{"key":"bridge","mark":"19","name":"Мост возчиков","x":-4373,"z":2390,"group":"История"},{"key":"croft","mark":"20","name":"Заброшенная ферма","x":-3684,"z":3847,"group":"История"},{"key":"stones","mark":"21","name":"Круг пастухов","x":1474,"z":-587,"group":"История"},{"key":"quarry","mark":"22","name":"Старый карьер","x":-4474,"z":-355,"group":"История"},{"key":"graves","mark":"23","name":"Кладбище у вязов","x":-1198,"z":-339,"group":"История"},{"key":"shepherd","mark":"24","name":"Пастуший двор","x":-4303,"z":2957,"group":"Быт"},{"key":"fisher","mark":"25","name":"Рыбацкий навес","x":-4970,"z":1885,"group":"Быт"},{"key":"charcoal","mark":"26","name":"Стоянка углежогов","x":1283,"z":2135,"group":"Быт"},{"key":"well","mark":"27","name":"Колодец на развилке","x":-1718,"z":3005,"group":"Быт"},{"key":"fox","mark":"28","name":"Лисья нора","x":-3386,"z":4317,"group":"Жилища"},{"key":"sett","mark":"29","name":"Барсучий городок","x":-4982,"z":38,"group":"Жилища"},{"key":"warren","mark":"30","name":"Кроличья колония","x":-3382,"z":5361,"group":"Жилища"},{"key":"den","mark":"31","name":"Логово под скалой","x":3,"z":1779,"group":"Жилища"},{"key":"bed","mark":"32","name":"Оленья лёжка","x":-702,"z":430,"group":"Жилища"},{"key":"wallow","mark":"33","name":"Кабанья купальня","x":-1226,"z":4669,"group":"Жилища"},{"key":"rook","mark":"34","name":"Воронье дерево","x":-1141,"z":-1135,"group":"Жилища"},{"key":"drink","mark":"35","name":"Водопой у переката","x":-850,"z":2901,"group":"Жилища"},{"key":"nest","mark":"36","name":"Дупло в старой роще","x":-2300,"z":-1190,"group":"Жилища"},{"key":"feed","mark":"37","name":"Ореховая опушка","x":-3089,"z":-654,"group":"Жилища"},{"key":"aidan","mark":"38","name":"Тихий кратер","x":-1725,"z":1320,"group":"Природа"},{"key":"watch","mark":"39","name":"Сторожевая башня","x":1326,"z":4801,"group":"История"},{"key":"erratic","mark":"40","name":"Каменный лабиринт","x":-2562,"z":2501,"group":"Природа"},{"key":"drowned","mark":"41","name":"Затопленная переправа","x":-2442,"z":3641,"group":"История"},{"key":"yew","mark":"42","name":"Тисовая роща","x":-3614,"z":-1403,"group":"Природа"},{"key":"ravens","mark":"43","name":"Ущелье Воронов","x":102,"z":4877,"group":"Природа"},{"key":"kiln","mark":"44","name":"Известковая печь","x":-4562,"z":-331,"group":"История"},{"key":"ferns","mark":"45","name":"Зелёная впадина","x":1694,"z":49,"group":"Природа"},{"key":"islet","mark":"46","name":"Остров тишины","x":790,"z":3253,"group":"Природа"},{"key":"giant","mark":"47","name":"Мост великана","x":-830,"z":3701,"group":"Природа"},{"key":"lodge","mark":"48","name":"Охотничий дом","x":-738,"z":2245,"group":"История"}]
const tones={'Природа':'#a6debe','Поселения':'#f8ce86','Быт':'#e7b799','История':'#d9bee9','Жилища':'#afe3f1'}
let group=''
const shown=()=>group?places.filter(p=>p.group===group):places
let lastBook='',shelf='places',overviewFit=false
const choosePlace=p=>{
 if(!p)return;cmd("landmark",{place:p.key,id:""})
 toggle(false)
}
function fitPlaces(){
 const el=$('map'),w=el.clientWidth,h=el.clientHeight
 if(!w||!h)return
 // Leave space above the north cabin and below the manor for the toolbar and scale.
 const availH=Math.max(60,h-90)
 zoom=Math.max(.011,Math.min((w-32)/8200,availH/8100))
 cx=-1850;cz=2125-14/zoom
 overviewFit=true
}
function setShelf(value){
 shelf=value;selected='';lastBook=''
 if(shelf==='places')fitPlaces()
 root.querySelector('aside').scrollTop=0
 refresh()
}
function showPlaces(){
 if(!ready)return
 if(!open){shelf='places';selected='';toggle(true)}
 else setShelf('places')
}
function drawPlaces(mini,ctx,w,h,xy){
 const markers=[]
 if(!mini && zoom>.28){
  const trail=[[1630,2610],[1638,2614],[1644,2622],[1654,2631],[1664,2637],[1677,2640],[1689,2645],[1698,2649],[1712,2652],[1722,2653],[1727,2653],[1732,2653],[1735,2652],[1739,2650],[1743,2652],[1756,2652]]
  ctx.save();ctx.setLineDash([4,4]);ctx.strokeStyle='#ffe1a6';ctx.lineWidth=2
  ctx.beginPath()
  for(const [px,pz] of trail)ctx.lineTo(...xy(px-5850,pz-1875))
  ctx.stroke();ctx.restore()
 }
 const [wx,wy]=xy(s.x,s.z)
 const view=mini?places:shown()
 const radius=mini?8:Math.max(8,Math.min(14,Math.floor(Math.sqrt(w*Math.max(50,h-104)/view.length)*.30)))
 const pad=radius+1,gap=radius*2+3
 for(const dest of view){
  const [a,b]=xy(dest.x,dest.z)
  if(a<0||a>w||b<0||b>h)continue
  if(mini&&Math.hypot(a-w/2,b-h/2)>Math.min(w,h)/2-radius)continue
  let x=a,y=b
  if(mini){
   if(Math.hypot(a-wx,b-wy)<17){x=w/2;y=h/2+20}
   if(markers.some(m=>Math.hypot(x-m.x,y-m.y)<18)){
    for(let i=0;i<12;i++){
     const u=a+18*Math.cos(i*Math.PI/6),v=b+18*Math.sin(i*Math.PI/6)
     if(Math.hypot(u-w/2,v-h/2)>Math.min(w,h)/2-radius||Math.hypot(u-wx,v-wy)<17)continue
     if(markers.every(m=>Math.hypot(u-m.x,v-m.y)>=18)){x=u;y=v;break}
    }
   }
  }else{
   // Nearest unoccupied slots preserve a thin leader to the true coordinate.
   let best=Infinity
   for(let ring=0;ring<=Math.max(w,h);ring+=Math.max(5,pad*.68)){
    const count=1+Math.ceil(ring*.93)
    for(let i=0;i<count;i++){
     let u=a+ring*Math.cos(2*Math.PI*i/count),v=b+ring*Math.sin(2*Math.PI*i/count)
     if(u<pad||u>w-pad||v<pad||v>h-pad)continue
     if((v<47+radius&&u>w-254)||(v>h-30-radius&&u<204))continue
     if(Math.hypot(u-wx,v-wy)<pad+8)continue
     if(markers.some(m=>(u-m.x)**2+(v-m.y)**2<gap*gap))continue
     const score=ring+Math.abs(u-a)*.1
     if(score<best){x=u;y=v;best=score}
    }
    if(best<Infinity)break
   }
  }
   markers.push({x,y,a,b,dest})
 }
 ctx.save()
 for(const {x,y,a,b,dest} of markers){
  if(x===a&&y===b)continue
  ctx.strokeStyle='#19302a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(x,y);ctx.stroke()
  ctx.strokeStyle='#ffe6af';ctx.lineWidth=1.7;ctx.stroke()
  ctx.beginPath();ctx.arc(a,b,2.5,0,Math.PI*2);ctx.fillStyle='#ffedbd';ctx.fill()
 }
 for(const {x,y,dest} of markers){
  ctx.fillStyle=tones[dest.group];ctx.strokeStyle='#152c26';ctx.lineWidth=mini?1.5:2.5
  ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();ctx.stroke()
  ctx.fillStyle='#112923';ctx.font='bold '+(mini?10:Math.round(radius*1.12))+'px system-ui'
  ctx.fillText(dest.mark,x,y+.5)
  if(!mini)clickTargets.push([x,y,dest])
 }
 ctx.restore()
}

let padCursor=0, padHelp=false
function padHint(){
 padHelp=true
 const note=document.createElement('div')
 note.style.cssText="position:fixed;left:50%;bottom:8%;transform:translateX(-50%);max-width:90vw;width:max-content;pointer-events:none;color:#fff4d8;padding:10px 16px;background:#0b191cec;border-radius:10px;font:15px system-ui;text-align:center;z-index:1000"
 note.textContent="Геймпад подключён · Start — карта и управление · Back — навыки"
 document.body.append(note)
 setTimeout(()=>note.remove(),5300)
}
function padMenu(edge){
 const has=b=>!!(edge&(1<<b))
 if(window.gaylWolfPad?.(edge))return
 if(has(6)||has(4)||has(1)){
  if(open)toggle(false)
  else if(has(6)&&ready){
   shelf='places';selected='';group='';lastBook='';toggle(true)
   padCursor=0
   highlightSpot()
  }
  return
 }
 if(!open)return
 if(shelf!=='places'){setShelf('places');padCursor=0}
 const view=shown()
 const move=has(11)?-1:has(12)?1:has(13)?-5:has(14)?5:0
 padCursor=(padCursor+move+view.length)%view.length
 if(has(0))choosePlace(view[padCursor])
 else highlightSpot()
}
function highlightSpot(){
 const list=root.querySelectorAll('.spot')
 list.forEach((el,i)=>el.style.outline=i===padCursor?'2px solid #ffcf86':'')
 list[padCursor]?.scrollIntoView({block:'nearest'})
}
window.gaylEvents={padHint,padMenu,locations:showPlaces,get overview(){return open},photo(id,raw){photos[id]='data:image/jpeg;base64,'+raw;try{localStorage.setItem(photoKey(id),photos[id])}catch{}lastBook=''},pose(x,z,yaw){
 if(!ready|| (s.x===x&&s.z===z&&s.yaw===yaw))return
 s.x=x;s.z=z;s.yaw=yaw
 if(open||$('show').checked)draw(!open)
},take:()=>queue.shift()||'',sync:json=>{s=JSON.parse(json);syncMonth();$("save").disabled=s.compact===true;ready=true;if(s.preview.point&&proposal&&Math.abs(s.preview.point.x-proposal.x)<.002&&Math.abs(s.preview.point.z-proposal.z)<.002)proposal=s.preview.point&&{...s.preview.point,result:s.preview.result};refresh()}}
function eligible(r){return r.marker}
function picture(id){try{return photos[id]||localStorage.getItem(photoKey(id))}catch{return photos[id]}}
function trip(action,id){
 if(action==='restart'){delete photos[id];try{localStorage.removeItem(photoKey(id))}catch{}}
 selected=id;cmd(action,{id});toggle(false)
}
function book(){
 const data=s.forest
 $('booktitle').textContent=shelf==='places'?'Локации':'Лесные истории'
 $('panel').classList.toggle('places',shelf==='places')
 if(!data&&shelf!=='places')return
 const all=points(),entries=all.filter(r=>!r.route),routes=all.filter(r=>r.route)
 const rows=shelf==='stories'?entries:shelf==='routes'?routes:all.filter(r=>r.seen)
 const p=all.find(r=>r.id===selected)
 const hash=shelf==='places'?'locations'+group:JSON.stringify([shelf,selected,all.map(r=>[r.status,r.marker,r.seen,r.active,r.done,r.log])])
 if(lastBook===hash)return
 lastBook=hash
 const block=$('info');block.replaceChildren()
 function node(tag,txt,parent=block,style=''){const el=document.createElement(tag);el.textContent=txt;el.className=style;parent.append(el);return el}
 const nav=node('div','',block,'row')
 for(const [v,name] of [['places','Места'],['stories','Истории'],['routes','Стада и утки'],['seen','Журнал']]){
   node('button',name,nav,shelf===v?'em':'').onclick=()=>setShelf(v)
 }
 if(shelf==='places'){
   const help=node('p','Коснись метки или названия, чтобы перенести волка.')
   help.id='spotHelp'
   if(padHelp){
    const info=node('details','',block)
    node('summary','Геймпад · управление',info)
    node('p','Стики — движение и обзор. Наклон левого стика задаёт темп. LB — спринт, B — красться, LT — нюх, RT — укус или захват. RB — цель, Y — наблюдать, A — есть, X — пить. Нажатие стиков — масштаб. Крестовина ↑ вой, ↓ фокус, ← раны, → сон. Back — навыки, Start — карта.',info)
    help.textContent='Крестовина ↑ ↓ — выбор, ← → — по 5 мест. A — перейти, B — назад.'
   }
   const cats=node('div','',block,'row')
   for(const value of ['',...Object.keys(tones)])node('button',value||'Все',cats,value===group?'em':'').onclick=()=>{group=value;setShelf('places')}
   const list=node('div','',block,'spots')
   for(const dest of shown()){
    const near=Math.hypot(s.x-dest.x,s.z-dest.z)<85
    const btn=node('button','',list,near?'spot near':'spot')
    node('span',dest.mark,btn).style.background=tones[dest.group]
    btn.append(document.createTextNode(dest.name))
    btn.setAttribute('aria-label','Перейти · '+dest.name)
    btn.onclick=()=>choosePlace(dest)
   }
   return
 }
 if(p){
   const card=node('section','',block,'entry')
   const pic=picture(p.id)
   if(pic&&p.seen){const img=node('img','',card);img.src=pic;img.alt=p.name}
   node('h3',p.name,card)
   node('p',p.text,card)
   if(data.lab&&['Осень','Осень и зима','Лёд'].includes(p.status))node('p','При переходе включится сентябрь.',card)
   node('small',p.log.length?p.log.join(' · '):p.status,card)
   const buttons=node('div','',card,'row')
   if(p.ok&&!p.done&&(p.id!=='mischievous_raven'||data.lab||p.active))node('button',p.active?'К месту встречи':'Перейти',buttons,'em').onclick=()=>trip('visit',p.id)
   if(data.lab&&(p.seen||p.active||p.done))node('button','Заново',buttons).onclick=()=>trip('restart',p.id)
   if(p.active)node('button','Снимок',buttons).onclick=()=>trip('photo',p.id)
   if(data.lab){
     const inspect=node('details','',card)
     node('summary','Проверка встречи',inspect)
     node('small',p.id+' · '+p.event+' · seed '+data.seed+' · '+p.count+' участников · '+p.lod+' · '+data.us+' мкс · награда TBD',inspect)
     const q=p.spec
     node('p',p.route?q.kind+' × '+q.count+' · глубина '+q.depth.toFixed(2)+' м · уклон '+Math.round(Math.atan(q.slope)*180/Math.PI)+'° · путь 92 м · '+q.site.join(', '):q.join(' · '),inspect)
   }
 }
 if(shelf==='routes'&&!p){node('h3','Пробегания стад');node('p','Семь переходов оленей и семь кабаньих троп. Ниже ещё четыре места, где собираются кряквы.')}
 if(shelf==='seen'&&!rows.length)node('p','Понаблюдай за животными вблизи. Здесь появятся кадры твоих встреч.')
 if(!p)node('p',shelf==='routes'?'Выбери маршрут на карте. Группы движутся сами.':'Нажми на карту для переноса или выбери историю. Перетаскивай карту для обзора.')
 for(const r of rows){
   const b=node('button','',block,'story'+(r.id===selected?' chosen':''))
   const pic=r.seen&&picture(r.id)
   if(pic){const im=node('img','',b);im.src=pic;im.alt=''}
   const body=node('span','',b)
   node('b',(r.route?r.id+'  ':'')+r.name,body)
   node('small',r.status,body)
   b.onclick=()=>{focus(r.id);root.querySelector('aside').scrollTop=0}
 }
}
let lastMini=-Infinity
function draw(mini){
 if(mini && window.gaylTouch && performance.now()-lastMini<65)return
 const el=$(mini?'local':'map'),w=el.clientWidth,h=el.clientHeight;if(!w||!h)return
 if(mini)lastMini=performance.now()
 const d=Math.min(2,devicePixelRatio),ctx=el.getContext('2d')
 if(el.width!==Math.round(w*d)||el.height!==Math.round(h*d)){el.width=Math.round(w*d);el.height=Math.round(h*d)}
 ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h)
 const k=mini?w/(2*+$('scale').value):zoom,X=mini?s.x:cx,Z=mini?s.z:cz,angle=mini&&!$('north').checked?s.yaw:0
 const xy=(x,z)=>[w/2+k*((x-X)*Math.cos(angle)-(z-Z)*Math.sin(angle)),h/2+k*((x-X)*Math.sin(angle)+(z-Z)*Math.cos(angle))]
 ctx.save();ctx.translate(w/2,h/2);ctx.rotate(angle);ctx.scale(k,k);ctx.translate(-X,-Z)
 if(terrain.naturalWidth)ctx.drawImage(terrain,-5850,-1875,8000,8000)
 ctx.strokeStyle='#edd8aa';ctx.lineWidth=Math.max(1.6,1.25/k)
 for(const path of roads)ctx.stroke(path)
 ctx.restore();ctx.textAlign='center';ctx.textBaseline='middle'
 function label(text,x,y,color,font='bold 13px system-ui'){ctx.font=font;ctx.lineWidth=3;ctx.strokeStyle='#152c26';ctx.strokeText(text,x,y);ctx.fillStyle=color;ctx.fillText(text,x,y)}
 if(!mini){clickTargets=[];if(shelf!=='places')for(const [name,x,z] of atlas.poi){let [u,v]=xy(x,z);label(name+(/Farm|Village|Abbey/.test(name)?' *':''),u,v,'#f4e4c1','italic 15px Georgia')}}
 const route=points().find(r=>r.id===selected&&r.route)
 if(route&&!mini){
   const [a,b]=route.spec.axis
   ctx.beginPath();ctx.moveTo(...xy(route.x-a*46,route.z-b*46));ctx.lineTo(...xy(route.x+a*46,route.z+b*46));ctx.strokeStyle='#ffcd77';ctx.lineWidth=4;ctx.stroke()
 }
 if(mini||shelf!=='places')for(const r of points().filter(eligible)){
  const state=r.active?{phase:'Active'}:null,pos=null
  const [u,v]=xy(pos?.[0]??r.x,pos?.[2]??r.z)
  if(u<0||v<0||u>w||v>h)continue
  if(!mini&&($('heat').checked||selected===r.id)){ctx.fillStyle='#fbd07744';ctx.strokeStyle='#ffdfa5';ctx.lineWidth=1;ctx.beginPath();ctx.arc(u,v,Math.max(8,r.radius*k),0,7);ctx.fill();ctx.stroke()}
  if(!mini)clickTargets.push([u,v,r.id])
  if($('markers').checked)label('?',u,v,selected===r.id?'#ffcb6c':state?.phase==='Active'?'#84ffcd':'#fff5d6',mini?'bold 14px system-ui':'bold 22px system-ui')
 }
 if(!mini){
  for(const p of [...Object.values(draft),proposal])if(p){const [x,z]=xy(p.x,p.z);label('＋',x,z,'#88efff','bold 24px system-ui')}
  let unit=[1,5,10,20,50,100,250,500,1000,2000].filter(n=>n*zoom<110).pop()||1
  $('legend').textContent='↑ N　 '+unit+' м　 ·　 X '+cx.toFixed(0)+'　 Z '+cz.toFixed(0)
  $('legend').style.borderTop= '2px solid #eed197';$('legend').style.backgroundImage='linear-gradient(#efd6a0,#efd6a0)';$('legend').style.backgroundSize=unit*k+'px 3px';$('legend').style.backgroundRepeat='no-repeat'
 }
 if((mini&&$('markers').checked)||(!mini&&shelf==='places'))drawPlaces(mini,ctx,w,h,xy)
 let [x,y]=xy(s.x,s.z);ctx.save();ctx.translate(x,y);ctx.rotate(angle-s.yaw);ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(7,8);ctx.lineTo(0,5);ctx.lineTo(-7,8);ctx.closePath();ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='#13271e';ctx.lineWidth=2;ctx.stroke();ctx.restore()
}
function focus(id){selected=id;const p=points().find(r=>r.id===id);if(p&&(p.id!=='mischievous_raven'||p.active)){cx=p.x;cz=p.z;zoom=Math.max(zoom,3);$('kind').value=p.event;$('radius').value=p.radius}refresh()}
function refresh(){
 const m=$('mini');m.hidden=anatomyStudio||open||!ready;m.style.width=m.style.height=$('show').checked?$('size').value+'px':'42px';m.style.opacity=$('alpha').value
 $('local').hidden=!$('show').checked;m.style.backgroundColor='#162b23';m.setAttribute('aria-label','Карта');m.classList.toggle('compact',!$('show').checked)
 if(!open){if(ready&&$('show').checked)draw(true);return}
 $('clock').textContent=studio?'Справочный режим':((s.season||'Лето')+' · '+Math.floor(s.hour)+':'+String(Math.floor(s.hour%1*60)).padStart(2,'0')+' · '+s.weather)
 book()
 $('proposal').textContent=proposal?[proposal.x.toFixed(1),proposal.z.toFixed(1),proposal.result?.status||'Ожидает проверки',proposal.result?.reason||''].join(' · '):''
 $('stats').textContent=(s.samples||0)+' проверок · '+(s.us||0)+' мкс в среднем · '+s.journal.slice(0,4).map(r=>r.join(' ')).join(' / ')
 draw(false)
}
function toggle(value){
 if(studio&&!value)return
 if(!ready)return
 overviewFit=false;open=value;$('panel').hidden=!value;cmd('pause',{flag:open&&$('pause').checked})
 if(open){if(shelf==='places'){lastBook='';root.querySelector('aside').scrollTop=0}if(shelf==='seen'&&!selected)lastBook='';document.exitPointerLock?.();cx=s.x;cz=s.z;zoom=Math.min($('map').clientWidth,$('map').clientHeight)/1050;if(shelf==='places')fitPlaces()}
 else {
  if(window.gaylTouch){
   // Release the full-screen 2D surface until the next map visit.
   $('map').width=$('map').height=1
   lastMini=-Infinity
  }
  document.getElementById('canvas')?.focus()
 }
 refresh()
}
$('mini').onclick=()=>toggle(true);$('close').onclick=()=>toggle(false);$('close').hidden=studio
$('jump').onchange=()=>focus($('jump').value)
$('home').onclick=()=>{overviewFit=false;cx=s.x;cz=s.z;zoom=1.5;refresh()}
$('all').onclick=()=>{fitPlaces();refresh()}
function scale(f,x=0,y=0){overviewFit=false;let prev=zoom;zoom=Math.min(14,Math.max(.011,zoom*f));cx+=x*(1/prev-1/zoom);cz+=y*(1/prev-1/zoom);refresh()}
$('plus').onclick=()=>scale(1.6);$('minus').onclick=()=>scale(1/1.6)
const el=$('map')
el.onwheel=e=>{e.preventDefault();scale(Math.exp(-.001*e.deltaY),e.offsetX-el.clientWidth/2,e.offsetY-el.clientHeight/2)}
el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);pin.set(e.pointerId,[e.clientX,e.clientY]);drag=pin.size>1?20:0}
el.onpointermove=e=>{const a=pin.get(e.pointerId);if(!a)return
 let dx=e.clientX-a[0],dy=e.clientY-a[1];drag+=Math.hypot(dx,dy)
 overviewFit=false;if(pin.size===1){cx-=dx/zoom;cz-=dy/zoom}else{const b=[...pin.values()].find(v=>v!==a);scale(Math.hypot(e.clientX-b[0],e.clientY-b[1])/Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])))}
 pin.set(e.pointerId,[e.clientX,e.clientY]);refresh()}
el.onpointercancel=e=>{drag=20;pin.delete(e.pointerId)}
el.onpointerup=e=>{pin.delete(e.pointerId);if(drag>6)return
 if(pick){pick=false;$('pick').classList.remove('em');const x=cx+(e.offsetX-el.clientWidth/2)/zoom,z=cz+(e.offsetY-el.clientHeight/2)/zoom
 if(x< -5850||x>2150||z< -1875||z>6125)return
 proposal={x,z,kind:$('kind').value,radius:+$('radius').value};cmd('preview',proposal);refresh();return}
 let best=shelf==='places'?22:19;let id='';for(const [x,y,key] of clickTargets){let d=Math.hypot(e.offsetX-x,e.offsetY-y);if(d<best){best=d;id=key}}if(id&&typeof id==='object'){choosePlace(id);return}if(id){shelf='stories';focus(id);root.querySelector('aside').scrollTop=0}
 else if(!studio){
   const x=cx+(e.offsetX-el.clientWidth/2)/zoom,z=cz+(e.offsetY-el.clientHeight/2)/zoom
   if(x< -5850||x>2150||z< -1875||z>6125)return
   cmd('warp',{id:'',x,z});toggle(false)
 }}
for(const id of ['force','stop','reset','validate'])$(id).onclick=()=>{cmd(id);if(id==='force'&&$('pause').checked){$('pause').checked=false;cmd('pause',{flag:false})}}
$('density').onchange=()=>cmd('density',{value:+$('density').value})
$('pause').onchange=()=>cmd('pause',{flag:$('pause').checked})
$('pick').onclick=()=>{pick=!pick;$('pick').classList.toggle('em',pick)}
$('approve').onclick=()=>{const pos=proposal?.result?.pos;if(!pos?.length)return;$('status').textContent='Сохранено в черновике';let id=proposal.id||'new-'+Date.now();draft[id]={id,event:proposal.event,x:pos[0],y:pos[1],z:pos[2],radius:proposal.radius};proposal=null;refresh()}
$('reject').onclick=()=>{proposal=null;refresh()}
$('remove').onclick=()=>{if(confirm('Очистить локальные черновики?')){draft={};refresh()}}
$('save').onclick=()=>{let a=document.createElement('a');a.download='GAYL-locations.json';a.href=URL.createObjectURL(new Blob([JSON.stringify({version:'1.1',world:'level1',draft,history:s.history,reports:s.reports},null,2)]));a.click();URL.revokeObjectURL(a.href)}
$('load').onchange=async e=>{try{let d=JSON.parse(await e.target.files[0].text());if(d.version!=='1.1'||d.world!=='level1'||Object.values(d.draft).some(p=>!Object.hasOwn(atlas.types,p.event)||!Number.isFinite(p.x)||!Number.isFinite(p.z)||p.x< -5850||p.x>2150||p.z< -1875||p.z>6125))throw Error();draft=d.draft;$('status').textContent='Черновик загружен. Требуется повторная проверка.';refresh()}catch{$('status').textContent='Проверьте JSON'}}
for(const [key,e] of Object.entries(atlas.types))if(e.status==='Prototype')$('kind').add(new Option(e.name,key))
const fields={cat:'category',rarity:'rarity',season:'season',time:'time',weather:'weather'}
for(const [id,k] of Object.entries(fields))for(const val of new Set(Object.values(atlas.types).map(e=>e[k])))$(id).add(new Option(val,val))
function library(){$('lib').replaceChildren();for(const e of Object.values(atlas.types))if(Object.entries(fields).every(([id,k])=>!$(id).value||$(id).value===e[k])&&($('filter').value!=='Planned'||e.status==='Planned')&&($('filter').value!=='Rare'||['Rare','Exceptional'].includes(e.rarity))){const d=document.createElement('p');d.textContent=e.name+' · '+e.status+' — '+e.description;$('lib').append(d)}}
root.addEventListener('input',e=>{if(e.target.id==='jump')return;library();refresh()});library()
addEventListener('keydown',e=>{if(!ready||e.repeat)return;if(e.code==='KeyJ'&&!new URLSearchParams(location.search).has('fight')){e.preventDefault();e.stopImmediatePropagation();shelf='seen';selected='';toggle(!open);return}if(e.code==='KeyM'||(open&&e.code==='Escape')){e.preventDefault();e.stopImmediatePropagation();toggle(!open)}else if(open)e.stopImmediatePropagation()},true)
addEventListener('resize',()=>{if(open&&overviewFit)fitPlaces();refresh()})
terrain.onload=refresh;terrain.src=new URL('terrain.png',base)
refresh();if(studio){
 $('pick').closest('details').hidden=true
 $('force').closest('details').hidden=true
 $('pause').parentElement.hidden=true
 $('show').closest('details').hidden=true
 const link=document.createElement('a');link.textContent='Запустить игру с картой →';link.href='play.html';link.style.color='#efd7a3';$('info').after(link)
 toggle(true);$('all').click()
}
})()
