const T=THREE,renderer=new T.WebGLRenderer({canvas:tree,alpha:true,antialias:true}),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,150)
let mode={value:0},angle=.15,tilt=.04,zoom=1,y=10.6,auto=false,seed=724
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function back(){
 let w=sky.width=innerWidth,h=sky.height=innerHeight,c=sky.getContext('2d'),g=c.createLinearGradient(0,0,0,h)
 ;['#9fbfbd','#f9e7bd','#557165'].forEach((col,i)=>g.addColorStop([0,.66,1][i],col))
 c.fillStyle=g;c.fillRect(0,0,w,h)
 c.fillStyle='#fff4cc';c.beginPath();c.arc(w*.77,h*.27,Math.min(w,h)*.077,0,7);c.fill()
 ;['#abc2af','#8ba999','#698c7e','#476e63','#35564a'].forEach((col,i)=>{
 c.fillStyle=col
 for(let x=0;x<w;x+=2){
 let t=x/w*9+i*5,v=h*(.56+i*.067+.05*Math.sin(t)+.017*Math.cos(t*3.6)+.004*Math.sin(t*17))
 c.fillRect(x,v-((x*73%101)/101)*h*.003*i,2,h)}
 })
}
const mat=new T.ShaderMaterial({uniforms:{style:mode},side:T.DoubleSide,vertexShader:`
attribute vec4 dye;
varying vec4 ink;
varying vec3 p,n;
void main(){
 vec3 v=position;
 #ifdef USE_INSTANCING
 v=(instanceMatrix*vec4(v,1.)).xyz;
 n=normalize(mat3(instanceMatrix)*normal);
 ink=vec4(instanceColor,1.);
 #else
 n=normal; ink=dye;
 #endif
 p=v;gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
}`,fragmentShader:`
uniform float style;
varying vec4 ink;
varying vec3 p,n;
float grain(vec3 a){a=fract(a*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
void main(){
 vec3 N=normalize(n);
 float leaf=smoothstep(-.008,.055,ink.g-ink.r)*smoothstep(2.,4.,p.y);
 if(p.y<.7 && ink.g>ink.r) leaf=1.;
 float d=dot(N,normalize(vec3(.82,1.,.33)));
 vec3 q=floor(p*64.);
 float fleck=grain(floor(q/4.))-.5;
 float ridge=grain(floor(q*vec3(.42,.037,.42)+sin(q.y*.04)*1.5))-.5;
 float value=.24+.35*d+.74*ink.g+.16*fleck+.09*grain(q);
 float wood=.35+.3*d+.9*ink.r+.21*ridge+.07*fleck;
 float a=mix(wood,value,leaf);
 vec3 shadow=mix(vec3(.16,.12,.15),vec3(.055,.20,.21),leaf);
 vec3 mid=mix(vec3(.51,.29,.18),vec3(.24,.46,.28),leaf);
 vec3 light=mix(vec3(.99,.74,.42),vec3(.91,.92,.37),leaf);
 if(style<.5){a=floor(a*8.)/8.;}
 else if(style<1.5){
 a=floor((a+.21*(grain(floor(q/11.))-.5))*5.)/5.;
 mid=mix(vec3(.53,.25,.17),vec3(.07,.48,.43),leaf);
 light=mix(vec3(1.,.8,.52),vec3(.85,.98,.52),leaf);
 shadow=vec3(.09,.105,.22);
 }else{
 float hatch=step(.51,fract((gl_FragCoord.x+gl_FragCoord.y*.6)/4.));
 a=step(.35,a)*.33+step(.62,a)*.37+step(.81,a)*.3+hatch*.17;
 shadow=vec3(.085,.18,.19);mid=mix(vec3(.63,.37,.23),vec3(.34,.48,.35),leaf);light=vec3(1.,.89,.61);
 }
 vec3 col=mix(shadow,mid,smoothstep(.03,.52,a));
 col=mix(col,light,smoothstep(.49,1.,a));
 gl_FragColor=vec4(col,1.);
}`})
async function build(){
 const b=await (await fetch('oak.glb')).arrayBuffer(),len=new DataView(b).getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(b,20,len)))
 const geo=new T.BufferGeometry()
 function attr(i,type,k){return new T.BufferAttribute(new type(b,28+len+j.bufferViews[i].byteOffset,j.accessors[i].count*k),k,i===2)}
 let pos=attr(1,Float32Array,3),color=attr(2,Uint8Array,4)
 geo.setAttribute('position',pos);geo.setAttribute('normal',attr(3,Float32Array,3));geo.setAttribute('dye',color);geo.setIndex(attr(0,Uint32Array,1))
 scene.add(new T.Mesh(geo,mat))
 const o=new T.Object3D(),clusters=[]
 for(let i=0;i<pos.count;i++){
 if(color.getY(i)-color.getX(i)<.035||pos.getY(i)<3||rand()<.53)continue
 clusters.push(i)
 }
 for(let s=0;s<3;s++){
 const mesh=new T.InstancedMesh([new T.IcosahedronGeometry(1,0),new T.BoxGeometry(1.65,1.5,1.65),new T.OctahedronGeometry(1)][s],mat,clusters.length)
 seed=43
 clusters.forEach((i,k)=>{
 o.position.fromBufferAttribute(pos,i)
 const r=.16+rand()*.38
 o.scale.set(r,r*.66,r*.81);o.rotation.set(rand()*.8,s===1?0:rand()*6,rand()-.5);o.updateMatrix()
 mesh.setMatrixAt(k,o.matrix);mesh.setColorAt(k,new T.Color(.08,color.getY(i)*.8+rand()*.19,.04))
 })
 mesh.visible=s===0;variants.push(mesh);scene.add(mesh)
 }
 const bed=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),mat,2300)
 for(let i=0;i<bed.count;i++){
 let t=rand()*6.28,r=rand()**.55*8,h=rand()*.28
 o.position.set(Math.cos(t)*r,-.03,Math.sin(t)*r*.7)
 o.scale.set(.04,h,.04);o.rotation.set(0,t,rand()-.5)
 if(i<180){o.scale.set(.3+rand(),rand()*.46,.68);o.position.y=-.16;o.rotation.z=0}
 if(!i){o.position.set(0,-.45,0);o.scale.set(10,.55,8)}
 o.updateMatrix();bed.setMatrixAt(i,o.matrix);bed.setColorAt(i,new T.Color(.12,.16+r*.022,.04))
 }
 scene.add(bed);load.remove();draw()
}
const variants=[]
function draw(){
 let a=innerWidth/innerHeight,h=Math.max(16,14/a)/zoom
 cam.top=h;cam.bottom=-h;cam.left=-h*a;cam.right=h*a
 let center=y-Math.min(1.4,1.4*a)/zoom;cam.position.set(60*Math.sin(angle),center+60*tilt,60*Math.cos(angle));cam.lookAt(0,center,0);cam.updateProjectionMatrix();renderer.render(scene,cam)
}
function resize(){renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);back();draw()}
onresize=resize;resize()
document.querySelectorAll('nav button').forEach((el,i,all)=>el.onclick=()=>{mode.value=i;variants.forEach((v,k)=>v.visible=k===i);all.forEach(b=>b.classList.toggle('on',b===el));draw()})
function rotate(){if(auto){angle+=.004;draw();requestAnimationFrame(rotate)}}
spin.onclick=()=>{auto=!auto;spin.textContent=auto?'Ⅱ Пауза':'▷ Облёт';rotate()}
home.onclick=()=>{zoom=1;view.textContent="Крона";y=10.6;angle=.15;tilt=.04;draw()}
view.onclick=()=>{zoom=view.textContent==='Крона'?2.1:3;y=zoom===3?4:15;view.textContent=zoom===3?'Крона':'Ствол';draw()}
const points=new Map(),dist=()=>{let [a,b]=points.values();return Math.hypot(a.x-b.x,a.y-b.y)}
tree.onpointerdown=e=>{tree.setPointerCapture(e.pointerId);points.set(e.pointerId,e)}
tree.onpointerup=tree.onpointercancel=e=>points.delete(e.pointerId)
function scale(f){zoom=Math.min(7,Math.max(.8,zoom*f));draw()}
tree.onwheel=e=>scale(Math.exp(-e.deltaY*.001))
tree.onpointermove=e=>{
 let a=points.get(e.pointerId);if(!a)return
 if(points.size===2){let old=dist();points.set(e.pointerId,e);scale(dist()/Math.max(1,old));return}
 angle-=(e.x-a.x)*.006; y=Math.min(22,Math.max(0,y+(e.y-a.y)*2*cam.top/innerHeight));points.set(e.pointerId,e);draw()
}
if(!document.body.hasAttribute("data-leaf"))build().catch(e=>{load.textContent='Не удалось загрузить дуб';console.error(e)})
