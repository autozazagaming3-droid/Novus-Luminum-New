import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeRetryDelayMs,
  formatAiErrorSummary,
  isClientAbortedError,
  isGeminiFallbackEligibleError,
  isGeminiPermanentKeyError,
  isTransientAiError,
  resolveApiErrorPayload,
} from './aiErrorUtils';

const SAMPLE_503_GEMINI_ERROR = new Error(
  JSON.stringify({
    error: {
      message: JSON.stringify(
        {
          error: {
            code: 503,
            message:
              'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.',
            status: 'UNAVAILABLE',
          },
        },
        null,
        2,
      ),
    },
  }),
);

test('formatAiErrorSummary extracts clean single-line summary from nested Gemini 503 JSON and redacts keys', () => {
  const summary = formatAiErrorSummary(SAMPLE_503_GEMINI_ERROR);
  assert.match(summary, /503/);
  assert.match(summary, /UNAVAILABLE/);
  assert.match(summary, /high demand/i);
  assert.doesNotMatch(summary, /[\r\n]/);

  const secretErr = new Error('Auth failed for key AIzaSyAbCdEfGhIjKlMnOpQrStUvWxYz1234');
  const redacted = formatAiErrorSummary(secretErr);
  assert.match(redacted, /\[REDACTED_KEY\]/);
  assert.doesNotMatch(redacted, /AIzaSy/);
});

test('transient 503 high demand error is classified as transient and eligible for fallback, not permanent key error', () => {
  assert.equal(isTransientAiError(SAMPLE_503_GEMINI_ERROR), true);
  assert.equal(isGeminiPermanentKeyError(SAMPLE_503_GEMINI_ERROR), false);
  assert.equal(isGeminiFallbackEligibleError(SAMPLE_503_GEMINI_ERROR), true);
});

test('resolveApiErrorPayload maps Gemini 503 high demand cleanly to status 503 AI_SERVICE_BUSY', () => {
  const payload = resolveApiErrorPayload(SAMPLE_503_GEMINI_ERROR);
  assert.equal(payload.status, 503);
  assert.equal(payload.code, 'AI_SERVICE_BUSY');
  assert.match(payload.error, /503/);
  assert.ok(payload.detail && payload.detail.includes('high demand'));
});

test('client aborted errors never trigger fallback', () => {
  const ac = new AbortController();
  ac.abort(new Error('CLIENT_ABORTED'));
  const abortErr = new Error('CLIENT_ABORTED');
  assert.equal(isClientAbortedError(abortErr, ac.signal), true);
  assert.equal(isGeminiFallbackEligibleError(abortErr, ac.signal), false);
});

test('computeRetryDelayMs grows exponentially within safe cap', () => {
  const d0 = computeRetryDelayMs(0, 900, 0);
  const d1 = computeRetryDelayMs(1, 900, 0);
  const d3 = computeRetryDelayMs(3, 900, 0);
  assert.equal(d0, 900);
  assert.equal(d1, 1800);
  assert.equal(d3, 4500);
});
