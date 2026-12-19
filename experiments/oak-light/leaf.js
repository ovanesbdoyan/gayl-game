(()=>{
const $=id=>document.getElementById(id), V=(...a)=>new T.Vector3(...a),U=value=>({value})
const settings={},controls={},spec=[
'Лист',
['len','Длина, см',12,25,1,18],['width','Ширина / длина',.4,.83,.01,.63],['lobes','Выступы',0,2,1,1],['curve','Изгиб',0,.4,.01,.14],
['count','Листьев на ветке',30,50,1,40],['spread','Разброс углов',0,1,.01,.65],['tone','Разброс оттенков',0,1,.01,.55],
'Веточки',['size','Листьев в группе',3,20,1,5],['density','Плотность',.7,1.5,.01,1],['open','Раскрытие',.3,1.4,.01,1],
'Ветер',['flutter','Трепет листа',0,2,.05,1],['sway','Качание группы',0,2,.05,1],['bend','Качание ветки',0,2,.05,1],['wind','Сила',0,2,.05,.75],['dir','Направление, °',0,360,1,28],['gust','Порывы',0,2,.05,1],
'Материал',['trans','Просвечивание',0,1,.01,.48],['cut','Порог отсечения',.1,.9,.01,.45],['lod','Переход LOD, м',2,18,.5,6]]
let subject=2,variant=2,paused=false,shadows=false,working=false,dirty=true,angleX=.12,angleY=.18,magnify=1,leaves=0,far=false
const s=settings,buttons=id=>Array.from($(id).querySelectorAll('button')),mark=(id,i)=>buttons(id).forEach((b,j)=>b.classList.toggle('on',i===j))
for(const r of spec){
 if(typeof r==='string'){$('sliders').insertAdjacentHTML('beforeend','<h3>'+r+'</h3>');if(r==='Ветер')$('sliders').insertAdjacentHTML('beforeend','<div id="weather" class="row"><button>Штиль</button><button>Умеренный</button><button>Порывы</button></div>');continue}
 const [k,label,min,max,step,val]=r,l=document.createElement('label')
 l.innerHTML=label+'<output></output><input type="range" min="'+min+'" max="'+max+'" step="'+step+'">'
 $('sliders').append(l)
 const input=l.lastChild
 controls[k]=v=>{input.value=v;s[k]=+input.value;l.firstElementChild.value=input.value}
 controls[k](val)
 input.oninput=()=>{controls[k](input.value);if(k==='len'){variant=[0,12,18,25].indexOf(s.len);mark('sizes',variant)}dirty=true}
}
const textureCanvas=document.createElement('canvas')
textureCanvas.width=textureCanvas.height=128
const ctx=textureCanvas.getContext('2d'),tex=new T.CanvasTexture(textureCanvas)
tex.flipY=false;tex.magFilter=T.NearestFilter;tex.minFilter=T.NearestMipmapLinearFilter
const masks=[]
function atlas(){
 ctx.clearRect(0,0,128,128);masks.length=0
 for(let k=0;k<16;k++){
  const h=Math.min(16,Math.max(8,Math.round(s.len*.64)+(k%3-1))),w=2*Math.round((h*s.width-1)/2)+1,rows=[]
  const ox=k%4*32+6,oy=Math.floor(k/4)*32+5
  for(let j=0;j<h;j++){
   const widths={
    8:[0,2,1,3,2,3,1,1],9:[0,2,1,3,2,3,2,1,0],
    10:[0,2,2,1,3,2,3,1,1,0],11:[0,2,2,1,3,3,2,3,1,1,0],
    12:[0,2,2,1,3,3,2,3,3,1,1,0],13:[0,2,2,1,3,3,2,4,4,2,2,1,0],
    14:[0,2,2,1,3,3,2,4,4,2,3,1,1,0],15:[0,2,2,1,3,3,2,4,4,2,3,3,1,1,0],
    16:[0,2,2,1,3,3,2,5,5,2,4,4,2,2,1,0]
   }[h]
   const r=widths[j],edge=Math.round(r*(w-1)/(2*Math.max(...widths)))
   const notch=r>0&&r<widths[j-1]&&r<widths[j+1]?1-s.lobes:0
   const left=Math.max(0,edge+notch-(edge>1&&j%6===k%4?1:0)),right=Math.max(0,edge+notch-(edge>1&&(j+2)%7===k%4?1:0))
   rows.push([-left,right])
   for(let x=-left;x<=right;x++){
    ctx.fillStyle=['#485d32','#607938','#799448','#96a95a'][j===0?0:x===0&&j<h*.78?3:((j+Math.abs(x)+k)%5===0?1:2)]
    ctx.fillRect(ox+x+(w-1)/2,oy+j,1,1)
   }
  }
  masks.push({w,h,ox,oy,rows})
 }
 tex.needsUpdate=true
}
const depth=new T.WebGLRenderTarget(512,512,{minFilter:T.NearestFilter,magFilter:T.NearestFilter})
const sun=new T.OrthographicCamera(-1.1,1.1,1.1,-1.1,.1,8)
const u={atlas:U(tex),clock:U(0),travel:U(new T.Vector2()),air:U(new T.Vector2()),wind:U(V()),lightDir:U(V()),sunColor:U(V()),ambient:U(.6),cut:U(.45),trans:U(.48),gust:U(1),shadowMapOak:U(null),sunMatrix:U(new T.Matrix4()),pass:U(0),mode:U(0)}
const shader=new T.ShaderMaterial({side:T.DoubleSide,uniforms:u,vertexShader:`
attribute vec3 anchor,meta;
attribute vec2 motion;
uniform float clock,gust;
uniform vec2 travel,air;
uniform vec3 wind;
uniform mat4 sunMatrix;
varying vec4 lightSpace;
varying vec3 N,data;
varying vec2 st;
vec2 breeze(vec2 root){
 vec2 p=root-travel;
 float front=sin(dot(p,vec2(.54,.28)))*.26+sin(dot(p,vec2(-.23,.78)))*.20;
 float ripple=sin(dot(p,vec2(1.22,-.57)))*.09;
 return air*(.73+gust*(front+ripple));
}
void main(){
 vec3 v=position;
 N=normal;data=meta;st=uv;
 if(length(air)>.00001){
 vec2 flow=breeze(anchor.xz);
 float power=length(flow);
 float t=clock-anchor.x*1.7-anchor.z;
 float group=motion.y*wind.y*(.027+.016*sin(t*2.7+motion.x));
 float shift=motion.x*wind.x*(.042+.026*sin(t*1.8))+group;
 v+=vec3(flow.x, power*.38*sin(t*2.1),flow.y)*shift;
 if(meta.x>.5){
 float theta=power*wind.z*meta.z*(.23*sin(t*9.+meta.y*67.)+.085*sin(t*16.+meta.y*41.));
 vec3 axis=normalize(vec3(air.y,.04,-air.x));
 vec3 d=position-anchor;
 v+=cross(axis,d)*sin(theta)+(axis*dot(axis,d)-d)*(1.-cos(theta));
 N=normal*cos(theta)+cross(axis,normal)*sin(theta)+axis*dot(axis,normal)*(1.-cos(theta));
 }
 }
 lightSpace=sunMatrix*vec4(v,1.);
 gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
}`,fragmentShader:`
uniform sampler2D atlas,shadowMapOak;
uniform vec3 lightDir,sunColor;
uniform float ambient,cut,trans,pass,mode;
varying vec4 lightSpace;
varying vec3 N,data;
varying vec2 st;
void main(){
 bool leaf=data.x>.5;
 vec4 pigment=texture2D(atlas,st);
 if(leaf && data.x<1.5 && pigment.a<cut && mode!=2.)discard;
 if(mode>0.){gl_FragColor=vec4(leaf?.03137:0.,0.,0.,1.);return;}
 if(pass==1.){gl_FragColor=vec4(vec3(gl_FragCoord.z),1.);return;}
 vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
 float nl=dot(n,lightDir);
 vec3 p=.5+.5*lightSpace.xyz;
 float shade=1.;
 if(pass==2. && texture2D(shadowMapOak,p.xy).r+.005<p.z)shade=.56;
 vec3 color=vec3(.41,.236,.118)*data.y;
 if(leaf){
 color=data.x>1.5?vec3(.32,.49,.22):pigment.rgb/max(.01,pigment.a);
 color*=.76+.40*data.y;
 }
 float lit=max(0.,nl);
 vec3 transmitted=leaf?vec3(1.24,1.13,.65)*trans*max(0.,-nl):vec3(0.);
 vec3 result=color*(vec3(.85,.96,1.1)*ambient+sunColor*shade*(lit+transmitted));
 gl_FragColor=vec4(result,1.);
}`})
const playCam=new T.PerspectiveCamera(54,1,.04,100)
const batch=new T.Mesh(new T.BufferGeometry(),shader)
batch.frustumCulled=false;scene.add(batch)
const old=new T.IcosahedronGeometry(1,0)
function rebuild(){
 dirty=false;atlas();seed=239;leaves=0
 const attrs={position:[],normal:[],anchor:[],motion:[],uv:[],meta:[]},idx=[]
 function put(p,n,a,m,uv,info){
  attrs.position.push(...p);attrs.normal.push(...n);attrs.anchor.push(...a);attrs.motion.push(...m);attrs.uv.push(...uv);attrs.meta.push(...info)
 }
 function quad(){const i=attrs.position.length/3;idx.push(i,i+1,i+2,i,i+2,i+3)}
 function stick(a,b,r,R,m,M){
  let axis=b.clone().sub(a).normalize(),side=axis.clone().cross(V(0,0,1)).normalize()
  for(let j=0;j<6;j++){
   quad()
   for(let [x,z] of [[0,0],[1,0],[1,1],[0,1]]){
    let n=side.clone().applyAxisAngle(axis,(j+x)*Math.PI/3),base=z?b:a
    put(base.clone().addScaledVector(n,z?R:r),n,base,z?M:m,[0,0],[0,.85+.23*Math.sin(j*3),0])
   }
  }
 }
 function leaf(a,dir,m,k){
  leaves++
  const {w,h,rows,ox,oy}=masks[k%16],shade=.5+(rand()-.5)*s.tone
  let side=dir.clone().cross(V(.02,.48,1)).normalize().applyAxisAngle(dir,(rand()-.5)*s.spread*2.45)
  if(subject===0)side=V(1,0,0)
  const normal=side.clone().cross(dir).normalize()
  if(!variant){
   if(subject!==0 && k%s.size!==Math.min(2,s.size-1))return
   const geom=old.attributes,rad=.16+.18*(.5+.5*Math.sin(765*k))
   for(let i=0;i<geom.position.count;i++){
    const q=V().fromBufferAttribute(geom.position,i).multiply(V(1,.66,.81)).multiplyScalar(rad)
    idx.push(attrs.position.length/3);put(a.clone().add(q),V().fromBufferAttribute(geom.normal,i),a,m,[0,0],[2,shade,0])
   }
   return
  }
  const method=far?0:$('kind').selectedIndex
  function patch(x0,x1,y0,y1){
   quad()
   for(let [x,z] of [[x0,y0],[x1,y0],[x1,y1],[x0,y1]]){
    const t=z/h,c=method===2?s.curve:0
    const p=a.clone().addScaledVector(side,x/64).addScaledVector(dir,z/64).addScaledVector(normal,c*h*t*t/64)
    const n=normal.clone().addScaledVector(dir,-2*c*t).normalize()
    put(p,n,a,m,[(ox+x+w/2)/128,(oy+z)/128],[1,shade+.045*Math.sin(k),t])
   }
  }
  if(method===1)rows.forEach(([l,r],j)=>patch(l-.5,r+.5,j,j+1))
  else{const steps=method===2?4:1;for(let i=0;i<steps;i++)patch(-w/2,w/2,i*h/steps,(i+1)*h/steps)}
 }
 const root=V(-.81,-.235,.04)
 function stem(t){return root.clone().add(V(1.52*t,.39*t+.049*Math.sin(7*t),.09*Math.sin(t*5)))}
 if(subject===0)leaf(V(0,-.09,0),V(0,1,0),[0,0],7)
 else{
  const count=subject===1?s.size:s.count,groups=Math.ceil(count/s.size)
  let prev=root,last=[0,0],k=0
  for(let i=0;i<groups;i++){
   const t=(i+1)/groups,base=subject===1?V(-.19,-.12,0):stem(t),m=[subject===1?0:t*t,0]
   if(subject!==1)stick(prev,base,.019-.014*i/groups,.019-.014*t,last,m)
   prev=base;last=m
   const sign=i%2?-1:1,az=i*2.4
   const forward=subject===1?V(.9,.58,.1).normalize():V(.57+.31*Math.cos(i*3.94),sign*(.76+.27*Math.cos(az)),.85*Math.sin(az+.4)).normalize()
   const cross=forward.clone().cross(V(0,0,1)).normalize()
   const len=(subject===1?.41:.30+.10*Math.sin(i*3.54+1.3)+.04*Math.cos(i))*Math.sqrt(s.size/5)/s.density
   let pt=base,mm=m,n=Math.min(s.size,count-k)
   for(let j=0;j<n;j++){
    const f=(j+1)/n,d=j%2?1:-1
    let q=base.clone().addScaledVector(forward,f*len).addScaledVector(cross,.012*d).add(V(0,.066*f*f,0))
    let next=[m[0],f*f]
    stick(pt,q,.006-.003*j/n,.006-.003*f,mm,next)
    pt=q;mm=next
    const dir=forward.clone().multiplyScalar(.37+rand()*.59).addScaledVector(cross,d*s.open*(j===n-1?.36:.93)).add(V(0,(rand()-.5)*s.spread*1.5,(rand()-.5)*s.spread*2.4)).normalize()
    const petiole=q.clone().addScaledVector(dir,.022)
    stick(q,petiole,.0024,.0018,next,next)
    leaf(petiole,dir,next,k++)
   }
  }
 }
 batch.geometry.dispose()
 const geo=batch.geometry=new T.BufferGeometry()
 for(let key in attrs)geo.setAttribute(key,new T.Float32BufferAttribute(attrs[key],['motion','uv'].includes(key)?2:3))
 geo.setIndex(idx)
}
const lighting=[
 [[.64,.83,.51],[.85,.79,.63],.58],[[0,1,0],[.12,.14,.16],.53],[[.28,.4,-1],[1.32,1.19,.83],.46],
 [[-.9,.27,-.23],[1.24,.82,.57],.5],[[1,.18,-.3],[1.38,.67,.33],.43],[[.1,1,.1],[.27,.3,.29],.69]]
function paint(dt){
 let a=innerWidth/innerHeight,range=[.5,1.31,2.25,5.2][subject]/magnify
 let h=Math.max(range*.53/a,range*.35*innerHeight/Math.max(120,innerHeight-166))
 let distance=subject===3?Math.max(1.3,5/magnify):range/.84
 if((distance>s.lod)!==far){far=!far;dirty=true}
 if(dirty)rebuild()
 cam.top=h;cam.bottom=-h;cam.left=-a*h;cam.right=a*h
 const center=V(subject===2||subject===3?.09:0,-h*.085+(subject===2?.047:0),0)
 cam.position.copy(center).add(V(Math.sin(angleX)*Math.cos(angleY),Math.sin(angleY),Math.cos(angleX)*Math.cos(angleY)).multiplyScalar(5))
 cam.lookAt(center);cam.updateProjectionMatrix()
 let [dir,rgb,amb]=lighting[$('light').selectedIndex]
 u.lightDir.value.set(...dir).normalize();u.sunColor.value.set(...rgb);u.ambient.value=amb
 u.cut.value=s.cut;u.trans.value=s.trans;u.wind.value.set(s.bend,s.sway,s.flutter);u.gust.value=s.gust
 const rad=s.dir*Math.PI/180
 u.air.value.set(Math.cos(rad)*s.wind,Math.sin(rad)*s.wind)
 u.clock.value+=dt;u.travel.value.addScaledVector(u.air.value,dt*1.8)
 renderer.info.reset()
 if(shadows){
  sun.position.copy(u.lightDir.value).multiplyScalar(3);sun.lookAt(0,0,0);sun.updateMatrixWorld()
  u.sunMatrix.value.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse)
  u.pass.value=1;u.shadowMapOak.value=null
  renderer.setRenderTarget(depth);renderer.setClearColor(0xffffff,1);renderer.render(scene,sun)
  renderer.setRenderTarget(null);renderer.setClearColor(0,0);u.shadowMapOak.value=depth.texture
 }
 u.pass.value=shadows?2:0
 if(subject===3){playCam.aspect=a;playCam.position.copy(cam.position).sub(center).setLength(distance).add(center);playCam.lookAt(center);playCam.updateProjectionMatrix()}
 renderer.render(scene,subject===3?playCam:cam)
 const message=(variant?'Листья × '+leaves+'  ·  '+s.len+' см  ·  64 текс./м':'Старая форма на той же ветке')+'  ·  '+(far?'Дальний':'Ближний')+'  ·  '+(paused?'Пауза':s.wind===0?'Штиль':'Ветер '+s.wind)
 if($('status').textContent!==message)$('status').textContent=message
}
renderer.info.autoReset=false
function frame(t){
 const dt=Math.min(.08,(t-(frame.t||t))/1000);frame.t=t
 if(!working)paint(paused?0:dt)
 requestAnimationFrame(frame)
}
buttons('sizes').forEach((b,i)=>b.onclick=()=>{variant=i;if(i)controls.len([0,12,18,25][i]);mark('sizes',i);dirty=true})
buttons('objects').forEach((b,i)=>b.onclick=()=>{if(i<4){subject=i;mark('objects',i)}else{angleX=.12;angleY=.18}magnify=1;dirty=true})
buttons('weather').forEach((b,i)=>b.onclick=()=>{controls.wind([0,.75,1.85][i]);controls.gust([0,1,1.85][i]);if(paused)$('pause').click();mark('weather',i)})
$('options').onclick=$('closePanel').onclick=()=>{$('panel').hidden=!$('panel').hidden}
$('clearAll').onclick=()=>location.reload()
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'Пуск':'Пауза'}
$('kind').onchange=()=>dirty=true
$('shadow').onclick=()=>{$('shadow').classList.toggle('on',shadows=!shadows)}
$('saveAtlas').onclick=()=>{const a=document.createElement('a');a.href=textureCanvas.toDataURL();a.download='GAYL-oak-'+s.len+'.png';a.click()}
function enlarge(n){magnify=Math.min(7,Math.max(.23,magnify*n))}
tree.onwheel=e=>enlarge(Math.exp(-.001*e.deltaY))
tree.onpointermove=e=>{
 const a=points.get(e.pointerId);if(!a)return
 if(points.size===2){let old=dist();points.set(e.pointerId,e);enlarge(dist()/Math.max(1,old));return}
 angleX-=(e.x-a.x)*.008;angleY=Math.min(1.56,Math.max(-1.56,angleY+(e.y-a.y)*.008));points.set(e.pointerId,e)
}
tree.onlostpointercapture=e=>points.delete(e.pointerId)
onresize=()=>{renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);back()}
window.oakStudy={lock:v=>working=v,batch,shader,paint,s,renderer,u,geo:()=>batch.geometry,angle:(x,y)=>{angleX=x;angleY=y}}
$('cost').onclick=()=>{
 const info=renderer.info.render
 $('metrics').textContent=info.triangles+' треуг. · '+info.calls+' выз. отрисовки · '+(shadows?'с тенями':'без теней')
}
requestAnimationFrame(frame)
})()