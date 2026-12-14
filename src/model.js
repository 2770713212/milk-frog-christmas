import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const {sin,cos,PI}=Math, turn=PI*2
const mats=new Map()
function mat(color,shine=false){
  if(typeof color==='object') return color
  const key=color+':'+shine
  if(!mats.has(key)) mats.set(key,new T.MeshStandardMaterial({color,roughness:shine?.22:.68,metalness:shine?.32:0}))
  return mats.get(key)
}
const skin=0xffd52b,ink=0x171216,ivory=0xfff5dc,red=0xe32941,gold=mat(0xffb62e,true)
const luminous=c=>new T.MeshBasicMaterial({color:c})
const lit=luminous(0xfff6c2)
function place(p,m,x=0,y=0,z=0){
  p.add(m);m.position.set(x,y,z);return m
}
export const group=(p,...pos)=>place(p,new T.Group(),...pos)
const mesh=(p,g,c,...pos)=>place(p,new T.Mesh(g,mat(c)),...pos)
export function box(p,c,x,y,z,w,h,d,r=.04){
  return mesh(p,new RoundedBoxGeometry(w,h,d,2,r),c,x,y,z)
}
const balls=[new T.SphereGeometry(1,12,8),new T.SphereGeometry(1,28,18),new T.SphereGeometry(1,56,36)]
export function ball(p,c,x,y,z,a,b=a,d=a){
  const m=mesh(p,balls[a<.1?0:a<.5?1:2],c,x,y,z)
  m.scale.set(a,b,d);return m
}
export function cord(p,c,r,points,closed=false,n=22){
  const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)),closed)
  return mesh(p,new T.TubeGeometry(curve,n,r,8,closed),c)
}
// Bake stationary pieces by material so a whole string of bulbs needs only a few draw calls.
function batch(parent){
  parent.updateWorldMatrix(true,true)
  const inv=parent.matrixWorld.clone().invert(), sets=new Map()
  parent.traverse(o=>{
    if(!o.isMesh)return
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
    const list=sets.get(o.material)||[];list.push(g);sets.set(o.material,list)
  })
  parent.clear()
  sets.forEach((gs,m)=>mesh(parent,mergeGeometries(gs),m))
}
function radial(stops){
  const c=document.createElement('canvas');c.width=c.height=128
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
  stops.forEach(([x,a])=>g.addColorStop(x,'rgba(255,255,255,'+a+')'))
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
  return new T.CanvasTexture(c)
}
const bloom=radial([[0,1],[.12,.65],[.35,.22],[.65,.06],[1,0]])
const shadows=radial([[0,1],[.38,.78],[.76,.24],[1,0]])
function shadow(p,x,y,z,w,h,opacity=.62){
  const m=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:shadows,color:0x20205a,transparent:true,opacity,depthWrite:false}),x,y,z)
  m.rotation.x=-PI/2;return m
}
function halo(p,x,y,z,size,color=0xff9c28,strength=.64){
  const m=new T.SpriteMaterial({map:bloom,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:strength})
  const o=place(p,new T.Sprite(m),x,y,z)
  o.scale.setScalar(size);return o
}
function star(p,x,y,z,r){
  const holder=group(p,x,y,z)
  const s=new T.Shape()
  for(let i=0;i<10;i++){
    const a=i*PI/5,d=(i%2?.5:1)*r*.9
    s[i?'lineTo':'moveTo'](sin(a)*d,cos(a)*d)
  }
  s.closePath()
  const geom=new T.ExtrudeGeometry(s,{depth:r*.17,bevelThickness:r*.15,bevelSize:r*.105,bevelSegments:5})
  mesh(holder,geom,new T.MeshStandardMaterial({color:0xffad18,roughness:.26,emissive:0xff7900,emissiveIntensity:.5}),0,0,-.085*r)
  for(const side of [-1,1]){
    const face=mesh(holder,geom,new T.MeshBasicMaterial({color:0xffed85}),0,0,side*r*.235)
    face.scale.set(.83,.83,.04)
    halo(holder,0,0,side*r*.3,r*3.7,0xffb11f,.68)
  }
  halo(holder,0,0,0,r*5.6,0xff9122,.68)
  return holder
}
function bow(p,x,y,z,k,color=red){
  const b=group(p,x,y,z);b.scale.setScalar(k)
  for(const side of [-1,1]){
    ball(b,color,side*.124,.026,0,.126,.101,.068).rotation.z=side*.32
    box(b,color,side*.084,-.1,-.002,.081,.21,.044,.019).rotation.z=side*.49
  }
  ball(b,color,0,0,.061,.07,.075,.07)
  return b
}
const tiers=[
  {r:2.39,y:.82,n:14,color:0x05734d},
  {r:2.02,y:1.9,n:12,color:0x048055},
  {r:1.66,y:2.98,n:10,color:0x119258},
  {r:1.32,y:4.01,n:9,color:0x32a965}
]
// A rounded, flared profile with a scalloped lower edge and baked shading under the layer above.
function skirt(p,{r,y,n,color},i){
  const profile=[[0,-.005],[.61,-.024],[.8,-.04],[.94,-.015],[.99,.06],[1,.16],[.99,.25],[.95,.37],[.89,.54],[.81,.77],[.74,1.03],[.67,1.24],[.45,1.37],[0,1.4]]
  const pos=[],col=[],idx=[],uv=[],N=168
  const top=i===3
  profile.forEach(([rad,h],j)=>{
    for(let k=0;k<=N;k++){
      const a=k/N*turn, wave=cos(n*a+i*.85), f=Math.max(0,1-h)**2
      const d=r*rad+.045*wave*f*rad
      pos.push(d*sin(a),y+(top?.439:1)*h-f*rad*wave*.083,d*cos(a))
      const tint=new T.Color(color).multiplyScalar([.18,.19,.28,.56,.88,1,1,1,.95,.63,.22,.16,.25,.5][j]*(1+f*wave*.11))
      col.push(...tint.toArray());uv.push(k/N,j/13)
      if(k<N&&j<profile.length-1){
        const v=j*(N+1)+k
        idx.push(v,v+1,v+N+1,v+1,v+N+2,v+N+1)
      }
    }
  })
  const g=new T.BufferGeometry()
  for(const [key,data,stride] of [['position',pos,3],['color',col,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(data,stride))
  g.setIndex(idx);g.computeVertexNormals()
  mesh(p,g,new T.MeshStandardMaterial({vertexColors:true,roughness:.87}))
  const trim=Array.from({length:168},(_,k)=>{
    const a=k/168*turn,w=cos(n*a+i*.85),d=r-.033+.043*w
    return [sin(a)*d,y+.077-.078*w,cos(a)*d]
  })
  cord(p,ivory,top?.052:.063,trim,true,240)
}
function ringPoint(i,a){
  const {r,y}=tiers[i]
  const h=.48-.155*cos(4*a+i*1.7)+.055*sin(2*a+i)
  const d=r*(1.072-.332*h)+.033
  return [d*sin(a),y+h,d*cos(a)]
}
function garland(p,lights,i){
  const {r}=tiers[i]
  cord(p,gold,.019,Array.from({length:120},(_,k)=>ringPoint(i,k/120*turn)),true,180)
  const count=[36,32,24][i]
  for(let k=0;k<count;k++){
    const a=k*turn/count,x=ringPoint(i,a)
    const b=group(p,...x);b.rotation.y=a
    const amber=k%4===1
    ball(b,lit,0,0,.024,.056)
    if(i!==2||cos(a)<.84){
      const bulb=halo(p.parent,x[0]+.03*sin(a),x[1],x[2]+.03*cos(a),.83,amber?0xff6412:0xffac21)
      bulb.userData.angle=a
      // Bias the halo slightly towards the camera to avoid cutting it at the curved skirt.
      bulb.material.onBeforeCompile=shader=>{
        shader.vertexShader=shader.vertexShader.replace('#include <logdepthbuf_vertex>', 'gl_Position.z -= .00016 * gl_Position.w;')
      }
      lights.push(bulb)
    }
    if(k%3!==1 || (i===2&&cos(a)>.68))continue
    const index=(k-1)/3+i
    const d=r*.072+.008
    cord(b,gold,.011,[[0,0,0],[0,-.08,.058],[0,-.116,.1]])
    if(index%4===2){
      bow(b,0,-.16,.157,.94).rotation.z=-.15
    }else{
      const color=[0xf02437,0xffbd26,0xffffff,0xef1439][index%4]
      ball(b,gold,0,-.123,.108,.06,.056,.056)
      ball(b,mat(color,true),0,-.13-d,.139,d)
      ball(b,lit,-d*.35,-.13-d*.52,.14+d*.81,d*.14)
    }
  }
}
// Rings have independent horizontal and depth radii so the face projects forward
// in profile. Each row describes y, width radius, depth radius and forward shift.
function sculpt(parent,rows,colors){
  const geom=new T.SphereGeometry(1,64,rows.length-1)
  const pos=geom.attributes.position,tints=[]
  for(let i=0;i<rows.length;i++){
    const [y,x,z,offset=0,cx=0]=rows[i]
    for(let j=0;j<=64;j++){
      const a=j*turn/64
      pos.setXYZ(i*65+j,-x*cos(a)+cx,y,z*sin(a)+offset)
      tints.push(...new T.Color(colors[i]??skin).toArray())
    }
  }
  geom.setAttribute('color',new T.Float32BufferAttribute(tints,3))
  smooth(geom)
  mesh(parent,geom,new T.MeshStandardMaterial({vertexColors:true,roughness:.65}))
}
function smooth(g){
  g.computeVertexNormals()
  const normal=g.attributes.normal
  for(let i=0;i<normal.count;i+=65){
    const dir=new T.Vector3().fromBufferAttribute(normal,i)
      .add(new T.Vector3().fromBufferAttribute(normal,i+64)).normalize()
    for(const j of [i,i+64])normal.setXYZ(j,dir.x,dir.y,dir.z)
  }
}
function sleeve(parent,s){
  const path=new T.CatmullRomCurve3([[.79,3.92,.75],[1.025,3.71,1.06],[.916,3.52,1.322],[.604,3.47,1.536],[.33,3.47,1.69]].map(([x,y,z])=>new T.Vector3(x*s,y,z)))
  const tube=new T.TubeGeometry(path,36,1,24,false),pos=tube.attributes.position
  const colors=[]
  for(let j=0;j<=36;j++){
    const u=j/36,center=path.getPointAt(u)
    const r=.205-.096*u**2
    const shade=new T.Color(skin).lerp(new T.Color(0x624831),T.MathUtils.smoothstep(u,.724,.931))
    for(let k=0;k<=24;k++){
      const idx=j*25+k
      const point=new T.Vector3().fromBufferAttribute(pos,idx).sub(center).multiplyScalar(r).add(center)
      pos.setXYZ(idx,point.x,point.y,point.z);colors.push(...shade.toArray())
    }
  }
  tube.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  mesh(parent,tube,new T.MeshStandardMaterial({vertexColors:true}))
  const brown=0x60472e
  ball(parent,brown,s*.345,3.475,1.68,.141,.151,.119)
  for(let j=-1;j<=1;j++){
    ball(parent,brown,s*(.262+.032*j*j),3.455+j*.088,1.777,.12,.054,.069).rotation.z=s*j*.145
  }
  ball(parent,brown,s*.32,3.599,1.735,.1,.053,.077).rotation.z=s*.42
}
function frog(p,lights){
  const body=group(p),eyes=[]
  for(const s of [-1,1]){
    const leg=group(body,s*.715,0,.09)
    leg.rotation.y=s*.68
    sculpt(leg,[[1.21,.36,.365],[.83,.312,.322],[.56,.237,.244],[.32,.167,.176],[.199,.132,.146,.02],[.112,.142,.17,.04],[.071,.171,.2,.05],[0,.187,.21,.074],[-.112,.02,.021,.07]],
      [0xae6915,0xd1860e,0xf8b91a,0xf9b81e,0xd69718,0x956427,0x835f32,0x79552f,0x5f4329])
    ball(leg,0x805f39,0,-.012,.139,.207,.131,.344)
    for(let j=-1;j<=1;j++){
      const toe=ball(leg,0x876641,.138*j,-.069,.35,.098,.072,.324-j*j*.06)
      toe.rotation.y=j*.192
    }
  }
  tiers.forEach((t,i)=>{
    skirt(body,t,i)
    if(i<3)garland(body,lights,i)
  })
  sculpt(body,[
    [5.771,0,0],[5.766,.116,.096],[5.74,.238,.206],[5.689,.375,.329],
    [5.61,.503,.44],[5.51,.604,.54,.02],[5.404,.674,.602,.05],
    [5.314,.71,.639,.07],[5.208,.738,.66,.101],[5.105,.76,.682,.118],
    [5.01,.778,.705,.141],[4.957,.791,.709,.143],[4.89,.808,.702,.136],
    [4.79,.84,.681,.108],[4.652,.895,.719,.058],[4.51,.989,.798,.033],
    [4.356,1.013,.944,.028],[4.1,1.069,1.04,0],[4,0,0]
  ],[])
  const scarf=mesh(body,new T.TorusGeometry(1.04,.139,18,96),red,0,4.47,0)
  scarf.rotation.x=PI/2;scarf.rotation.y=-.032
  for(const s of [-1,1]){
    const eye=group(p,.449*s,5.236,.61)
    eyes.push(eye)
    eye.rotation.y=s*.58
    eye.rotation.x=-.12
    ball(eye,0xb8801a,0,0,0,.196,.213,.087)
    ball(eye,0x83c343,0,0,.015,.192,.204,.108)
    ball(eye,mat(ink,true),-.015*s,.001,.093,.104,.114,.059)
    ball(eye,lit,-.045,.048,.147,.018)
    sleeve(body,s)
  }
  cord(body,0x582d15,.012,[[-.302,4.991,.791],[-.207,4.963,.827],[0,4.946,.853],[.207,4.963,.827],[.302,4.991,.791]])
  bow(body,.705,4.429,1.01,1.29).rotation.y=.61
  // Small embroidered stars and snow specks between the swags.
  for(let i=0;i<3;i++){
    const {y,r}=tiers[i],count=24-i*4
    for(let k=0;k<count;k++){
      const a=(k+.25+i*.32)*turn/count
      if(i===2&&cos(a)>.6)continue
      const h=.765+.065*sin(2.3*k),d=r*(1.064-.329*h)+.006
      const stud=group(body,d*sin(a),y+h,d*cos(a))
      stud.rotation.y=a
      const face=group(stud);face.rotation.x=-.56
      if(k%3){
        ball(face,lit,0,0,0,.021)
      }else{
        for(let j=0;j<4;j++)ball(face,gold,0,0,0,.015,.078,.014).rotation.z=j*PI/4+.18
        ball(face,lit,0,0,.012,.028)
      }
    }
  }
  batch(body)
  const top=star(p,0,6.112,0,.522),heart=star(p,0,3.57,1.654,.383)
  top.rotation.z=-.12;heart.rotation.z=.13
  for(const [y,z,v] of [[5.97,.44,.84],[3.7,2.11,.77]]){
    place(p,new T.PointLight(0xffad38,v,1.94),0,y,z)
  }
  return {eyes,top,heart}
}
function present(p,x,z,w,h,color,ribbon,twist){
  const b=group(p,x,0,z);b.rotation.y=twist
  box(b,color,0,h/2,0,w,h,w*.85)
  box(b,color,0,h*.89,0,w*1.056,h*.24,w*.9)
  box(b,ribbon,0,h*.52,0,w*.161,h*1.04,w*.912,.012)
  box(b,ribbon,0,h*.52,0,w*1.061,h*1.04,w*.14,.012)
  for(const s of [-1,1]){
    cord(b,ribbon,w*.033,[[0,h*1.05,0],[s*.205*w,h*1.08,-w*.06],[s*.245*w,h*1.16,0],[s*.15*w,h*1.23,.03],[0,h*1.07,0]])
  }
  ball(b,ribbon,0,h*1.08,0,w*.082)
}
function candy(p,x,y,z,angle){
  const g=group(p,x,y,z);g.rotation.z=angle
  const path=new T.CatmullRomCurve3([[0,0,0],[0,.7,0],[0,1,0],[.08,1.16,0],[.24,1.22,0],[.39,1.14,0],[.46,.96,0]].map(v=>new T.Vector3(...v)))
  const tube=new T.TubeGeometry(path,124,.077,16)
  const colors=[]
  for(let j=0;j<=124;j++)for(let k=0;k<=16;k++){
    colors.push(...new T.Color((j/12+k/16)%1<.45?red:ivory).toArray())
  }
  tube.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  mesh(g,tube,new T.MeshStandardMaterial({vertexColors:true}))
  ball(g,ivory,.46,.96,0,.077)
  bow(g,0,.59,.074,.88)
  return g
}
export function buildScene(scene){
  const root=group(scene),lights=[],model=frog(root,lights),decor=group(scene)
  shadow(scene,0,-.2,0,7.6,5.6,.7)
  const contact=group(scene)
  for(const s of [-1,1]){
    shadow(contact,s*.7,-.142,.21,1.88,2.35,.93)
    shadow(scene,s*2.5,-.08,.35,4.18,3.55,.72)
  }
  present(decor,-2.54,-.13,.86,.77,0xbf1835,gold,-.25)
  present(decor,-2.97,.56,.58,.46,ivory,red,.19)
  present(decor,-1.998,.61,.59,.39,0x30ac9b,gold,-.3)
  present(decor,2.58,-.28,.79,.93,0x219e90,gold,.32)
  present(decor,2.16,.49,.84,.58,red,gold,-.26)
  present(decor,3.02,.59,.51,.47,0xffbf47,red,-.1)
  candy(decor,2.79,.39,-.44,-.31)
  candy(decor,-2.55,.36,-.35,.36).scale.x=-1
  batch(decor);decor.position.y=-.081
  scene.add(new T.HemisphereLight(0xfff5fa,0xbac3ff,1.23))
  place(scene,new T.DirectionalLight(0xffe4bd,2.06),-4,7,4)
  place(scene,new T.DirectionalLight(0xc2daff,3.04),4,5,-4)
  place(scene,new T.DirectionalLight(0xffedbe,2.04),-4,2,-3)
  place(scene,new T.PointLight(0xffbd70,4,4),-2.9,1,2)
  place(scene,new T.PointLight(0xffac64,4,4),3.1,1,2)
  return {root,...model,lights,contact}
}
