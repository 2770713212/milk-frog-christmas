import {download} from './offline'
import {home,makeGift} from './gift'
import './share.css'

const $=s=>document.querySelector(s)
const wishes=[
  '愿你推开窗就能看见雪，转过身就能遇见想念的人。圣诞快乐！',
  '今年的圣诞树有点特别。每翻到一张照片，就又和你过了一遍好日子。',
  '给你留了靠窗的位置、最甜的那颗糖，还有一整晚的雪。',
  '我把想说的话挂满了这棵树。慢慢转，别漏掉背面的小惊喜。',
  '奶蛙说，今晚不用许很大的愿。睡个好觉，醒来有好消息就行。'
]
export function setupSharing(gift,closet,albumReady,celebrate){
  const post=$('#post'),letter=$('#letter'),share=$('#share')
  const feedback=$('#feedback'),field=$('#giftUrl'),message=$('#message')
  const tell=s=>feedback.textContent=s
  if(gift){
    share.querySelector('span').textContent='读祝福'
    $('#mine').hidden=false
    $('#mine').onclick=()=>location.assign(home)
    $('#recipient').textContent='致 '+(gift.to||'最特别的你')
    $('#greeting').textContent=gift.message
    $('#signature').textContent='—— '+(gift.from||'奶蛙')
    $('#unwrap').onclick=()=>{letter.close();celebrate()}
    $('#letter .close').onclick=()=>letter.close()
    share.onclick=()=>letter.showModal()
    share.click()
    return
  }
  const form=$('#compose'),make=$('#make')
  let index=0,photos=[]
  $('#post .close').onclick=()=>post.close()
  let job=0
  const edit=()=>{
    job++
    $('#postTitle').textContent='寄出圣诞树'
    form.hidden=false;$('#result').hidden=true
    tell('');field.value=''
  }
  message.oninput=()=>{$('#length').textContent=message.value.length+' / 240'}
  message.oninput()
  $('#inspire').onclick=()=>{
    index=(index+1)%wishes.length
    message.value=wishes[index];message.oninput()
  }
  share.onclick=async()=>{
    edit()
    post.showModal()
    make.disabled=true
    const album=await albumReady
    photos=album.snapshot()
    const strip=$('#strip')
    strip.replaceChildren()
    for(const photo of photos){
      const img=new Image()
      img.src=photo.url;img.alt='照片 '+(photo.id+1)
      strip.append(img)
    }
    $('#privacy').textContent='将分享当前装扮'+(photos.length?'和 '+photos.length+' 张照片':'')+'。内容保存在链接里，拿到完整链接的人都能查看。'
    make.disabled=false
  }
  form.onsubmit=async e=>{
    e.preventDefault()
    if(!message.value.trim()){tell('写下一句祝福吧');message.focus();return}
    const current=++job
    make.disabled=true;tell('正在打包圣诞树…')
    try{
      const url=await makeGift({photos,outfit:closet.snapshot(),to:$('#dear').value.trim(),message:message.value.trim(),from:$('#sender').value.trim()})
      if(current!==job)return
      field.value=url
      const long=url.length>2000
      $('#delivery').textContent=long?'链接约 '+url.length.toLocaleString('zh-CN')+' 个字符，聊天软件可能发不完整。建议发送离线贺卡文件，下载后用浏览器打开。':'把链接发给朋友，打开就能看到这棵树和你的祝福。'
      const primary=$(long?'#cardDownload':'#copy'),secondary=$(long?'#copy':'#cardDownload')
      primary.className='gold';secondary.className=''
      field.after(primary);$('#previewGift').after(secondary)
      $('#postTitle').textContent='圣诞树打包好了'
      form.hidden=true;$('#result').hidden=false
      post.scrollTop=0;tell('')
    }catch{tell('生成失败，请使用新版浏览器打开 HTTPS 网站后重试。')}
    finally{make.disabled=false}
  }
  $('#copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(field.value);tell('已复制完整链接')}
    catch{field.focus();field.select();tell('链接已选中，请手动复制')}
  }
  $('#previewGift').onclick=()=>window.open(field.value,'_blank','noopener,noreferrer')
  $('#cardDownload').onclick=async e=>{
    const button=e.currentTarget,current=job
    button.disabled=true;tell('正在装入音乐和雪景…')
    try{await download(field.value);if(current===job)tell('下载后可用浏览器离线打开，也可在「送祝福」中导入。')}
    catch{tell('请检查网络，刷新后重新生成贺卡。')}
    finally{button.disabled=false}
  }
  $('#rewrite').onclick=edit
  $('#importCard').onclick=()=>$('#cardFile').click()
  $('#cardFile').onchange=async e=>{
    const file=e.target.files[0];e.target.value=''
    if(!file)return
    // Extract only a local snapshot. Never execute imported markup or follow an external URL.
    const hash=file.size<8500000&&(await file.text()).match(/name="frog-gift" content="(#gift=1\.[\w-]+\.[\w-]+)"/)?.[1]
    if(hash)location.assign(home+hash)
    else tell('请选择从这里下载的互动贺卡 HTML 文件')
  }
}
export function brokenGift(){
  $('#postTitle').textContent='这封信没能拆开'
  $('#compose').hidden=true
  $('#feedback').textContent='链接可能不完整。请让朋友重新复制完整链接，或发送互动贺卡文件。'
  $('#post .close').hidden=true
  const back=document.createElement('button')
  back.className='gold';back.textContent='打开我的圣诞树'
  back.onclick=()=>location.replace(home)
  $('#post').append(back)
  $('#post').oncancel=e=>e.preventDefault()
  $('#post').showModal()
}
