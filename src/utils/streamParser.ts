export const TURN_STATE_DELIMITER = '---STATE_JSON---';

export function resolveAiThinkingDepth(
  requestedDepth: unknown,
  fallback: 'high' | 'medium' | 'low' = 'medium',
): 'high' | 'medium' | 'low' {
  if (requestedDepth === 'fast') return 'low';
  if (requestedDepth === 'balanced') return 'medium';
  if (requestedDepth === 'deep') return 'high';
  return fallback;
}

export function extractJsonObject(raw: string): Record<string, unknown> | null {
  if (!raw) return null;
  const trimmed = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    const parsed = JSON.parse(trimmed);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    return null;
  } catch {
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        const parsed = JSON.parse(trimmed.slice(start, end + 1));
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return parsed as Record<string, unknown>;
        }
        return null;
      } catch {
        return null;
      }
    }
    return null;
  }
}

/**
 * Extracts partial string value of `"narration": "..."` if the model accidentally
 * started streaming raw JSON instead of the delimited narration-first format.
 */
function extractPartialJsonNarration(raw: string): string {
  const keyMatch = raw.match(/"narration"\s*:\s*"/);
  if (!keyMatch || keyMatch.index === undefined) return '';
  let i = keyMatch.index + keyMatch[0].length;
  let out = '';
  while (i < raw.length) {
    const ch = raw[i];
    if (ch === '\\') {
      if (i + 1 >= raw.length) break; // incomplete escape sequence
      const next = raw[i + 1];
      if (next === 'n') out += '\n';
      else if (next === 'r') out += '\r';
      else if (next === 't') out += '\t';
      else if (next === '"' || next === '\\' || next === '/') out += next;
      else if (next === 'u') {
        if (i + 5 < raw.length) {
          const hex = raw.slice(i + 2, i + 6);
          const code = Number.parseInt(hex, 16);
          if (!Number.isNaN(code)) out += String.fromCharCode(code);
          i += 4;
        } else {
          break;
        }
      } else {
        out += next;
      }
      i += 2;
      continue;
    }
    if (ch === '"') {
      break;
    }
    out += ch;
    i += 1;
  }
  return out;
}

/**
 * Safely computes the incremental visible narration from raw accumulated stream text,
 * holding back trailing partial delimiter prefixes (like `\n---STA`) so raw delimiter
 * tokens or trailing JSON metadata never flash in the UI.
 */
export function extractStreamableNarration(accumulatedRaw: string): {
  visibleNarration: string;
  delimiterDetected: boolean;
} {
  if (!accumulatedRaw) {
    return { visibleNarration: '', delimiterDetected: false };
  }

  const trimmedStart = accumulatedRaw.trimStart();
  if (trimmedStart.startsWith('{') || trimmedStart.startsWith('```')) {
    return {
      visibleNarration: extractPartialJsonNarration(accumulatedRaw),
      delimiterDetected: false,
    };
  }

  const delimiterIdx = accumulatedRaw.indexOf(TURN_STATE_DELIMITER);
  if (delimiterIdx !== -1) {
    return {
      visibleNarration: accumulatedRaw.slice(0, delimiterIdx).trimEnd(),
      delimiterDetected: true,
    };
  }

  // Hold back trailing partial prefixes of "\n---STATE_JSON---" or "---STATE_JSON---"
  const candidates = [`\n${TURN_STATE_DELIMITER}`, `\r\n${TURN_STATE_DELIMITER}`, TURN_STATE_DELIMITER];
  let holdBackChars = 0;

  for (const token of candidates) {
    const maxCheck = Math.min(accumulatedRaw.length, token.length - 1);
    for (let len = maxCheck; len >= 1; len -= 1) {
      if (accumulatedRaw.endsWith(token.slice(0, len))) {
        holdBackChars = Math.max(holdBackChars, len);
        break;
      }
    }
  }

  const safeEnd = accumulatedRaw.length - holdBackChars;
  return {
    visibleNarration: safeEnd > 0 ? accumulatedRaw.slice(0, safeEnd) : '',
    delimiterDetected: false,
  };
}

/**
 * Parses either delimited turn output (`<Thai narration>\n---STATE_JSON---\n{...}`)
 * or pure JSON turn output (`{ "narration": "...", ... }`).
 */
export function parseDelimitedTurnOutput(raw: string): Record<string, unknown> | null {
  if (!raw || !raw.trim()) return null;

  const delimiterIdx = raw.indexOf(TURN_STATE_DELIMITER);
  if (delimiterIdx !== -1) {
    const prosePart = raw.slice(0, delimiterIdx).trim();
    const metaPart = raw.slice(delimiterIdx + TURN_STATE_DELIMITER.length).trim();
    const meta = extractJsonObject(metaPart) || {};
    const narration =
      prosePart || (typeof meta.narration === 'string' ? meta.narration.trim() : '');
    if (!narration) return null;
    return {
      ...meta,
      narration,
    };
  }

  const jsonParsed = extractJsonObject(raw);
  if (jsonParsed && typeof jsonParsed.narration === 'string' && jsonParsed.narration.trim()) {
    return jsonParsed;
  }

  // Graceful fallback if the stream finished pure Thai prose without delimiter/JSON
  const cleaned = raw.trim();
  if (
    cleaned.length >= 20 &&
    !/^\s*[{[<]/.test(cleaned) &&
    !/^\s*```/i.test(cleaned)
  ) {
    return {
      narration: cleaned,
    };
  }

  return null;
}
