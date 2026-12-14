let audio,bus,timer
// A music box arrangement of Jingle Bells, synthesized in the browser.
const notes=[64,64,64,0,64,64,64,0,64,67,60,62,64,0,0,0,65,65,65,65,65,64,64,64,64,62,62,64,62,0,67,0,
64,64,64,0,64,64,64,0,64,67,60,62,64,0,0,0,65,65,65,65,65,64,64,64,67,67,65,62,60,0,0,0]
const bass=[48,48,48,48,53,48,50,43,48,48,48,48,53,48,43,48]
function chime(midi,volume,delay=0){
  const start=audio.currentTime+delay
  for(const [mul,level] of [[1,1],[2,.25],[3.01,.053]]){
    const o=audio.createOscillator(),g=audio.createGain()
    o.frequency.value=440*2**((midi-69)/12)*mul
    g.gain.setValueAtTime(.0001,start)
    g.gain.linearRampToValueAtTime(volume*level,start+.013)
    g.gain.exponentialRampToValueAtTime(.0001,start+1.65/mul)
    o.connect(g).connect(bus);o.start(start);o.stop(start+1.7)
  }
}
export function toggleMusic(){
  if(timer){
    clearInterval(timer);timer=null
    bus.gain.setTargetAtTime(.0001,audio.currentTime,.07)
    return false
  }
  audio??=new AudioContext()
  audio.resume()
  bus=audio.createGain();bus.connect(audio.destination)
  let i=0
  function play(){
    if(notes[i])chime(notes[i]+12,.077)
    if(i%4===0){chime(bass[i/4],.091);chime(bass[i/4]+7,.043,.325)}
    i=(i+1)%notes.length
  }
  play();timer=setInterval(play,295);return true
}
