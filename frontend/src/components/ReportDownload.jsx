import { useEffect } from 'react';
import { clearPrintReport, printReportElement } from '../lib/printReport.js';

export default function ReportDownload() {
  useEffect(() => {
    const clear = () => {
      document.querySelectorAll('.is-printing-report').forEach(clearPrintReport);
    };
    window.addEventListener('afterprint', clear);
    return () => {
      window.removeEventListener('afterprint', clear);
      clear();
    };
  }, []);
  function printReport() {
    const printable = document.querySelector('.screening-results .assessment-report');
    void printReportElement(printable);
  }
  return <div className="screening-results__download-actions">
    <button className="button button--outline screening-results__download" type="button" onClick={printReport}>
      <span aria-hidden="true">🖨️</span> Print / PDF
    </button>
  </div>;
}
