import { screenings, combined } from '../data/screenings.js';
import ScreeningCard from '../components/ScreeningCard.jsx';
import Meadow from '../components/Meadow.jsx';
export default function HomePage() {
  return <main className="dashboard">
    <header className="welcome container"><div>
      <p className="kicker">✨ YOUR LITTLE SPACE FOR WELL-BEING</p>
      <h1>Your mind<br/><em>matters.</em></h1>
      <p>Take a moment for yourself. You deserve kindness and care. 💗</p>
      <a className="button button--primary" href="#screenings">Get Started ↓</a>
    </div><Meadow /></header>
    <section className="screenings-section container" id="screenings">
      <h2>A Little Step Towards Understanding Yourself 🌷</h2>
      <p>Explore your mental well-being at your own pace.</p>
      <div className="screening-grid">
        {screenings.map(s => <ScreeningCard key={s.slug} screening={s}/>)}
        <ScreeningCard screening={combined}/>
      </div>
      <aside className="kind-note">🌈 Whatever kind of day you’re having, you’re welcome here.</aside>
      <p>Time estimates are approximate and exclude optional EEG uploads. Experimental results can be wrong. These tools cannot diagnose or rule out a condition.</p>
    </section>
  </main>;
}
