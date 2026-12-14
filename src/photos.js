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
  const tex=new T.TextureLoader().load(url,t=>{
    const ar=t.image.width/t.image.height
    t.repeat.set(Math.min(1,1/ar),Math.min(1,ar))
    t.offset.set((1-t.repeat.x)/2,(1-t.repeat.y)/2)
  })
  tex.colorSpace=T.SRGBColorSpace
  const picture=new T.Mesh(new T.PlaneGeometry(.639,.639),new T.MeshBasicMaterial({map:tex}))
  picture.position.set(0,.03,.032);frame.add(picture)
  ball(frame,0xc82e3c,0,.372,.054,.052)
  frame.traverse(o=>o.userData.photo=id)
  return {pivot,frame,angle,tex,picture}
}
export async function setupPhotos(root,focus,notify){
  let db,items=[],active,busy=false
  const album=$('#album'),preview=$('#photo'),choose=$('#choose'),status=$('#status')
  function update(){
    const gallery=$('#gallery')
    gallery.replaceChildren()
    $('#count').textContent=items.length+' / '+size
    for(const {id,url} of items){
      const b=document.createElement('button'),img=new Image()
      img.src=url;img.alt='查看照片 '+(id+1)
      b.append(img);b.onclick=()=>open(id);gallery.append(b)
    }
    choose.disabled=busy||items.length>=size
    choose.textContent=busy?'正在挂照片…':items.length===size?'已挂满，点击照片可取下':'＋　选择照片'
  }
  function open(id){
    $('#remove').textContent='取下照片'
    active=items.find(x=>x.id===id)
    if(!active)return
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
  $('#add').onclick=()=>{status.textContent='';album.showModal()}
  $('#locate').onclick=()=>show(active)
  $('#remove').onclick=async()=>{
    const item=active
    if(db&&item.saved){
      try{await transaction(db,item.id)}catch{$('#remove').textContent='操作失败，请重试';return}
    }
    root.remove(item.pivot)
    item.tex.dispose();item.picture.material.dispose()
    item.frame.children.slice(0,3).forEach(c=>c.geometry.dispose())
    items=items.filter(x=>x!==item);update();preview.close()
    if(album.open)status.textContent='已取下照片'
    else notify('已取下照片')
  }
  choose.onclick=()=>$('#files').click()
  async function add(files){
    if(busy||!files.length)return
    busy=true;update()
    let last,failed=0,unsaved=false
    for(const file of files){
      if(items.length>=size){failed++;continue}
      try{
        if(!/^image\/(png|jpeg|webp|gif|avif)$/.test(file.type))throw Error()
        const url=await resize(file)
        const id=slots.findIndex((_,i)=>!items.some(x=>x.id===i))
        const item={id,url,saved:true}
        try{await transaction(db,id,item)}catch{item.saved=false;unsaved=true}
        last=mount(item)
      }catch{failed++}
    }
    busy=false;update()
    if(last)show(last)
    const msg=failed?failed+' 张未挂上，请检查格式或剩余位置':'照片已挂好，点击照片可放大'
    if(last)notify(unsaved?'浏览器储存不可用，新增照片可能在刷新后丢失':msg)
    else if(album.open)status.textContent=msg
    else notify(msg)
  }
  $('#files').onchange=e=>{add([...e.target.files]);e.target.value=''}
  document.addEventListener('dragover',e=>e.preventDefault())
  document.addEventListener('drop',e=>{e.preventDefault();if(!preview.open)add([...e.dataTransfer.files])})
  busy=true;update()
  try{
    db=await storage()
    const records=await transaction(db)
    for(const item of records)mount(item)
  }catch{notify('照片存储不可用，刷新后可能丢失')}
  busy=false;update()
  return {open,animate(t){for(const item of items)item.frame.rotation.z=.091*(item.id%2?-1:1)+.04*Math.sin(1.8*t+item.id)}}
}
