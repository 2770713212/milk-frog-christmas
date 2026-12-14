"""Render the instrumental arrangement with Python 3, NumPy and FFmpeg."""
from pathlib import Path
from functools import lru_cache
import subprocess
import numpy as np

RATE = 44100
BEAT = 60 / 108
BAR = BEAT * 2
TAU = 2 * np.pi
rng = np.random.default_rng(2512)
# Each printed measure has four eighth-note slots. Dashes sustain the preceding note.
intro = 'C-EG c-GE F-AD G---'
verse = ('gEDC g--g gEDC a--a aFED b--b GGFD E--- '
         'gEDC g--g gEDC a--a aFED GGGG AGFD C--G')
chorus = ('EEE- EEE- EGCD E--- FFFF FEEE EDDE D-G- '
          'EEE- EEE- EGCD E--- FFFF FEEE GGFD C---')
bridge = 'c-Ge c-aG F-DA G---'
coda = 'EGCE AGFD C-GE c---'
notes = dict(zip('gabcCDEFGABe', [55,57,59,72,60,62,64,65,67,69,71,76]))
harmonies = {
    'C': [36,48,55,60,64], 'F': [41,48,53,57,60],
    'G': [43,50,53,59,62], 'D': [38,45,53,57,62],
    'A': [45,48,52,57,60], 'E': [40,47,52,55,59],
    'S': [43,50,55,60,64], 'B': [35,47,53,55,62]
}
sections = [
    ('intro',intro,'CAFG',0), ('verse',verse,'CCCFDGGCCCCFDGGC',0),
    ('chorus',chorus,'CCCCFCGGCCCCFCGC',0), ('bridge',bridge,'CAFG',0),
    ('verse',verse,'CECFDGBCCECFDGGC',2), ('chorus',chorus,'CCSAFCGGCCSAFCGC',2),
    ('coda',coda,'CGCC',2)
]
bars = sum(len(chords) for _,_,chords,_ in sections)
track = np.zeros((int((bars * BAR + 3) * RATE),2),dtype='float32')

@lru_cache(None)
def sound(kind, midi, duration):
    length = duration + {'celesta':1.76,'harp':1.14,'bass':.41,'pad':.58,'flute':.18,'bells':.1}[kind]
    t = np.arange(round(length*RATE),dtype='float32') / RATE
    w = TAU*440*2**((midi-69)/12)*t
    gate = np.maximum(0,t-duration)
    if kind == 'celesta':
        y = (np.sin(w+.48*np.exp(-33*t)*np.sin(3*w))*np.exp(-2.85*t)
             + .32*np.sin(2.004*w)*np.exp(-4.3*t)
             + .27*np.sin(3.011*w)*np.exp(-7.4*t)
             + .17*np.sin(5.421*w)*np.exp(-14*t)
             + .063*np.sin(6.81*w)*np.exp(-21*t))
        y *= (1-np.exp(-440*t))*np.exp(-1.4*gate)
    elif kind == 'harp':
        y = (np.sin(w)+.39*np.sin(2.001*w+.44)*np.exp(-3*t)
             +.21*np.sin(3.008*w)*np.exp(-8*t)+.1*np.sin(4*w)*np.exp(-7*t))
        y *= (1-np.exp(-230*t))*np.exp(-3.35*t-2*gate)
    elif kind == 'bass':
        y = (np.sin(w)+.43*np.sin(2*w)+.18*np.sin(3*w)+.065*np.sin(4*w))
        y *= (1-np.exp(-87*t))*np.exp(-2*t-10*gate)
    elif kind == 'pad':
        y = np.zeros_like(t)
        for ratio in (.997,1.001,1.004):
            phase = w*ratio+.043*np.sin(32*t+ratio*321)+rng.uniform(0,TAU)
            y += (.35*np.sin(phase)+.115*np.sin(phase*2)+.052*np.sin(phase*3))
        y *= (1-np.exp(-7*t))*np.exp(-9*gate)
    elif kind == 'flute':
        w += .104*np.sin(31*t)*(1-np.exp(-8*t))
        y = np.sin(w)+.18*np.sin(2*w)+.13*np.sin(3*w)+.035*np.sin(4*w)
        y *= (1-np.exp(-52*t))*np.exp(-.6*t-27*gate)
    else:
        y = np.zeros_like(t)
        for freq in [3200,4240,5390,6550,7820,9180]:
            y += .24*np.sin(TAU*freq*(1+.004*midi)*t+rng.uniform(0,TAU))
        y += .085*rng.standard_normal(len(t))
        y *= (1-np.exp(-550*t))*np.exp(-18*t)
    y[-240:] *= np.linspace(1,0,240)
    return y

