export function starGame(fx,celebrate){
  const button=document.querySelector('#catchStars')
  const stars=[]
  let running=false,score=0
  function label(){
    button.textContent='接住金星　'+score+' / 5　×'
  }
  function stop(){
    running=false;button.hidden=true
    for(const star of stars)star.remove()
    stars.length=0
  }
  function reset(s,i){
    s.lane=(i+.25+.5*Math.random())/3
    s.progress=-Math.random()*.25
    s.speed=.15+.06*Math.random()
  }
  button.onclick=stop
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&running)stop()})
  document.querySelector('#startStars').onclick=()=>{
    document.querySelector('#quest').close()
    stop();running=true;score=0;label();button.hidden=false
    for(let i=0;i<3;i++){
      const s=document.createElement('button')
      s.className='falling'
      s.ariaLabel='接住星星 '+(i+1)
      s.innerHTML='<svg viewBox="0 0 52 52"><path d="m26 4 7 14 15 2-11 11 3 16-14-8-14 8 3-16L4 20l15-2Z"/><path d="M22 25v3m8-3v3m-6 4q2 2 4 0"/></svg>'
      s.onclick=()=>{
        const b=s.getBoundingClientRect()
        fx.tap(b.x+b.width/2,b.y+b.height/2)
        reset(s,i);score++;label()
        if(score===5){stop();celebrate()}
      }
      reset(s,i);s.progress=.24+i*.16
      document.querySelector('main').append(s);stars.push(s)
    }
  }
  return dt=>{
    if(!running||document.querySelector('dialog[open]'))return
    stars.forEach((s,i)=>{
      s.progress+=s.speed*dt
      if(s.progress>1)reset(s,i)
      const p=s.progress
      s.style.left=(s.lane+.045*Math.sin(10*p+i))*100+'%'
      s.style.top=19+62*p+'%'
      s.style.opacity=Math.max(0,Math.min(1,p*8,(1-p)*9))
      s.style.visibility=p<=0?'hidden':'visible'
    })
  }
}
