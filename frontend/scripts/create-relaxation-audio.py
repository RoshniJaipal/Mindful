"""Original quiet procedural audio. Requires numpy and scipy."""
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io.wavfile import write
out = Path(__file__).resolve().parents[1] / "public" / "relaxation"
out.mkdir(parents=True, exist_ok=True)
sr = 24000
duration = 48
t = np.arange(sr * duration) / sr
rng = np.random.default_rng(248)
def norm(x):
    return x / max(np.max(np.abs(x)), 1e-9)
def noise(low, high):
    return norm(sosfilt(butter(2, [low, high], fs=sr, btype="bandpass", output="sos"), rng.normal(0, 1, len(t))))
def piano():
    x = np.zeros_like(t)
    pitches = [64, 67, 71, 69, 67, 62, 66, 69, 71, 67, 64]
    for i, midi in enumerate(pitches):
        start = int(i*4.0*sr)
        n = min(int(6*sr), len(t)-start)
        if n <= 0: continue
        u = np.arange(n)/sr
        f = 440*2**((midi-69)/12)
        env = (1-np.exp(-u*12))*np.exp(-u*.85)*np.minimum(1,(n/sr-u)/.4)
        x[start:start+n] += env*(np.sin(2*np.pi*f*u)+.12*np.sin(4*np.pi*f*u)*np.exp(-u))
    return x
rain = noise(800, 5000)
ocean = noise(180, 1200)*(.5+.5*(.5+.5*np.sin(2*np.pi*t/16)))
forest = noise(350, 1800)*.22
for at in [5, 13, 22, 31, 40]:
    u=t-at
    forest += .045*np.exp(-((u-.3)/.24)**2)*np.sin(2*np.pi*(1700*u+320*u*u))
pad = sum(np.sin(2*np.pi*f*t)*(.8+.2*np.sin(2*np.pi*t/24+i))
          for i,f in enumerate([261.63,329.63,392,523.25]))/4
flow = noise(400, 3400)*(.7+.3*np.sin(2*np.pi*t/9))
keys = piano()
tracks = {"rain":rain,"ocean":ocean,"piano":keys,"nature":forest,
          "meditation":pad,"sleep":pad*.8+ocean*.2,
          "ambient":pad*.9+rain*.04,"water":flow}
# Smooth fades at both ends keep looping transitions gentle.
fade = np.minimum(1, np.minimum(t/3, (duration-t)/3))
fade = np.sin(np.clip(fade,0,1)*np.pi/2)**2
for name, signal in tracks.items():
    write(out/(name+".wav"), sr, (norm(signal)*fade*.18*32767).astype(np.int16))
