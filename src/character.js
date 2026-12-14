import * as T from 'three'
import {group,ball,mesh,skin,lit,ink,mat} from './shapes'

const {sin,cos,PI}=Math
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>T.MathUtils.smootherstep(x,0,1)
// Rows run from the crown to below the scarf. Front and back silhouettes
// are independent, so the nape slopes out as the chin curves in.
const profile=[
  [5.80,0,.151,.151],[5.788,.131,.013,.285],
  [5.745,.273,-.105,.419],[5.663,.404,-.224,.545],
  [5.548,.504,-.321,.641],[5.39,.589,-.419,.731],
  [5.236,.648,-.493,.795],[5.084,.693,-.558,.861],
  [5.014,.712,-.59,.884],[4.986,.723,-.603,.888],
  [4.944,.739,-.62,.876],[4.871,.764,-.653,.836],
  [4.766,.795,-.701,.768],[4.649,.837,-.756,.722],
  [4.506,.903,-.821,.719],[4.376,.954,-.878,.769],
  [4.259,.959,-.911,.809],[4.164,0,-.022,-.022]
]
function headMesh(parent){
  const [height,width,back,front]=[0,1,2,3].map(col=>new T.CatmullRomCurve3(
    profile.map((r,i)=>new T.Vector3(i,r[col],0)),false,'catmullrom'
  ))
  const n=96,segments=(profile.length-1)*5,idx=[],pos=[]
  for(let r=0;r<=segments;r++){
    const u=r/segments,y=height.getPoint(u).y,rx=width.getPoint(u).y
    const rear=back.getPoint(u).y,face=front.getPoint(u).y
    for(let j=0;j<n;j++){
      const a=j*2*PI/n
      const x=rx*sin(a),tip=Math.exp(-(((y-4.974)/.187)**2))
      // Only the middle of the muzzle projects. Blend the cheeks back into the neck.
      const cheek=.147*tip*Math.max(0,cos(a))*(1-Math.exp(-((x/.374)**2)))
      pos.push(x,y,(face+rear+(face-rear)*cos(a))*.5-cheek)
      const k=r*n+j,next=r*n+(j+1)%n
      if(r)idx.push(k-n,k,next,next,next-n,k-n)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(idx);g.computeVertexNormals()
  // Smooth the lighting across the tightly spaced muzzle rings without
  // changing the side outline or letting it show a horizontal crease.
  const normals=g.attributes.normal
  const tmp=new T.Vector3(),avg=new T.Vector3()
  const raw=normals.clone()
  for(let i=0;i<segments;i++)for(let j=0;j<n;j++){
    const at=i*n+j,y=pos[i*3*n+1]
    if(i===0){normals.setXYZ(j,0,1,0);continue}
    if(y<4.48||y>5.45)continue
    avg.set(0,0,0)
    for(let row=Math.max(1,i-13);row<=Math.min(segments-1,i+13);row++){
      const dy=pos[row*n*3+1]-y
      const span=pos[(row-1)*n*3+1]-pos[(row+1)*n*3+1]
      avg.addScaledVector(tmp.fromBufferAttribute(raw,row*n+j),Math.exp(-((dy/.082)**2))*span)
    }
    normals.setXYZ(at,...avg.normalize().toArray())
  }
  mesh(parent,g,new T.MeshStandardMaterial({color:skin,roughness:.77,emissive:0xffad13,emissiveIntensity:.205}))
  // A smile that follows the curved snout and tapers at both corners.
  const points=[]
  for(let j=0;j<=32;j++){
    const u=j/16-1,x=.268*u
    const y=4.984+.038*u*u
    const arc=Math.sqrt(1-(x/.719)**2)
    const z=.891-.006*u*u-.746*(1-arc)-.147*Math.exp(-(((y-4.974)/.187)**2))*arc*(1-Math.exp(-((x/.374)**2)))
    points.push(new T.Vector3(x,y,z))
  }
  const path=new T.CatmullRomCurve3(points)
  const lip=new T.TubeGeometry(path,32,.014,8,false)
  const p=lip.attributes.position
  for(let j=0;j<=32;j++){
    const mid=path.getPointAt(j/32)
    for(let k=0;k<=8;k++){
      const i=j*9+k
      const v=new T.Vector3().fromBufferAttribute(p,i).lerp(mid,.96*(j/16-1)**4)
      p.setXYZ(i,v.x,v.y,v.z)
    }
  }
  mesh(parent,lip,0x582811)
}
function makeEye(face,side){
  const socket=group(face,side*.387,5.293,.634)
  socket.rotation.order='YXZ'
  socket.rotation.y=.62*side;socket.rotation.x=-.263
  ball(socket,0x799b25,0,0,-.01,.166,.183,.057)
  ball(socket,0x78bb35,0,0,0,.165,.179,.061)
  const pupil=group(socket,-.011*side,-.006,.053)
  ball(pupil,mat(ink,true),0,0,0,.089,.098,.038)
  ball(pupil,lit,-.024,.036,.035,.014)
  return {socket,pupil,side}
}
function makeArm(root,s){
  const arm=group(root);arm.userData.arm=s
  const palm=group(arm)
  const brown=0x60472e
  ball(palm,brown,s*.015,.005,-.01,.141,.151,.119)
  for(let j=-1;j<=1;j++){
    ball(palm,brown,s*(-.068+.032*j*j),-.015+j*.088,.087,.12,.054,.069).rotation.z=s*j*.145
  }
  ball(palm,brown,-.01*s,.129,.045,.1,.053,.077).rotation.z=s*.42
  const segments=32,sides=18
  const g=new T.BufferGeometry(),idx=[],colors=[]
  for(let j=0;j<=segments;j++){
    const tint=new T.Color(skin).lerp(new T.Color(brown),T.MathUtils.smoothstep(j/segments,.726,.934))
    for(let k=0;k<sides;k++){
      colors.push(tint.r,tint.g,tint.b)
      const a=j*sides+k,b=j*sides+(k+1)%sides
      if(j)idx.push(a-sides,b-sides,a,b-sides,b,a)
    }
  }
  const pos=new T.Float32BufferAttribute(new Float32Array(colors.length),3)
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('position',pos);g.setIndex(idx)
  const sleeve=mesh(arm,g,new T.MeshStandardMaterial({vertexColors:true}))
  sleeve.frustumCulled=false
  let resting=false
  // Bend the sleeve along the changing shoulder, elbow and wrist positions.
  return (amount,wave)=>{
    if(!amount&&resting)return
    resting=!amount
    const v=(x,y,z)=>new T.Vector3(s*x,y,z)
    const a=amount*(2.064+wave*.386)
    const elbow=v(.916+.46*amount,3.52+.33*amount,1.322-.214*amount)
    const wrist=elbow.clone().add(v(-.586*cos(a)-.05*sin(a),.586*sin(a)-.05*cos(a),.368-.188*amount))
    palm.position.copy(wrist);palm.rotation.z=-s*a
    const middle=elbow.clone().lerp(wrist,.5);middle.y-=.052
    const curve=new T.CatmullRomCurve3([
      v(.79,3.92,.75),v(1.025+.091*amount,3.71+.054*amount,1.06),elbow,middle,wrist
    ])
    const frames=curve.computeFrenetFrames(segments,false)
    for(let j=0;j<=segments;j++){
      const u=j/segments,center=curve.getPointAt(u),r=.205-.096*u**2
      for(let k=0;k<sides;k++){
        const b=k*2*PI/sides
        const point=center.clone().addScaledVector(frames.normals[j],r*cos(b)).addScaledVector(frames.binormals[j],r*sin(b))
        pos.setXYZ(j*sides+k,point.x,point.y,point.z)
      }
    }
    pos.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()
  }
}
export function character(root){
  const joint=group(root,0,4.46,0),face=group(joint,0,-4.46,0)
  joint.userData.face=true
  headMesh(face)
  const top=group(face,0,5.804,.137)
  const eyes=[-1,1].map(side=>makeEye(face,side))
  const arms=[-1,1].map(side=>({side,bend:makeArm(root,side)}))
  let nod=-8,hello=-8,side=1,look=0,lookY=0,turn=0,tilt=0,pet=-8
  function gaze(x,y){look=x;lookY=y}
  function tap(hit,t){
    if(hit.arm){side=hit.arm;hello=t}
    if(hit.face){nod=t;pet=t}
  }
  function animate(t,dt,rotation){
    const age=t-hello
    const wave=smooth(age/.42)*smooth((2.24-age)/.49)
    const wink=t-nod,lean=smooth(wink/.27)*smooth((1.35-wink)/.56)
    const forward=clamp(cos(rotation)*1.5)
    turn=T.MathUtils.damp(turn,look*forward,6,dt)
    tilt=T.MathUtils.damp(tilt,lookY*forward,6,dt)
    joint.rotation.y=.142*turn+.045*wave*side
    joint.rotation.x=.072*tilt+.114*lean*sin((t-pet)*6.5)
    joint.rotation.z=-.128*lean+.087*wave*side
    const blink=Math.exp(-((t%5.1-4.79)**2)/.005)
    for(const e of eyes){
      const close=e.side===-1?smooth(wink/.14)*smooth((.71-wink)/.18):0
      e.socket.scale.y=1-.945*Math.max(close,blink)
      e.pupil.position.x=-.011*e.side+.026*turn
      e.pupil.position.y=-.006-.021*tilt
    }
    for(const a of arms)a.bend(a.side===side?wave:0,sin(13*age))
    top.rotation.y=.078*sin(t*1.4)
    return wave*side
  }
  return {top,animate,tap,gaze}
}
