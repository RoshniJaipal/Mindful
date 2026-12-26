const messages = new Map([
  ['invalid_request', 'The report service could not accept the request. The site administrator needs to review the setup.'],
  ['provider_auth_error', 'The AI service needs a valid access key. Please let the site administrator know.'],
  ['permission_denied', 'This site does not have permission to use the AI service.'],
  ['model_unavailable', 'The selected AI model is unavailable. The site administrator needs to update the selection.'],
  ['provider_quota_error', 'The AI service has reached its usage limit. Please try again later.'],
  ['provider_service_error', 'The AI service is temporarily unavailable. Try again in a few minutes.'],
  ['provider_unavailable', 'We could not connect to the AI service. Check the connection and try again.'],
  ['provider_timeout', 'The AI service took too long to respond. Please try again.'],
  ['not_configured', 'AI reporting has not been set up on this site.'],
  ['validation_failed', 'The draft did not pass all automatic checks. No unverified content was included.'],
  ['no_accepted_narrative', 'No part of the draft passed all automatic checks.'],
  ['provider_incomplete', 'The AI service stopped before finishing the report.'],
  ['provider_empty', 'The AI service returned an empty response.'],
  ['provider_refusal', 'The AI service declined this request.'],
  ['provider_http_error', 'The AI service could not process this request.'],
  ['setup_failed', 'The report service could not start. Please tell the site administrator.'],
  ['provider_error', 'The AI service returned an unreadable response.'],
]);
const aliases = new Map([['quota','provider_quota_error'], ['timeout','provider_timeout'],
  ['connection','provider_unavailable'], ['validation','validation_failed']]);
export const reportFailure = code => messages.get(aliases.get(code) || code);
export const canRetryReport = code => !['invalid_request','provider_auth_error','permission_denied',
  'model_unavailable','not_configured','setup_failed','provider_refusal'].includes(code);
