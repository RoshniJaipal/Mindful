import { reportFailure } from '../lib/reportFailure.js';

export default function ReportNotice({ reason, message, local = false }) {
  return <aside className="report-notice" role={local ? 'status' : 'alert'}>
    <span aria-hidden="true">⚠️</span>
    <div>
      <h3>{local ? 'Local report · AI unavailable' : 'Report generation unavailable'}</h3>
      <p>{message || reportFailure(reason) || 'The AI service could not complete this report.'}</p>
      <small>{local ? 'Your screening results and local guidance are shown below.' :
        'No All-in-One report was generated. Your answers remain on this page.'}</small>
    </div>
  </aside>;
}
