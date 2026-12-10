/* The 3D solar site behind DayOnSolar. Loaded on demand; plain three.js, no React.
   x runs east, z runs south towards the camera, units are roughly metres. */
import{
  ACESFilmicToneMapping,AdditiveBlending,BackSide,BoxGeometry,BufferGeometry,CanvasTexture,Color,ConeGeometry,CylinderGeometry,
  DirectionalLight,DoubleSide,Float32BufferAttribute,Fog,Group,HemisphereLight,IcosahedronGeometry,InstancedMesh,LineBasicMaterial,LineSegments,
  MathUtils,Mesh,MeshBasicMaterial,MeshStandardMaterial,Object3D,PCFShadowMap,PerspectiveCamera,PlaneGeometry,PointLight,Points,PointsMaterial,
  QuadraticBezierCurve3,Scene,ShaderMaterial,SphereGeometry,SRGBColorSpace,Sprite,SpriteMaterial,TubeGeometry,Vector3,WebGLRenderer,
}from'three'

const{clamp,lerp,smoothstep}=MathUtils
const V=(x,y,z)=>new Vector3(x,y,z)
const LIME='#bff53c'

/* Repeatable random numbers, so the site looks the same on every visit */
let seed=7
const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}

const bump=(x,z)=>Math.sin(x*.021+1.3)*Math.cos(z*.017)+.6*Math.sin(x*.043-z*.031)+.35*Math.cos(x*.07+z*.06)
function ground(x,z){
  const far=smoothstep(Math.hypot(x*.8,z),125,330)
  const road=smoothstep(Math.abs(z-42),12,60)
  return far*road*(20+bump(x,z)*17)
}

/* Where the camera stands through the day: [hour, position, target] */
const SHOTS=[
  [6.5,V(-92,27,90),V(8,14,-12)],
  [10,V(-48,36,100),V(18,9,-12)],
  [13,V(10,36,92),V(38,9,-16)],
  [16.2,V(48,17,74),V(4,11,0)],
  [19,V(10,14,84),V(-6,13,0)],
  [22,V(-56,22,86),V(0,13,-4)],
  [30.5,V(-92,27,90),V(8,14,-12)],
]

export const TAGS={solar:V(74,9,-26),battery:V(27,9,21),grid:V(52,31,24)}

function cellTexture(){
  const c=document.createElement('canvas');c.width=256;c.height=128
  const g=c.getContext('2d')
  g.fillStyle='#dfe6ea';g.fillRect(0,0,256,128)
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){
    const x=i*64+2,y=j*64+2
    const f=g.createLinearGradient(x,y,x+60,y+60);f.addColorStop(0,'#1d3f86');f.addColorStop(1,'#12285c')
    g.fillStyle=f;g.fillRect(x,y,60,60)
    g.strokeStyle='rgba(170,200,240,.35)';g.lineWidth=1
    for(let k=1;k<4;k++){g.beginPath();g.moveTo(x+k*15,y);g.lineTo(x+k*15,y+60);g.moveTo(x,y+k*15);g.lineTo(x+60,y+k*15);g.stroke()}
  }
  const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.anisotropy=8
  return t
}
function glowTexture(){
  const c=document.createElement('canvas');c.width=c.height=64
  const g=c.getContext('2d'),f=g.createRadialGradient(32,32,0,32,32,32)
  f.addColorStop(0,'rgba(255,255,255,1)');f.addColorStop(.25,'rgba(255,255,255,.5)');f.addColorStop(1,'rgba(255,255,255,0)')
  g.fillStyle=f;g.fillRect(0,0,64,64)
  return new CanvasTexture(c)
}

