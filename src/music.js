import {asset} from './assets'
// The recording is loaded on the first button press. Pause preserves the playhead.
export function setupMusic(button,notify){
  const track=new Audio()
  track.preload='none'
  track.src=asset('jingle-bells.mp3')
  track.loop=true
  track.volume=.63
  function sync(){
    const playing=!track.paused
    button.setAttribute('aria-pressed',String(playing))
    button.ariaLabel=button.title=playing?'暂停《铃儿响叮当》':track.currentTime?'继续播放《铃儿响叮当》':'播放《铃儿响叮当》'
  }
  track.addEventListener('playing',sync)
  track.addEventListener('pause',sync)
  button.onclick=async()=>{
    if(!track.paused){track.pause();return}
    try{
      if(track.error)track.load()
      await track.play()
      sync()
    }catch(e){
      if(e.name!=='AbortError')notify('暂时无法播放音乐，请检查网络后重试')
      sync()
    }
  }
  sync()
}
