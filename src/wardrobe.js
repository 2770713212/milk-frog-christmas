import * as T from 'three'
import {catalogue,sets,charmNames} from './trinkets'
import './wardrobe.css'

const palettes=[
  [0x05734d,0x048055,0x119258,0x32a965,0xe32941],
  [0xbb3164,0xea5684,0xf484ad,0xffaec7,0xc91047],
  [0x2863bb,0x398dce,0x5dc4e1,0xaceaf4,0x2351a6],
  [0x315935,0x527538,0x719d44,0x9abb5c,0xb94715],
  [0x412285,0x6634b6,0x9853d9,0xb07eee,0x622397]
]
const lamps=[[0xffa322,0xff6913],[0xff477d,0xffed8f,0xff76ad],[0x46eaff,0x398aff,0x94caff],[0xff4327,0xffd533,0x09ec92],[0x9a5bff,0x34ffdf,0xff61d0,0xffce66,0x77abff]]
const labels={
  theme:['套装','圣诞夜','糖果屋','冰雪国','小森林','星河梦'],
  head:['头饰','圣诞帽','兔耳','冰雪冠','鹿角','金星','极光冠'],
  skirt:['树裙','青松','莓果','霜蓝','苔绿','暮紫'],
  charm:['挂件','铃铛','甜点','冰晶','森林','星月'],
  light:['灯串','暖金','蜜桃','冰川','彩灯','流光'],
  hand:['手持','星星','爱心','雪景球','礼盒','月亮']
}
const $=s=>document.querySelector(s),keys=['head','skirt','charm','light','hand']
const storageKey='milk-frog-outfit-v2'
const hex=n=>'#'+n.toString(16).padStart(6,'0')
const preset=i=>({head:i,skirt:i,charm:i,light:i,hand:i,edits:{}})
function read(unlocked){
  const data=preset(0)
  try{
    const obj=JSON.parse(localStorage.getItem(storageKey))
    for(const k of keys)if(Number.isInteger(obj[k])&&obj[k]>=0&&obj[k]<(k==='head'&&unlocked?6:5))data[k]=obj[k]
    for(const [key,v] of Object.entries(obj.edits))if(Number.isInteger(v)&&charmNames[v])data.edits[key]=v
  }catch{}
  return data
}
// Render thumbnails with the same material, bevel and lighting as the ornament.
function previewRenderer(renderer){
  const stage=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,20)
  const key=new T.DirectionalLight(0xffeacc,2.2);key.position.set(-4,5,4)
  stage.add(key,new T.HemisphereLight(0xffffff,0xb3c7fc,1.92))
  camera.position.set(0,.1,5);camera.lookAt(0,0,0)
  const size=112,dim=size/renderer.getPixelRatio()
  return original=>{
    const o=original.clone()
    stage.add(o);o.position.set(0,0,0)
    const bb=new T.Box3()
    o.updateMatrixWorld()
    o.traverse(m=>{if(m.isMesh)bb.expandByObject(m)})
    const extent=bb.getSize(new T.Vector3())
    const k=1.83/Math.max(extent.x,extent.y)
    o.position.copy(bb.getCenter(new T.Vector3())).multiplyScalar(-k)
    o.scale.multiplyScalar(k)
    const c=document.createElement('canvas');c.width=c.height=size
    renderer.setViewport(0,0,dim,dim);renderer.render(stage,camera)
    c.getContext('2d').drawImage(renderer.domElement,0,renderer.domElement.height-size,size,size,0,0,size,size)
    stage.remove(o)
    renderer.setViewport(0,0,innerWidth,innerHeight)
    const img=new Image();img.alt='';img.src=c.toDataURL()
    return img
  }
}
export function wardrobe(model,renderer,unlocked,notify,change,shared){
  const {top,heart,hooks,lights,scarfColor,dress}=model
  const stock=catalogue()
  const panel=$('#wardrobe'),trigger=$('#dress')
  let state=shared??read(unlocked),ready=false
  const options=[],white=new T.Color(0xffffff)
  const charmAt=i=>state.edits[i]??sets[state.charm][(i+Math.floor(i/12))%4]
  function mount(slot,type,id){
    if(slot.userData.model===id)return
    slot.clear();slot.add(stock[type][id].clone());slot.userData.model=id
  }
  function apply(save=true){
    const colors=palettes[state.skirt]
    dress(state.skirt,colors)
    scarfColor.color.setHex(colors[4])
    mount(top,'head',state.head);mount(heart,'hand',state.hand)
    hooks.forEach((hook,i)=>mount(hook,'charm',charmAt(i)))
    const group=keys.every(k=>state[k]===state.head)&&!Object.keys(state.edits).length?state.head:-1
    for(const {button,kind,i} of options)button.setAttribute('aria-pressed',(kind==='theme'?group:state[kind])===i)
    if(save&&!shared){
      try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{notify('浏览器未能保存装扮，当前预览仍然有效')}
      change()
    }
  }
  function choose(kind,i){
    if(kind==='theme')state=preset(i)
    else{
      state[kind]=i
      if(kind==='charm')state.edits={}
    }
    apply()
  }
  function fill(){
    if(ready)return
    ready=true
    const preview=previewRenderer(renderer)
    const thumbs={head:stock.head.map(preview),hand:stock.hand.map(preview),charm:[1,4,6,8,11].map(n=>preview(stock.charm[n]))}
    for(const [kind,[name,...names]] of Object.entries(labels)){
      const row=document.createElement('div'),tab=document.createElement('button')
      row.className='optionRow';row.dataset.kind=kind
      const title=document.createElement('b');title.textContent=name;row.append(title)
      tab.textContent=name;tab.dataset.tab=kind
      tab.onclick=()=>{
        for(const r of panel.querySelectorAll('.optionRow'))r.classList.toggle('selected',r===row)
        for(const t of panel.querySelectorAll('[data-tab]'))t.setAttribute('aria-pressed',t===tab)
      }
      $('#tabs').append(tab)
      names.forEach((name,i)=>{
        const button=document.createElement('button')
        button.className='option';button.dataset.value=i
        button.onclick=()=>choose(kind,i)
        const pic=document.createElement('i')
        if(kind==='theme'){
          pic.className='sample'
          pic.style.setProperty('--swatch',hex(palettes[i][2]))
          pic.append(thumbs.head[i].cloneNode())
        }else if(kind==='skirt'){
          pic.style.background='linear-gradient(145deg,'+hex(palettes[i][3])+','+hex(palettes[i][0])+')'
          pic.className='swatch'
        }else if(kind==='light'){
          pic.className='bulbs'
          for(let n=0;n<3;n++){
            const dot=document.createElement('em')
            dot.style.color=hex(lamps[i][n%lamps[i].length]);pic.append(dot)
          }
        }else pic.append(thumbs[kind][i])
        if(kind==='head'&&i===5){button.id='reward';button.hidden=!unlocked}
        button.append(pic,name);row.append(button);options.push({button,i,kind})
      })
      $('#rows').append(row)
      if(kind==='theme')tab.click()
    }
    apply(false)
  }
  function toggle(on){
    if(on)fill()
    panel.hidden=!on;trigger.setAttribute('aria-expanded',on)
    document.body.classList.toggle('dressing',on)
    if(on)$('#shuffle').focus({preventScroll:true})
    else trigger.focus({preventScroll:true})
  }
  trigger.hidden=!!shared
  trigger.onclick=()=>{if(!shared)toggle(panel.hidden)}
  $('#finish').onclick=()=>toggle(false)
  $('#shuffle').onclick=()=>{
    state=preset(0)
    for(const k of keys)state[k]=Math.floor(Math.random()*(k==='head'&&unlocked?6:5))
    apply()
  }
  $('#resetLook').onclick=()=>{state=preset(0);apply()}
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden&&!$('dialog[open]'))toggle(false)})
  apply(false)
  return {
    snapshot:()=>structuredClone(state),
    cycle(i){
      if(shared)return
      state.edits[i]=(charmAt(i)+1)%stock.charm.length
      apply();notify('换上了'+charmNames[charmAt(i)]+' · 再点换下一件')
    },
    unlock(){
      if(shared)return
      unlocked=true
      if(ready)$('#reward').hidden=false
      choose('head',5)
    },
    animate(time,rotation){
      const colors=lamps[state.light]
      lights.forEach((l,i)=>{
        const depth=Math.cos(l.userData.angle+rotation)
        l.visible=depth>-.2
        const j=state.light===4?Math.floor(time*3):0
        const shade=colors[(i+j)%colors.length]
        if(l.userData.color!==shade){
          l.material.color.setHex(shade)
          l.userData.led.color.setHex(shade).lerp(white,.49)
          l.userData.color=shade
        }
        const phase=state.light===4?i*.62-time*5:time*3+i*2.28
        l.material.opacity=T.MathUtils.smoothstep(depth,-.2,.45)*(.76+.4*Math.sin(phase))
      })
      hooks.forEach((h,i)=>h.children[0].rotation.z=.09*Math.sin(i*2+time*2.1))
    }
  }
}
