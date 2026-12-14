import * as T from 'three'
import {mat,mesh,place,batch,bow,shadow,halo,group,ball,cord,present,candy,lit,ivory,red,gold} from './shapes'
import {character} from './character'
import {makeFoot} from './feet'
const {sin,cos,PI}=Math,turn=2*PI
const tiers=[
  {r:2.39,y:.82,n:14,color:0x05734d},
  {r:2.02,y:1.9,n:12,color:0x048055},
  {r:1.66,y:2.98,n:10,color:0x119258},
  {r:1.32,y:4.01,n:9,color:0x32a965}
]
// A rounded, flared profile with a scalloped lower edge and baked shading under the layer above.
function skirt(p,{r,y,n,color},i,style){
  n+=[0,3,1,-3,0][style]
  const waveAt=a=>{
    const w=cos(n*a+i*.85)
    if(style===2)return w*.6
    if(style===3)return 1.52-2.9*Math.acos(w)/PI
    if(style===4)return w*.69+.58*sin(a*4+i*.4)
    return w
  }
  const profile=[[0,-.005],[.61,-.024],[.8,-.04],[.94,-.015],[.99,.06],[1,.16],[.99,.25],[.95,.37],[.89,.54],[.81,.77],[.74,1.03],[.67,1.24],[.45,1.37],[0,1.4]]
  const pos=[],col=[],idx=[],uv=[],N=168
  const top=i===3
  profile.forEach(([rad,h],j)=>{
    for(let k=0;k<=N;k++){
      const a=k/N*turn, wave=waveAt(a), f=Math.max(0,1-h)**2
      const d=r*rad+.045*wave*f*rad
      pos.push(d*sin(a),y+(top?.439:1)*h-f*rad*wave*.083,d*cos(a))
      const tint=new T.Color(0xffffff).multiplyScalar([.18,.19,.28,.56,.88,1,1,1,.95,.63,.22,.16,.25,.5][j]*(1+f*wave*.11))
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
  const fabric=new T.MeshStandardMaterial({color,vertexColors:true,roughness:.87})
  mesh(p,g,fabric)
  const trim=Array.from({length:168},(_,k)=>{
    const a=k/168*turn,w=waveAt(a),d=r-.033+.043*w
    return [sin(a)*d,y+.077-.078*w,cos(a)*d]
  })
  cord(p,style===4?gold:style===3?0x9fcf68:ivory,style===4?.026:top?.052:.063,trim,true,240)
  if(style===1||style===2){
    for(let k=0;k<n*3;k++){
      const a=(k*turn/3-i*.85)/n,d=r-.012+.045*waveAt(a),h=y+.082-.078*waveAt(a)
      const x=sin(a)*d,z=cos(a)*d
      if(style===1){
        const icing=ball(p,ivory,x,h,z,.096,.078,.076)
        icing.rotation.y=a
        if(k%3===0)ball(p,0xe83262,x*1.055,h+.041,z*1.055,.051)
      }else{
        const length=k%3===0?.196:.101
        mesh(p,new T.CylinderGeometry(.05,.004,length,6),mat(0xb4ecff,true),x,h-length*.46,z)
      }
    }
  }else if(style===4){
    const pearls=trim.map(([x,y,z])=>[x*1.003,y+.082,z*1.003])
    cord(p,0xdbc6ff,.017,pearls,true,220)
    for(let j=0;j<trim.length;j+=6)ball(p,lit,...trim[j],.042)
  }
  return fabric
}
// Compile each hem only once, keeping all hang points and photo pivots stable.
function skirts(root){
  const versions=[]
  let active
  return (style,colors)=>{
    if(style===active)return
    if(versions[active])root.remove(versions[active])
    if(!versions[style]){
      const layers=group(root)
      tiers.forEach((t,i)=>skirt(layers,t,i,style).color.setHex(colors[i]))
      batch(layers);versions[style]=layers
    }else root.add(versions[style])
    active=style
  }
}
function ringPoint(i,a){
  const {r,y}=tiers[i]
  const h=.48-.155*cos(4*a+i*1.7)+.055*sin(2*a+i)
  const d=r*(1.072-.332*h)+.033
  return [d*sin(a),y+h,d*cos(a)]
}
function garland(p,lights,i,hooks){
  const {r}=tiers[i]
  cord(p,gold,.019,Array.from({length:120},(_,k)=>ringPoint(i,k/120*turn)),true,180)
  const count=[36,32,24][i]
  for(let k=0;k<count;k++){
    const a=k*turn/count,x=ringPoint(i,a)
    const b=group(p,...x);b.rotation.y=a
    const led=new T.MeshBasicMaterial({color:0xfff6c2})
    ball(b,led,0,0,.024,.056)
    if(i!==2||cos(a)<.84){
      const bulb=halo(p.parent,x[0]+.03*sin(a),x[1],x[2]+.03*cos(a),.83,0xffac21)
      bulb.userData.angle=a;bulb.userData.led=led
      // Bias the halo slightly towards the camera to avoid cutting it at the curved skirt.
      bulb.material.onBeforeCompile=shader=>{
        shader.vertexShader=shader.vertexShader.replace('#include <logdepthbuf_vertex>', 'gl_Position.z -= .00016 * gl_Position.w;')
      }
      lights.push(bulb)
    }
    if(k%3!==1 || (i===2&&cos(a)>.68))continue
    // Lean the charm away from the flared hem, especially on the widest skirt.
    const reach=Math.min(r+.103-Math.hypot(x[0],x[2]),.112+.078*r)
    cord(b,gold,.012,[[0,0,.015],[0,-.064,reach*.45],[0,-.151,reach-.026]])
    const hook=group(p.parent,x[0]+reach*sin(a),x[1]-.244,x[2]+reach*cos(a))
    hook.rotation.order='YXZ'
    hook.rotation.y=a;hook.rotation.x=-.31
    hook.scale.setScalar(.84+.16*r/2.39)
    hook.userData.charm=hooks.length
    hooks.push(hook)
  }
}
function frog(p,lights){
  const body=group(p),actor=character(p),hooks=[],dress=skirts(p)
  const feet=[-1,1].map(side=>makeFoot(p,side))
  for(let i=0;i<3;i++)garland(body,lights,i,hooks)
  const scarfColor=mat(red).clone()
  const scarf=mesh(body,new T.TorusGeometry(1.04,.139,18,96),scarfColor,0,4.47,0)
  scarf.rotation.x=PI/2;scarf.rotation.y=-.032
  bow(body,.705,4.429,1.01,1.29,scarfColor).rotation.y=.61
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
  const heart=group(p,0,3.57,1.654)
  heart.userData.secret="wish"
  for(const [y,z,v] of [[5.97,.44,.84],[3.7,2.11,.77]]){
    place(p,new T.PointLight(0xffad38,v,1.94),0,y,z)
  }
  return {actor,feet,top:actor.top,heart,hooks,dress,scarfColor}
}
export function buildScene(scene){
  const root=group(scene),lights=[],model=frog(root,lights),decor=group(scene)
  shadow(scene,0,-.2,0,7.6,5.6,.7)
  const contact=group(scene)
  for(const s of [-1,1]){
    const shade=shadow(contact,s*.898,-.149,.214,1.23,1.75,.94)
    shade.rotation.order="YXZ";shade.rotation.y=.88*s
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
  batch(decor);decor.position.y=-.081;decor.userData.secret="gifts"
  scene.add(new T.HemisphereLight(0xfff5fa,0xbac3ff,1.23))
  place(scene,new T.DirectionalLight(0xffe4bd,2.06),-4,7,4)
  place(scene,new T.DirectionalLight(0xc2daff,3.04),4,5,-4)
  place(scene,new T.DirectionalLight(0xffedbe,2.04),-4,2,-3)
  place(scene,new T.PointLight(0xffbd70,4,4),-2.9,1,2)
  place(scene,new T.PointLight(0xffac64,4,4),3.1,1,2)
  return {root,...model,lights,contact,decor}
}
