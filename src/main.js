import * as T from 'three'
import {buildScene} from './model'
import {winter} from './winter'
import {setupPhotos} from './photos'
import {toggleMusic} from './music'
const $=s=>document.querySelector(s)
const canvas=$('#tree'),sky=$('#sky'),snow=$('#snow'),spin=$('#spin')
let toastTimer
function notify(msg){
  const el=$('#toast')
  el.textContent=msg;el.classList.add('show')
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2800)
}
const fx=winter(sky,snow)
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
const {root,lights,top,eyes,heart,contact}=buildScene(scene)
let time=0,last=0,yaw=-.132,angle=yaw,zoom=1,scale=1,auto=false,jump=-10,photos
const pointers=new Map()
function resize(){
  const w=innerWidth,h=innerHeight,ratio=Math.min(devicePixelRatio,2,Math.sqrt(3900000/(w*h)))
  renderer.setPixelRatio(ratio);renderer.setSize(w,h,false)
  fx.resize(w,h,ratio)
  const compact=w/h<1.08
  const height=Math.max(100,Math.min(compact?h*.588:h*.746,w*1.17,h-(compact?200:h<=510?106:166)))
  const center=compact?.516:h<=510?.433:Math.min(.457,.5-42/h)
  camera.position.set(0,4.46,16)
  camera.lookAt(0,3.15,0)
  camera.fov=T.MathUtils.radToDeg(2*Math.atan(6.64*h/(2*height*camera.position.distanceTo(new T.Vector3(0,3.15,0)))))
  camera.setViewOffset(w,h,0,(.5-center)*h,w,h)
  camera.updateProjectionMatrix()
}
resize();window.addEventListener('resize',resize)
if(matchMedia('(pointer:coarse)').matches)$('#help').textContent='滑动旋转　·　双指缩放　·　轻触奶蛙互动'
function rotate(on){
  auto=on;spin.setAttribute('aria-pressed',on)
  spin.querySelector('span').textContent=on?'暂停旋转':'自动旋转'
}
function focus(a){
  rotate(false)
  yaw+=Math.atan2(Math.sin(-a-yaw),Math.cos(-a-yaw));zoom=1
  jump=time
}
setupPhotos(root,focus,notify).then(p=>photos=p)
spin.onclick=()=>rotate(!auto)
$('#burst').onclick=()=>{jump=time;fx.fireworks()}
$('#music').onclick=e=>{
  const b=e.currentTarget,on=toggleMusic()
  b.setAttribute('aria-pressed',on);b.ariaLabel=b.title=on?'关闭音乐':'播放音乐'
}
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
  if(!prev)return
  const dx=e.clientX-prev.x,dy=e.clientY-prev.y
  if(!moved&&Math.hypot(dx,dy)<4)return
  moved=true
  const d=pointers.size===2?pinch():0
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(d)zoom=limit(zoom*pinch()/d)
  else{rotate(false);yaw+=dx*5/Math.min(innerWidth,innerHeight)}
}
canvas.onpointercancel=e=>pointers.delete(e.pointerId)
canvas.onpointerup=e=>{
  pointers.delete(e.pointerId)
  if(moved)return
  const ray=new T.Raycaster()
  ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},camera)
  const hit=ray.intersectObject(root,true).find(o=>o.object.isMesh)
  if(hit?.object.userData.photo!=null){photos?.open(hit.object.userData.photo);return}
  if(hit)jump=time
  fx.tap(e.clientX,e.clientY)
}
canvas.onwheel=e=>{e.preventDefault();zoom=limit(zoom*Math.exp(-.001*e.deltaY))}
canvas.ondblclick=()=>focus(.132)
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
  camera.zoom=scale;camera.updateProjectionMatrix()
  const phase=Math.min((time-jump)/.69,1)
  root.position.y=(innerHeight<510?.23:.48)*Math.sin(Math.PI*phase)
  root.rotation.y=angle+.046*Math.sin(.77*time)
  root.rotation.z=.065*Math.sin(phase*Math.PI*2)+.013*Math.sin(time*1.8)
  root.scale.y=1+.004*Math.sin(time*2.3)
  const blink=time%5.1
  for(const e of eyes)e.scale.y=1-.944*Math.exp(-((blink-4.79)**2)/.005)
  heart.rotation.z=.12*Math.cos(time*2.4)
  top.rotation.y=Math.sin(time*1.4)*.24
  contact.rotation.y=root.rotation.y
  contact.scale.setScalar(1+root.position.y*.22)
  lights.forEach((l,i)=>{
    const depth=Math.cos(l.userData.angle+root.rotation.y)
    l.visible=depth>-.2
    l.material.opacity=T.MathUtils.smoothstep(depth,-.2,.45)*(.73+.4*Math.sin(time*3+i*2.28))
  })
  photos?.animate(time);fx.draw(time,dt,scale);renderer.render(scene,camera)
  requestAnimationFrame(draw)
}
requestAnimationFrame(draw)
$('#save').onclick=()=>{
  const card=document.createElement('canvas')
  card.width=canvas.width;card.height=canvas.height
  const ctx=card.getContext('2d')
  renderer.render(scene,camera)
  for(const c of [sky,canvas,snow])ctx.drawImage(c,0,0,card.width,card.height)
  card.toBlob(blob=>{
    if(!blob){notify('无法生成图片，请再试一次');return}
    const link=document.createElement('a')
    link.href=URL.createObjectURL(blob);link.download='奶蛙圣诞树.png';link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
    notify('圣诞贺卡已生成')
  },'image/png')
}
