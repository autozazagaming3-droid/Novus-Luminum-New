export interface ApiErrorPayload {
  status: number;
  error: string;
  code: string;
  detail?: string;
}

function tryExtractNestedErrorFields(
  raw: string,
  depth = 0,
): { code?: string | number; status?: string; message?: string } | null {
  if (depth > 3) return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) {
    const jsonStart = trimmed.indexOf('{');
    if (jsonStart === -1) return null;
    return tryExtractNestedErrorFields(trimmed.slice(jsonStart), depth + 1);
  }
  try {
    const parsed = JSON.parse(trimmed) as Record<string, unknown>;
    const inner =
      parsed.error && typeof parsed.error === 'object'
        ? (parsed.error as Record<string, unknown>)
        : parsed;

    const code =
      typeof inner.code === 'number' || typeof inner.code === 'string' ? inner.code : undefined;
    const status = typeof inner.status === 'string' ? inner.status : undefined;
    const msg = typeof inner.message === 'string' ? inner.message : undefined;

    if (msg && msg.trim().startsWith('{')) {
      const deeper = tryExtractNestedErrorFields(msg, depth + 1);
      if (deeper) {
        return {
          code: deeper.code ?? code,
          status: deeper.status ?? status,
          message: deeper.message ?? msg,
        };
      }
    }

    if (code !== undefined || status || msg) {
      return { code, status, message: msg };
    }
  } catch {
    // Not valid JSON (e.g. truncated JSON); fall back to regex cleanup
  }
  return null;
}

export function redactApiKeys(text: string): string {
  return text.replace(/AIza[0-9A-Za-z_-]{10,}/g, '[REDACTED_KEY]');
}

export function formatAiErrorSummary(err: unknown, maxLen = 180): string {
  const raw = err instanceof Error ? err.message : String(err || 'Unknown server error');
  const redacted = redactApiKeys(raw);

  const extracted = tryExtractNestedErrorFields(redacted);
  if (extracted) {
    const parts = [
      extracted.code !== undefined ? String(extracted.code) : '',
      extracted.status || '',
      extracted.message ? extracted.message.replace(/\s+/g, ' ').trim() : '',
    ].filter(Boolean);
    if (parts.length > 0) {
      return parts.join(' ').slice(0, maxLen);
    }
  }

  // Fallback for truncated or non-JSON error strings: strip JSON punctuation noise
  const compact = redacted
    .replace(/\\n/g, ' ')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return compact.slice(0, maxLen);
}

export function isClientAbortedError(err: unknown, signal?: AbortSignal): boolean {
  if (signal?.aborted && /CLIENT_ABORTED/i.test(String(signal.reason || ''))) {
    return true;
  }
  const msg = err instanceof Error ? err.message : String(err || '');
  return /CLIENT_ABORTED/i.test(msg);
}

export function isTimeoutError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err || '');
  return /GEMINI_TIMEOUT|POLLINATIONS_TIMEOUT|ETIMEDOUT|TimeoutError|timed out/i.test(msg);
}

export function isTransientAiError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err || '');
  return /429|RESOURCE_EXHAUSTED|503|UNAVAILABLE|high demand|overloaded|500|502|504|408|INTERNAL|ECONNRESET|ETIMEDOUT|TimeoutError|fetch failed|network/i.test(
    msg,
  );
}

export function isGeminiPermanentKeyError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err || '');
  return /MISSING_GEMINI_API_KEY|free tier is not available|ACCESS_TOKEN_SCOPE_INSUFFICIENT|PERMISSION_DENIED|API_KEY_INVALID|"status"\s*:\s*(400|403)\b|\bHTTP\s*(400|403)\b|\bstatus\s+(400|403)\b|\((400|403)\)/i.test(
    msg,
  );
}

export function isGeminiFallbackEligibleError(err: unknown, signal?: AbortSignal): boolean {
  if (isClientAbortedError(err, signal)) return false;
  if (isGeminiPermanentKeyError(err) || isTimeoutError(err) || isTransientAiError(err)) {
    return true;
  }
  const msg = err instanceof Error ? err.message : String(err || '');
  return /EMPTY_OR_INVALID_STREAM_OUTPUT/i.test(msg);
}

export function computeRetryDelayMs(attempt: number, baseMs = 900, jitterMs = 250): number {
  const exp = baseMs * Math.pow(2, Math.max(0, attempt));
  const jitter = Math.floor(Math.random() * Math.max(0, jitterMs));
  return Math.min(4500, exp + jitter);
}

