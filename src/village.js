import * as T from 'three'
import {group,ball,box,cord,mesh,halo,shadow,batch,mat,ink,red,gold,ivory,lit,present,bow} from './shapes'
import {pine} from './trinkets'
const sin=Math.sin
const navy=0x203264,snow=0xf3fcff,teal=0x16726c,coal=0x29243e,wood=0x8e4231
function cylinder(p,x,y,z,rt,rb,h,c){
  return mesh(p,new T.CylinderGeometry(rt,rb,h,28),c,x,y,z)
}
function snowman(p){
  const boy=group(p),body=group(boy)
  boy.userData.secret='snow'
  ball(body,snow,0,.464,0,.527,.512,.507)
  ball(body,snow,0,1.127,.015,.41,.397,.402)
  for(const s of [-1,1]){
    ball(body,coal,s*.144,1.178,.392,.04,.047,.024)
    ball(body,lit,s*.144-.009,1.196,.414,.011)
    ball(body,0xff9d99,s*.222,1.092,.358,.07,.041,.016).rotation.y=s*.56
    const end=s<0?1.09:.797
    cord(body,wood,.034,[[s*.33,.614,0],[s*.55,.781,0],[s*.771,end,.079]])
    cord(body,wood,.026,[[s*.646,s<0?.91:.79,.031],[s*.81,end-.153,.052]])
    ball(body,red,s*.77,end,.08,.1,.119,.09)
    ball(body,red,s*.705,end+.065,.113,.064)
    ball(body,ivory,s*.693,end-.055,.05,.079,.07,.078)
  }
  for(const y of [.326,.507,.68])ball(body,navy,0,y,.496-(y-.493)**2,.05)
  cylinder(body,0,1.121,.49,.009,.068,.25,0xff8023).rotation.x=1.35
  cord(body,coal,.013,[[-.087,1.014,.394],[0,.981,.401],[.087,1.014,.394]])
  const hat=group(body,0,1.437,0);hat.rotation.z=.16
  cylinder(hat,0,0,0,.453,.451,.075,navy)
  cylinder(hat,0,.199,0,.314,.28,.365,navy)
  cylinder(hat,0,.116,0,.3,.294,.11,red)
  ball(hat,snow,0,.382,0,.328,.052,.326)
  for(const s of [-1,1])ball(hat,teal,.149+.09*s,.136,.264,.118,.041,.046).rotation.z=s*.56
  ball(hat,red,.149,.109,.3,.056)
  const scarf=group(body,0,.86,.023)
  scarf.rotation.z=.064
  mesh(scarf,new T.TorusGeometry(.358,.099,16,46),red).rotation.x=Math.PI/2
  const end=group(scarf,.212,-.176,.422);end.rotation.z=.28
  box(end,red,0,0,0,.182,.442,.081)
  for(const y of [-.165,-.104])box(end,ivory,0,y,.003,.184,.032,.083,.008)
  batch(body)
  return boy
}
function bunny(p,x,z){
  const b=group(p,x,.01,z)
  ball(b,snow,0,.172,0,.232,.185,.236)
  for(const s of [-1,1]){
    ball(b,snow,s*.099,.367,0,.068,.196,.069).rotation.z=-s*.295
    ball(b,0xffb2ae,s*.102,.382,.049,.032,.134,.019).rotation.z=-s*.295
    ball(b,ink,s*.076,.214,.224,.017)
    ball(b,0xff9eab,s*.122,.165,.207,.034,.014,.016)
  }
  ball(b,pinkNose,0,.167,.239,.021,.013,.013)
  batch(b);return b
}
const pinkNose=0xd24259
function lamp(base,x,z){
  const g=group(base,x,0,z),pole=group(g)
  for(const [y,r,h] of [[.121,.176,.242],[.271,.115,.097],[1.053,.058,1.61],[1.794,.126,.162],[1.932,.263,.101]]){
    cylinder(pole,0,y,0,r,r,h,navy)
  }
  for(const y of [.407,1.68])cylinder(pole,0,y,0,.077,.077,.057,gold)
  cylinder(pole,0,2.216,0,.283,.192,.485,lit)
  cylinder(pole,0,2.5,0,.091,.391,.221,navy)
  cylinder(pole,0,2.552,0,.052,.39,.214,snow)
  ball(pole,gold,0,2.701,0,.082)
  for(const s of [-1,1])for(const t of [-1,1]){
    cord(pole,navy,.021,[[s*.146,1.934,t*.146],[s*.21,2.444,t*.21]])
  }
  for(let i=0;i<18;i++)ball(pole,teal,.226*Math.cos(i*.349),1.54+.226*Math.sin(i*.349),.13,.079)
  bow(pole,0,1.723,.226,.898)
  batch(pole)
  halo(g,0,2.233,.28,1.63,0xffb24b,.76)
  return g
}
function postbox(p){
  const g=group(p)
  g.userData.secret='mail'
  cylinder(g,0,.342,0,.094,.125,.733,navy)
  cylinder(g,0,.068,0,.237,.275,.135,navy)
  box(g,0xb51231,0,.933,0,.865,.713,.598,.096)
  box(g,0xee293f,0,1.264,0,.948,.151,.68,.079)
  box(g,snow,0,1.339,0,.955,.121,.702,.059)
  for(const x of [-.314,-.25,.202,.246,.34])ball(g,snow,x,1.289,.294,.091,.103+Math.sin(32*x)*.052,.06)
  box(g,gold,0,1.093,.318,.62,.137,.055)
  box(g,0x36182b,0,1.093,.348,.53,.068,.023)
  box(g,ivory,0,.833,.309,.292,.186,.036,.014)
  cord(g,red,.012,[[-.129,.912,.333],[0,.819,.336],[.129,.912,.333]])
  ball(g,red,0,.818,.334,.032,.032,.019)
  cylinder(g,.47,1.179,.04,.02,.02,.614,gold)
  box(g,red,.574,1.462,.04,.233,.156,.045)
  batch(g);return g
}
function trainModel(parent){
  const train=group(parent),wheels=[],smoke=[]
  train.userData.secret='gifts'
  for(let k=0;k<3;k++){
    const car=group(train,-k*1.24,0,0),body=group(car)
    box(body,red,0,.24,0,1.145,.123,.502)
    box(body,coal,-.616,.245,0,.24,.059,.107)
    if(k===0){
      cylinder(body,.207,.482,0,.191,.191,.76,teal).rotation.z=Math.PI/2
      cylinder(body,.542,.482,0,.196,.196,.043,gold).rotation.z=Math.PI/2
      box(body,red,-.32,.568,0,.46,.62,.527)
      box(body,0xffffae,-.32,.658,0,.288,.252,.531)
      box(body,teal,-.319,.896,0,.616,.099,.665)
      cylinder(body,.35,.742,0,.128,.071,.257,coal)
      cylinder(body,.35,.891,0,.129,.128,.049,gold)
      ball(body,lit,.608,.536,.002,.069)
    }else{
      box(body,teal,0,.354,0,1,.17,.438)
      const tray=group(body,0,.425,0)
      present(tray,-.215,0,.4,.384,k===1?red:ivory,gold,.12)
      present(tray,.213,0,.373,.305,k===1?0xf6b546:0x9b7bc4,red,-.07)
    }
    for(const s of [-1,1]){
      const wheel=group(car,s*.344,.155,.254)
      ball(wheel,coal,0,0,0,.165,.165,.069)
      ball(wheel,gold,0,0,.067,.071,.071,.026)
      box(wheel,ivory,0,0,.089,.231,.021,.023)
      wheels.push(wheel)
    }
    batch(body)
    shadow(car,0,0,0,1.69,.842)
  }
  for(let i=0;i<8;i++)smoke.push(ball(train,new T.MeshBasicMaterial({color:snow,transparent:true,depthWrite:false}),0,0,0,.18))
  train.visible=false
  return {train,wheels,smoke}
}
export function village(scene){
  const left=group(scene),right=group(scene),boy=snowman(left),post=postbox(right)
  const rabbit=bunny(left,.588,.345)
  rabbit.userData.secret='snow'
  const light=lamp(right,.716,-.394)
  light.userData.secret='mail'
  const {train,wheels,smoke}=trainModel(scene)
  for(const [p,s] of [[left,-1],[right,1]]){
    const drift=group(p)
    drift.userData.secret=s<0?'snow':'mail'
    shadow(p,.18*s,-.025,0,2.912,2.173,.67)
    ball(drift,0xd7ecff,s*.173,.001,.025,1.156,.086,.51)
    for(let i=0;i<5;i++)ball(drift,0xecf6ff,(i*.328-.497)*s,.027,.173+.117*sin(i),.292,.071+.043*Math.abs(sin(i*5)),.198)
    ball(drift,snow,.648*s,.089,.316,.142)
    ball(drift,snow,.889*s,.059,.268,.099)
    if(s<0)pine(drift,-.798,.01,-.655,1.44)
    else pine(drift,-.488,0,-.313,.824)
    batch(drift)
  }
  let width=12,elapsed=20,snowTime=10,mailTime=10
  function resize(span){
    width=span
    const compact=span<8.5
    const size=compact?Math.min(.74,span*.085):Math.min(1,span*.093)
    for(const [p,s] of [[left,-1],[right,1]]){
      const x=compact?span*.306:Math.min(4.71,span*.349)
      p.position.set(s*x,-.139,compact?1.88:.253)
      p.rotation.y=-s*.24
      p.scale.setScalar(size)
    }
    train.scale.setScalar(Math.min(1,span/9))
  }
  function trigger(key){
    if(key==='gifts')elapsed=0
    if(key==='snow')snowTime=0
    if(key==='mail')mailTime=0
  }
  function update(dt,t){
    elapsed+=dt;snowTime+=dt;mailTime+=dt
    const u=Math.min(1,snowTime/2)
    boy.rotation.y=Math.PI*2*(1-(1-u)**3)
    boy.rotation.z=.052*sin(t*2)+.2*sin(4*Math.PI*u)
    boy.position.y=.393*Math.abs(sin(3*Math.PI*u))
    rabbit.position.y=.018+.275*Math.abs(sin(4*Math.PI*u))
    post.rotation.z=.126*sin(15*mailTime)*Math.exp(-mailTime*1.33)
    if(train.visible!==(elapsed<6.8))document.body.classList.toggle('trainRide',elapsed<6.8)
    train.visible=elapsed<6.8
    if(train.visible){
      const x=-width*.54+(width*1.08+3.61*train.scale.x)*elapsed/6.8
      train.position.set(x,-.114,1.493)
      wheels.forEach(w=>w.rotation.z=-x/(.165*train.scale.x))
      smoke.forEach((o,i)=>{
        const age=(elapsed+i*.135)%1.08
        o.position.set(.35-age*1.27,.982+.937*age,0)
        o.scale.setScalar(.082+.201*age);o.material.opacity=.78*(1-age/1.08)
      })
    }
  }
  return {resize,trigger,update}
}
