import { Link } from '../components/SiteLink.jsx';
export default function Support() {
 return <main className="container support-page">
  <h1>Get Support 🤝</h1>
  <section className="urgent"><h2>If you need help now</h2>
    <p>If you might hurt yourself or are in immediate danger, call emergency services in your location or go to the nearest emergency department now. In India, call <a href="tel:112">112</a>. Stay with someone you trust if you can.</p>
  </section>
  <section><h2>Talk to someone in India</h2>
    <p><a href="https://telemanas.mohfw.gov.in/home?oai_link_source=model_response_hotline">Tele-MANAS</a> offers free, confidential mental health support around the clock.</p>
    <a className="button button--primary" href="tel:+9114416?oai_link_source=model_response_hotline">Call 14416</a>
    <p>Outside India, <a href="https://findahelpline.com/">find support in your country</a>.</p>
  </section>
  <section><h2>Finding the right support</h2><p>A doctor, counsellor or qualified mental health professional can help you make sense of your experiences. You can ask someone you trust to come along. If you’re under 18, consider a trusted adult, school counsellor or clinician who works with young people.</p>
    <p>Mindful cannot diagnose you or provide emergency care. Adult screening tools may not be suitable for younger people. Experimental predictions can be inaccurate.</p>
    <a href="https://www.nimh.nih.gov/health/publications/my-mental-health-do-i-need-help">Read more about seeking help ↗</a>
  </section>
  <section id="privacy"><h2>Privacy</h2>
    <p>Avoid names and identifying details. Submissions go to the local screening services. Optional AI processing is limited to eligible adults who consent to the summary described before submission. Your text and EEG images are excluded from that request.</p>
    <p>Answers stay in memory while you take a break. Leaving the assessment clears the form. Only your music preference is saved in browser storage. Downloaded PDFs stay on your device, so store them privately.</p>
  </section>
  <Link to="/" className="button button--outline">🏡 Return to Home</Link>
 </main>;
}
