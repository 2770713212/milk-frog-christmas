import {asset} from './assets'
const TAU=Math.PI*2,rand=Math.random
function glow(ctx,x,y,r,c,alpha=1){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,c);g.addColorStop(.29,c+'65');g.addColorStop(1,c+'00')
  ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.globalAlpha=1
}
function twinkle(ctx,x,y,r,color){
  ctx.fillStyle=color;ctx.beginPath()
  ctx.moveTo(x,y-r)
  ctx.quadraticCurveTo(x,y,x+r*.68,y);ctx.quadraticCurveTo(x,y,x,y+r)
  ctx.quadraticCurveTo(x,y,x-r*.68,y);ctx.quadraticCurveTo(x,y,x,y-r);ctx.fill()
}
function greeting(ctx,w,h){
  const compact=w/h<1.08
  ctx.save()
  ctx.translate(compact?w*.47:w*.224,compact?Math.max(82,h*.15):h*.329)
  ctx.rotate(compact?-.053:-.155)
  const scale=compact?Math.min(w*.114,h*.075):Math.min(w*.058,h*.105)
  ctx.scale(scale,scale)
  ctx.font='1px Vibes';ctx.textAlign='center'
  ctx.shadowColor='#ffb23caf';ctx.shadowBlur=scale*.2
  ctx.fillStyle='#ffedb9'
  if(compact){
    ctx.fillText('Merry Christmas',0,.28,5.63)
    twinkle(ctx,-3.22,-.25,.19,'#ffe3a0')
    twinkle(ctx,3.08,.16,.14,'#ffe3a0')
  }else{
    ctx.fillText('Merry',-.14,-.21)
    ctx.fillText('Christmas',0,.73)
    ctx.lineWidth=.018;ctx.lineCap='round';ctx.strokeStyle='#ffdf90'
    ctx.beginPath();ctx.moveTo(-1.65,1.03);ctx.bezierCurveTo(-.65,.84,.89,.91,1.43,1.07)
    ctx.stroke()
    for(const [x,y,r] of [[-1.86,-.67,.17],[-2.12,-.32,.09],[1.53,-.44,.21],[1.76,-.71,.089],[2,.59,.12],[1.58,1.11,.09]])twinkle(ctx,x,y,r,'#ffe498')
  }
  ctx.restore()
}
const palettes=['#ffcd62','#ff8099','#a0fff5','#c49bff','#ffecc0']
export function winter(sky,snow,effects){
  const back=sky.getContext('2d'),front=snow.getContext('2d')
  const plate=document.createElement('canvas'),paint=plate.getContext('2d')
  const sources=['village','portrait'].map(name=>{
    const img=new Image();img.onload=drawPlate;img.src=asset(name+'.webp');return img
  })
  const flakes=Array.from({length:330},()=>[rand(),rand(),rand()**2,rand()*TAU])
  const sparks=[],flares=[]
  let w=0,h=0,ratio=1
  let hideGreeting=false
  function drawPlate(){
    if(!w)return
    paint.fillStyle='#122351';paint.fillRect(0,0,w,h)
    const portrait=w/h<.91
    const img=sources[+portrait]
    if(img.naturalWidth){
      const width=Math.max(w,Math.min(h*img.width/img.height,w*(portrait?1.12:1.25)))
      paint.drawImage(img,(w-width)/2,0,width,h)
    }
    const shade=paint.createLinearGradient(0,h*.79,0,h)
    shade.addColorStop(0,'#10103500');shade.addColorStop(1,'#07144185')
    paint.fillStyle=shade;paint.fillRect(0,h*.79,w,h*.21)
    if(!hideGreeting)greeting(paint,w,h)
  }
  document.fonts.load('40px Vibes').then(drawPlate)
  document.fonts.addEventListener('loadingdone',drawPlate)
  function resize(width,height,dpr){
    w=width;h=height;ratio=dpr
    for(const ctx of [front,back,paint]){
      ctx.canvas.width=Math.floor(w*ratio);ctx.canvas.height=Math.floor(h*ratio)
      ctx.setTransform(ratio,0,0,ratio,0,0)
    }
    drawPlate()
  }
  function pop(x,y,n=95,layer=back,color=palettes[Math.floor(rand()*5)]){
    const radius=Math.min(w,h)*(.14+rand()*.13)
    for(let i=0;i<n;i++){
      const a=TAU*i/n,speed=radius*(.32+rand()*.81)*(layer===front?.56:1)
      sparks.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:0,max:.8+rand(),color:i%3?color:'#fff2c1',layer})
    }
  }
  function fireworks(){
    if(flares.length>8)return
    for(let j=0;j<7;j++){
      const x=(.1+rand()*.21)*(j%2?1:-1)+(j%2?0:1)
      flares.push({x:x*w,y:h*(.11+rand()*.34),t:-.38*j})
    }
  }
  function draw(t,dt,zoom=1,editing=false){
    const hide=editing||(w/h<1.08&&zoom>1.14)
    if(hide!==hideGreeting){hideGreeting=hide;drawPlate()}
    back.drawImage(plate,0,0,w,h);front.clearRect(0,0,w,h)
    effects.behind(back,t,w,h)
    back.save();front.save()
    back.globalCompositeOperation=front.globalCompositeOperation='lighter'
    for(const [u,v,d,a] of flakes){
      const x=u*w+Math.sin(t*.63+a)*19,y=((v*(h+18)+t*(13+44*d))%(h+18))-9
      const ctx=d>.79?front:back,r=.48+d*d*2.47
      if(d>.91)glow(ctx,x,y,5*r,'#c1deff',.25)
      ctx.globalAlpha=(.43+.28*Math.sin(t*1.4+a))*(d>.79?.66:1)
      ctx.fillStyle='#f2f8ff';ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()
      ctx.globalAlpha=1
    }
    const comet=(t+3.8)%8
    if(comet<1.55){
      const u=comet/1.55,x=w*(.87-.55*u),y=h*(.025+.265*u)
      const tail=back.createLinearGradient(x,y,x+w*.106,y-h*.051)
      tail.addColorStop(0,'#ffefc8');tail.addColorStop(1,'#ffedb000')
      back.globalAlpha=Math.sin(u*Math.PI)
      back.strokeStyle=tail;back.lineWidth=1.6
      back.beginPath();back.moveTo(x,y);back.lineTo(x+w*.106,y-h*.051);back.stroke()
      twinkle(back,x,y,6,'#fff7de')
      glow(back,x,y,14,'#ffb447',.8*Math.sin(u*Math.PI))
    }
    for(let j=0;j<21;j++){
      const u=j/21,ang=u*TAU*2.4+t*.52
      const x=w*.5+Math.sin(ang)*(1.92-u*.76)*Math.min(w*.25,h*.165)
      const y=h*(.77-u*.59)+Math.cos(ang)*17
      const r=(.5+.5*Math.sin(t*2+j*45))**2*(j%3?6:12)
      if(r<.5)continue
      glow(back,x,y,r*2.2,'#ffb837',.55);twinkle(back,x,y,r,'#fff3b5')
    }
    for(let j=flares.length-1;j>=0;j--){
      const f=flares[j];f.t+=dt
      if(f.t<0)continue
      if(f.t>=.61){pop(f.x,f.y);flares.splice(j,1);continue}
      const y=f.y+(h*.79-f.y)*(1-f.t/.61)**2
      glow(back,f.x,y,14,'#ffe27a')
      for(let k=0;k<12;k++)glow(back,f.x+rand()*3,y+k*4,3,'#ffdb7a',1-k/12)
    }
    for(let j=sparks.length-1;j>=0;j--){
      const s=sparks[j],ctx=s.layer
      s.life+=dt
      if(s.life>s.max){sparks.splice(j,1);continue}
      const p=s.life/s.max,e=1-Math.exp(-3*s.life)
      const x=s.x+s.vx*e,y=s.y+s.vy*e+69*s.life**2
      ctx.strokeStyle=s.color;ctx.lineWidth=1.75;ctx.globalAlpha=(1-p)**1.26
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-s.vx*(1-e)*.18,y-s.vy*(1-e)*.18-8*s.life);ctx.stroke()
      glow(ctx,x,y,5,s.color,(1-p)*.75)
    }
    back.restore();front.restore()
    effects.front(front,t,w,h)
  }
  function moonHit(x,y){
    const portrait=w/h<.91,img=sources[+portrait]
    if(!img.naturalWidth)return false
    const span=Math.max(w,Math.min(h*img.width/img.height,w*(portrait?1.12:1.25)))
    const cx=w*.5+span*(portrait?.347:.294),cy=h*(portrait?.143:.225)
    return Math.hypot(x-cx,y-cy)<Math.max(26,Math.min(span*.066,h*.067))
  }
  return {resize,draw,fireworks,moonHit,tap:(x,y)=>pop(x,y,38,front,'#ffcf6a')}
}
