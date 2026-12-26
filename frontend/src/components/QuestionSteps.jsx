import Meadow from './Meadow.jsx';
import { Link } from './SiteLink.jsx';
import { answered } from './AssessmentProgress.jsx';
import { Children, useEffect, useRef, useState } from 'react';

const milestones = [
  '☀️ Preparing your well-being summary…', '🌷 Organising your screening results…',
  '🦋 Preparing helpful next steps…', '💗 Creating your report with care…',
];

export function Preparing({ busy }) {
  const [stage, setStage] = useState(0);
  useEffect(() => {
    if (!busy) { setStage(0); return; }
    const timer = setInterval(() => setStage(i => (i + 1) % milestones.length), 4200);
    return () => clearInterval(timer);
  }, [busy]);
  if (!busy) return null;
  return <div className="summary-loading" role="status" aria-live="polite">
    <div><div className="mini-scene"><Meadow /></div>
      <strong key={stage}>{milestones[stage]}</strong>
      <progress aria-label="Preparing report" />
    </div>
  </div>;
}

export default function QuestionSteps({ children, answers, busy, optional = 0, skip }) {
  const dialog = useRef(null);
  const [step, setStep] = useState(0);
  const panel = useRef(null);
  const items = Children.toArray(children);
  const last = answers.length;
  const optionalStep = optional > 0 && step >= last - optional && step < last;
  const messages = ['🌷 Take your time.', '☀️ One question at a time.', '💗 Your feelings deserve care.', '🦋 It’s okay to answer honestly.', '☁️ You can take a break whenever you need.'];
  function move(to, target) {
    setStep(to);
    requestAnimationFrame(() => {
      const focus = target || panel.current;
      focus?.focus({ preventScroll: true });
      focus?.scrollIntoView({ block: 'start' });
    });
  }
  function revealAge(event) {
    const anchor = event.target.closest('a[href$="age_group"]');
    if (!anchor) return;
    event.preventDefault();
    const id = anchor.hash.slice(1);
    if (id !== 'report-age-group') move(id.startsWith('unified') ? 17 : 16);
    requestAnimationFrame(() => document.getElementById(id)?.focus());
  }
  return <div className="step-panel" ref={panel} tabIndex={-1} onClick={revealAge}>
    <div className="step-tools">
      <strong aria-live="polite">{step < last ? 'Question '+(step+1)+' of '+last : 'Review & submit'}</strong>
      <button type="button" disabled={busy} onClick={()=>dialog.current.showModal()}>☁️ Take a break</button>
    </div>
    <dialog ref={dialog} className="rest">
      <h2>Take your time 🌷</h2>
      <p>Your answers stay here while this page is open. Leaving clears them.</p>
      <button type="button" className="button button--primary" onClick={()=>dialog.current.close()}>Resume</button>
      <Link to="/" className="exit-link">Exit screening</Link>
    </dialog>
    <div className="step-body" key={step} data-group={step}>
      {step < last ? items[step] : items.slice(last)}
    </div>
    <div className="step-next">
      {step > 0 ? <button type="button" className="button button--outline" disabled={busy} onClick={()=>move(step-1)}>← Back</button>
        : <Link className="exit-link" to="/">Exit</Link>}
      {optionalStep && <button type="button" className="skip" onClick={()=>{skip();move(last);}}>Skip academic section</button>}
      {step < last && <button className="button button--primary" type="button" disabled={busy || !answered(answers[step])}
        onClick={() => move(step+1)}>Next →</button>}
    </div>
    {step < last && step % 3 === 0 && <p className="kind-note">{messages[Math.floor(step/3)%messages.length]}</p>}
  </div>;
}
