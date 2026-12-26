import { useEffect, useRef, useState } from 'react';
import { Link } from './SiteLink.jsx';

export function MusicLink() {
  return <Link to="/music" className="sound nav-sound" aria-label="Music preferences" title="Music preferences">🎧</Link>;
}

const tracks = [
  ['rain','🌧️','Soft Rain','Gentle, light rainfall.'],
  ['ocean','🌊','Gentle Ocean','Very soft ocean waves.'],
  ['piano','🎹','Peaceful Piano','Slow, delicate piano melodies.'],
  ['nature','🌿','Forest Ambience','Soft birdsong and gentle wind.'],
  ['meditation','🕊️','Meditation Sounds','Very subtle, peaceful ambient tones.'],
  ['sleep','🌙','Deep Relaxation','Soft, slow instrumental sounds.'],
  ['ambient','☁️','Gentle Ambient','Smooth, quiet atmospheric music.'],
  ['water','💧','Water Sounds','Gentle flowing water.'],
];

export default function Music() {
  const audio = useRef(null);
  const [index, select] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(.25);
  const [muted, setMuted] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const player = audio.current;
    let frame;
    const target = volume;
    const initial = player.volume;
    const start = performance.now();
    function fade(now) {
      const progress = Math.min(1, (now-start)/900);
      player.volume = initial + (target-initial)*progress;
      if (progress < 1) frame = requestAnimationFrame(fade);
    }
    frame = requestAnimationFrame(fade);
    player.muted = muted;
    return () => cancelAnimationFrame(frame);
  }, [volume, muted, playing]);
  useEffect(() => {
    const player = audio.current;
    return () => { player.pause(); player.removeAttribute('src'); player.load(); };
  }, [index]);
  function choose(next) {
    if (next === index) return;
    audio.current.pause();
    setFailed(false);
    setPlaying(false);
    select(next);
  }
  async function toggle() {
    const player = audio.current;
    setFailed(false);
    if (!player.paused) { player.pause(); return; }
    player.volume = 0;
    try { await player.play(); } catch { setFailed(true); }
  }
  function stop() {
    audio.current.pause();
    audio.current.currentTime = 0;
  }
  return <main className="music-page container">
    <header><h1>🎧 Choose Your Relaxation Music</h1>
      <p>Create a peaceful space that feels right for you.</p></header>
    <audio key={index} ref={audio} src={'/relaxation/'+tracks[index][0]+'.wav'} preload="none" loop
      onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)}
      onError={()=>{setFailed(true);setPlaying(false);}} />
    <section className="music-console" aria-label="Music player">
      <div className={'music-wave'+(playing?' active':'')} aria-hidden="true">
        {Array.from({length: 12},(_,i)=><i key={i} style={{'--i':i}} />)}
      </div>
      <p aria-live="polite"><strong>{tracks[index][1]} {tracks[index][2]}</strong> · {playing?'Playing':'Paused'}</p>
      <div className="music-controls">
        <button type="button" onClick={()=>choose((index+tracks.length-1)%tracks.length)}>◀ Previous</button>
        <button type="button" onClick={toggle}>{playing?'Pause':'Play'}</button>
        <button type="button" onClick={()=>choose((index+1)%tracks.length)}>Next ▶</button>
        <button type="button" onClick={stop}>Stop</button>
        <button type="button" onClick={()=>setMuted(!muted)} aria-pressed={muted}>{muted?'Unmute':'Mute'}</button>
        <label>Volume <input type="range" min="0" max="1" step=".01" value={volume}
          onChange={e=>setVolume(Number(e.target.value))} /></label>
      </div>
      {failed && <p role="status">This audio is unavailable right now. Try another track or continue without music.</p>}
    </section>
    <div className="music-grid" aria-label="Music categories">
      {tracks.map(([id,icon,title,description],i)=><button key={id} type="button"
        className={'music-card'+(i===index?' selected':'')} aria-pressed={i===index} onClick={()=>choose(i)}>
        <span aria-hidden="true">{icon}</span><strong>{title}</strong><small>{description}</small>
        {i===index && <em>{playing?'Playing':'Selected'}</em>}
      </button>)}
    </div>
    <Link to="/" className="exit-link">Back to home</Link>
  </main>;
}
