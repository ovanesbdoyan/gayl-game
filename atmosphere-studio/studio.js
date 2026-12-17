(() => {
"use strict";
const groups={
 "Орбиты":[["sunAlt","Высота солнца °",-89,89],["sunAz","Азимут солнца °",-180,180],["moonAlt","Высота луны °",-89,89],["moonAz","Азимут луны °",-180,180],["phase","Фаза луны",0,1]],
 "Свет":[["sunColor","Солнце"],["sunEnergy","Сила солнца",0,4],["moonColor","Луна"],["moonEnergy","Сила луны",0,2],["ambientColor","Заполнение"],["ambient","Сила заполнения",0,2],["softness","Мягкость теней",0,4],["shadow","Плотность теней",0,1],["transmission","Просвет листвы",0,1]],
 "Воздух":[["haze","Дымка"],["density","Плотность",0,8],["start","Начало, м",0,500],["falloff","Кривая",.1,4],["opacity","Предел",0,1],["heightFog","Высотный туман",0,4],["decay","Спад, м",1,70],["mist","Туман в долине",0,2],["mistHeight","Высота, м",.2,20],["rays","Лучи",0,2],["humidity","Влажность",0,1]],
 "Небо":[["zenith","Зенит"],["horizon","Горизонт"],["gradient","Градиент",1,20],["coverage","Облачность",0,1.2],["cloudDensity","Плотность",0,1.5],["cloudScale","Масштаб",.2,4],["cloudHeight","Высота",.2,4],["cloudSpeed","Скорость",0,5],["softnessCloud","Мягкость",.01,.5],["sunGlow","Ореол солнца",0,3],["moonGlow","Ореол луны",0,3],["stars","Звёзды",0,3]],
 "Цвет":[["exposure","Экспозиция",.25,3],["brightness","Яркость",.25,2],["contrast","Контраст",.25,2],["saturation","Насыщенность",0,2],["temperature","Температура",-1,1],["bloom","Свечение",0,2]],
 "Мир":[["variation","Оттенки травы",0,2],["warmth","Тепло листвы",-1,1],["windSpeed","Ветер",0,5],["windDir","Направление °",-180,180],["reflection","Отражение",0,3],["roughness","Рябь",0,1],["rain","Дождь",0,1],["wet","Влажность почвы",0,1]]
};
const root=document.createElement('div');
root.id='studio';
root.hidden=true;
document.body.append(root);
document.title='GAYL · Atmosphere Studio';
root.innerHTML=`
<style>
#studio{position:fixed;left:14px;top:14px;color:#f1f2ea;font:13px/1.4 system-ui;z-index:15;accent-color:#f4c277}
#studio *{box-sizing:border-box}
#studio section,#studio>button{background:#10191df2;border:1px solid #ffffff35;border-radius:16px;box-shadow:0 10px 40px #0004;padding:14px}
#studio section{width:min(320px,93vw);max-height:calc(100dvh - 28px);overflow:auto;scrollbar-width:thin;scrollbar-color:#68726e transparent}
#studio [hidden]{display:none!important}
#studio header,#studio .row,#studio label{display:flex;gap:6px;align-items:center;margin:6px 0}
#studio header{margin:0 0 14px;font-weight:550}
#studio strong,#studio output,#studio b{color:#ffd18a;font-variant-numeric:tabular-nums}
#studio strong{letter-spacing:3px;font-size:16px}
#studio button,#studio select{font:inherit;color:inherit;background:#273236;border:1px solid #ffffff18;border-radius:7px;padding:6px;cursor:pointer;flex:1;min-width:0}
#studio button:hover,#studio button.on{background:#465353}
#studio .primary{background:#f3c585;color:#192223;font-weight:650}
#studio button:disabled,#studio fieldset:disabled{opacity:.45}
#studio header button,#studio label button{flex:none;margin-left:auto;padding:2px 7px}
#studio input{margin:0;min-width:0;cursor:pointer}
#studio input[type=range]{width:100%}
#studio input[type=color]{height:24px;width:100%;background:none;border:none}
#studio #clock{font-size:21px;flex:1}
#studio fieldset{border:none;border-top:1px solid #ffffff26;padding:7px 0;margin:10px 0}
#studio nav{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:6px 0 10px}
#studio label{display:grid;grid-template-columns:107px 1fr 39px 24px;font-size:12px}
#studio label output{text-align:right}
#studio small{color:#b8c6c8;display:block;font-size:11px}
#studio #open{position:fixed;top:12px;right:14px;padding:9px 13px}
</style>
<button id="open" hidden>☼ Студия</button>
<section>
<header><strong>GAYL</strong> Atmosphere Studio <button id="hide" title="Скрыть панель">−</button></header>
<div class="row"><select id="preset" aria-label="Пресет"></select><button id="load" style="flex:none">Загрузить</button></div>
<div class="row"><button id="before">До · 0.36</button><button id="after">После</button><button id="shot">Снимок</button></div>
<div class="row"><b id="clock"></b><button id="pause"></button><select id="speed" aria-label="Скорость"></select></div>
<input type="range" id="hour" min="0" max="1440" step="1" aria-label="Время суток">
<div class="row"><select id="weather" aria-label="Погода"></select><select id="quality" aria-label="Качество"><option>Низкое</option><option selected>Среднее</option><option>Высокое</option></select></div>
<div class="row"><button id="play" class="primary">Применить в игре</button><button id="home">К поляне</button></div>
<fieldset><nav></nav><div id="params"></div><small id="hint"></small></fieldset>
<div class="row"><button id="save">Сохранить</button><button id="dup">Дубликат</button><button id="reset">Сброс</button></div>
<div class="row"><button id="export">↓ JSON</button><button id="import">↑ JSON</button><button id="copy">Копировать</button></div>
<input id="file" type="file" hidden accept=".json">
<small id="note">Только в этой сессии. Пресеты хранятся в браузере.</small>
</section>`;
const $=s=>root.querySelector(s), on=(id,fn)=>$('#'+id).onclick=fn;
const note=t=>$('#note').textContent=t, storage='gayl.atmosphere.v1';
const speeds=[.25,1,3,10,30,60];
let presets,saved={},send,original=false,h=12,quality=1,s={},values={},tab="Свет",name;
const update=(extra={})=>send(JSON.stringify({settings:s,...extra}));
const config=()=>({hour:h,quality,original,settings:s});
function fill(){
 const node=$('#preset');node.replaceChildren();
 for(const n of [...Object.keys(presets),...Object.keys(saved)]) node.add(new Option(n,n));
 node.value=name;
}
function refresh(){
 $('#hour').value=Math.round(h*60);
 $('#clock').textContent=new Date(Math.round(h*60)*60000).toISOString().slice(11,16);
 $('#quality').selectedIndex=quality;
 $('#weather').value=s.weather;
 $('#weather').disabled=$('fieldset').disabled=original;
 $('#pause').textContent=s.speed?'Ⅱ Пауза':'Пуск';
 $('#before').classList.toggle('on',original);
 $('#after').classList.toggle('on',!original);
 $('#hint').textContent=original?'Исходный свет. Для правки нажмите «После».':
 (quality===0?'Низкое качество без лучей и свечения. ':'')+
 (tab==='Свет'?'Светила освещают мир над горизонтом. Мягкость зависит от WebGL. ':tab==='Небо'?'Облака движутся с ветром. ':'')+'↺ Вернуть автоматику цикла.';
 for(const [k,,min] of groups[tab]){
  const input=$('#'+k), v=s[k]??values[k];
  if(v===undefined) continue;
  input.value=min===undefined?'#'+v:v;
  input.nextSibling.textContent=min===undefined?'':Number(v.toFixed(2));
  input.parentNode.lastChild.disabled=!(k in s);
  input.disabled=quality===0&&['rays','bloom'].includes(k);
 }
}
function group(key){
 tab=key;
 for(const btn of $('nav').children) btn.classList.toggle('on',btn.textContent===key);
 $('#params').replaceChildren();
 for(const [k,title,min,max] of groups[key]){
  const row=document.createElement('label'),input=document.createElement('input'),reset=document.createElement('button');
  input.id=k;
  if(min===undefined)input.type='color';
  else Object.assign(input,{type:'range',min,max,step:max>100?1:.01});
  input.oninput=()=>{s[k]=min===undefined?input.value.slice(1):+input.value;update();refresh()};
  reset.textContent='↺';reset.title='Автоматически';
  reset.onclick=e=>{e.preventDefault();delete s[k];update();refresh()};
  row.append(title,input,document.createElement('output'),reset);
  $('#params').append(row);
 }
 refresh();
}
function load(p,n){
 name=n;h=p.hour;quality=p.quality??quality;original=!!p.original;
 s={weather:p.weather||'Clear',speed:0,...p.settings};
 $('#speed').value=s.speed||1;
 fill();refresh();update({hour:h,quality,original});
 note('Настройки действуют в тестовой игре. Сохранение локальное.');
}
function save(duplicate){
 const n=prompt('Название пресета',duplicate?name+' +':name);
 if(!n||Object.hasOwn(presets,n)||n==='__proto__'||(duplicate&&Object.hasOwn(saved,n)))return note('Укажите новое имя. Встроенные пресеты защищены.');
 if(Object.hasOwn(saved,n)&&!confirm('Заменить «'+n+'»?'))return;
 saved[n]=structuredClone(config());name=n;fill();
 try{localStorage.setItem(storage,JSON.stringify(saved));note('Сохранено в браузере.')}catch{note('Хранилище недоступно. Скачайте JSON.')}
}
function valid(p){
 if(typeof p.original!=="boolean"||!Number.isFinite(p.hour)||p.hour<0||p.hour>24||![0,1,2].includes(p.quality)||!speeds.concat(0).includes(p.settings.speed)||![...$('#weather').options].some(o=>o.value===p.settings.weather))return false;
 return Object.entries(p.settings).every(([k,v])=>['speed','weather'].includes(k)||Object.values(groups).flat().some(([id,,a,b])=>k===id&&(a===undefined?typeof v==='string'&&/^[a-f0-9]{6}$/i.test(v):Number.isFinite(v)&&v>=a&&v<=b)));
}
window.gaylAtmosphere={
 ready(callback,list,weather){
  send=callback;presets=JSON.parse(list);
  for(const n of JSON.parse(weather))$('#weather').add(new Option(n,n));
  for(const n of speeds)$('#speed').add(new Option(n+'×',n));
  try{for(const [n,p] of Object.entries(JSON.parse(localStorage.getItem(storage)||'{}')))if(valid(p))saved[n]=p}catch{}
  for(const key of Object.keys(groups)){
   const b=document.createElement('button');b.textContent=key;b.onclick=()=>group(key);$('nav').append(b);
  }
  setTimeout(()=>{
   const day="Reference — Clear Day";load(presets[day],day);group(tab);
   update({locked:true,resetCamera:true});root.hidden=false;
  },0);
 },
 sync(time,json,fps,q){
  if(root.hidden||$('section').hidden)return;
  h=time;values=JSON.parse(json);quality=q;refresh();
  $('#quality').title=fps+' FPS';
 }
};
$('#hour').oninput=e=>{h=+e.target.value/60;update({hour:h});refresh()};
$('#speed').onchange=e=>{s.speed=+e.target.value;update();refresh()};
$('#quality').onchange=e=>{quality=e.target.selectedIndex;update({quality});refresh()};
$('#weather').onchange=e=>{s.weather=e.target.value;update()};
on('pause',()=>{s.speed=s.speed?0:+$('#speed').value;update();refresh()});
for(const id of ['before','after'])on(id,()=>{original=id==='before';update({original});refresh()});
on('load',()=>{const n=$('#preset').value;load(saved[n]||presets[n],n)});
$('#preset').onchange=$('#load').onclick;
on('reset',()=>{const day="Reference — Clear Day";quality=1;load(presets[day],day)});
on('save',()=>save(false));on('dup',()=>save(true));
on('shot',()=>update({capture:true}));on('home',()=>update({resetCamera:true}));
function hide(play){
 $('section').hidden=true;$('#open').hidden=false;
 if(play){update({locked:false});document.querySelector('canvas').focus()}
}
on('hide',()=>hide(false));on('play',()=>hide(true));
on('open',()=>{update({locked:true});$('section').hidden=false;$('#open').hidden=true});
const json=()=>JSON.stringify(config(),null,2);
on('copy',async()=>{try{await navigator.clipboard.writeText(json());note('Скопировано.')}catch{note('Буфер недоступен. Скачайте JSON.')}});
on('export',()=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([json()],{type:'application/json'}));a.download='GAYL-atmosphere.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
});
on('import',()=>$('#file').click());
$('#file').onchange=async e=>{
 try{
  const f=e.target.files[0];if(f.size>65536)throw Error();
  const p=JSON.parse(await f.text());if(!valid(p))throw Error();
  load(p,'Импорт');note('Загружено из JSON. Сохраните под новым именем.');
 }catch{note('Проверьте формат и диапазоны JSON.')}
 e.target.value='';
};
})();
