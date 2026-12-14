import {asset,offline} from './assets'
import {charmNames} from './trinkets'

const encoder=new TextEncoder()
const maxBytes=560000
const keys=['head','skirt','charm','light','hand']
const check=ok=>{if(!ok)throw Error('贺卡数据不完整')}
function base64(bytes){
  let s=''
  for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192))
  return btoa(s).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
function bytes(s){
  check(/^[A-Za-z0-9_-]+$/.test(s))
  const a=Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
  check(base64(a)===s)
  return a
}
async function thumbnail(url,budget){
  const img=new Image()
  img.src=url;await img.decode()
  const c=document.createElement('canvas')
  for(let scale=Math.min(1,640/Math.max(img.width,img.height));scale>.02;scale*=.74){
    c.width=Math.max(1,Math.round(img.width*scale))
    c.height=Math.max(1,Math.round(img.height*scale))
    const ctx=c.getContext('2d')
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(img,0,0,c.width,c.height)
    const blob=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.78))
    if(blob&&blob.size<=budget)return blob
  }
  throw Error('照片压缩失败')
}
// Keep binary photo data out of JSON. Built-in photos travel as catalogue IDs.
async function pack({outfit,photos,message,from,to}){
  const blobs=[],slots=[]
  const budget=Math.min(80000,Math.floor(530000/Math.max(1,photos.filter(p=>p.sample==null).length)))
  for(const {id,sample,url} of photos){
    if(sample!=null)slots.push([id,sample])
    else{
      const blob=await thumbnail(url,budget)
      blobs.push(blob);slots.push([id,-1,blob.size])
    }
  }
  const meta=encoder.encode(JSON.stringify([to,message,from,keys.map(k=>outfit[k]),outfit.edits,slots]))
  return new Uint8Array(await new Blob([new Uint8Array([meta.length>>8,meta.length&255]),meta,...blobs]).arrayBuffer())
}
// Only accept bounded JPEGs made by the sender's canvas.
function checkJpeg(data){
  const view=new DataView(data.buffer,data.byteOffset,data.length)
  check(view.getUint16(0)===0xffd8)
  let p=2
  while(p+9<data.length){
    check(data[p]===255)
    const marker=data[p+1],size=view.getUint16(p+2)
    check(size>=2&&marker!==0xda)
    if(marker===0xc0||marker===0xc2){
      for(const off of [5,7])check(view.getUint16(p+off)>0&&view.getUint16(p+off)<=640)
      return
    }
    p+=size+2
  }
  check(false)
}
function unpack(data){
  const end=2+data[0]*256+data[1]
  check(end<=data.length&&end<=6000)
  const [to,message,from,look,edits,slots]=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(data.subarray(2,end)))
  for(const [value,max] of [[to,24],[from,24],[message,240]])check(typeof value==='string'&&value.length<=max)
  const outfit={edits:{}}
  const within=(n,max)=>Number.isInteger(n)&&n>=0&&n<max
  check(Array.isArray(look)&&look.length===keys.length)
  keys.forEach((key,i)=>{
    check(within(look[i],i===0?6:5))
    outfit[key]=look[i]
  })
  for(const [k,v] of Object.entries(edits)){
    check(String(+k)===k&&within(+k,32)&&within(v,charmNames.length))
    outfit.edits[k]=v
  }
  check(Array.isArray(slots)&&slots.length<=12)
  let offset=end
  const seen=new Set()
  const photos=slots.map(([id,sample,size])=>{
    check(within(id,12)&&!seen.has(id))
    seen.add(id)
    if(within(sample,6))return {id,sample,url:asset('snaps/'+sample+'.webp')}
    check(sample===-1&&within(size,80001)&&offset+size<=data.length)
    const jpeg=data.slice(offset,offset+size)
    checkJpeg(jpeg)
    offset+=size
    return {id,url:URL.createObjectURL(new Blob([jpeg],{type:'image/jpeg'}))}
  })
  check(offset===data.length)
  return {to,message,from,outfit,photos}
}
export const home=offline?'https://2770713212.github.io/milk-frog-christmas/':location.origin+location.pathname
export async function makeGift(info){
  const data=await pack(info)
  const raw=crypto.getRandomValues(new Uint8Array(32))
  const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt'])
  const iv=crypto.getRandomValues(new Uint8Array(12))
  const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,data)
  const sealed=new Uint8Array(12+ciphertext.byteLength)
  sealed.set(iv);sealed.set(new Uint8Array(ciphertext),12)
  check(sealed.length<=maxBytes)
  return home+'#gift=1.'+base64(raw)+'.'+base64(sealed)
}
export async function readGift(){
  const hash=offline||location.hash
  if(!hash.startsWith('#gift'))return null
  check(hash.length<760000)
  const parts=hash.slice(6).split('.')
  check(parts.length===3&&parts[0]==='1'&&parts[1].length===43)
  const sealed=bytes(parts[2])
  check(sealed.length<=maxBytes)
  const key=await crypto.subtle.importKey('raw',bytes(parts[1]),'AES-GCM',false,['decrypt'])
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:sealed.slice(0,12)},key,sealed.subarray(12))
  return unpack(new Uint8Array(plain))
}
