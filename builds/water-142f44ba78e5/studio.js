(() => {
  // Separate entry point, backed by the same scene and atmosphere clock.
  if (!new URLSearchParams(location.search).has('studio')) return;
  document.title = 'GAYL · Water Studio';
  const presets = {
    'Clear Day': [14], 'Golden Hour': [19.35], 'Moonlit Night': [0],
    Overcast: [13, 0, {}, 'Overcast'],
    'Calm Lake': [15, 1, {amplitude:.014, mirror_gain:1.2, foam_gain:.12}],
    'Flowing River': [14, 2, {speed:1.4, amplitude:.028}],
    'Mountain Stream': [13, 3, {clarity:1, absorption:.36, speed:1.5, ripple:1.17}],
    Rapids: [15, 4, {speed:1.8, foam_gain:1.5, amplitude:.035}],
    Waterfall: [14, 4, {speed:1.28, foam_gain:1.9, ripple:1.2}],
    Marsh: [15, 5, {shallow:'#747255',deep:'#343e32',amplitude:.011,foam_gain:0}]
  };
  const sections = {
    'Depth & shore': [
      ['shallow','Shallow water'],['deep','Deep water'],['clarity','Transparency',0,1],
      ['absorption','Absorption',.02,3],['shore_soft','Shore softness',.05,2],
      ['foam_gain','Foam',0,2]
    ],
    'Light & reflections': [
      ['fresnel_gain','Fresnel',0,2],['mirror_gain','Reflections',0,2],
      ['rough','Roughness',0,1],['specular_gain','Specular',0,2],
      ['sun_gain','Sun glints',0,2],['moon_gain','Moon glints',0,2]
    ],
    'Flow & weather': [
      ['wave_scale','Wave scale',.2,3],['amplitude','Amplitude · m',0,.06,.001],
      ['ripple','Fine ripples',0,2],['speed','Flow speed',0,3],
      ['heading','Flow offset · °',-180,180,1],['wind_gain','Wind influence',0,2],
      ['rain_gain','Rain influence',0,2],['density_px','Texels / m',16,128,1]
    ]
  };
  window.gaylWater = {ready(send, raw, conditions) {
    const base=JSON.parse(raw);
    const panel=document.createElement('aside');
    panel.id='water-panel';
    document.body.append(panel);
    const options=items=>items.map(x=>'<option>'+x+'</option>').join('');
    panel.innerHTML=`<style>
    #water-panel {position:fixed;right:16px;top:16px;bottom:16px;z-index:10;width:min(316px,94vw);background:#101e26f5;color:#edf5ef;font:14px/1.4 system-ui;box-shadow:0 12px 48px #0006;border:1px solid #b9d5ce40;border-radius:14px;display:flex;flex-direction:column;touch-action:pan-y}
    #water-panel *{box-sizing:border-box}
    #water-panel header,#water-panel footer{padding:16px 18px;display:flex;justify-content:space-between;align-items:center;gap:8px}
    #water-panel header{border-bottom:1px solid #ffffff21}
    #water-panel main{overflow:auto;padding:0 18px 18px;scrollbar-width:thin;scrollbar-color:#536a70 transparent}
    #water-panel h1{font:normal 23px Georgia;margin:3px 0}
    #water-panel small,#water-panel summary{color:#a8d5c9;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;font-weight:600}
    #water-panel button,#water-panel select{font:inherit;background:#23363e;color:#f2f4ee;border:1px solid #afc2c43d;padding:7px 10px;border-radius:6px;cursor:pointer}
    #water-panel select{display:block;width:100%;margin-top:5px}
    #water-panel label{display:block;margin-top:12px;font-size:13px;color:#d1dfe0}
    #water-panel output{float:right;color:#f3ce95;font-variant-numeric:tabular-nums}
    #water-panel input{accent-color:#84cdbb;cursor:pointer}
    #water-panel input[type=range]{display:block;width:100%;height:14px;margin:7px 0}
    #water-panel input[type=color]{float:right;margin-right:8px;border:none;height:20px;padding:0;background:none}
    #water-panel details{border-top:1px solid #ffffff25;margin-top:16px;padding-top:14px}
    #water-panel summary{cursor:pointer}
    #water-panel footer{border-top:1px solid #ffffff25}
    #water-panel #export-water{background:#a8d5c9;color:#102327;flex:1;font-weight:600}
    #water-panel.compact{bottom:auto;width:auto}
    #water-panel.compact :is(main,footer,header div){display:none}
    #water-panel.compact header{padding:4px;border:none}
    </style>
    <header><div><small>GAYL &nbsp; / &nbsp; 01</small><h1>Water Studio</h1></div><button id="fold">Hide</button></header>
    <main><label>Preset<select id="preset">${options(Object.keys(presets))}</select></label>
    <label>Weather<select id="weather">${options(JSON.parse(conditions))}</select></label>
    <label>Quality<select id="quality">${options(['Low','Medium','High'])}</select></label>
    <label>Time of day<output id="clock"></output><input id="hour" type="range" min="0" max="23.99" step=".01"></label>
    <label><input type="checkbox" id="hide" checked> Hide game HUD</label>
    </main><footer><button id="reset">Reset</button><button id="export-water">Export JSON</button></footer>`;
    const el=id=>panel.querySelector('#'+id);
    let params;
    for(const [title,fields] of Object.entries(sections)){
      const group=document.createElement('details');
      group.open=true;
      group.innerHTML='<summary>'+title+'</summary>';
      for(const [key,label,min,max,step=.01] of fields){
        const row=document.createElement('label');
        row.innerHTML=label+'<output id="out-'+key+'"></output>';
        const input=document.createElement('input');
        input.id=key;
        if(min===undefined) input.type='color';
        else Object.assign(input,{type:'range',min,max,step});
        row.append(input);
        group.append(row);
      }
      panel.querySelector('main').append(group);
    }
    function apply(){
      for(const key in base){
        if(key==='profile') continue;
        params[key]=el(key).type==='color'?el(key).value:+el(key).value;
        el('out-'+key).value=params[key];
      }
      const hour=+el('hour').value;
      el('clock').value=new Date(Math.round(hour*60)*60000).toISOString().slice(11,16);
      send(JSON.stringify({params,hour,weather:el('weather').value,quality:el('quality').selectedIndex,hide:el('hide').checked}));
    }
    function reset(){
      const [hour,profile=0,settings={},weather='Clear']=presets[el('preset').value];
      params={...base,profile,...settings};
      el('hour').value=hour;
      el('weather').value=weather;
      for(const key in params) if(key!=='profile') el(key).value=params[key];
      apply();
    }
    el('quality').selectedIndex=1;
    panel.oninput=e=>e.target===el('preset')?reset():apply();
    panel.onkeydown=e=>e.stopPropagation();
    el('reset').onclick=reset;
    el('fold').onclick=()=>{el('fold').textContent=panel.classList.toggle('compact')?'Water Studio':'Hide'};
    el('export-water').onclick=()=>{
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob([JSON.stringify(params,null,2)],{type:'application/json'}));
      link.download='defaults.json';
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),2000);
    };
    reset();
  }};
})();
