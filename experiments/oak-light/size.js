(()=>{
const V=(...a)=>new T.Vector3(...a),$=id=>document.getElementById(id)
const s={len:40,width:.63,lobes:1}
const textureCanvas=document.createElement('canvas')
textureCanvas.width=textureCanvas.height=256
const ctx=textureCanvas.getContext('2d'),tex=new T.CanvasTexture(textureCanvas)
tex.flipY=false;tex.magFilter=T.NearestFilter;tex.minFilter=T.NearestMipmapLinearFilter
const masks=[]
function atlas(){
 ctx.clearRect(0,0,256,256);masks.length=0
 for(let k=0;k<16;k++){
  const h=Math.min(s.len===25?16:33,Math.max(8,Math.round(s.len*.64)+(k%3-1))),w=2*Math.round((h*s.width-1)/2)+1,rows=[]
  const ox=k%4*64+16,oy=Math.floor(k/4)*64+12
  for(let j=0;j<h;j++){
   const profile={
    8:[0,2,1,3,2,3,1,1],9:[0,2,1,3,2,3,2,1,0],
    10:[0,2,2,1,3,2,3,1,1,0],11:[0,2,2,1,3,3,2,3,1,1,0],
    12:[0,2,2,1,3,3,2,3,3,1,1,0],13:[0,2,2,1,3,3,2,4,4,2,2,1,0],
    14:[0,2,2,1,3,3,2,4,4,2,3,1,1,0],15:[0,2,2,1,3,3,2,4,4,2,3,3,1,1,0],
    16:[0,2,2,1,3,3,2,5,5,2,4,4,2,2,1,0]
   }[Math.min(h,16)]
   const widths=h<=16?profile:Array.from({length:h},(_,i)=>profile[Math.round(i*15/(h-1))])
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
let density=3,windSpeed=.74,elapsed=0,rotating=false,focus=V(0,8.6,0),radius=17,az=.13,el=.05
const u={clock:{value:0},wind:{value:.74},density:{value:3},atlas:{value:tex},travel:{value:0}}
const motion=`
uniform float clock,wind,travel,density;
vec3 bend(vec3 p){
 vec2 w=p.xz-vec2(.91,.41)*travel;
 float front=.73+sin(dot(w,vec2(.54,.28)))*.26+sin(dot(w,vec2(-.23,.78)))*.20+sin(dot(w,vec2(1.22,-.57)))*.09;
 return vec3(.84,.16*sin(clock*2.3+p.x),.43)*wind*front*smoothstep(5.,22.,p.y)*.21;
}
`
const leafMat=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,vertexShader:motion+`
attribute vec3 origin,along,across;
attribute vec4 tint,rect;
varying vec2 coord;
varying float brightness;
void main(){
 if(tint.w>density){gl_Position=vec4(2.,2.,2.,1.);return;}
 float h=position.y;
 vec3 face=normalize(cross(across,along));
 float phase=clock-origin.x*.64-origin.z*.84;
 float flutter=wind*(.17*sin(phase*7.2+tint.z*52.)+.095*sin(phase*14.+tint.z*67.));
 vec3 v=origin+along*h+position.x*across+face*length(along)*h*h*(.14+flutter);
 vec3 N=normalize(face-normalize(along)*h*(.28+flutter*2.));
 float d=dot(N,normalize(vec3(.72,.89,.3)));
 brightness=clamp(tint.x+.25*abs(d)+.1*N.y+tint.y,.04,1.);
 coord=rect.xy+vec2(position.x+.5,h)*rect.zw;
 gl_Position=projectionMatrix*viewMatrix*vec4(v+bend(origin),1.);
}`,fragmentShader:`
uniform sampler2D atlas;
varying vec2 coord;
varying float brightness;
void main(){
 vec4 c=texture2D(atlas,coord,-.65);
 if(c.a<.29)discard;
 vec3 ink=c.rgb/max(.01,c.a);
 float f=floor(brightness*10.)*.1;
 vec3 shade=mix(vec3(.115,.25,.32),vec3(.85,.98,.77),smoothstep(.02,.65,f));
 vec3 color=ink*shade+vec3(.34,.26,.045)*smoothstep(.54,1.,f);
 gl_FragColor=vec4(color,1.);
}`})
const twigMat=new T.ShaderMaterial({uniforms:u,vertexShader:motion+`
attribute vec3 start,finish;
attribute vec2 width;
varying float level;
void main(){
 vec3 a=normalize(finish-start);
 vec3 b=normalize(cross(a,abs(a.y)<.96?vec3(0.,1.,0.):vec3(1.,0.,0.)));
 vec3 n=position.x*b+position.z*cross(b,a);
 float t=position.y+.5;
 vec3 p=mix(start,finish,t);
 vec3 v=p+bend(p)+a*(t-.5)*mix(width.x,width.y,t)*1.25+n*mix(width.x,width.y,t);
 level=.49+.41*dot(n,vec3(.6,.8,.2));
 gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
}`,fragmentShader:`
varying float level;
void main(){gl_FragColor=vec4(mix(vec3(.115,.076,.067),vec3(.46,.29,.14),level),1.);}
`})
let records=[],leafMesh,point
const up=V(0,1,0)
function instanced(base,attributes,material){
 const g=new T.InstancedBufferGeometry()
 g.index=base.index;g.attributes={...base.attributes}
 for(let [name,[arr,n]] of Object.entries(attributes)){
  g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(arr),n));g.instanceCount=arr.length/n
 }
 const mesh=new T.Mesh(g,material);mesh.frustumCulled=false;scene.add(mesh);return mesh
}
function leaves(){
 if(leafMesh){scene.remove(leafMesh);leafMesh.geometry.dispose()}
 atlas()
 let origin=[],along=[],across=[],tint=[],rect=[]
 for(const [a,d,w,f,j,k,threshold] of records){
  const m=masks[k]
  origin.push(...a);along.push(d.x*m.h/64,d.y*m.h/64,d.z*m.h/64)
  across.push(w.x*m.w/64,w.y*m.w/64,w.z*m.w/64)
  tint.push(f,(j-.5)*.22,j,threshold)
  rect.push(m.ox/256,m.oy/256,m.w/256,m.h/256)
 }
 const base=new T.PlaneGeometry(1,1,1,s.len===25?2:1).translate(0,.5,0)
 leafMesh=instanced(base,{origin:[origin,3],along:[along,3],across:[across,3],tint:[tint,4],rect:[rect,4]},leafMat)

}
let trunkParts=[],sprouts=[],twigMesh,paused=false
const sizes=[25,35,40,50]
const targets=[141498,72193,55273,35375]
function choose(i){
 if(!sprouts.length)return
 s.len=sizes[i]
 const target=targets[i],num=i===0?sprouts.length:Math.ceil(target/6)
 let starts=[],finishes=[],widths=[]
 function append([a,b,r,t]){starts.push(...a);finishes.push(...b);widths.push(r,t)}
 trunkParts.forEach(append)
 records=[]
 for(let q=0;q<num;q++){
  const twig=sprouts[q]
  append(twig.segment)
  const n=Math.floor((q+1)*target/num)-Math.floor(q*target/num)
  for(let j=0;j<n;j++)records.push(twig.leaves[Math.round(j*6/(n-1))])
 }
 if(twigMesh){scene.remove(twigMesh);twigMesh.geometry.dispose()}
 const sides=i===0?4:3
 twigMesh=instanced(new T.CylinderGeometry(1,1,1,sides,1,true),{start:[starts,3],finish:[finishes,3],width:[widths,2]},twigMat)
 leaves()
 document.querySelectorAll('nav button').forEach((e,k)=>e.classList.toggle('on',k===i))
 const tris=1548+records.length*(i===0?4:2)+starts.length/3*sides*2
 $('status').textContent=records.length.toLocaleString('ru')+' листьев  ·  '+tris.toLocaleString('ru')+' треуг.  ·  64 текс./м'
}
async function start(){
 const [b,wood,shoots]=await Promise.all(['oak.glb','wood.bin','shoots.bin'].map(async x=>{let r=await fetch(x);if(!r.ok)throw Error(x);return r.arrayBuffer()}))
 const len=new DataView(b).getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(b,20,len)))
 function attr(i,type,k){return new T.BufferAttribute(new type(b,28+len+j.bufferViews[i].byteOffset,j.accessors[i].count*k),k,i===2)}
 const trunk=new T.BufferGeometry()
 trunk.setIndex(new T.BufferAttribute(new Uint16Array(wood),1))
 trunk.setAttribute('position',attr(1,Float32Array,3));trunk.setAttribute('normal',attr(3,Float32Array,3));trunk.setAttribute('dye',attr(2,Uint8Array,4))
 mat.vertexShader=motion+mat.vertexShader.replace('vec3 v=position;','vec3 v=position;\n#ifndef USE_INSTANCING\nv+=bend(position);\n#endif').replace('p=v;gl_Position','p=position;gl_Position')
 Object.assign(mat.uniforms,u)
 mat.fragmentShader=mat.fragmentShader.replace('if(p.y<.7 && ink.g>ink.r) leaf=1.;','leaf=0.;')
 scene.add(new T.Mesh(trunk,mat))
 const ends=new Float32Array(shoots)

 seed=182
 let best=Infinity
 for(let i=0;i<ends.length;i+=8){
  const a=V().fromArray(ends,i),b=V().fromArray(ends,i+3),r=.010*Math.sqrt(ends[i+6]),shadow=ends[i+7]
  const axis=b.clone().sub(a).normalize()
  trunkParts.push([a,b,r*1.23,r*.91])
  const n=3+Math.floor(rand()*2)
  for(let k=0;k<n;k++){
   let base=k===0?b:a.clone().lerp(b,.55+.42*rand())
   const dir=V(rand()-.5,rand()-.4,rand()-.5).normalize().addScaledVector(axis,.78).normalize()
   const normal=V(rand()-.5,1,rand()-.5).normalize()
   const side=dir.clone().cross(normal).normalize()
   const end=base.clone().addScaledVector(dir,.21+.29*rand())
   const twig={segment:[base,end,.008,.0028],leaves:[],rank:k+((i/8*.61803398875)%1)}
   sprouts.push(twig)
   const shade=.57-Math.min(.56,shadow*.015)+.09*dir.y+.14*(rand()-.5)
   const score=end.distanceTo(V(-12.65,9.35,2.5))
   if(k===0&&score<best){point=end;best=score}
   for(let h=0;h<7;h++){
    const t=1-h*.135
    const stem=base.clone().lerp(end,t)
    const d=dir.clone().multiplyScalar(.48+rand()*.43).addScaledVector(side,h===0?0:(h%2?1:-1)*(.61+rand()*.59)).addScaledVector(normal,rand()*.95-.47).normalize()
    const width=d.clone().cross(normal).normalize().applyAxisAngle(d,(rand()-.5)*1.91)
    const tier=h<3?1:h<5?2:3
    twig.leaves.push([stem,d,width,shade,rand(),Math.floor(16*rand()),tier])

   }
  }
 }
 sprouts.sort((a,b)=>a.rank-b.rank)
 const ground=new T.Mesh(new T.CircleGeometry(1,64),new T.MeshBasicMaterial({color:0x233e34}))
 ground.rotation.x=-Math.PI/2;ground.scale.set(8,6,1);ground.position.y=.04;scene.add(ground)
 choose(2);requestAnimationFrame(frame)
}
function frame(t){
 let dt=Math.min(.08,(t-(frame.t||t))/1000);frame.t=t
 if(paused)dt=0
 if(rotating)az+=.2*dt
 elapsed+=dt;u.clock.value=elapsed;u.wind.value=windSpeed;u.travel.value+=dt*windSpeed*1.95
 let aspect=innerWidth/innerHeight,h=radius*Math.max(1,.92/aspect)
 cam.top=h;cam.bottom=-h;cam.left=-aspect*h;cam.right=aspect*h
 cam.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(55).add(focus)
 cam.lookAt(focus);cam.updateProjectionMatrix();renderer.render(scene,cam)
 requestAnimationFrame(frame)
}
function pose(p,r){focus.copy(p);radius=r;el=.055;az=.13}
$('home').onclick=()=>pose(V(0,8.6,0),17)
$('view').onclick=()=>pose(V(-2,15.7,0),9.6)
$('closeup').onclick=()=>{if(point)pose(point,.72)}
$('spin').onclick=()=>{$('spin').textContent=(rotating=!rotating)?'Стоп':'Облёт'}
$('wind').onclick=()=>{windSpeed=windSpeed===.74?1.8:windSpeed?0:.74;$('wind').textContent=windSpeed===0?'Штиль':windSpeed>1?'Порывы':'Ветер'}
$('freeze').onclick=()=>{$('freeze').textContent=(paused=!paused)?'Пуск':'Пауза'}
document.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>choose(i))
function zoomBy(k){radius=Math.min(28,Math.max(.34,radius*k))}
tree.onwheel=e=>zoomBy(Math.exp(.001*e.deltaY))
tree.onpointermove=e=>{
 let old=points.get(e.pointerId);if(!old)return
 if(points.size>1){let before=dist();points.set(e.pointerId,e);zoomBy(before/Math.max(1,dist()));return}
 if(e.shiftKey||e.buttons===2){focus.addScaledVector(V(1,0,0).applyQuaternion(cam.quaternion),(old.x-e.x)*2*cam.right/innerWidth);focus.addScaledVector(V(0,1,0).applyQuaternion(cam.quaternion),(e.y-old.y)*2*cam.top/innerHeight)}
 else{az-=(e.x-old.x)*.008;el=Math.max(-1.45,Math.min(1.45,el+(e.y-old.y)*.008))}
 points.set(e.pointerId,e)
}
tree.oncontextmenu=e=>e.preventDefault()
tree.onlostpointercapture=e=>points.delete(e.pointerId)
onresize=()=>{renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);back()}
start().catch(e=>{$('status').textContent='Ошибка загрузки дуба';console.error(e)})
})()
