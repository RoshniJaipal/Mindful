import { useState } from 'react';
import { combined, screenings } from '../data/screenings.js';
import Meadow from './Meadow.jsx';
import { Link } from './SiteLink.jsx';

export default function Start({ slug, children }) {
 const [begun,setBegun] = useState(false);
 const item = [...screenings,combined].find(s=>s.slug===slug);
 if (!item || begun) return children;
 return <main className="container intro-card">
   <div className="mini-scene"><Meadow /></div>
   <strong>{item.icon} {item.title}</strong>
   <h1>A Little Moment for Yourself ☀️</h1>
   <p>Take your time. Answer honestly and at your own pace. There is no judgement here. 💗</p>
   <div className="intro-info"><span>⏳ About {item.time}</span><span>📝 {item.count}</span>
   <span>🌿 Complete at your own pace</span><span>💗 No judgement</span></div>
   <p>This screening cannot diagnose or rule out a condition. Adult questionnaires may not suit younger people. If you’re concerned, speak with a qualified professional or a trusted adult.</p>
   <button className="button button--primary" onClick={()=>{setBegun(true);window.scrollTo(0,0);requestAnimationFrame(()=>document.querySelector('main h1')?.focus());}}>Let’s Begin 🌷</button>
   <Link to="/#screenings" className="exit-link">Back to screenings</Link>
 </main>;
}