export function resolveApiErrorPayload(err: unknown): ApiErrorPayload {
  const rawMsg = err instanceof Error ? err.message : String(err || 'Unknown server error');
  const safeMsg = redactApiKeys(rawMsg);
  const summary = formatAiErrorSummary(err, 220);

  if (safeMsg === 'MISSING_GEMINI_API_KEY') {
    return {
      status: 503,
      error: 'ยังไม่ได้ตั้งค่า GEMINI_API_KEY กรุณาตรวจสอบในเมนู Settings > Secrets',
      code: 'MISSING_API_KEY',
    };
  }
  if (/free tier is not available/i.test(safeMsg)) {
    return {
      status: 403,
      error:
        'โปรเจกต์ของ GEMINI_API_KEY นี้ยังไม่ได้เปิดใช้งาน Free Tier กรุณาตรวจสอบหรือเปลี่ยน API Key ใน Settings > Secrets (หรือสลับเป็นโหมดออฟไลน์ชั่วคราว)',
      code: 'FREE_TIER_UNAVAILABLE',
      detail: summary,
    };
  }
  if (/ACCESS_TOKEN_SCOPE_INSUFFICIENT/i.test(safeMsg)) {
    return {
      status: 403,
      error:
        'ไม่พบ GEMINI_API_KEY ที่ใช้งานได้ในระบบ (กรุณาตรวจสอบการตั้งค่า GEMINI_API_KEY ใน Settings > Secrets)',
      code: 'MISSING_OR_INVALID_KEY_SCOPE',
      detail: summary,
    };
  }
  if (/403|PERMISSION_DENIED/i.test(safeMsg)) {
    return {
      status: 403,
      error:
        'API Key ไม่มีสิทธิ์ใช้งานโมเดลนี้ กรุณาตรวจสอบที่ Settings > Secrets หรือสลับเป็นโหมดออฟไลน์ชั่วคราว',
      code: 'PERMISSION_DENIED',
      detail: summary,
    };
  }
  if (/GEMINI_TIMEOUT|POLLINATIONS_TIMEOUT|ETIMEDOUT|TimeoutError|timed out/i.test(safeMsg)) {
    return {
      status: 504,
      error:
        'AI ตอบสนองช้าเกินเวลาที่กำหนดทั้งระบบหลักและระบบสำรอง กรุณากด "ลองใหม่" หรือปรับระดับ Thinking เป็น "ตอบไว"',
      code: 'AI_TIMEOUT',
      detail: summary,
    };
  }
  if (/POLLINATIONS_RATE_LIMITED|POLLINATIONS_UPSTREAM_503/i.test(safeMsg)) {
    return {
      status: 503,
      error: 'ระบบ AI สำรองกำลังมีผู้ใช้งานหนาแน่นชั่วคราว กรุณารอสัก 5 วินาทีแล้วกด "ลองใหม่"',
      code: 'FREE_AI_BUSY',
      detail: summary,
    };
  }
  if (/503|UNAVAILABLE|SERVICE_UNAVAILABLE|high demand|overloaded/i.test(safeMsg)) {
    return {
      status: 503,
      error:
        'โมเดล AI กำลังมีผู้ใช้งานหนาแน่นชั่วคราว (503) กรุณารอสักครู่แล้วกด "ลองใหม่" หรือใช้โหมด AI สำรอง/ออฟไลน์',
      code: 'AI_SERVICE_BUSY',
      detail: summary,
    };
  }
  if (/POLLINATIONS_/i.test(safeMsg)) {
    return {
      status: 502,
      error: 'ระบบ AI ทั้งหลักและสำรองขัดข้องชั่วคราว กรุณากด "ลองใหม่" หรือสลับเป็นโหมดออฟไลน์',
      code: 'FREE_AI_UPSTREAM_ERROR',
      detail: summary,
    };
  }
  if (/429|RESOURCE_EXHAUSTED/i.test(safeMsg)) {
    return {
      status: 429,
      error: 'โควตาการใช้งานชั่วคราวเต็มแล้ว กรุณารอสักครู่แล้วลองใหม่อีกครั้ง',
      code: 'RATE_LIMITED',
      detail: summary,
    };
  }
  if (/400|API_KEY_INVALID/i.test(safeMsg)) {
    return {
      status: 400,
      error: 'API Key ไม่ถูกต้อง กรุณาตรวจสอบที่ Settings > Secrets',
      code: 'INVALID_KEY',
    };
  }
  return {
    status: 502,
    error: 'ไม่สามารถเชื่อมต่อกับระบบ AI ได้ในขณะนี้ กรุณาลองใหม่อีกครั้งหรือใช้โหมดออฟไลน์',
    code: 'UPSTREAM_ERROR',
    detail: summary,
  };
}
