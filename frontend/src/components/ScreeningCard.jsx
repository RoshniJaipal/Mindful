import { Link } from './SiteLink.jsx';
import Botany from './Botany.jsx';
import Meadow from './Meadow.jsx';
export default function ScreeningCard({ screening: s }) {
  const wide = s.slug === 'all-in-one';
  return <article className={'path-card theme-'+s.slug}>
    <div><span aria-hidden="true">{s.icon}</span><h3>{s.title}</h3><p>{s.description}</p>
    <small>⏳ About {s.time}{s.slug === 'anxiety' ? ' · Academic pressure' : ''}</small></div>
    {wide ? <div className="mini-scene"><Meadow /></div> : <Botany kind={s.slug} />}
    <Link to={'/'+s.slug} className="button button--primary" aria-label={'Start '+s.title}>Start Screening →</Link>
  </article>;
}
