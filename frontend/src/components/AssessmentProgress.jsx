import { answered, growth } from '../lib/progress.js';
export { answered };
export default function AssessmentProgress({ answers, label = 'Questions answered' }) {
 const done=answers.filter(answered).length;
 const stage=['🌱','🌿','🪴','🌷','🌻'][growth(done, answers.length)];
 return <label className="checkin-progress">
  <span><b aria-hidden="true" key={stage}>{stage}</b> {label}</span>
  <strong><span aria-hidden="true">🦋 </span>{done} / {answers.length}</strong>
  <progress max={answers.length} value={done} />
 </label>;
}
