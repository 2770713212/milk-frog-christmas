import {asset} from './assets'

async function get(path){
  const res=await fetch(asset(path))
  if(!res.ok)throw Error(path)
  return res
}
async function dataUrl(path){
  const blob=await (await get(path)).blob()
  return new Promise((resolve,reject)=>{
    const reader=new FileReader()
    reader.onload=()=>resolve(reader.result)
    reader.onerror=reject
    reader.readAsDataURL(blob)
  })
}
// Assemble only the published template and assets, never the live DOM or local database.
export async function download(url){
  const paths=['frog.svg','GreatVibes.ttf','village.webp','portrait.webp','jingle-bells.mp3',...Array.from({length:6},(_,i)=>'snaps/'+i+'.webp')]
  const html=await (await get('index.html')).text()
  const entry=html.match(/<script [^>]*src="\.\/(assets\/[\w.-]+\.js)"[^>]*><\/script>/)
  const style=html.match(/<link [^>]*href="\.\/(assets\/[\w.-]+\.css)"[^>]*>/)
  if(!entry||!style)throw Error('请在发布版下载')
  const [js,css,three,font,assets]=await Promise.all([
    ...[entry[1],style[1],'three-LICENSE.txt','OFL.txt'].map(async name=>(await get(name)).text()),
    Promise.all(paths.map(async path=>[path,await dataUrl(path)]))
  ])
  const files=Object.fromEntries(assets)
  const inline=css.replace(/url\((?:["']?)\.\.\/([\w.-]+)(?:["']?)\)/g,(_,path)=>'url('+files[path]+')')
  const fragment=new URL(url).hash
  if(!/^#gift=1\.[\w-]+\.[\w-]+$/.test(fragment))throw Error('无效链接')
  const page=html.replaceAll('./frog.svg',files['frog.svg'])
    .replace(style[0],()=>'<style>'+inline+'</style>')
    .replace(entry[0],()=>'<meta name="frog-gift" content="'+fragment+'">'+
      '<script>window.frogFiles='+JSON.stringify(files)+'</script><script type="module">'+
      js.replace(/<\/script/gi,'<\\/script')+'</script>')
    .replace('</body>',()=>'<!-- '+(three+'\n'+font).replaceAll('--','—')+' --></body>')
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([page],{type:'text/html;charset=utf-8'}))
  a.download='奶蛙的圣诞来信.html';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
