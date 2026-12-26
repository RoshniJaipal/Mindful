import { MusicLink } from './Music.jsx';
import { Link } from './SiteLink.jsx';
export default function Navbar() {
  return <header className="site-header"><div className="site-header__inner">
    <Link to="/" className="brand" aria-label="Mindful home">🌷 Mindful</Link>
    <nav className="main-nav" aria-label="Main navigation">
      <Link to="/" className="main-nav__link">🏡 Home</Link>
      <Link to="/#screenings" className="main-nav__link">🌿 Screenings</Link>
      <Link to="/support" className="main-nav__link">🤝 Get Support</Link>
    </nav>
    <MusicLink />
    <Link to="/music" className="sound corner-sound" aria-label="Open music preferences">🎧</Link>
  </div></header>;
}
