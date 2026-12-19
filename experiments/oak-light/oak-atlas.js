(()=>{
const $=id=>document.getElementById(id), V=(...a)=>new T.Vector3(...a),U=value=>({value})
const settings={},controls={},spec=[
'Лист',
['curve','Изгиб',0,.4,.01,.14],
['count','Листьев на ветке',30,50,1,40],['spread','Разброс углов',0,1,.01,.65],
'Веточки',['size','Листьев в группе',3,20,1,5],['density','Плотность',.7,1.5,.01,1],['open','Раскрытие',.3,1.4,.01,1],
'Ветер',['flutter','Трепет листа',0,2,.05,1],['sway','Качание группы',0,2,.05,1],['bend','Качание ветки',0,2,.05,1],['wind','Сила',0,2,.05,.75],['dir','Направление, °',0,360,1,28],['gust','Порывы',0,2,.05,1],
'Материал',['trans','Просвечивание',0,1,.01,.48],['cut','Порог отсечения',.5,.85,.01,.5],['lod','Переход LOD, м',2,18,.5,6]]
let subject=2,selected=6,paused=false,shadows=false,working=false,dirty=true,angleX=.12,angleY=.18,magnify=1,leaves=0,far=false
const s=settings,buttons=id=>Array.from($(id).querySelectorAll('button')),mark=(id,i)=>buttons(id).forEach((b,j)=>b.classList.toggle('on',i===j))
for(const r of spec){
 if(typeof r==='string'){$('sliders').insertAdjacentHTML('beforeend','<h3>'+r+'</h3>');if(r==='Ветер')$('sliders').insertAdjacentHTML('beforeend','<div id="weather" class="row"><button>Штиль</button><button>Умеренный</button><button>Порывы</button></div>');continue}
 const [k,label,min,max,step,val]=r,l=document.createElement('label')
 l.innerHTML=label+'<output></output><input type="range" min="'+min+'" max="'+max+'" step="'+step+'">'
 $('sliders').append(l)
 const input=l.lastChild
 controls[k]=v=>{input.value=v;s[k]=+input.value;l.firstElementChild.value=input.value}
 controls[k](val)
 input.oninput=()=>{controls[k](k==="size"&&[8,9].includes(+input.value)?(s.size===7?10:7):input.value);dirty=true}
}

// The only pigment source is the registered oak.atlas.v1 PNG. Bounds are exclusive.
// x0,y0,x1,y1, petiole and apical point, in source pixels.
const regions=[
 [496,817,575,958,505,952,532,818],[594,837,642,921,615,920,628,838],
 [654,813,717,876,677,871,709,814],[728,823,779,883,730,877,758,824],
 [535,928,631,992,537,977,629,953],[640,895,742,991,645,985,717,896],
 [763,846,846,992,785,987,820,847],[866,846,964,996,928,992,902,847],
 [969,808,1038,914,990,908,995,809],[990,911,1080,985,997,974,1071,921],
 [1120,945,1192,991,1122,982,1190,964],[1224,919,1320,981,1228,979,1280,920]]
const png=$('png'),tex=new T.Texture(png)
tex.flipY=false;tex.generateMipmaps=false;tex.magFilter=tex.minFilter=T.NearestFilter
let native=false
const setLeaf=i=>{selected=(i+12)%12;$('which').selectedIndex=selected;dirty=true}
regions.forEach(([x,y,r,b],i)=>{
 const a=document.createElement('button')
 a.style.cssText='left:'+x/15.36+'%;top:'+y/10.24+'%;width:'+(r-x)/15.36+'%;height:'+(b-y)/10.24+'%'
 a.title='Лист '+(i+1)
 a.onclick=()=>{$('original').close();buttons('objects')[0].click();setLeaf(i)}
 $('sheet').append(a);$('which').add(new Option(a.title+' / 12',i))
})
$('png').onclick=()=>window.open('Foliage_atlas.png','_blank','noopener')
$('source').onclick=()=>{buttons('sheet').forEach((b,i)=>b.classList.toggle('chosen',i===selected));$('original').showModal()}
$('hide').onclick=()=>$('original').close()
$('which').onchange=()=>setLeaf($('which').selectedIndex)
$('prev').onclick=()=>setLeaf(selected-1);$('next').onclick=()=>setLeaf(selected+1)
setLeaf(selected)
$('detail').onclick=()=>{native=!native;$('detail').textContent=native?'Исходник':'64 текс./м';dirty=true}
for(const [id,n] of [['sm',5],['lg',15]])$(id).onclick=()=>{controls.size(n);buttons('objects')[1].click()}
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
 color=pigment.rgb;
 if(mode<0.){gl_FragColor=vec4(color,1.);return;}
 }
 float lit=max(0.,nl);
 vec3 transmitted=leaf?vec3(1.24,1.13,.65)*trans*max(0.,-nl):vec3(0.);
 vec3 result=color*(vec3(.85,.96,1.1)*ambient+sunColor*shade*(lit+transmitted));
 gl_FragColor=vec4(result,1.);
}`})
const playCam=new T.PerspectiveCamera(54,1,.04,100)
const batch=new T.Mesh(new T.BufferGeometry(),shader)
batch.frustumCulled=false;scene.add(batch)

function rebuild(){
 dirty=false;seed=239;leaves=0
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
  const [x0,y0,x1,y1,bx,by,tx,ty]=regions[subject===0?selected:k%12]
  const length=Math.hypot(tx-bx,ty-by),dx=(tx-bx)/length,dy=(ty-by)/length
  let side=dir.clone().cross(V(.02,.48,1)).normalize().applyAxisAngle(dir,(rand()-.5)*s.spread*2.45)
  if(subject===0)side=V(1,0,0)
  const normal=side.clone().cross(dir).normalize(),phase=rand()
  const curve=far||!$('kind').selectedIndex?0:s.curve
  // One game cell spans eight source pixels at the registered 512 px/m.
  // The UV centre of the basal cell is aligned with the petiole.
  for(let y=by+4;y>y0-4;y-=8){
   for(let x=bx-4+8*Math.floor((x0-bx+4)/8);x<x1;x+=8){
    let sx=x+4,sy=y-4
    if((x0===496&&sx+sy>1486)||(x0===535&&sx+sy<1486)||(x0===728&&sx+.9*sy>1556)||(x0===763&&sx+.9*sy<1556)||(x0===969&&sx+sy>1921))continue
    if(native){
     if(x+8<=x0||y<=y0||x>=x1||y-8>=y1)continue
    }else if(sx<x0||sx>=x1||sy<y0||sy>=y1)continue
    quad()
    for(let [ex,ey] of [[0,0],[8,0],[8,-8],[0,-8]]){
     const X=native?Math.max(x0,Math.min(x1,x+ex)):x+ex
     const Y=native?Math.max(y0,Math.min(y1,y+ey)):y+ey
     const l=(X-bx)*dx+(Y-by)*dy,w=(Y-by)*dx-(X-bx)*dy,t=l/length
     const p=a.clone().addScaledVector(side,w/512).addScaledVector(dir,l/512).addScaledVector(normal,curve*t*l/512)
     const n=normal.clone().addScaledVector(dir,-2*curve*t).normalize()
     if(!native&&x0===496&&sx===505&&sy===944)sx=510
     const uv=native?[X/1536,Y/1024]:[(sx+.5)/1536,(sy+.5)/1024]
     put(p,n,a,m,uv,[1,phase,Math.max(0,t)])
    }
   }
  }
 }
 const root=V(-.81,-.235,.04)
 function stem(t){return root.clone().add(V(1.52*t,.39*t+.049*Math.sin(7*t),.09*Math.sin(t*5)))}
 if(subject===0)leaf(V(0,-Math.hypot(regions[selected][6]-regions[selected][4],regions[selected][7]-regions[selected][5])/1024,0),V(0,1,0),[0,0],7)
 else{
  const count=subject===1?s.size:s.count,groups=s.size<=7?Math.max(Math.ceil(count/7),Math.min(Math.floor(count/3),Math.round(count/s.size))):Math.max(Math.ceil(count/20),Math.min(Math.floor(count/10),Math.round(count/s.size)))
  const num=subject===1?1:groups
  let prev=root,last=[0,0],k=0
  for(let i=0;i<num;i++){
   const t=(i+1)/groups,base=subject===1?V(-.19,-.12,0):stem(t),m=[subject===1?0:t*t,0]
   if(subject!==1)stick(prev,base,.019-.014*i/groups,.019-.014*t,last,m)
   prev=base;last=m
   const sign=i%2?-1:1,az=i*2.4
   const forward=subject===1?V(.9,.58,.1).normalize():V(.57+.31*Math.cos(i*3.94),sign*(.76+.27*Math.cos(az)),.85*Math.sin(az+.4)).normalize()
   const cross=forward.clone().cross(V(0,0,1)).normalize()
   const len=(subject===1?.41:.30+.10*Math.sin(i*3.54+1.3)+.04*Math.cos(i))*Math.sqrt(s.size/5)/s.density
   let pt=base,mm=m,n=Math.ceil((count-k)/(num-i))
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
 let a=innerWidth/innerHeight,range=[.62,1.35,2.25,5.2][subject]/magnify
 let h=Math.max(range*.53/a,range*.35*innerHeight/Math.max(120,innerHeight-166))
 let distance=subject===3?Math.max(1.3,5/magnify):range/.84
 if((distance>s.lod)!==far){far=!far;dirty=true}
 if(dirty)rebuild()
 cam.top=h;cam.bottom=-h;cam.left=-a*h;cam.right=a*h
 const center=V(subject===2||subject===3?.09:0,-h*(subject===0?.20:.085)+(subject===2?.047:0),0)
 cam.position.copy(center).add(V(Math.sin(angleX)*Math.cos(angleY),Math.sin(angleY),Math.cos(angleX)*Math.cos(angleY)).multiplyScalar(5))
 cam.lookAt(center);cam.updateProjectionMatrix()
 let [dir,rgb,amb]=lighting[$('light').selectedIndex]
 u.lightDir.value.set(...dir).normalize();u.sunColor.value.set(...rgb);u.ambient.value=amb
 u.mode.value=subject===0&&native?-1:0;u.cut.value=s.cut;u.trans.value=s.trans;u.wind.value.set(s.bend,s.sway,s.flutter);u.gust.value=s.gust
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
 const message=(subject===0?'Лист '+(selected+1):'Листья × '+leaves)+'  ·  '+(native?'Исходные UV · 512 текс./м':'64 текс./м')+'  ·  '+(paused?'Пауза':s.wind===0?'Штиль':'Ветер '+s.wind)
 if($('status').textContent!==message)$('status').textContent=message
}
renderer.info.autoReset=false
function frame(t){
 const dt=Math.min(.08,(t-(frame.t||t))/1000);frame.t=t
 if(!working)paint(paused?0:dt)
 requestAnimationFrame(frame)
}

buttons('objects').forEach((b,i)=>b.onclick=()=>{if(i<4){subject=i;$('picker').hidden=i!==0;mark('objects',i)}else{angleX=.12;angleY=.18}magnify=1;dirty=true})
buttons('weather').forEach((b,i)=>b.onclick=()=>{controls.wind([0,.75,1.85][i]);controls.gust([0,1,1.85][i]);if(paused)$('pause').click();mark('weather',i)})
$('options').onclick=$('closePanel').onclick=()=>{$('panel').hidden=!$('panel').hidden}
$('clearAll').onclick=()=>location.reload()
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'Пуск':'Пауза'}
$('kind').onchange=()=>dirty=true
$('shadow').onclick=()=>{$('shadow').classList.toggle('on',shadows=!shadows)}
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
png.decode().then(()=>{
 if(png.naturalWidth!==1536||png.naturalHeight!==1024)throw Error('Invalid atlas')
 tex.needsUpdate=true;requestAnimationFrame(frame)
}).catch(()=>{$('status').textContent='Не удалось открыть Foliage_atlas.png'})
})()