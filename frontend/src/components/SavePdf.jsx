import { useState } from 'react';

export default function SavePdf({ target }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  async function download() {
    const root = target?.current || document.querySelector('.screening-results .assessment-report');
    setBusy(true);
    setError(false);
    try {
      const { savePdf } = await import('../lib/savePdf.js');
      if (root?.isConnected) await savePdf(root);
      else setError(true);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return <>
    <button className="button button--primary pdf-save" type="button" disabled={busy} onClick={download}>
      {busy ? 'Preparing PDF…' : '📄 Download My Report'}
    </button>
    {error && <span role="alert">The file could not be created. Use Print / PDF to save a copy.</span>}
  </>;
}
