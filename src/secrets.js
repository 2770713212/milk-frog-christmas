const $=s=>document.querySelector(s)
const hints={
  snow:['谁在雪地里守着小兔？','雪人跳起了圆舞曲'],
  mail:['有一封信，等你到红色邮筒取。','收到一封雪夜来信'],
  gifts:['糖果拐杖旁，哪个盒子在动？','玩具列车出发了'],
  moon:['天上的弯月，藏着另一种光。','点亮了北极光'],
  wish:['奶蛙手里捧着什么？','奶蛙送你一颗心']
}
const lines=['愿你喜欢的人，刚好也在想你。','愿你这一年的努力，在春天开花。','愿你常有热乎的饭，和说不完的话。','给你留了第一排，一起看雪吧。','明年第一场雪，我还在这里等你。']
const storage='milk-frog-discoveries-v1'
export function discoveries(visiting){
  const seen=new Set()
  if(!visiting)try{for(const k of JSON.parse(localStorage.getItem(storage)))if(Object.hasOwn(hints,k))seen.add(k)}catch{}
  const quest=$('#quest')
  if(visiting)$('#rewardHint').textContent='找齐五个彩蛋，看一场极光烟花。'
  function refresh(){
    $('#questTitle span').textContent=$('#clues span').textContent=seen.size+'/5'
    $('#puzzle').replaceChildren()
    for(const [k,[hint,reveal]] of Object.entries(hints)){
      const li=document.createElement('li')
      li.textContent=seen.has(k)?reveal:hint
      li.classList.toggle('found',seen.has(k));$('#puzzle').append(li)
    }
    if(visiting&&seen.size===5)$('#rewardHint').textContent="五个彩蛋都找到了！"
    if(!visiting&&seen.size===5)$('#rewardHint').textContent='极光冠已解锁！在衣橱的头饰栏可以随时戴上。'
  }
  $('#clues').onclick=()=>quest.showModal()
  $('#explore').onclick=$('#quest .close').onclick=()=>quest.close()
  refresh()
  return {
    get unlocked(){return seen.size===5},
    find(k,closet,notify){
      if(seen.has(k))return
      seen.add(k);refresh()
      if(visiting&&seen.size===5){visiting();return}
      if(!visiting)try{localStorage.setItem(storage,JSON.stringify([...seen]))}catch{}
      if(seen.size===5){
        closet.unlock()
        notify('五个彩蛋集齐了！奶蛙戴上了极光冠')
      }else notify('✦ '+hints[k][1]+'　'+seen.size+'/5')
    }
  }
}
export function surprise(){
  let letter=-23,storm=-23,aurora=-23,wish=-23,entry=0,from=[0,0]
  const flakes=Array.from({length:115},()=>[Math.random(),Math.random(),Math.random()])
  function trigger(key,t,x,y){
    if(key!=='mail')letter=-23
    if(key==='mail'){letter=t;from=[x/innerWidth,y/innerHeight];entry=(entry+1)%lines.length}
    if(key==='moon')aurora=t
    if(key==='snow')storm=t
    if(key==='wish')wish=t
  }
  function behind(ctx,t,w,h){
    const age=t-aurora
    if(age>16)return
    ctx.save();ctx.globalCompositeOperation='lighter'
    const fade=Math.min(1,age/1.6,(16-age)/2)
    // Layer curved, translucent ribbons. Their edges drift at different speeds.
    const tint=ctx.createLinearGradient(0,0,w,0)
    for(const [k,c] of [[0,'#3989ff'],[.21,'#8656ff'],[.47,'#28ebdd'],[.74,'#47ffc4'],[1,'#9d5afd']])tint.addColorStop(k,c)
    ctx.strokeStyle=tint
    for(let j=0;j<58;j++){
      const u=j/57
      ctx.globalAlpha=fade*(.009+.058*(1-u)**3)
      ctx.lineWidth=h*(.015+.084*u)
      ctx.beginPath()
      for(let i=-3;i<96;i++){
        const a=i/92,q=a-.118*u
        const arc=.277+.058*Math.sin(q*10+t*.64)+.017*Math.sin(q*16+t*.95)
        const width=.16+.075*Math.sin(a*16-t*.85)+.015*Math.sin(a*36+t*.6)
        ctx.lineTo(w*a,h*(arc-u*width))
      }
      ctx.stroke()
    }
    ctx.restore()
  }
  function front(ctx,t,w,h){
    const s=t-storm,m=t-letter,q=t-wish
    if(s<4){
      ctx.save();ctx.fillStyle='#f2fcff'
      ctx.globalAlpha=.83*Math.min(1,(4-s)/1.4,s*3)
      for(const [a,b,c] of flakes){
        const x=(a+.126*Math.sin(3*s+7*b))*w,y=(b+s*(.24+c*.32))%1*h
        ctx.beginPath();ctx.arc(x,y,1+c*4,0,6.284);ctx.fill()
      }
      ctx.restore()
    }
    if(q<4.6){
      ctx.save();ctx.globalCompositeOperation='lighter';ctx.shadowBlur=9;ctx.shadowColor='#fc496c'
      for(let i=0;i<100;i++){
        const a=i*.062832,u=Math.min(1,q*.71),r=Math.min(w*.027,h*.022)*(u+.046*Math.sin(7*q))
        const x=w*.5+16*Math.sin(a)**3*r,y=.43*h-(13*Math.cos(a)-5*Math.cos(a*2)-2*Math.cos(3*a)-Math.cos(4*a))*r
        ctx.fillStyle=i%4?'#ff807f':'#fff5d1';ctx.globalAlpha=Math.min(1,4.6-q)*(.6+.38*Math.sin(i+q*4))
        ctx.beginPath();ctx.arc(x,y,1.9+1.14*Math.sin(i+q*5),0,6.284);ctx.fill()
      }
      ctx.restore()
    }
    if(m<6.5){
      const u=1-(1-Math.min(1,m/.93))**3,k=Math.min(1,w/455,h/530)*(.18+.82*u)
      ctx.save();ctx.translate(w*(from[0]*(1-u)+.5*u),h*(from[1]*(1-u)+.435*u)-h*.23*Math.sin(Math.PI*u))
      ctx.scale(k,k);ctx.rotate(-.042+(1-u)*.4);ctx.globalAlpha=Math.min(1,6.5-m)
      ctx.shadowColor='#090e4990';ctx.shadowBlur=27;ctx.shadowOffsetY=13
      ctx.fillStyle='#fff3d6';ctx.beginPath();ctx.roundRect(-195,-93,390,186,13);ctx.fill()
      ctx.shadowColor='transparent'
      ctx.lineWidth=2;ctx.strokeStyle='#e4ba70';ctx.strokeRect(-184,-82,368,164)
      ctx.textAlign='center';ctx.fillStyle='#9e382d';ctx.font='32px Vibes,serif'
      ctx.fillText('Merry Christmas',0,-35)
      ctx.font='bold 17px "Microsoft Yahei",sans-serif';ctx.fillStyle='#563833'
      ctx.fillText(lines[entry],0,10,338)
      ctx.fillStyle='#9e382d';ctx.font='14px "Microsoft Yahei",sans-serif'
      ctx.fillText('✦　来自雪夜里的奶蛙　✦',0,57)
      ctx.restore()
    }
  }
  return {trigger,behind,front}
}
