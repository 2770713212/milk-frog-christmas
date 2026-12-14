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

export {mat,mesh,place,batch,bow,shadow,halo,star,present,candy,luminous,lit,ink,ivory,skin,red,gold}
