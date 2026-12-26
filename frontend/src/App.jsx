import Start from './components/Start.jsx';
import Support from './pages/Support.jsx';
import Music from './components/Music.jsx';
import './music.css';
import { useEffect, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import HomePage from './pages/HomePage.jsx';
import DepressionAssessment from './pages/DepressionAssessment.jsx';
import SchizophreniaAssessment from './pages/SchizophreniaAssessment.jsx';
import BipolarAssessment from './pages/BipolarAssessment.jsx';
import AnxietyAssessment from './pages/AnxietyAssessment.jsx';
import ModulePlaceholder from './pages/ModulePlaceholder.jsx';
import UnifiedAssessment from './pages/UnifiedAssessment.jsx';

function currentPath() {
  return window.location.pathname.replace(/\/$/, '') || '/';
}

export default function App() {
  const [path, setPath] = useState(currentPath);

  useEffect(() => {
    const updatePath = () => setPath(currentPath());
    window.addEventListener('popstate', updatePath);
    return () => window.removeEventListener('popstate', updatePath);
  }, []);

  const slug = path.slice(1);
  const isHome = path === '/';

  useEffect(() => {
    if (window.location.hash) {
      requestAnimationFrame(() => document.getElementById(window.location.hash.slice(1))?.scrollIntoView());
    } else if (!isHome) {
      window.scrollTo(0, 0);
    }
  }, [isHome, path]);

  return (
    <>
      <Navbar />
      <div className="petal-edge" aria-hidden="true"><i>🌸</i><i>✨</i><i>🦋</i><i>💗</i></div>
      <Start key={path} slug={slug}>
      {path === '/music' ? <Music /> : path === '/support' ? <Support /> : isHome ? (
        <HomePage />
      ) : path === '/depression' ? (
        <DepressionAssessment />
      ) : path === '/schizophrenia' ? (
        <SchizophreniaAssessment />
      ) : path === '/bipolar' ? (
        <BipolarAssessment />
      ) : path === '/anxiety' ? (
        <AnxietyAssessment />
      ) : path === '/all-in-one' ? (
        <UnifiedAssessment />
      ) : (
        <ModulePlaceholder slug={slug} />
      )}
      </Start>
      <Footer />
    </>
  );
}
