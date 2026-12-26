import { useEffect, useRef, useState } from 'react';
import Meadow from './Meadow.jsx';
import { Link } from './SiteLink.jsx';
import { unifiedReportRows } from '../lib/unified.js';

export function Greeting() {
 const [date] = useState(()=>new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}));
 const ref=useRef(null);
 useEffect(()=>{
   const report=ref.current.closest('.screening-results');
   const target=report.querySelector('.assessment-report__safety') || ref.current;
   target.tabIndex=-1;
   target.focus({preventScroll:true});
   target.scrollIntoView({block:'start',behavior:'instant'});
 },[]);
 return <header ref={ref} className="summary-greeting">
   <div className="mini-scene"><Meadow /></div>
   <h2 id="assessment-report-heading">Your Well-being Summary 🌷</h2>
   <p>Thank you for taking a little moment for yourself. 💗</p>
   <small>Assessment date · {date}</small>
 </header>;
}
export function Closing() {
 return <aside className="closing">
   <div className="mini-scene"><Meadow /></div>
   <h3>You Are More Than Your Results. 🌻</h3>
   <p>Your screening results are only one part of your story. Whatever you’re experiencing, you deserve kindness, understanding and appropriate support. Take things at your own pace. 💗</p>
   <nav><Link to="/support">🤝 Find Support</Link><Link to="/">🏡 Return to Home</Link></nav>
 </aside>;
}
function Tile({ title, icon, value, details, children }) {
 return <article>
   <span aria-hidden="true">{icon}</span><h3>{title}</h3>
   <p className="band">{value}</p>
   <p>{children}</p>
   <details><summary>Assessment Details</summary><p>{details}</p></details>
 </article>;
}
function Band({band, answers, anxiety=false}) {
 const elevated = ['moderate','moderately severe','severe'].includes(band.toLowerCase());
 const area = anxiety ? 'worry and tension' : 'mood and everyday activities';
 const name = anxiety ? 'GAD-7' : 'PHQ-9';
 const sum = answers.reduce((total,n)=>total+n,0);
 return <Tile title={anxiety?'Anxiety':'Depression'} icon={anxiety?'🌿':'🌷'}
   value={band+' symptoms indicated'}
   details={name+' · '+sum+' / '+(answers.length*3)+' · '+band+'. Your answers refer to the last two weeks.'}>
   {elevated ? 'Your answers suggest that difficulties with '+area+' may be weighing on you. You deserve support. Consider talking with a qualified mental health professional soon.'
     : 'This screening gives a brief picture of '+area+'. If something is troubling you, you can ask for support at any level of symptoms.'}
 </Tile>;
}
export function ResultTiles({result,phq,gad,bands}) {
 const rows=result ? Object.fromEntries(unifiedReportRows(result)) : bands;
 if (!rows) return null;
 const academic=result?.academic?.category;
 return <section className="result-grid" aria-label="Independent screening results">
   <Band band={rows['PHQ-9']} answers={phq}/>
   <Band band={rows['GAD-7']} answers={gad} anxiety/>
   {result && <>
    <Tile title="Bipolar Disorder" icon="🌙" value={'Experimental category · '+result.bipolar.category} details="Random forest classifier · Small research dataset. No clinical score.">
      This estimate cannot confirm or rule out bipolar disorder. If changes in energy or mood concern you, consider describing them to a qualified professional.
    </Tile>
    <Tile title="Schizophrenia" icon="🦋" value={rows['Schizophrenia text']} details="MentalBERT V6 · Experimental research-community text classification.">
      The label describes a pattern in writing. It cannot tell whether you have schizophrenia. A clinician can help you explore experiences that worry you.
    </Tile>
    <Tile title="Academic Anxiety" icon="📚" value={academic ? 'Experimental estimate · '+academic : rows['Academic Anxiety']} details="Seven academic-pressure questions · An experimental category separate from GAD-7.">
      {!academic ? (result.academicFailed ? 'The academic screening was unavailable. No estimate was made.' : 'You skipped this optional section. There is no result to interpret.') :
        /Moderate|Severe/.test(academic) ? 'Study demands may be adding pressure. Talking with someone you trust or a counsellor about what feels difficult could help.' :
        'This estimate only covers academic pressure. If your workload feels difficult, consider asking a tutor or someone you trust for support.'}
    </Tile>
    <Tile title="Emotional Well-being" icon="💗" value={rows['Multiclass MentalBERT']} details={'Multiclass MentalBERT · '+result.text_analysis.model_id+' · Experimental text category.'}>
      {result.text_analysis.unclear ? 'The writing did not fit one clear category.' : 'This category reflects language in a single passage.'} It does not define you or your future. If you’d like to talk, reach out to someone you trust.
    </Tile>
   </>}
 </section>;
}
