// Extension of the existing Atmosphere Studio bridge, only for ?air=1&atlas=1.
window.addEventListener('DOMContentLoaded', () => {
'use strict';
const studio=window.gaylAtmosphere, params=new URLSearchParams(location.search);
if(!studio || params.get('atlas')!=='1')return;
const lighting=['Текущая игра','Свет и туман','Свет, туман и вода','Высотный туман'];
const lightIndex=Math.max(0,'ABCD'.indexOf((params.get('light')||'A').toUpperCase()));
const study=params.has('light');
const weatherNames=["Clear", "Light Clouds", "Partly Cloudy", "Broken Clouds", "Overcast", "Drizzle", "Light Rain", "Steady Rain", "Heavy Rain", "Hail", "Freezing Rain", "Graupel", "Thunderstorm", "Ground Mist", "Dense Fog", "Frost", "Sleet", "Light Snow", "Heavy Snow", "Snowstorm", "Thaw", "Windy", "Torrential Rain", "Lightning"];
const title={О:'Обычное',Н:'Необычное',Р:'Редкое',В:'Очень редкое',И:'Исключительное'};
const fields={category:'Тема',season:'Сезон',period:'Время',rarity:'Редкость',status:'Статус'};
const airControls=[
 ['lightPhase','Фаза луны',0,1,.01],['airMass','Плотность',0,2.5,.01],['fogHeight','Высота, м',2,50,.5],
 ['fillGain','Рассеянный',0,1.75,.01],['nightFloor','Свет ночью',0,.32,.001],['lightExposure','Экспозиция',.65,1.5,.01],['frontRate','Переход, ×',.25,4,.05]];
const controls=[...airControls,
 ['hour','Часы',0,23.98,.01],['windDir','Направление, °',-180,180,1],['windSpeed','Ветер',0,5,.05],
 ['humidity','Влажность',0,1,.01],['coverage','Облачность',0,1,.01],['sunAlt','Солнце, °',-85,85,.1],
 ['sunAz','Азимут, °',-180,180,1],['moonAlt','Луна, °',-85,85,.1],['moonAz','Азимут, °',-180,180,1],['tones','Тоны',4,8,1]
];
let send,rows,all,live,frame,root,chosen,pending;
const $=s=>root.querySelector(s), post=o=>send(JSON.stringify({atlas:o}));
const time=h=>[Math.floor(h),Math.floor(h*60)%60].map(n=>('0'+n).slice(-2)).join(':');
const label=k=>title[k]||({prototype:'Прототип',planned:'В плане'})[k]||k;
studio.sync=()=>{};
studio.ready=callback=>{
 send=callback;
 setTimeout(()=>post({init:true}),0);
};
studio.catalog=raw=>{
 const data=JSON.parse(raw);
 rows=data.rows;
 all=Object.values(rows).sort((a,b)=>a.id.localeCompare(b.id));
 live=all.filter(e=>e.status==='prototype');
 const host=document.getElementById('studio');
 host.hidden=false;
 // Other tools attach shadow hosts asynchronously during world setup.
 function hideTools(){
  for(const el of document.body.children)if(el!==host&&(el.id==='wolfBook'||el.shadowRoot?.querySelector('#mini,#open[title],#open[hidden],#close[aria-label="Закрыть"]')))el.style.setProperty('display','none','important');
 }
 hideTools();
 new MutationObserver(hideTools).observe(document.body,{childList:true});
 setTimeout(hideTools,800);
 host.replaceChildren();
 root=host.attachShadow({mode:"open"});
 root.innerHTML=`
 <style>
 :host{all:initial;position:fixed;inset:0;z-index:2147483600;pointer-events:none;color:#f6f2e6;font:14px/1.38 system-ui,-apple-system,sans-serif;font-variant-numeric:tabular-nums;--gold:#f4c888;--ink:#112029;--line:#ffffff27}
 *{box-sizing:border-box} [hidden]{display:none!important}
 .float{background:#0c1a20eb;border:1px solid #cbe8e43d;position:absolute;border-radius:15px;box-shadow:0 6px 24px #07101738;pointer-events:auto}
 #top{display:flex;gap:8px;align-items:center;left:12px;top:max(12px,env(safe-area-inset-top));padding:6px;max-width:calc(100% - 24px)}
 button,select,input{color:inherit;background:#ffffff0c;border:1px solid var(--line);font:inherit;padding:6px 10px;min-height:34px;border-radius:9px;cursor:pointer;min-width:0;outline-offset:2px}
 option{color:#eaf3ee;background:var(--ink)}
 button:hover,select:hover{background:#ffffff21} button:active{transform:translateY(1px)}
 button.hot,button[aria-pressed="true"]{background:var(--gold);color:var(--ink);font-weight:650}
 #openAtlas{font-weight:700;text-align:left;background:none;display:flex;align-items:center;gap:11px;overflow:hidden;border:0}
 #openAtlas b{letter-spacing:.17em;color:var(--gold);font-size:11px}
 #summary{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 #drawer{top:calc(max(12px,env(safe-area-inset-top)) + 56px);left:12px;max-height:calc(100% - 80px - env(safe-area-inset-top));width:min(343px,100% - 24px);overflow:auto;padding:14px;scrollbar-color:#738987 transparent;overscroll-behavior:contain}
 strong,output,#badge{color:var(--gold)}small,p{display:block;color:#c3d3d4;margin:6px 0;font-size:12px}
 h3{font-size:16px;margin:0;flex:1}hr{border:0;border-top:1px solid var(--line);margin:12px 0}
 .row,.grid{display:flex;align-items:center;gap:6px;margin:6px 0}.row>*{flex:1}.grid{display:grid;grid-template-columns:1fr 1fr}
 #catalog{width:100%;font-weight:600;font-size:15px;background:#2c434b}
 #strip{display:flex;align-items:center;gap:5px;bottom:max(12px,env(safe-area-inset-bottom));right:12px;padding:5px;max-width:calc(100% - 24px);overflow:auto}
 #strip span{padding:0 7px;font-size:12px;white-space:nowrap}
 #strip button{min-width:32px}#pause{font-family:Arial,sans-serif}#strip button:first-of-type{margin-left:2px}
 label{display:grid;grid-template-columns:112px 1fr 42px;align-items:center;gap:4px;font-size:12px}
 input[type="range"]{width:100%;padding:0;margin:0;accent-color:var(--gold);min-height:29px}
 output{text-align:right}summary{cursor:pointer;font-weight:650;padding:4px 0}details{padding:4px 0}
 .legend{font-size:10px;letter-spacing:.15em;color:#99b8bd;font-weight:700} .pick{display:flex;align-items:center;gap:8px}
 #seed{width:76px} .check{display:flex;align-items:center;font-size:13px}input[type=checkbox]{accent-color:var(--gold);min-height:20px}
 #feedback{white-space:pre-line}#note{color:#f8ca86}
 @media(max-width:720px),(max-height:420px){:host{font-size:13px} #openAtlas b,#perf,#strip span.hint{display:none}#openAtlas{flex:1}#top{gap:3px} #strip{bottom:8px;right:8px} #drawer{z-index:2}#drawer:not([hidden])~#strip{display:none}}
 #inspect,#precip,#testLOD{width:100%;margin:4px 0}
 #numbers{white-space:pre-line;font:12px/1.5 ui-monospace,monospace;color:#cce1e3}
 #strip button[data-light]{min-width:34px;font-weight:650}
 #strip [aria-pressed=true]{background:#f5c37e;color:#182328}
 #scope{letter-spacing:.14em;font-weight:700;font-size:10px!important;color:#f5c37e}
 #drawer{z-index:4}
 #airHeading{margin:0 0 8px;letter-spacing:.14em;color:var(--gold);font-size:11px;font-weight:700}
 @media(max-width:450px){#strip{left:8px;justify-content:space-around;gap:2px}#scope{display:none}#strip span{padding:0 3px}}
 </style>
 <div id="top" class="float">
 <button id="openAtlas" aria-expanded="false"><b>GAYL</b><span id="summary">Атлас неба</span> ▾</button>
 <button id="back" title="Предыдущая сцена">‹</button><button id="next" title="Следующая сцена">›</button>
 <button class="hot" id="panel">Атлас</button></div>
 <section id="drawer" class="float" hidden>
 <div id="airHeading">GAYL  /  СВЕТ И ВОЗДУХ</div>
 <div class="pick"><h3>Атлас неба</h3><small>60 из 60 · прототип</small><button id="close">×</button></div>
 <select aria-label="Все сценарии" id="catalog"></select>
 <div class="row" id="abc"></div>
 <small id="styleLabel"></small>
 <div class="grid"><button data-view="valley">Долина</button><button data-view="wolf">За волком</button></div>
 <label class="check"><input type="checkbox" id="fixedView">Сохранять ракурс при смене неба</label>
 <select id="precip" aria-label="Погода"><option value="">Погода сценария</option>${weatherNames.map(x=>'<option>'+x+'</option>').join('')}</select>
 <details><summary>Свет и туман</summary>
 <div id="airRanges"></div>
 <div class="row"><button id="phaseAuto">Фаза по орбите</button><button id="normalAir">Сброс света</button></div>
 <small>В A действуют исходные свет и туман. Фаза, время и погода общие для сравнения.</small></details>
 <details><summary>Диагностика</summary>
 <select id="inspect" aria-label="Диагностический вид">${['Весь кадр','Прямой свет','Рассеянный свет','Пропускание T','Рассеяние в воздухе','Поверхность без тумана','Уровни детализации','Облачное затенение','Отражение воды'].map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')}</select>
 <div class="row"><button data-view="probes">Эталоны</button><button data-view="valley">К долине</button></div>
 <select id="testLOD" aria-label="Модели тестовых дубов"><option value="-1">Дубы по расстоянию</option>${[0,1,2,3,4].map(i=>'<option value="'+i+'">Все дубы стенда · LOD '+i+'</option>').join('')}</select>
 <small>Только на стенде. Серые карточки слева направо на глубинах 10, 50, 100, 200 и 500 м.</small>
 <p id="numbers"></p><small>Свет и воздух · Atmosphere Director<br>Погода · Living Weather<br>Облачность · Sky Atlas<br>Прямой и рассеянный свет изолируют лампы и окружение. Эмиссия материалов остаётся.</small>
 </details><hr>
 <a href="compare/" target="_blank" rel="noopener" style="color:#f5cf88;display:block;margin:10px 0">Кадры до и после · Видео ↗</a>
 <a href="gallery.html"  target="_blank" rel="noopener" style="color:#f5cf88;display:inline-block;margin:3px 0 8px">Галерея всех 60 сценариев ↗</a><div class="grid" id="filters"></div>
 <small>Стрелки листают выбранную группу. Номер в ссылке открывает этот же вид.</small>
 <div id="badge"></div><p id="why"></p><small id="note"></small>
 <div class="row"><button id="reset">Сброс</button><button id="draw">По погоде</button><button id="front">Переход</button></div>
 <small>Переход ведёт от утра к грозе, радуге и закату за 63 с. Время можно остановить.</small><hr>
 <div class="legend">КАМЕРА</div>
 <div class="grid"><button data-view="sky">К явлению</button><button data-view="wolf">За волком</button><button data-view="field">Луг</button><button data-view="forest">Лес</button><button data-view="water">У воды</button><button id="shot">Снимок PNG</button></div>
 <small>Веди по небу для поворота. WASD — полёт, Q и E — высота. Стрелки меняют сцену.</small>
 <details open><summary>Время и атмосфера</summary>
 <div class="row">Seed <input type="number" id="seed" min="1" max="9999"><button id="roll">↻</button>
 <select id="speed" aria-label="Ход времени"><option value="0">Часы стоят</option><option value="1">1×</option><option value="6">6×</option><option value="18">18×</option><option value="60">60×</option></select></div>
 <div id="sliders"></div><small>Высоту светил можно задать вручную до выбора следующей сцены.</small>
 <label class="check"><input id="shadow" type="checkbox" checked>Тени облаков</label>
 <label class="check"><input id="safe" type="checkbox" checked>Без вспышек молнии</label>
 </details>
 <details><summary>Слои и замеры</summary><p id="feedback"></p><div class="legend">ОБЛАКА</div><div class="grid">${['Исходный','Мягкий','Органика','Кино'].map((n,i)=>'<button data-mode="'+i+'">'+n+'</button>').join('')}</div><small> Для сравнения поставь сцену на паузу.</small></details>
 <div class="row"><button id="save">Сохранить вид</button><button id="restore">Вернуть вид</button></div><small id="msg"></small>
 </section>
 <div id="strip" class="float"><span id="perf"></span><button id="pause" title="Пауза">II</button><span id="clock"></span>
 <span id="scope">СВЕТ</span></div>`;
 for(const el of [$('#abc'),$('#strip')])el.insertAdjacentHTML('beforeend',lighting.map((n,i)=>'<button data-light="'+i+'" title="'+n+'">'+'ABCD'[i]+'</button>').join(''));
 root.querySelectorAll('[data-light]').forEach(b=>b.onclick=()=>{
  post({lighting:+b.dataset.light});
  const url=new URL(location.href);url.searchParams.set('light','ABCD'[+b.dataset.light]);history.replaceState(null,'',url);
 });
 $('#fixedView').onchange=e=>post({fixedView:e.target.checked});
 $('#inspect').onchange=e=>post({inspection:+e.target.value});
 $('#testLOD').onchange=e=>post({testLOD:+e.target.value,view:'probes'});
 $('#precip').onchange=e=>post({profileWeather:e.target.value});
 $('#phaseAuto').onclick=()=>post({lightAuto:true});
 $('#normalAir').onclick=()=>post({lightAuto:true,airMass:1,fogHeight:12,fillGain:1,nightFloor:.196,lightExposure:1,frontRate:1,inspection:0});
 for(const [key,name] of Object.entries(fields)){
  const f=document.createElement('select');f.id=key;f.ariaLabel=name;f.add(new Option(name,''));
  for(const v of new Set(all.map(x=>x[key])))f.add(new Option(label(v),v));
  f.onchange=filter;$('#filters').append(f);
 }
 const reset=document.createElement('button');reset.textContent='Все 60';reset.onclick=clear;$('#filters').append(reset);
 for(const [k,t,min,max,step] of controls){
  const l=document.createElement('label');l.innerHTML='<span>'+t+'</span><input id="'+k+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'"><output></output>';
  const el=l.querySelector('input');el.oninput=()=>{el.nextElementSibling.value=k==='hour'?time(+el.value):el.value;post({[k]:+el.value})};$(airControls.some(x=>x[0]===k)?'#airRanges':'#sliders').append(l);
 }
 $('#panel').onclick=$('#openAtlas').onclick=()=>toggle($('#drawer').hidden);
 $('#close').onclick=()=>toggle(false);
 $('#catalog').onchange=e=>select(e.target.value,true);
 $('#next').onclick=()=>step(1);$('#back').onclick=()=>step(-1);
 $('#reset').onclick=()=>select(chosen,true);
 $('#pause').onclick=()=>post({paused:!frame?.paused});
 $('#front').onclick=()=>{pending=null;post({route:true});toggle(false)};
 $('#draw').onclick=()=>{pending=null;post({random:true})};
 $('#roll').onclick=()=>post({seed:1+Math.floor(Math.random()*9999)});
 for(const k of ['seed','speed','safe','shadow'])$('#'+k).onchange=e=>post({[k]:e.target.type==='checkbox'?e.target.checked:+e.target.value});
 root.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{post({view:b.dataset.view,testLOD:+$('#testLOD').value});toggle(false)});
 root.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>post({mode:+b.dataset.mode}));
 $('#shot').onclick=()=>post({capture:true});
 $('#save').onclick=()=>{
  if(!frame||frame.route>=0||frame.front<1){$('#msg').textContent='Дождись завершения перехода';return}
  try{localStorage.setItem('gayl.sky.v1',JSON.stringify({...frame,testLOD:+$("#testLOD").value}));$('#msg').textContent='Вид сохранён на этом устройстве'}catch{$('#msg').textContent='Хранилище браузера недоступно'}
 };
 $('#restore').onclick=()=>{
  try{
   const o=JSON.parse(localStorage.getItem('gayl.sky.v1'));
   if(!o||rows[o.id]?.status!=='prototype'||o.eye.length!==5||o.drift.length!==2||![...o.eye,...o.drift,o.day,o.clock,o.seed,o.hour].every(Number.isFinite))throw Error();
   $("#testLOD").value=o.testLOD??-1;pending=null;post({...o.settings,...o.controls,probeView:o.probeView,testLOD:o.testLOD,lighting:o.lighting,inspection:o.inspection,fixedView:o.fixedView,profileWeather:o.profileWeather,lightAuto:true,id:o.id,reset:true,seed:o.seed,clock:o.clock,local:o.local,day:o.day,drift:o.drift,eye:o.eye,hour:o.hour,restore:true,mode:o.mode,tones:o.tones,shadow:o.shadow,safe:o.safe,paused:o.paused,speed:o.speed});
   $('#msg').textContent='Вид восстановлен';
  }catch{$('#msg').textContent='Нет сохранённого вида'}
 };
 installCamera();
 const id=String(params.get('sky')||(study?42:50)).padStart(2,'0');
 chosen=rows[id]?.status==='prototype'?id:'49';
 filter();
 setTimeout(()=>{if(study){
  post({id:chosen,reset:true,lighting:lightIndex,view:'valley',paused:true,fixedView:true,...(chosen==='42'?{lightPhase:0}:{})});
  toggle(false);
 }else select(chosen,true);if(rows[id]&&id!==chosen){select(id);toggle(true)}},0);
};
function toggle(open){$('#drawer').hidden=!open;$('#openAtlas').setAttribute('aria-expanded',open);$('#panel').textContent=open?'Скрыть':'Атлас'}
function clear(){Object.keys(fields).forEach(k=>$('#'+k).value='');filter()}
function filter(){
 const list=all.filter(x=>Object.keys(fields).every(k=>!$('#'+k).value||$('#'+k).value===x[k]));
 const el=$('#catalog');el.replaceChildren();
 for(const x of list)el.add(new Option(x.id+' · '+x.ru+(x.status==='planned'?'  ◌':''),x.id));
 el.disabled=!list.length;
 if(!list.length){$('#why').textContent='Нет совпадений';$('#badge').textContent='';return}
 const visible=list.some(x=>x.id===chosen);
 el.value=visible?chosen:list[0].id;
 pending=visible?null:el.value;
 if(!visible){
  el.selectedIndex=-1;
  $('#badge').textContent='Найдено '+list.length;
  $('#why').textContent='Сейчас в кадре '+chosen+' · '+rows[chosen].ru;
 }else describe(rows[el.value]);
}
function describe(x){
 $('#badge').textContent=label(x.rarity)+' · '+x.season+' · '+x.period;
 $('#why').textContent=x.conditions+(x.status==='planned'?' · В плане. В кадре остаётся сцена '+chosen+'.':'');
}
function select(id,reset=false){
 const p=rows[id];if(!p)return;
 pending=p.status==='prototype'?null:id;
 $('#catalog').value=id;describe(p);
 if(pending)return;
 chosen=id;post({id,reset,...(study&&id==="42"?{lightPhase:0}:{})});
 const url=new URL(location.href);url.searchParams.set('sky',id);history.replaceState(null,'',url);toggle(false);
}
function step(n){
 const list=Array.from($('#catalog').options,o=>o.value).filter(v=>rows[v].status==='prototype');
 if(!list.length)return;
 const i=list.indexOf(chosen);
 select(list[i<0?(n===1?0:list.length-1):(i+n+list.length)%list.length],true);
}
studio.readout=json=>{
 const f=frame=JSON.parse(json),p=rows[f.id];if(!p)return;
 if(chosen!==f.id&&!pending){chosen=f.id;filter()}
 $('#summary').textContent=p.id+' · '+p.ru;
 $('#perf').textContent=f.fps+' FPS';
 $('#clock').textContent=time(f.hour);
 $('#pause').textContent=f.paused?'▶':'II';
 $('#front').textContent=f.route>=0?'Стоп':'Переход';
 root.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mode===f.mode));
 $('#note').textContent=pending?'':(f.note||f.reason||({56:'Геомагнитное окно задано вручную',57:'Короткие следы метеоров каждые несколько секунд',58:'Ускоренная демонстрация · 35 секунд. Сброс повторяет затмение',23:'Мягкое свечение внутри туч. Вспышки молнии включаются отдельно'}[p.id]||'Условия подходят'));
 root.querySelectorAll('[data-light]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.light===f.lighting));
 $('#styleLabel').textContent='ABCD'[f.lighting]+' · '+lighting[f.lighting]+'  /  '+f.weather;
 $('#fixedView').checked=f.fixedView;
 $('#inspect').value=f.inspection;$('#precip').value=f.profileWeather;
 const q=f.light;
 if(q&&q.sun){
  const n=x=>Number(x).toFixed(2);
  $('#numbers').textContent=['Солнце '+n(q.solarEnergy)+'  Луна '+n(q.lunarEnergy),'Облака '+n(q.cover)+'  Свет '+n(q.transmit),'Окружение '+n(q.ambient)+'  #'+q.ambientColor,'Горизонт #'+q.horizon,'Влажность '+n(q.humidity)+'  Туман '+n(q.fog),'Экспозиция '+n(q.exposure)+'  Вспышка '+n(q.flash)].join('\n');
 }
 const v={lightPhase:f.phase,...f.controls,hour:f.hour,windDir:f.dir,windSpeed:f.wind,humidity:f.humidity,coverage:f.cover,sunAlt:f.alt,sunAz:f.az,moonAlt:f.lunar,moonAz:f.moonAz,tones:f.tones,seed:f.seed,speed:f.speed};
 for(const [k,n] of Object.entries(v)){
  const el=$('#'+k);if(root.activeElement===el)continue;el.value=n;if(airControls.slice(1,6).some(x=>x[0]===k))el.disabled=f.lighting===0;
  if(el.type==='range')el.nextElementSibling.value=k==='hour'?time(n):String(Math.round(n*100)/100);
 }
 for(const k of ['safe','shadow'])$('#'+k).checked=f[k];
 $('#feedback').textContent=p.en+' · '+f.weather+'\n'+p.types.map((s,i)=>s+' · '+p.km[i]+' км').join('\n')+'\nЛуна '+Math.round(f.phase*100)+'% · '+f.size.join(' × ')+'\n'+f.calls+' вызовов · P95 '+(f.p95??'—')+' мс\nGodot '+(f.ram?Math.round(f.ram/1048576)+' МиБ':'—')+' · GPU —';
};
function installCamera(){
 let prev=null,dx=0,dy=0,wait=false;
 window.addEventListener('pointerdown',e=>{if(e.target.tagName==='CANVAS'){prev=[e.clientX,e.clientY];toggle(false)}},true);
 window.addEventListener('pointermove',e=>{
  if(!prev)return;
  dx+=e.clientX-prev[0];dy+=e.clientY-prev[1];prev=[e.clientX,e.clientY];
  if(!wait){wait=true;requestAnimationFrame(()=>{post({look:[dx*.004,dy*.004]});dx=dy=0;wait=false})}
 },true);
 for(const k of ['pointerup','pointercancel','blur'])window.addEventListener(k,()=>prev=null,true);
 window.addEventListener('keydown',e=>{
  if(e.target===document.getElementById('studio')||e.ctrlKey||e.metaKey||e.altKey)return;
  const move={KeyW:[0,0,-1],KeyS:[0,0,1],KeyD:[1,0,0],KeyA:[-1,0,0],KeyQ:[0,-1,0],KeyE:[0,1,0]}[e.code];
  if(move)post({move:move.map(n=>n*(e.shiftKey?3:.7))});
  if(e.code==='ArrowRight'||e.code==='ArrowLeft')step(e.code==='ArrowRight'?1:-1);
  if(e.code==='Space'&&!e.repeat)$('#pause').click();
  if(e.code==='Escape')toggle(false);
 },true);
}
});
