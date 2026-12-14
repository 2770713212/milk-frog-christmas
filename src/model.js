import * as T from 'three'
import {mat,mesh,place,batch,bow,shadow,halo,group,ball,cord,present,candy,lit,ink,ivory,skin,red,gold} from './shapes'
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
  const body=group(p),eyes=[],hooks=[],dress=skirts(p)
  for(const side of [-1,1])makeFoot(body,side)
  for(let i=0;i<3;i++)garland(body,lights,i,hooks)
  sculpt(body,[
    [5.771,0,0],[5.766,.116,.096],[5.74,.238,.206],[5.689,.375,.329],
    [5.61,.503,.44],[5.51,.604,.54,.02],[5.404,.674,.602,.05],
    [5.314,.71,.639,.07],[5.208,.738,.66,.101],[5.105,.76,.682,.118],
    [5.01,.778,.705,.141],[4.957,.791,.709,.143],[4.89,.808,.702,.136],
    [4.79,.84,.681,.108],[4.652,.895,.719,.058],[4.51,.989,.798,.033],
    [4.356,1.013,.944,.028],[4.1,1.069,1.04,0],[4,0,0]
  ],[])
  const scarfColor=mat(red).clone()
  const scarf=mesh(body,new T.TorusGeometry(1.04,.139,18,96),scarfColor,0,4.47,0)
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
  const top=group(p,0,5.742,0),heart=group(p,0,3.57,1.654)
  heart.userData.secret="wish"
  for(const [y,z,v] of [[5.97,.44,.84],[3.7,2.11,.77]]){
    place(p,new T.PointLight(0xffad38,v,1.94),0,y,z)
  }
  return {eyes,top,heart,hooks,dress,scarfColor}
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
