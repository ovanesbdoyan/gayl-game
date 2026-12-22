// Atmosphere Studio · scent section, mounted only by the lab export.
(() => {
 if (!new URLSearchParams(location.search).has('scent')) return;
 const profile='gayl.studio.scent.1';
 let client=null, report=null;
 window.gaylScent = {
   stats(value){ if(report) report(JSON.parse(value)); },
   mount(callback){
     if(client) return;
     client=callback;
     const host=document.createElement('div');
     host.dataset.gaylScent="studio";
     host.style.cssText='position:fixed;z-index:90;left:max(12px,env(safe-area-inset-left));top:max(137px,env(safe-area-inset-top));pointer-events:auto;text-align:left';
     document.body.append(host);
     const root=host.attachShadow({mode:'open'});
     const dist=[2,5,10,20,50,100,150,190,200,210,300,490,500,510];
     const options=(values)=>values.map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('');
     root.innerHTML=`
     <style>
      :host{color-scheme:dark;font:13px/1.36 system-ui,sans-serif;color:#f2f1df;text-align:left;--m:#aac2b9;--ink:#0c1b1d;--gold:#ffd38a}
      *{box-sizing:border-box}
      #dock{width:min(296px,calc(100vw - 28px));border-radius:15px;border:1px solid #91ab9c44;background:#0b191bef;box-shadow:0 5px 18px #0003;max-height:calc(100dvh - 152px);display:flex;flex-direction:column;overflow:hidden}
      header,.row,.tabs,.choice,label{display:flex;align-items:center;gap:6px}
      header{padding:10px 12px;font-weight:620;font-size:15px} b{color:var(--gold);letter-spacing:2px;font-size:13px}header button{margin-left:auto}
      #pages{overflow:auto;overscroll-behavior:contain;padding:0 12px 12px;scrollbar-width:thin;scrollbar-color:#426060 transparent}
      button,select{font:inherit;color:inherit;background:#203234;border:1px solid #405455;border-radius:8px;padding:6px 9px;cursor:pointer;min-width:0;min-height:31px}
      button:hover,select:hover{border-color:var(--gold)}button:focus-visible,select:focus-visible,input:focus-visible{outline:2px solid var(--gold)}
      button.on,#place{color:#132224;font-weight:650;background:var(--gold);border-color:var(--gold)}
      .tabs button,.row>*{flex:1} .tabs button{font-weight:bold}
      .choice{justify-content:space-between;gap:5px;margin:6px 0} .choice select{width:58%}
      label{cursor:pointer;margin:6px 0}input{accent-color:var(--gold);margin:0}input[type=range]{min-width:51px;flex:1}input[type=checkbox]{width:15px;height:15px}
      output{min-width:32px;text-align:right;color:var(--gold);font-variant-numeric:tabular-nums}
      p{margin:6px 0;color:var(--m);font-size:12px}
      details{padding:7px 0;border-top:1px solid #ffffff1c}
      summary{font-weight:600;padding:3px 0;cursor:pointer}
      #steps{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;margin:6px 0}
      #steps button{font-variant-numeric:tabular-nums;padding:4px 0;font-size:12px}
      #status{padding:7px 0;color:var(--gold);font-size:12px;white-space:pre-line;font-variant-numeric:tabular-nums}
      #dock.fold{width:auto;border-radius:11px;position:fixed;left:max(12px,env(safe-area-inset-left));top:max(4px,env(safe-area-inset-top))}
      #dock.fold #pages,#dock.fold header span,#dock.fold header b,[hidden]{display:none!important}
      .fold header{padding:0}.fold header button{font-size:12px;min-height:25px;padding:3px 9px}
      @media(max-height:560px),(max-width:630px){
        :host{top:max(8px,env(safe-area-inset-top))!important}#dock{max-height:calc(100dvh - 24px);width:min(273px,calc(100vw - 28px))}
        header{padding:6px 10px}button{padding:5px 7px}
      }
     </style>
     <section id="dock">
      <header><b>GAYL</b><span>Студия запахов</span><button id="fold" title="Свернуть панель">−</button></header>
      <div id="pages">
       <div class="tabs">${['A','B','C','D'].map(v=>'<button data-mode="'+v+'">'+v+'</button>').join('')}</div>
       <p id="legend"></p>
       <div class="row"><button id="hold">Q · Нюх</button><button id="save">Сохранить</button></div>
       <p>В игре удерживай Q или включи нюх кнопкой. Esc освобождает мышь.</p>
       <div id="lab">
        <label id="range"><input type="checkbox" id="extended">Усиленный нюх · 500 м</label>
        <label id="nature"><input type="checkbox" id="live" checked>Запахи игрового мира</label>
        <details open><summary>Источник · метры</summary>
        <div id="steps">${dist.map(n=>'<button data-dist="'+n+'">'+n+'</button>').join('')}</div>
        <div class="row">
         <select id="category" aria-label="Категория">${options([['animal','Животное'],['carcass','Падаль'],['grass','Трава'],['flowers','Цветы'],['trees','Лес'],['water','Вода']])}</select>
         <select id="odor" aria-label="Вид">${options([['Fox','Лиса'],['Hare','Заяц'],['Buck','Олень'],['Boar','Кабан'],['Roe','Косуля'],['Mouse','Мышь'],['Badger','Барсук'],['Raven','Ворон'],['Mallard','Утка']])}</select>
        </div>
        <label id="deer"><input type="checkbox" id="model" checked>Показать тестового оленя</label>
        <label>Азимут <input type="range" min="-180" max="180" step="15" value="0" id="angle"><output></output></label>
        <label>Сила <input type="range" min="0" max="2" step=".05" value="1" id="power"><output></output></label>
        <label><input type="checkbox" id="moving">Движение из стороны в сторону</label>
        <div class="row"><button id="place">Поставить</button><button id="add">Добавить</button></div>
        <p>Место пробы задаётся от волка по взгляду камеры. В B можно показать оленя.</p>
        <div class="row"><button id="remove">Убрать</button><button id="empty">Очистить</button><button id="mix">Смесь</button></div>
        </details>
       </div>
       <details open><summary>Ветер и погода</summary>
        <div class="choice">Ветер<select id="wind">${options([['world','Из игры'],['steady','Постоянный'],['calm','Штиль'],['cross','Боковой'],['toward','К волку'],['away','От волка'],['gust','Порывы']])}</select></div>
        <div class="row"><button id="turn90">↻ 90°</button><button id="turn180">↻ 180°</button></div>
        <label>Сила <input type="range" min="0" max="2.4" step=".1" value="1" id="speed"><output></output></label>
        <div class="row"><select id="weather" aria-label="Погода">${options([['Partly Cloudy','Облака'],['Clear','Ясно'],['Dense Fog','Туман'],['Heavy Rain','Ливень']])}</select>
        <select id="hour" aria-label="Время"><option value="15">День</option><option value="6">Рассвет</option><option value="19">Закат</option><option value="0">Ночь</option></select></div>
       </details>
       <details id="palette"><summary>Запахи и цвет</summary>
        <div class="choice">Память<select id="known">${options([['memory','Как в игре'],['unknown','Неизвестны'],['learned','Открыты']])}</select></div>
        <div class="choice" id="shade">Насыщенность<select id="saturation"><option value=".55">55%</option><option selected value=".7">70%</option><option value=".85">85%</option></select></div>
        <label id="bg">Фон <input type="range" min="0" max="1.2" step=".1" value="1" id="background"><output></output></label>
        <label><input type="checkbox" id="curve">Кривая smoothstep</label>
       </details>
       <label><input type="checkbox" id="debug">Показать измерения</label>
       <div id="status" hidden></div>
      </div>
     </section>`;
     const get=id=>root.getElementById(id);
     const keys=[...root.querySelectorAll('select,input')];
     let state={mode:'D',distance:50,direction:90,hold:true};
     try{
       const demo=new URLSearchParams(location.search).has('deer');
       const saved=demo?{mode:'B',distance:10,odor:'Buck',wind:'toward',model:true,known:'learned'}:JSON.parse(localStorage.getItem(profile));
       if(saved&&saved.mode&&['A','B','C','D'].includes(saved.mode)){
         state={...state,...saved};
         keys.forEach(e=>{if(e.id in saved){ if(e.type==='checkbox') e.checked=saved[e.id];else e.value=saved[e.id];}});
       }
     }catch{}
     window.gaylScent.setAngle=angle=>state.direction=angle;
     const refresh=()=>{
       for(const el of keys){
        state[el.id]=el.type==='checkbox'?el.checked:(el.type==='range'||['saturation','hour'].includes(el.id))?Number(el.value):el.value;
        if(el.type==='range') el.nextElementSibling.textContent=el.value+(el.id==='angle'?'°':'');
       }
       for(const el of root.querySelectorAll('[data-mode]'))el.classList.toggle('on',el.dataset.mode===state.mode);
       for(const el of root.querySelectorAll('[data-dist]'))el.classList.toggle('on',+el.dataset.dist===state.distance);
       const a=state.mode==='A', d=state.mode==='D', b=state.mode==='B';
       get('lab').hidden=get('palette').hidden=a;
       get('range').hidden=get('shade').hidden=!d;
       get('nature').hidden=get('bg').hidden=get('mix').hidden=get('add').hidden=b;
       get('odor').hidden=state.category!=='animal';
       get('deer').hidden=!(b && state.category==='animal' && state.odor==='Buck');
       get('hold').classList.toggle('on',state.hold);
       get('hold').textContent=state.hold?'Нюх включён':'Q · Включить';
       get('legend').textContent={A:'Исходные потоки • игровые животные',B:'Один источник • 200 м',C:'Смесь • 200 м',D:'Концентрация • '+(state.extended?'500':'200')+' м'}[state.mode];
       get('status').hidden=!state.debug;
       get('speed').disabled=['world','calm','gust'].includes(state.wind);
     };
     const send=(command='')=>{refresh();client(JSON.stringify({...state,command}));};
     const fold=()=>{let on=get('dock').classList.toggle('fold');get('fold').textContent=on?'Нюх +':'−';get('fold').title=on?'Открыть панель':'Свернуть панель';};
     get('fold').onclick=fold;
     if(innerWidth<640||innerHeight<490)fold();
     get('save').onclick=()=>{refresh();try{localStorage.setItem(profile,JSON.stringify(state));get('save').textContent='Сохранено'}catch{get('save').textContent='Нет доступа'}setTimeout(()=>get('save').textContent='Сохранить',1450);};
     get('hold').onclick=()=>{state.hold=!state.hold;send()};
     root.querySelectorAll('[data-mode]').forEach(el=>el.onclick=()=>{state.mode=el.dataset.mode;send()});
     root.querySelectorAll('[data-dist]').forEach(el=>el.onclick=()=>{state.distance=+el.dataset.dist;send('move')});
     for(const k of ['place','add','remove','mix','empty'])get(k).onclick=()=>send(k==='place'?'move':k);
     for(const v of [90,180])get('turn'+v).onclick=()=>{get('wind').value='steady';send('turn'+v)};
     keys.forEach(el=>{
       el.oninput=refresh;
       el.onchange=()=>send(el.id==='wind'?'wind':['category','odor','angle'].includes(el.id)?'move':'');
     });
     ['wheel','pointerdown','pointerup','mousedown','mouseup','click'].forEach(name=>host.addEventListener(name,e=>e.stopPropagation()));
     report=info=>{

       get('status').textContent=(info.mode==='A'?'Исходные потоки':info.probe+' · R '+Math.round(info.range)+' м')+
         '\nВетер ('+info.wind.map(n=>n.toFixed(2)).join(', ')+') · '+info.n+'/300 частиц'+
         (info.mode==='A'?'':'\nПроб '+info.list+' · источников '+info.sources+' · различимо '+info.read+'\nПакетов '+info.packets+' · до '+info.age.toFixed(1)+' с · '+info.us+' мкс');
     };
     send('move');
   }
 };
})();