def play(at,kind,note,volume,duration=.31,pan=0):
    y = sound(kind,note,round(duration,3))
    start = int(at*RATE)
    out = track[start:start+len(y)]
    gain = volume*rng.uniform(.94,1.04)
    for ch,side in enumerate((-1,1)):
        out[:,ch] += y[:len(out)] * (gain*np.sqrt((1+pan*side)*.5))

cursor = 0
for section, melody, chords, shift in sections:
    assert len(melody.split()) == len(chords)
    for j,(bar,chord) in enumerate(zip(melody.split(),chords)):
        assert len(bar)==4
        start = cursor*BAR
        bass,*tones = [m+shift for m in harmonies[chord]]
        full = section=='chorus'
        soft = section in ('intro','bridge','coda')
        for i,key in enumerate(bar):
            if key=='-':
                continue
            when = start + i*BEAT/2 + (.008 if i%2 else 0)
            length = 1
            while i+length<4 and bar[i+length]=='-':
                length += 1
            midi = notes[key]+shift
            play(when,'celesta',midi+12,.25 if not shift or full else .17,BEAT*.5*length,-.09)
            if not soft:
                play(when+.012,'flute',midi+12 if shift and not full else midi,
                     .165 if shift else .119,BEAT*(.47*length)-.031,.11)
                if full and i==0:
                    play(when,'harp',midi,.12,.46,-.33)
            if soft and i==0:
                play(when,'celesta',midi,.14,.7,.2)
        if section!='intro' or j>1:
            play(start,'bass',bass,.208,.54,-.07)
        if full:
            play(start+BEAT,'bass',bass+7,.113,.37,.06)
        for i,note in enumerate(tones[1:]):
            if section!='intro':
                play(start+.008*i,'pad',note,.055 if full else .041,BAR*.98,(-.56,.19,.58)[i])
            if full:
                for off in (.5,1.5):
                    play(start+BEAT*off+i*.009,'harp',note,.052,.23,(-.68,.52,.4)[i])
        pattern = [0,2,3,1] if not shift else [1,3,2,3]
        for i,k in enumerate(pattern):
            if section=='coda' and j==3 and i: break
            play(start+BEAT*.5*i+.013,'harp',tones[k],.094,.42,(-.58,.46)[i%2])
        if full or (not soft and j>3):
            for i in (0,1):
                play(start+i*BEAT,'bells',(j+i)%6,.051 if full else .028,.21,.65-i)
                if full:
                    play(start+i*BEAT+.044,'bells',i+1,.026,.21,-.32)
                    play(start+i*BEAT+.5*BEAT,'bells',i,.021,.21,.41)
        if section in ('bridge','intro') and j==3:
            for i,m in enumerate([55,59,62,65,67,71,74,77]):
                play(start+i*BAR/8,'harp',m,.103,.43,-.45+i*.12)
        cursor += 1
for i,n in enumerate([50,57,62,66,69,74,78,81,86]):
    play((bars-1)*BAR+.052*i,'celesta',n,.074,.8,-.63+i*.15)

# Stereo early reflections followed by a diffuse tail. Keep the loop seam at silence.
dry = track.copy()
for i in range(29):
    t = rng.uniform(.03,.95)
    delay = round(t*RATE)
    src = dry if i%2==0 else dry[:,::-1]
    track[delay:] += src[:-delay]*(.061*np.exp(-3.4*t)*(-1 if i%3==0 else 1))
track /= np.max(np.abs(track))
track = np.tanh(track*1.32)*.915
target = Path(__file__).resolve().parents[1]/'public'/'jingle-bells.mp3'
subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','f32le','-ar',str(RATE),
                '-ac','2','-i','pipe:0','-c:a','libmp3lame','-b:a','160k',
                '-metadata','title=Jingle Bells - Milk Frog Christmas',str(target)],
               input=track.astype('<f4').tobytes(), check=True)
print(bars,'bars',len(track)/RATE,'seconds',target.stat().st_size,'bytes')
