import QuestionSteps, { Preparing } from '../components/QuestionSteps.jsx';
import AssessmentProgress from '../components/AssessmentProgress.jsx';
import { useState } from 'react';
import { Link } from '../components/SiteLink.jsx';
import IndividualReport from '../components/IndividualReport.jsx';
import IndividualContextForm from '../components/IndividualContextForm.jsx';
import ExternalAIConsent from '../components/ExternalAIConsent.jsx';
import {
  ANXIETY_CHOICES,
  ANXIETY_QUESTIONS,
  analyzeAnxiety,
  validateAnxietyResponses,
} from '../lib/anxiety.js';

export default function AnxietyAssessment() {
  const [responses, setResponses] = useState(() => Array(7).fill(null));
  const [context, setContext] = useState({});
  const [ageGroup, setAgeGroup] = useState('');
  const [externalAIConsent, setExternalAIConsent] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateResponse(index, value) {
    setResponses((current) => current.map((answer, item) => item === index ? value : answer));
    setResult(null);
    setError(null);
  }

  function retakeScreening() {
    setResponses(Array(7).fill(null));
    setContext({});
    setAgeGroup('');
    setExternalAIConsent(false);
    setResult(null);
    setError(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;
    const validationError = validateAnxietyResponses(responses);
    if (validationError) {
      setError({ kind: 'validation', message: validationError });
      return;
    }

    setError(null);
    setResult(null);
    setIsSubmitting(true);
    try {
      setResult(await analyzeAnxiety(responses, { context, ageGroup, externalLLMConsent: externalAIConsent }));
    } catch (failure) {
      setError({ kind: failure.kind || 'service', message: failure.message });
    } finally {
      setIsSubmitting(false);
    }
  }

  const isComplete = !validateAnxietyResponses(responses);
  return (
    <main data-theme="anxiety" className="assessment-page container">
      <Link className="text-classifier-back" to="/">← Back to home</Link>
      {!result && <header className="assessment-heading">
        <h1 tabIndex={-1}>Academic Anxiety Screening</h1>
        <p>This experimental screening estimate is not a diagnosis and cannot replace professional assessment. For concerns, speak with a qualified mental-health professional.</p>
      </header>}

      {!result && <form className="assessment-form" onSubmit={handleSubmit} noValidate aria-busy={isSubmitting}>
        <AssessmentProgress answers={responses} />
        <Preparing busy={isSubmitting} />
        <QuestionSteps busy={isSubmitting} answers={responses}>
        {ANXIETY_QUESTIONS.map((question, index) => (
          <fieldset className="assessment-question" key={question.trim()}>
            <legend>{question.trim()}</legend>
            <div className="assessment-options">
              {ANXIETY_CHOICES.map(({ label, value }) => (
                <label className="assessment-option" key={value}>
                  <input
                    type="radio"
                    name={`anxiety-response-${index}`}
                    value={value}
                    checked={responses[index] === value}
                    onChange={() => updateResponse(index, value)}
                    disabled={isSubmitting}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <IndividualContextForm module="academic_anxiety" answers={context}
          onChange={(key, value) => setContext(previous => ({ ...previous, [key]: value }))}
          disabled={isSubmitting} />
        <ExternalAIConsent individual mode="individual" ageGroup={ageGroup}
          onAgeGroupChange={value => { setAgeGroup(value || ''); setExternalAIConsent(false); }}
          checked={externalAIConsent} onChange={setExternalAIConsent} disabled={isSubmitting} />
        <div className="assessment-submit-row">
          <button className="button button--primary" type="submit" disabled={!isComplete || isSubmitting}>
            {isSubmitting ? 'Preparing estimate…' : 'View report'}
          </button>
          <span className="assessment-submit-note">Your answers are used for this request only.</span>
        </div>
        </QuestionSteps>
      </form>}

      {error && <p className="assessment-message assessment-message--error" role="alert">{error.message}</p>}
      {result && (
        <section className="screening-results" aria-labelledby="anxiety-result-heading">
          <h2 id="anxiety-result-heading" className="sr-only">Screening Results</h2>
          <IndividualReport report={result.report} markdown={result.reportMarkdown} expectedModule="academic_anxiety" />
          <button className="button button--outline screening-results__retake" type="button" onClick={retakeScreening}><span aria-hidden="true">🔄</span> Retake Assessment</button>
        </section>
      )}
    </main>
  );
}
