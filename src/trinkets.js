import * as T from 'three'
import {group,mesh,ball,box,cord,mat,halo,star,bow,present,lit,gold,ivory,red,ink,batch} from './shapes'
const {sin,cos,PI}=Math
const nut=0x9e5020,mint=0x14b68c,pink=0xff6698,ice=0x8ae9ff
function ring(p,r,w,c,y=0){
  const o=mesh(p,new T.TorusGeometry(r,w,8,36),c,0,y,0)
  o.rotation.x=PI/2;return o
}
function cone(p,top,bottom,h,c,y=0){
  return mesh(p,new T.CylinderGeometry(top,bottom,h,32),c,0,y,0)
}
function bead(p,c){
  ball(p,gold,0,.165,0,.057,.052,.053)
  ball(p,mat(c,true),0,0,0,.173)
  ball(p,lit,-.059,.076,.143,.024)
  ring(p,.17,.009,gold)
}
function bell(p){
  ball(p,gold,0,.046,0,.124,.138,.124)
  cone(p,.123,.173,.16,gold,-.039)
  ring(p,.169,.02,gold,-.117)
  ring(p,.142,.014,red,-.043)
  ball(p,0xea7830,0,-.136,0,.065)
  bow(p,0,.153,.029,.43)
}
function ginger(p){
  const dough=0xba5e24
  ball(p,dough,0,.105,0,.104,.105,.054)
  ball(p,dough,0,-.047,0,.085,.111,.045)
  for(const side of [-1,1]){
    ball(p,dough,.096*side,.001,0,.092,.043,.041).rotation.z=side*.26
    ball(p,dough,.065*side,-.136,0,.052,.096,.04).rotation.z=side*.53
    ball(p,ivory,.039*side,.123,.052,.014)
  }
  cord(p,ivory,.008,[[-.039,.084,.052],[0,.065,.054],[.039,.084,.052]],false,8)
  ball(p,red,0,-.021,.045,.022);ball(p,mint,0,-.082,.043,.018)
  bow(p,0,.018,.048,.22,red)
}
function sweet(p){
  ball(p,ivory,0,0,0,.141,.141,.069)
  for(let j=0;j<8;j++){
    const t=j*PI/4
    const curve=Array.from({length:6},(_,k)=>[sin(t+k*.128)*k*.024,cos(t+k*.128)*k*.024,.069-.0013*k*k])
    cord(p,red,.017,curve,false,9)
  }
  for(const s of [-1,1]){
    const f=mesh(p,new T.CylinderGeometry(.084,.017,.118,7),mint,.16*s,0,0)
    f.rotation.z=-s*PI/2
  }
  p.rotation.z=.36
}
function snowflake(p){
  for(let i=0;i<6;i++){
    const arm=group(p);arm.rotation.z=i*PI/3
    box(arm,ivory,0,.104,0,.033,.218,.034,.01)
    for(const s of [-1,1])box(arm,ice,.033*s,.14,0,.026,.102,.029,.009).rotation.z=-s*.76
  }
  mesh(p,new T.OctahedronGeometry(.074),mat(ice,true))
}
function drop(p){
  mesh(p,new T.OctahedronGeometry(.143),mat(ice,true)).scale.y=1.57
  ring(p,.105,.014,ivory,.046)
  ball(p,lit,0,.188,0,.031)
}
function mushroom(p){
  ball(p,ivory,0,-.065,0,.087,.137,.084)
  ball(p,red,0,.065,0,.182,.132,.152)
  for(const [x,y,z] of [[-.09,.096,.126],[.065,.136,.105],[.103,.045,.125],[-.034,.175,.073]])ball(p,ivory,x,y,z,.035)
}
function acorn(p){
  ball(p,0xd88437,0,-.035,0,.128,.164,.128)
  ball(p,nut,0,.074,0,.159,.092,.16)
  ball(p,mint,.072,.158,.027,.086,.042,.031).rotation.z=.58
  ball(p,gold,0,.15,0,.023,.062,.017)
}
function heart(p){
  const s=new T.Shape()
  s.moveTo(0,-.159)
  s.bezierCurveTo(-.078,-.084,-.231,.018,-.141,.118)
  s.bezierCurveTo(-.089,.177,-.026,.125,0,.09)
  s.bezierCurveTo(.026,.125,.089,.177,.141,.118)
  s.bezierCurveTo(.231,.018,.078,-.084,0,-.159)
  mesh(p,new T.ExtrudeGeometry(s,{depth:.047,bevelSize:.027,bevelThickness:.037,bevelSegments:4}),mat(0xff3168,true),0,0,-.023)
  ball(p,0xffc3dc,-.086,.098,.064,.041,.017,.009).rotation.z=.49
}
function moon(p){
  const s=new T.Shape()
  s.moveTo(.102,.166);s.bezierCurveTo(-.247,.271,-.286,-.238,.069,-.191)
  s.quadraticCurveTo(.135,-.177,.182,-.106)
  s.bezierCurveTo(-.017,-.146,-.099,.084,.102,.166)
  mesh(p,new T.ExtrudeGeometry(s,{depth:.038,bevelSize:.015,bevelThickness:.017,bevelSegments:2}),gold,0,0,-.019)
  ball(p,lit,.098,.027,0,.046)
}
export const ornaments=[p=>bead(p,red),bell,p=>bow(p,0,.038,0,.79),p=>bead(p,0xffb52f),ginger,sweet,snowflake,drop,mushroom,acorn,heart,moon,p=>bead(p,pink)]
export const sets=[[0,1,2,3],[4,5,12,4],[6,7,6,3],[8,9,1,8],[10,11,12,11]]
export const charmNames=['红绒球','金铃铛','蝴蝶结','金彩球','姜饼人','薄荷糖','六角雪花','冰晶','红蘑菇','小橡果','桃心','弯月','粉彩球']
export function pine(p,x,y,z,h){
  const g=group(p,x,y,z);g.scale.setScalar(h)
  cone(g,.044,.055,.19,nut,.09)
  for(let k=0;k<3;k++){
    const r=.34-.069*k,b=.12+.212*k
    cone(g,.01,r,.458,0x0f7464,b+.229)
    cone(g,.003,r*.84,.392,0xf3f9ff,b+.3)
  }
  return g
}
function globe(p){
  cone(p,.238,.259,.137,0xaf2928,-.256);ring(p,.24,.019,gold,-.206)
  ball(p,ivory,0,-.175,0,.251,.081,.247)
  pine(p,0,-.15,0,.43)
  for(let i=0;i<15;i++)ball(p,lit,.212*cos(i*2),.04+.18*sin(i*4.4),.172*sin(i*2),.015)
  ball(p,new T.MeshPhongMaterial({color:0x94eaff,transparent:true,opacity:.24,specular:0xffffff,shininess:50,depthWrite:false}),0,.038,0,.345)
  ball(p,lit,-.17,.217,.23,.024,.068,.019).rotation.z=-.61
}
export const hands=[
  p=>star(p,0,0,0,.38),
  p=>{const b=group(p);b.scale.setScalar(1.85);heart(b);halo(p,0,0,.138,1.4,0xff3278,.36)},
  globe,
  p=>present(p,0,0,.52,.452,0xd51432,gold,.1),
  p=>{const b=group(p);b.scale.setScalar(1.83);moon(b);halo(p,0,0,.115,1.3,0xb277ff,.43)}
]
function santa(p){
  const rows=[[0,-.14,.592],[0,.002,.56],[.041,.168,.46],[.106,.348,.359],[.21,.503,.27],[.351,.61,.197],[.486,.636,.149],[.608,.565,.106],[.71,.455,.069],[.774,.31,.01]]
  const points=[],idx=[],n=48
  rows.forEach(([x,y,r],i)=>{
    for(let j=0;j<n;j++){
      const a=2*PI*j/n,tilt=i<=2?0:(i-2)*.33
      points.push(x+r*sin(a)*cos(tilt),y-r*sin(a)*sin(tilt),r*cos(a))
      const k=i*n+j,l=i*n+(j+1)%n
      if(i)idx.push(k-n,l-n,k,l-n,l,k)
    }
  })
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(idx);g.computeVertexNormals()
  mesh(p,g,new T.MeshStandardMaterial({color:0xdf1536,side:T.DoubleSide}))
  ball(p,ivory,.775,.296,0,.18)
  ring(p,.559,.124,ivory,-.132)
  for(let i=0;i<32;i++)ball(p,ivory,.566*sin(i*.19635),-.136,.566*cos(i*.19635),.121,.133,.121)
  for(let s of [-1,1])ball(p,0x079766,-.34+s*.087,-.083,.559,.125,.056,.037).rotation.z=.48*s
  for(let i=0;i<3;i++)ball(p,mat(red,true),-.345+.048*cos(i*2.09),-.149+.043*sin(i*2.09),.612,.056)
}
function ears(p){
  for(const s of [-1,1]){
    const b=group(p,s*.31,.26,0);b.rotation.z=-s*.24
    ball(b,ivory,0,0,0,.186,.506,.145)
    ball(b,0xff9bb1,0,.039,.097,.099,.376,.069)
  }
  bow(p,-.41,-.076,.393,1.3,pink).rotation.z=.31
}
function tiara(p,aurora=false){
  const c=aurora?gold:mat(0xbbeaff,true)
  ring(p,.512,.062,c,-.049)
  for(let i=0;i<10;i++){
    const a=i*PI/5,b=group(p,.525*sin(a),-.037,.525*cos(a))
    b.rotation.y=a;b.rotation.x=.25
    const h=i%2?.259:.424
    cone(b,0,.128,h,c,h/2)
    ball(b,aurora?[0xff9abe,0x68faec,0xb459ff,0xffea77][i%4]:ice,0,h,0,.066)
    if(aurora)halo(p,.59*sin(a),h,.59*cos(a),.74,[0xff5bac,0x7afff1,0x984fff][i%3],.76)
  }
  if(aurora)star(p,0,.49,.586,.266)
  else{const seal=group(p,0,.404,.593);seal.scale.setScalar(1.41);snowflake(seal)}
}
function antlers(p){
  for(const s of [-1,1]){
    const b=group(p,.393*s,-.103,0)
    ball(b,nut,s*.246,-.016,0,.287,.119,.107).rotation.z=.355*s
    ball(b,0xffbc8d,s*.282,-.026,.081,.166,.064,.05).rotation.z=s*.355
    for(const points of [[[0,0,0],[.071,.26,0],[.294,.446,0],[.303,.704,0]],[[.25,.404,0],[.465,.47,0],[.536,.602,0]],[[.12,.316,0],[.027,.427,0],[0,.568,0]]]){
      const line=points.map(([x,y,z])=>[x*s,y,z])
      cord(b,0x985427,.064,line);ball(b,0x985427,...line.at(-1),.064)
    }
    bow(b,0,.11,.139,.73)
  }
}
export const heads=[santa,ears,p=>tiara(p),antlers,p=>{star(p,0,.37,0,.522).rotation.z=-.12},p=>tiara(p,true)]
export function catalogue(){
  const make=(fn,i,kind)=>{
    const o=new T.Group()
    fn(o)
    if(kind==='charm'||(kind==='head'&&i<4))batch(o)
    if(kind==='hand'&&i===3)o.position.y=-.239
    return o
  }
  return {head:heads.map((fn,i)=>make(fn,i,'head')),hand:hands.map((fn,i)=>make(fn,i,'hand')),charm:ornaments.map((fn,i)=>make(fn,i,'charm'))}
}
