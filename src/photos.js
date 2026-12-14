import './album.css'
import {asset} from './assets'
import * as T from 'three'
import {group,box,ball,cord} from './shapes'
const $=s=>document.querySelector(s)
const slots=[[0,0],[1,-.63],[1,.63],[0,1.1],[0,-1.1],[1,1.88],[1,-1.88],[0,2.13],[0,-2.13],[1,3.14],[0,3.14],[1,0]]
const size=slots.length
function storage(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('milk-frog-christmas-v1',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('pictures')
    req.onsuccess=()=>resolve(req.result)
    req.onerror=()=>reject(req.error)
  })
}
function transaction(db,key,value){
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('pictures',key==null?'readonly':'readwrite')
    const store=tx.objectStore('pictures')
    const op=key==null?store.getAll():value?store.put(value,key):store.delete(key)
    tx.oncomplete=()=>resolve(op.result)
    tx.onabort=()=>reject(tx.error)
  })
}
async function resize(file){
  const img=await createImageBitmap(file)
  const factor=Math.min(1,1440/Math.max(img.width,img.height))
  const canvas=document.createElement('canvas')
  canvas.width=Math.max(1,img.width*factor);canvas.height=Math.max(1,img.height*factor)
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#fff6ea';ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.drawImage(img,0,0,canvas.width,canvas.height);img.close()
  return canvas.toDataURL('image/jpeg',.9)
}
function ornament(root,{id,url}){
  const [row,angle]=slots[id],pivot=group(root)
  pivot.rotation.y=angle
  const frame=group(pivot,0,row?2.41:1.35,row?2.159:2.545)
  frame.rotation.z=(id%2?-1:1)*.1
  frame.rotation.x=-.15
  cord(frame,0xffcd65,.012,[[-.23,.32,0],[0,.648,-.92],[.23,.32,0]])
  box(frame,0xfff6d9,0,0,0,.72,.79,.056,.023)
  // Keep the entire frame offstage until its bitmap can be sampled.
  pivot.visible=false
  const tex=new T.Texture()
  const img=new Image()
  img.src=url
  const ready=img.decode().then(()=>{
    if(!pivot.parent)return
    const ar=img.naturalWidth/img.naturalHeight
    tex.repeat.set(Math.min(1,1/ar),Math.min(1,ar))
    tex.offset.set((1-tex.repeat.x)/2,(1-tex.repeat.y)/2)
    tex.image=img;tex.needsUpdate=true
    pivot.visible=true
  }).catch(()=>false)
  tex.colorSpace=T.SRGBColorSpace
  const picture=new T.Mesh(new T.PlaneGeometry(.639,.639),new T.MeshBasicMaterial({map:tex}))
  picture.position.set(0,.03,.032);frame.add(picture)
  ball(frame,0xc82e3c,0,.372,.054,.052)
  frame.traverse(o=>o.userData.photo=id)
  return {pivot,frame,angle,tex,picture,ready}
}
export async function setupPhotos(root,focus,notify,shared){
  let db,items=[],active,busy=false
  const album=$('#album'),preview=$('#photo'),choose=$('#choose'),status=$('#status')
  const pending=[],snapshots=['拆到一只蛙','和橘猫自拍','可可加奶盖','雪橇超速了','鹿角缠灯串','泡个橘子汤']
  const sampleButtons=[],hang=$('#hang'),all=$('#allSnaps')
  const room=()=>size-items.length-pending.length
  const selected=i=>pending.some(x=>x.sample===i)
  function thumb(src,alt,onClick){
    const b=document.createElement('button'),img=new Image()
    img.alt=alt;img.src=src;b.title=alt
    b.append(img);b.onclick=onClick;return b
  }
  function toggleSample(i){
    if(busy)return
    const index=pending.findIndex(x=>x.sample===i)
    if(index>=0)pending.splice(index,1)
    else if(room()>0)pending.push({url:sampleButtons[i].querySelector('img').src,sample:i})
    else return
    status.textContent='';update()
  }
  snapshots.forEach((title,i)=>{
    const btn=thumb(asset('snaps/'+i+'.webp'),title,()=>toggleSample(i))
    btn.querySelector('img').fetchPriority='low'
    sampleButtons.push(btn);$('#snapshots').append(btn)
  })
  all.onclick=()=>{
    const available=sampleButtons.map((b,i)=>i).filter(i=>!selected(i))
    if(available.length&&room()>0)available.slice(0,room()).forEach(toggleSample)
    else snapshots.forEach((_,i)=>{if(selected(i))toggleSample(i)})
  }
  $('#clearQueue').onclick=()=>{pending.length=0;status.textContent='';update()}
  function update(){
    const gallery=$('#gallery'),staged=$('#pending')
    gallery.replaceChildren();staged.replaceChildren()
    $('#count').textContent=items.length+' / '+size+' 已挂'
    for(const {id,url} of items){
      const b=thumb(url,'查看照片 '+(id+1),()=>open(id))
      b.disabled=busy;gallery.append(b)
    }
    $('#queue').hidden=!pending.length
    $('#queueCount').textContent=pending.length
    pending.forEach((item,i)=>{
      const b=thumb(item.url,'移出待选 '+(i+1),()=>{pending.splice(i,1);status.textContent='';update()})
      b.disabled=busy;staged.append(b)
    })
    sampleButtons.forEach((b,i)=>{
      b.setAttribute('aria-pressed',selected(i))
      b.disabled=busy||(!selected(i)&&room()===0)
    })
    const hasSample=pending.some(x=>x.sample!=null)
    all.disabled=busy||(!hasSample&&!room())
    all.textContent=hasSample&&(!room()||snapshots.every((_,i)=>selected(i)))?'取消选择':room()<6?'选满余位':'全部选中'
    $('#clearQueue').disabled=busy
    choose.disabled=busy||room()===0
    choose.querySelector('span').textContent=room()===0?'位置已满':pending.length?'继续添加 · 还可选 '+room()+' 张':'批量选择照片 · 可多选或拖入'
    hang.disabled=busy||pending.length===0
    hang.textContent=busy?'处理中…':pending.length?'挂上这 '+pending.length+' 张照片':items.length===size?'已挂满，点击上方照片可取下':'选好后一起挂上'
  }
  function open(id){
    $('#remove').textContent='取下照片'
    active=items.find(x=>x.id===id)
    if(!active||busy)return
    $('#photo img').src=active.url
    preview.showModal()
  }
  function show(item){
    preview.close();album.close();focus(item.angle)
  }
  function mount(item){
    const entry={...item,...ornament(root,item)}
    items.push(entry);return entry
  }
  for(const d of [album,preview]){
    d.querySelector('.close').onclick=()=>d.close()
    d.onclick=e=>{const b=d.getBoundingClientRect();if(e.target===d&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))d.close()}
  }
  $('#add').onclick=()=>{status.textContent='';album.showModal();$('.albumBody').scrollTop=0}
  $('#locate').onclick=()=>show(active)
  $('#remove').onclick=async()=>{
    if(shared||busy)return
    const item=active
    if(db&&item.saved){
      busy=true
      try{await transaction(db,item.id)}catch{$('#remove').textContent='操作失败，请重试';return}
      finally{busy=false}
    }
    root.remove(item.pivot)
    item.tex.dispose();item.picture.material.dispose()
    item.frame.children.slice(0,3).forEach(c=>c.geometry.dispose())
    items=items.filter(x=>x!==item);update();preview.close()
    active=null;$('#photo img').removeAttribute('src')
    if(album.open)status.textContent='已取下照片'
    else notify('已取下照片')
  }
  choose.onclick=()=>$('#files').click()
  async function stage(files){
    if(shared||busy||!files.length)return
    if(!album.open)album.showModal()
    busy=true;update()
    let invalid=0,overflow=0,index=0
    for(const file of files){
      if(!room()){overflow++;continue}
      status.textContent='正在读取 '+(++index)+' / '+files.length
      try{
        if(!/^image\/(png|jpeg|webp|gif|avif)$/.test(file.type))throw Error()
        pending.push({url:await resize(file)})
      }catch{invalid++}
    }
    busy=false;update()
    status.textContent=[invalid?invalid+' 张图片无法读取':'',overflow?overflow+' 张超出 12 个挂位':''].filter(Boolean).join('，')
    $('.albumBody').scrollTop=0
  }
  hang.onclick=async()=>{
    if(busy||!pending.length)return
    busy=true;update()
    let last,unsaved=0,failed=0
    for(const entry of pending){
      const id=slots.findIndex((_,i)=>!items.some(x=>x.id===i))
      let url=entry.url
      if(entry.sample!=null){
        const sample=sampleButtons[entry.sample].querySelector('img')
        try{
          await sample.decode()
          const c=document.createElement('canvas')
          c.width=sample.naturalWidth;c.height=sample.naturalHeight
          c.getContext('2d').drawImage(sample,0,0)
          url=c.toDataURL('image/jpeg',.95)
        }catch{failed++;continue}
      }
      const item={id,url,sample:entry.sample,saved:true}
      try{await transaction(db,id,item)}catch{item.saved=false;unsaved++}
      last=mount(item)
    }
    const total=pending.length-failed
    if(!last){
      status.textContent='趣味照加载失败，请检查网络后重试'
      busy=false;update();return
    }
    await Promise.all(items.map(x=>x.ready))
    pending.length=0;busy=false;update()
    show(last)
    if(failed){notify('已挂上 '+total+' 张，另有 '+failed+' 张未加载成功');return}
    notify(unsaved?unsaved+' 张仅在当前页面可见，刷新会丢失':'已挂上 '+total+' 张照片 · 点击照片可放大')
  }
  $('#files').onchange=e=>{stage([...e.target.files]);e.target.value=''}
  document.addEventListener('dragover',e=>e.preventDefault())
  document.addEventListener('drop',e=>{e.preventDefault();if(!$('dialog[open]:not(#album)'))stage([...e.dataTransfer.files])})
  busy=true;update()
  try{
    if(!shared)db=await storage()
    const records=shared??await transaction(db)
    for(const item of records)mount(item)
    await Promise.all(items.map(x=>x.ready))
  }catch{notify('照片存储不可用，刷新后可能丢失')}
  busy=false;update()
  if(shared){
    $('#remove').hidden=true
    $('#add').hidden=!items.length
    $('#add').lastChild.textContent='看照片'
    $('#albumTitle').firstChild.textContent='树上的照片 '
    for(const el of album.querySelectorAll('#choose,.albumLabel,#snapshots,.albumFoot'))el.hidden=true
    album.classList.add('visiting')
    if(items.some(x=>!x.pivot.visible))status.textContent='有照片未能加载，请刷新重试'
  }
  return {open,snapshot:()=>items.map(({id,url,sample})=>({id,url,sample})),ready:()=>Promise.all(items.map(x=>x.ready)),animate(t){for(const item of items)item.frame.rotation.z=.091*(item.id%2?-1:1)+.04*Math.sin(1.8*t+item.id)}}
}
