import {setupSharing,brokenGift} from './share'
import {readGift} from './gift'
import {starGame} from './star-game'
import * as T from 'three'
import {wardrobe} from './wardrobe'
import {village} from './village'
import {discoveries,surprise} from './secrets'
import {buildScene} from './model'
import {winter} from './winter'
import {setupPhotos} from './photos'
import {setupMusic} from './music'
const $=s=>document.querySelector(s)
const canvas=$('#tree'),sky=$('#sky'),snow=$('#snow'),spin=$('#spin')
let toastTimer
function notify(msg){
  const el=$('#toast')
  el.textContent=msg;el.classList.add('show')
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2800)
}
addEventListener('hashchange',()=>location.reload())
readGift().then(start,brokenGift)

function start(gift){
  const effects=surprise(),fx=winter(sky,snow,effects)
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.1,60)
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'})
  if(!context){
    fx.resize(innerWidth,innerHeight,1);fx.draw(0,0)
    $('footer').style.display=$('nav').style.display='none'
    $('#toast').style.bottom='45%'
    $('#toast').textContent='当前浏览器无法使用 WebGL 2，请开启硬件加速或换用新版浏览器。'
    $('#toast').classList.add('show')
    throw new Error('WebGL2 unavailable')
  }
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  const model=buildScene(scene),{root,actor,heart,contact,decor}=model
  const town=village(scene),quest=discoveries(gift?celebrate:null)
  let time=0,last=0,yaw=-.132,angle=yaw,zoom=1,scale=1,auto=false,jump=-10,photos
  const closet=wardrobe(model,renderer,quest.unlocked,notify,()=>{jump=time},gift?.outfit)
  const pointers=new Map()
  let twirl=-8,lastAction=-8
  let targetLift=0,targetLeft=0,lift=0,left=0,dance=-20,centerY=0
  const tray=matchMedia('(max-width:1100px),(max-height:760px)')
  function frameOutfit(){
    const open=!$('#wardrobe').hidden
    targetLift=open&&tray.matches&&innerHeight>510?Math.max(0,111-innerHeight*.047):0
    targetLeft=open&&innerHeight<=510?innerWidth*.2:0
  }
  new MutationObserver(frameOutfit).observe($('#wardrobe'),{attributes:true,attributeFilter:['hidden']})
  function resize(){
    const w=innerWidth,h=innerHeight,ratio=Math.min(devicePixelRatio,2,Math.sqrt(3900000/(w*h)))
    renderer.setPixelRatio(ratio);renderer.setSize(w,h,false)
    fx.resize(w,h,ratio)
    const compact=w/h<1.08
    const height=Math.max(100,Math.min(compact?h*.588:h*.746,w*1.17,h-(compact?200:h<=510?106:166)))
    const center=compact?.516:h<=510?.433:Math.min(.457,.5-42/h)
    centerY=(.5-center)*h
    camera.position.set(0,4.46,16)
    camera.lookAt(0,3.15,0)
    camera.fov=T.MathUtils.radToDeg(2*Math.atan(6.64*h/(2*height*camera.position.distanceTo(new T.Vector3(0,3.15,0)))))
    camera.setViewOffset(w,h,0,centerY,w,h)
    town.resize(6.64*w/height)
    frameOutfit()
    camera.updateProjectionMatrix()
  }
  resize();window.addEventListener('resize',resize)
  function rotate(on){
    auto=on;spin.setAttribute('aria-pressed',on)
    spin.querySelector('span').textContent=on?'暂停旋转':'自动旋转'
  }
  function focus(a){
    rotate(false)
    yaw+=Math.atan2(Math.sin(-a-yaw),Math.cos(-a-yaw));zoom=1
    jump=time
  }
  const albumReady=setupPhotos(root,focus,notify,gift?.photos).then(p=>photos=p)
  function celebrate(){
    dance=time;jump=time;twirl=time
    fx.fireworks();effects.trigger('moon',time)
    actor.tap({arm:1},time)
  }
  const play=starGame(fx,()=>{celebrate();notify('五颗星星都接住了！送你一场极光烟花')})
  setupSharing(gift,closet,albumReady,celebrate)
  let stepping=-10,lead=1
  spin.onclick=()=>rotate(!auto)
  $('#burst').onclick=()=>{jump=time;fx.fireworks()}
  setupMusic($('#music'),notify)
  const full=$('#full')
  if(!document.fullscreenEnabled)full.style.display='none'
  full.onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    }catch{notify('当前浏览器不支持全屏')}
  }
  document.onfullscreenchange=()=>{
    full.ariaLabel=full.title=document.fullscreenElement?'退出全屏':'全屏'
    full.setAttribute('aria-pressed',!!document.fullscreenElement)
  }
  let moved=false
  const pinch=()=>{
    const [a,b]=pointers.values()
    return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))
  }
  const limit=x=>T.MathUtils.clamp(x,.72,1.65)
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId)
    moved=pointers.size>0
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  }
  canvas.onpointermove=e=>{
    const prev=pointers.get(e.pointerId)
    if(!prev){
      if(e.pointerType==='mouse')actor.gaze(e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1)
      return
    }
    const dx=e.clientX-prev.x,dy=e.clientY-prev.y
    if(!moved&&Math.hypot(dx,dy)<4)return
    moved=true
    const d=pointers.size===2?pinch():0
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(d)zoom=limit(zoom*pinch()/d)
    else{rotate(false);yaw+=dx*5/Math.min(innerWidth,innerHeight)}
  }
  canvas.onpointerleave=()=>actor.gaze(0,0)
  canvas.onpointercancel=e=>pointers.delete(e.pointerId)
  function pick(x,y){
    const ray=new T.Raycaster()
    ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},camera)
    const hit=ray.intersectObject(scene,true).find(({object})=>{
      if(!object.isMesh||object.material.map&&object.material.transparent)return false
      for(let p=object;p;p=p.parent)if(!p.visible)return false
      return true
    })
    for(let o=hit?.object;o;o=o.parent){
      const {photo,secret,charm,arm,face,foot}=o.userData
      if(foot)return {foot}
      if(arm||face)return {arm,face}
      if(photo!=null)return {photo}
      if(secret)return {secret}
      if(charm!=null)return {charm}
      if(o===root)return {frog:true}
    }
    return fx.moonHit(x,y)?{secret:'moon'}:{}
  }
  canvas.onpointerup=e=>{
    pointers.delete(e.pointerId)
    if(moved)return
    const hit=pick(e.clientX,e.clientY)
    if(hit.photo!=null){photos?.open(hit.photo);return}
    if(hit.charm!=null){
      rotate(false)
      if(gift)fx.fireworks()
      else closet.cycle(hit.charm)
    }
    if(hit.foot){
      lead=hit.foot;stepping=dance=time
      actor.tap({arm:-lead},time)
      notify('跟奶蛙一起跳踢踏舞！')
    }
    if(hit.face||hit.arm){
      rotate(false)
      actor.tap(hit,time)
    }
    if(hit.frog){
      if(time-lastAction<1.8)twirl=time
      jump=time;lastAction=time
    }
    if(hit.secret){
      if(hit.secret==='wish'){dance=time;jump=time}
      effects.trigger(hit.secret,time,e.clientX,e.clientY)
      town.trigger(hit.secret)
      quest.find(hit.secret,closet,notify)
    }
    fx.tap(e.clientX,e.clientY)
  }
  canvas.ondblclick=e=>{
    if(!Object.keys(pick(e.clientX,e.clientY)).length)focus(.132)
  }
  canvas.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){rotate(false);yaw+=e.key==='ArrowLeft'?-.25:.25}
    if(e.key==='ArrowUp'||e.key==='ArrowDown')zoom=limit(zoom+(e.key==='ArrowUp'?.1:-.1))
    if(e.key==='Home')focus(.17)
  }
  function draw(now){
    const dt=Math.min(.055,(now-last)/1000)
    last=now;time+=dt
    if(auto)yaw+=dt*.47
    angle=T.MathUtils.damp(angle,yaw,12,dt)
    scale=T.MathUtils.damp(scale,zoom,9,dt)
    lift=T.MathUtils.damp(lift,targetLift,12,dt)
    left=T.MathUtils.damp(left,targetLeft,12,dt)
    const view=camera.view
    view.offsetY=centerY+lift
    view.offsetX=left
    camera.zoom=scale*(1-lift/Math.max(700,innerHeight));camera.updateProjectionMatrix()
    const phase=Math.min((time-jump)/.83,1)
    const air=T.MathUtils.clamp((phase-.13)/.71,0,1)
    const squash=Math.exp(-((phase-.098)**2)/.0035)+.65*Math.exp(-((phase-.88)**2)/.0028)
    root.position.y=(innerHeight<510?.19:.37)*4*air*(1-air)
    root.rotation.y=angle+.046*Math.sin(.77*time)+Math.PI*2*T.MathUtils.smootherstep(time-twirl,0,1.16)
    root.rotation.z=.065*Math.sin(phase*Math.PI*2)+.013*Math.sin(time*1.8)
    if(time-dance<4.4)root.rotation.z+=.095*Math.sin((time-dance)*7.14)
    root.scale.y=1+.004*Math.sin(time*2.3)-.049*squash
    root.scale.x=root.scale.z=1+.023*squash
    for(const foot of model.feet){
      const step=(time-stepping)*7.14
      const kick=step<Math.PI*8?Math.max(0,Math.sin(step)*lead*foot.userData.foot):0
      foot.position.y=kick*.18
      foot.rotation.x=-kick*.32
      foot.rotation.z=kick*.16*foot.userData.foot
    }
    play(dt)
    const wave=actor.animate(time,dt,root.rotation.y)
    root.rotation.z+=.038*wave
    heart.position.x=-.073*wave
    heart.rotation.z=.12*Math.cos(time*2.4)-.18*wave
    contact.rotation.y=root.rotation.y
    contact.scale.setScalar(1+root.position.y*.22)
    closet.animate(time,root.rotation.y)
    town.update(dt,time)
    decor.position.y=-.081+.038*Math.max(0,Math.sin(time*1.4))**20
    photos?.animate(time);fx.draw(time,dt,scale,tray.matches&&(lift>4||left>4));renderer.render(scene,camera)
    requestAnimationFrame(draw)
  }
  requestAnimationFrame(draw)
  $('#save').onclick=async()=>{
    await albumReady
    await photos.ready()
    const card=document.createElement('canvas')
    card.width=canvas.width;card.height=canvas.height
    const ctx=card.getContext('2d')
    // Export the full scene even when the mobile wardrobe has shifted the live preview.
    const view=camera.view,previous=[view.offsetX,view.offsetY,camera.zoom]
    view.offsetX=0;view.offsetY=centerY;camera.zoom=scale;camera.updateProjectionMatrix()
    fx.draw(time,0,scale)
    renderer.render(scene,camera)
    for(const c of [sky,canvas,snow])ctx.drawImage(c,0,0,card.width,card.height)
    view.offsetX=previous[0];view.offsetY=previous[1];camera.zoom=previous[2]
    camera.updateProjectionMatrix()
    card.toBlob(blob=>{
      if(!blob){notify('无法生成图片，请再试一次');return}
      const link=document.createElement('a')
      link.href=URL.createObjectURL(blob);link.download='奶蛙圣诞树.png';link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),30000)
      notify('圣诞贺卡已生成')
    },'image/png')
  }
}
