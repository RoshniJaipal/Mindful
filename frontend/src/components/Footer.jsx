import { Link } from './SiteLink.jsx';
import Meadow from './Meadow.jsx';
export default function Footer() {
  return <footer className="site-footer"><div className="container">
    <div className="mini-scene"><Meadow /></div>
    <Link to="/" className="footer-brand">🌷 Mindful</Link>
    <nav className="footer-nav" aria-label="Footer navigation">
      <Link to="/">🏡 Home</Link><Link to="/#screenings">🌿 Screenings</Link>
      <Link to="/support">🤝 Get Support</Link><Link to="/support#privacy">Privacy</Link>
    </nav>
    <p>Screenings are not diagnoses or a substitute for professional care.</p>
    <strong>Made with care, for your well-being. 💗</strong>
  </div></footer>;
}