export function createSolarScene(canvas,{still=false,onFrame}={}){
  seed=7
  const renderer=new WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.75))
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=PCFShadowMap
  renderer.toneMapping=ACESFilmicToneMapping
  const scene=new Scene()
  scene.fog=new Fog('#cfe6ee',170,620)
  const camera=new PerspectiveCamera(38,16/9,5,1500)

  const std=(color,o={})=>new MeshStandardMaterial({color,roughness:.85,...o})
  const M={
    white:std('#f1f4f0'),wall:std('#e3e9e6'),roof:std('#cdd6d4'),green:std('#1b7a43'),steel:std('#c9d1d6',{roughness:.5,metalness:.3}),dark:std('#23302c'),
    road:std('#59616a'),yard:std('#8d959a'),pad:std('#b9beb8'),line:std('#f4f4ea'),door:std('#9aa7ae'),lime:std(LIME),
    glass:std('#1f3a60',{roughness:.2,metalness:.2,emissive:'#ffb23e',emissiveIntensity:0}),
    lamp:std('#fff3cf',{emissive:'#ffd27a',emissiveIntensity:0}),
    panel:std('#ffffff',{map:cellTexture(),roughness:.28,metalness:.25,side:DoubleSide}),
  }
  const add=(geo,mat,x,y,z,parent=scene,shadow=true)=>{
    const m=new Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;parent.add(m);return m
  }
  const box=(w,h,d,mat,x,y,z,parent,shadow)=>add(new BoxGeometry(w,h,d),mat,x,y+h/2,z,parent,shadow)

  /* ── Sky ── */
  const sky=new ShaderMaterial({
    side:BackSide,depthWrite:false,fog:false,
    uniforms:{top:{value:new Color()},low:{value:new Color()},glow:{value:new Color()},sun:{value:V(0,1,0)},up:{value:1}},
    vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform vec3 top,low,glow,sun;uniform float up;varying vec3 d;
      void main(){vec3 n=normalize(d);float s=max(dot(n,normalize(sun)),0.);
      vec3 c=mix(low,top,smoothstep(-.02,.42,n.y));
      c+=glow*(pow(s,6.)*.35+pow(s,40.)*.5)*up;
      c=mix(c,vec3(1.,.95,.78),smoothstep(.9985,.9990,s)*up);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }`,
  })
  const dome=new Mesh(new SphereGeometry(1000,32,24),sky);dome.renderOrder=-2;scene.add(dome)
  const starPos=[]
  for(let i=0;i<500;i++){const a=rnd()*Math.PI*2,h=.06+rnd()*.94,r=Math.sqrt(1-h*h);starPos.push(Math.cos(a)*r*900,h*900,Math.sin(a)*r*900)}
  const starMat=new PointsMaterial({color:'#ffffff',size:2,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false})
  scene.add(new Points(new BufferGeometry().setAttribute('position',new Float32BufferAttribute(starPos,3)),starMat))

  const sunLight=new DirectionalLight('#fff',3)
  sunLight.castShadow=true
  sunLight.shadow.mapSize.set(2048,2048)
  Object.assign(sunLight.shadow.camera,{left:-120,right:150,top:110,bottom:-110,near:10,far:520})
  sunLight.shadow.bias=-.0006;sunLight.shadow.normalBias=.25
  const hemi=new HemisphereLight('#fff','#6d8a55',1)
  scene.add(sunLight,sunLight.target,hemi)

  /* ── Land ── */
  const land=new PlaneGeometry(1300,1300,130,130).rotateX(-Math.PI/2).toNonIndexed()
  const p=land.attributes.position,tint=[]
  for(let i=0;i<p.count;i++)p.setY(i,ground(p.getX(i),p.getZ(i))-.05)
  const grass=[new Color('#86b65a'),new Color('#6fa04c'),new Color('#a3bf62'),new Color('#4f8148')]
  for(let i=0;i<p.count;i+=3){
    const x=p.getX(i),z=p.getZ(i),h=p.getY(i)
    const patch=grass[Math.abs(Math.floor(x/62)*3+Math.floor(z/48)*5)%3].clone().lerp(grass[3],clamp(h/38,0,1)).multiplyScalar(.94+rnd()*.1)
    for(let k=0;k<3;k++)tint.push(patch.r,patch.g,patch.b)
  }
  land.setAttribute('color',new Float32BufferAttribute(tint,3));land.computeVertexNormals()
  add(land,std('#fff',{vertexColors:true,roughness:1,flatShading:true}),0,0,0,scene,false)
  box(1300,.1,11,M.road,0,0,42,scene,false)
  for(let x=-300;x<300;x+=9)box(4,.04,.35,M.line,x,.12,42,scene,false)
  box(66,.1,19.5,M.yard,-28,0,26.75,scene,false)   // ends where the road starts; level overlaps flicker
  box(27,.12,19,M.pad,27,0,21,scene,false)
  box(14,.12,14,M.pad,52,0,24,scene,false)

  /* ── Factory: hall with loading docks, glass office ── */
  box(56,10,34,M.wall,-28,0,0);box(57,1.2,35,M.white,-28,10,0)
  box(54.6,.1,32.6,M.roof,-28,11.2,0,scene,false)
  box(56.3,1.3,34.3,M.green,-28,7.8,0,scene,false)
  for(let i=0;i<6;i++){
    const x=-51+i*8.6
    box(5.6,5.2,.5,M.door,x,.6,17.05);box(6.6,.3,2.2,M.green,x,6.2,18);box(2.2,.3,.5,M.lamp,x,6.85,17.3,scene,false)
  }
  box(13,7,20,M.white,6.5,0,5)
  for(const y of[1,4.1]){box(11.4,2,.3,M.glass,6.5,y,15.05,scene,false);box(.3,2,18,M.glass,13.05,y,5,scene,false)}
  for(let i=0;i<7;i++)box(.25,6,.4,M.white,.9+i*1.9,.6,15.15,scene,false)

  /* ── Panels: roof rows and the open field, all facing south ── */
  const spots=[]
  for(let r=0;r<6;r++)for(let c=0;c<8;c++)spots.push([-51.6+c*6.5+(c>3?1.6:0),12.2,-12.8+r*5.1])
  for(let r=0;r<13;r++)for(let c=0;c<17;c++)if(c!==8)spots.push([25+c*6.5,1.9,-80+r*6.6])
  const panels=new InstancedMesh(new BoxGeometry(6.2,.14,3.7),[M.steel,M.steel,M.panel,M.steel,M.steel,M.steel],spots.length)
  const legs=new InstancedMesh(new BoxGeometry(.2,1.9,.2),M.steel,spots.length)
  const o=new Object3D()
  spots.forEach(([x,y,z],i)=>{
    o.position.set(x,y,z);o.rotation.set(.38,0,0);o.updateMatrix();panels.setMatrixAt(i,o.matrix)
    o.position.y=y-1;o.rotation.set(0,0,0);o.updateMatrix();legs.setMatrixAt(i,o.matrix)
  })
  panels.castShadow=panels.receiveShadow=legs.castShadow=true
  scene.add(panels,legs)

  /* ── Battery yard: each unit has a charge bar ── */
  const bars=[]
  for(let i=0;i<6;i++){
    const x=19+(i%3)*8,z=16.5+Math.floor(i/3)*8
    box(7,4,3.6,M.white,x,.1,z);box(7.1,.5,3.7,M.green,x,3.7,z,scene,false);box(5.8,1.5,.1,M.dark,x,1.4,z+1.83,scene,false)
    const bar=box(5.4,1.1,.12,new MeshBasicMaterial({color:LIME,toneMapped:false}),x,1.6,z+1.88,scene,false)
    bars.push([bar,x])
  }

  /* ── Pylons and wires heading east ── */
  const strut=[],wire=[]
  const PY=[52,112,176,244]
  PY.forEach(px=>{
    const y0=ground(px,24),at=(i,h)=>{const r=lerp(3.2,.35,h/28);return[px+(i%3?r:-r),y0+h,24+(i>1?r:-r)]}
    for(let i=0;i<4;i++){
      strut.push(...at(i,0),...at(i,28))
      ;[0,6,11.5,16,20,23.5].forEach((h,k,a)=>{if(a[k+1]){const j=(i+1)%4;strut.push(...at(i,h),...at(j,a[k+1]),...at(j,h),...at(i,a[k+1]))}})
    }
    for(const[h,r]of[[19,7],[24,5]]){const m=box(.45,.45,r*2,M.steel,px,y0+h,24);m.castShadow=false}
  })
  PY.slice(0,-1).forEach((a,i)=>{
    const b=PY[i+1],ya=ground(a,24),yb=ground(b,24)
    for(const[h,r]of[[19,7],[24,5]])for(const s of[-r,r])for(let k=0;k<14;k++){
      const f=q=>[lerp(a,b,q),lerp(ya,yb,q)+h-Math.sin(q*Math.PI)*4,24+s]
      wire.push(...f(k/14),...f((k+1)/14))
    }
  })
  const segs=(a,color)=>{const m=new LineBasicMaterial({color});scene.add(new LineSegments(new BufferGeometry().setAttribute('position',new Float32BufferAttribute(a,3)),m))}
  segs(strut,'#5d6b70');segs(wire,'#47555a')

  /* ── Wind turbines on the hills ── */
  const rotors=[]
  for(const[x,z,s]of[[-150,-190,.62],[-84,-235,.7],[-14,-205,.6],[58,-250,.72],[122,-200,.6],[196,-225,.7]]){
    const g=new Group();g.position.set(x,ground(x,z)-1,z);g.scale.setScalar(s);scene.add(g)
    add(new CylinderGeometry(.9,1.7,58,12),M.white,0,29,0,g);box(2.6,2.6,6,M.white,0,56.8,0,g)
    const r=new Group();r.position.set(0,58,3.6);r.rotation.z=rnd()*6;g.add(r);rotors.push(r)
    add(new SphereGeometry(1.5,12,10),M.white,0,0,0,r)
    for(let k=0;k<3;k++){const h=new Group();h.rotation.z=k*Math.PI*2/3;r.add(h);const b=add(new ConeGeometry(1.25,28,6),M.white,0,14.5,0,h);b.scale.z=.25}
  }

  /* ── Trees ── */
  const clear=(x,z)=>(x>-68&&x<18&&z>-24&&z<52)||(x>12&&x<140&&z>-88&&z<52)||Math.abs(z-42)<10||(z>34&&Math.abs(x)<130)
  const trees=[[-64,20,1.1],[-65,10,.9],[-64,-2,1.2],[-65,-14,1],[-50,-23,1.1],[-36,-24,.9],[-20,-23,1.2],[-6,-24,1],[8,-22,1.1],[17,-4,.8],[-61,33,.8],[10,33.5,.7],[66,33,.8],[76,33.5,.7]]
  while(trees.length<330){const x=(rnd()-.5)*560,z=-260+rnd()*330;if(!clear(x,z))trees.push([x,z,.8+rnd()*1.1])}
  const crown=new InstancedMesh(new IcosahedronGeometry(2.6,1),std('#fff',{flatShading:true}),trees.length)
  const trunk=new InstancedMesh(new CylinderGeometry(.3,.4,3,6),std('#6d4f38'),trees.length)
  const leaf=['#3f7d45','#57934a','#2f6b40','#79a650'].map(c=>new Color(c))
  trees.forEach(([x,z,s],i)=>{
    const y=ground(x,z)
    o.rotation.set(0,rnd()*6,0);o.scale.set(s,s*1.25,s);o.position.set(x,y+4.6*s,z);o.updateMatrix();crown.setMatrixAt(i,o.matrix);crown.setColorAt(i,leaf[Math.floor(rnd()*4)])
    o.scale.setScalar(s);o.position.y=y+1.2*s;o.updateMatrix();trunk.setMatrixAt(i,o.matrix)
  })
  o.scale.setScalar(1)
  crown.castShadow=crown.receiveShadow=trunk.castShadow=true
  scene.add(crown,trunk)

  /* ── Trucks: two docked, three on the road ── */
  const head=new MeshBasicMaterial({color:'#fff2c4',toneMapped:false,transparent:true,opacity:0})
  const truck=()=>{
    const g=new Group()
    box(8.4,3.5,2.9,M.white,-1.6,1,0,g);box(8.5,.5,3,M.green,-1.6,1.4,0,g,false);box(2.5,2.9,2.7,M.lime,4.3,.8,0,g);box(.1,1.1,2.3,M.glass,5.56,2.2,0,g,false)
    for(const x of[-4.4,-2.6,4])for(const z of[-1.25,1.25])add(new CylinderGeometry(.65,.65,.5,12).rotateX(Math.PI/2),M.dark,x,.65,z,g)
    for(const z of[-.9,.9])box(.12,.4,.5,head,5.58,1.1,z,g,false)
    scene.add(g);return g
  }
  for(const x of[-42.4,-25.2]){const g=truck();g.position.set(x,.1,24);g.rotation.y=-Math.PI/2}
  const movers=[[0,1,9],[170,1,9],[90,-1,11]].map(([from,dir,v])=>{const g=truck();g.rotation.y=dir>0?0:Math.PI;g.position.z=42+dir*2.6;return{g,from,dir,v}})

  /* ── Energy: arcs through the air with lights running along them ── */
  const glow=glowTexture()
  const arc=(a,b,lift)=>{
    const curve=new QuadraticBezierCurve3(a,a.clone().lerp(b,.5).setY(Math.max(a.y,b.y)+lift),b)
    const mat=new MeshBasicMaterial({color:LIME,transparent:true,opacity:0,toneMapped:false,depthWrite:false,fog:false})
    scene.add(new Mesh(new TubeGeometry(curve,40,.16,6),mat))
    const n=Math.max(4,Math.round(curve.getLength()/8))
    const dots=Array.from({length:n},()=>{const s=new Sprite(new SpriteMaterial({map:glow,color:LIME,transparent:true,opacity:0,blending:AdditiveBlending,depthWrite:false,toneMapped:false,fog:false}));s.scale.setScalar(3.4);scene.add(s);return s})
    const cores=dots.map(()=>{const m=new Mesh(new SphereGeometry(.42,10,8),mat.clone());scene.add(m);return m})
    return{curve,mat,dots,cores,level:0,len:curve.getLength()}
  }
  const F=V(-6,11.5,6),B=V(27,4.5,20),G=V(52,24,24),S=V(62,3,-20)
  const flows={solarFactory:arc(S,F,17),solarBattery:arc(V(48,3,-4),B,11),solarGrid:arc(V(84,3,-16),G,8),batteryFactory:arc(B,F,9),gridFactory:arc(G,F,11)}

  const office=new PointLight('#ffc56a',0,60,1.4);office.position.set(8,7,24)
  const docks=new PointLight('#ffc56a',0,75,1.3);docks.position.set(-30,8,27)
  scene.add(office,docks)

  /* ── Time of day ── */
  const C=k=>k.map(c=>new Color(c))
  const SKY={day:C(['#3f93d6','#cfeaf2','#fff0c0']),dusk:C(['#5a5fa8','#ffb27a','#ff8a3c']),night:C(['#060d22','#1a3050','#000000'])}
  const tmp=new Color(),sunDir=V(0,1,0),moon=V(-.45,.8,.5).normalize(),pos=V(0,0,0),aim=V(0,0,0)
  let goal=6.5,t=6.5,clock=0,last=0,frame=0,turn=0,turnGoal=0,width=1,height=1,moved=true
  const blend=(i,out,night,dusk)=>out.copy(SKY.day[i]).lerp(SKY.dusk[i],dusk).lerp(SKY.night[i],night)

  function paint(){
    const h=t%24,day=(h-6)/12.5,arcUp=Math.sin(day*Math.PI),up=h>5.6&&h<18.9
    const night=h<12?1-smoothstep(h,5.2,6.6):smoothstep(h,18.2,19.8)
    const dusk=clamp(1.25-Math.abs(h-(h<12?6.6:18))/1.7,0,1)
    // Seen looking north: rises on the right and sets on the left, both behind the site; stands over the viewer at noon
    sunDir.set(Math.cos(day*Math.PI)*(day<.5?.75:.42),Math.max(-.2,arcUp*.95),lerp(-.75,.6,clamp(arcUp,0,1))).normalize()
    blend(0,sky.uniforms.top.value,night,dusk);blend(1,sky.uniforms.low.value,night,dusk);blend(2,sky.uniforms.glow.value,night,dusk)
    sky.uniforms.sun.value.copy(sunDir);sky.uniforms.up.value=up?1-night*.8:0
    scene.fog.color.copy(sky.uniforms.low.value)
    starMat.opacity=night
    const sunPower=up?smoothstep(arcUp,-.02,.35):0
    const useSun=sunPower>.02
    sunLight.position.copy(useSun?sunDir:moon).multiplyScalar(240);if(useSun)sunLight.position.y=Math.max(22,sunLight.position.y)
    sunLight.color.set('#fff6e2').lerp(tmp.set('#ff9a50'),dusk*.85);if(!useSun)sunLight.color.set('#8fb2ff')
    sunLight.intensity=useSun?.15+sunPower*3.1:night*.75
    hemi.color.copy(sky.uniforms.top.value).lerp(tmp.set('#ffffff'),.55);hemi.intensity=lerp(1.25,.42,night)
    const lamps=Math.max(night,dusk*.45)
    M.glass.emissiveIntensity=lamps*1.5;M.lamp.emissiveIntensity=lamps*3;head.opacity=lamps;office.intensity=lamps*28;docks.intensity=lamps*75
    const charge=chargeAt(t)
    bars.forEach(([b,x])=>{b.scale.x=Math.max(.02,charge);b.position.x=x-2.7*(1-charge)})

    const i=Math.max(0,SHOTS.findIndex((s,k)=>k&&t<=s[0])-1),a=SHOTS[i],b=SHOTS[i+1],k=smoothstep(t,a[0],b[0])
    pos.lerpVectors(a[1],b[1],k);aim.lerpVectors(a[2],b[2],k)
    const wide=clamp(1.75/(width/height),1,1.35)
    pos.sub(aim).multiplyScalar(wide).applyAxisAngle(camera.up,turn).add(aim)
    pos.y=Math.max(pos.y,ground(pos.x,pos.z)+6)
    camera.position.copy(pos);camera.lookAt(aim)
    dome.position.set(pos.x,0,pos.z)
  }

  function animate(now){
    frame=requestAnimationFrame(animate)
    const dt=Math.min(.05,(now-last)/1000||0);last=now
    if(!still)clock+=dt
    if(Math.abs(goal-t)>20)t=goal
    const was=t
    t=still||Math.abs(goal-t)<.002?goal:t+(goal-t)*(1-Math.exp(-dt*7))
    turn+=(turnGoal-turn)*(1-Math.exp(-dt*8))
    // With motion reduced, draw only when something was changed by hand
    if(still&&!moved&&was===t&&Math.abs(turnGoal-turn)<.001)return
    moved=false
    const h=t%24,sunny=h>6.2&&h<18.4
    rotors.forEach((r,i)=>{r.rotation.z-=still?0:dt*(.75+i*.06)})
    movers.forEach(m=>{m.g.position.x=m.dir*((((m.from+clock*m.v)%400)+400)%400-200)})
    const want={solarFactory:sunny,solarBattery:h>=9&&h<15,solarGrid:h>=9&&h<15,batteryFactory:h>=15||h<5.5,gridFactory:h>=5.5&&h<9}
    for(const k in flows){
      const f=flows[k];f.level=still?+want[k]:f.level+(+want[k]-f.level)*(1-Math.exp(-dt*4))
      f.mat.opacity=f.level*.55
      f.dots.forEach((d,i)=>{
        const u=(i/f.dots.length+clock*11/f.len)%1
        f.curve.getPoint(u,d.position);f.cores[i].position.copy(d.position)
        d.material.opacity=f.cores[i].material.opacity=f.level*Math.min(1,u*8,(1-u)*8)
      })
    }
    paint()
    renderer.render(scene,camera)
    onFrame?.(v=>{const s=v.clone().project(camera);return[(s.x+1)/2*width,(1-s.y)/2*height]})
  }

  return{
    time(v){goal=v},
    jump(v){goal=t=v;moved=true},
    turn(v){turnGoal=clamp(turnGoal+v,-.6,.6)},
    size(w,h){width=w;height=h;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();moved=true},
    start(){if(!frame){last=performance.now();moved=true;frame=requestAnimationFrame(animate)}},
    stop(){cancelAnimationFrame(frame);frame=0},
    dispose(){
      cancelAnimationFrame(frame)
      scene.traverse(n=>{n.geometry?.dispose();[n.material].flat().forEach(m=>{m?.map?.dispose();m?.dispose()})})
      renderer.dispose()
    },
  }
}

/* Battery level from 0 to 1 at an hour between 6.5 and 30.5 */
export function chargeAt(t){
  return t<9?.15:t<15?.15+(t-9)/6*.85:t<18.5?1-(t-15)/3.5*.15:Math.max(.15,.85-(t-18.5)/3.5*.6)
}
