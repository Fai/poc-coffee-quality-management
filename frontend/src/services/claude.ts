/**
 * The one path from the browser to Claude.
 *
 * The request goes to the dev-server path /api/claude, which adds the API key
 * server-side (see vite.config.ts). This module never sees a key.
 *
 * askClaude never rejects because Claude is unavailable: on any failure it
 * resolves with the saved answer and `source: 'cached'`. It only throws when
 * the caller aborts, or when a call was written without any saved answer.
 */

export type ClaudeSource = 'live' | 'cached';

export type FallbackReason =
  | 'offline'
  | 'no-key'
  | 'http'
  | 'network'
  | 'stream-error'
  | 'refusal'
  | 'max-tokens'
  | 'invalid'
  | 'timeout';

export type ClaudeEffort = 'low' | 'medium' | 'high';

export interface ClaudeMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface JsonRequest<T> {
  /** JSON Schema of the answer. Every object needs `additionalProperties: false` and `required`. */
  schema: Record<string, unknown>;
  /** Type guard for the parsed answer; also applied to the saved answer. */
  guard: (value: unknown) => value is T;
}

interface BaseOptions<T> {
  system: string;
  messages: ClaudeMessage[];
  /** Name of the saved answer: src/demo/cached/<cacheKey>.json */
  cacheKey: string;
  /** Used when no valid saved file exists for `cacheKey` (e.g. a rule-based answer). */
  fallback?: T | (() => T);
  /** Model for this call. Defaults to CLAUDE_MODEL; the chat agent passes CLAUDE_CHAT_MODEL. */
  model?: string;
  effort?: ClaudeEffort;
  maxTokens?: number;
  /** Called with the reasoning summary so far, as it streams. */
  onReasoning?: (summarySoFar: string) => void;
  /** Called with the answer text so far, as it streams. */
  onText?: (textSoFar: string) => void;
  signal?: AbortSignal;
}

export type AskClaudeJsonOptions<T> = BaseOptions<T> & { json: JsonRequest<T> };
export type AskClaudeTextOptions = BaseOptions<string> & { json?: undefined };

export interface ClaudeAnswer<T> {
  data: T;
  source: ClaudeSource;
  /** Why the saved answer was used. Absent for live answers. */
  reason?: FallbackReason;
  /** Technical detail for the console, never shown to the audience. */
  detail?: string;
  /** Model that produced a live answer. */
  model?: string;
}

export const CLAUDE_MODEL: string = import.meta.env.VITE_CLAUDE_MODEL || 'claude-fable-5-2';
/** Model for the chat agent (Ask the Chain): fast and cheap, so a conversation feels live. */
export const CLAUDE_CHAT_MODEL: string = import.meta.env.VITE_CLAUDE_CHAT_MODEL || 'claude-haiku-5-5';

/** Haiku has no server-side refusal fallback, so the parameter is only sent to models that have one. */
function supportsServerFallback(model: string): boolean {
  return !model.includes('haiku');
}

const FALLBACK_BETA = 'server-side-fallback-2026-07-01';
const DEFAULT_MAX_TOKENS = 32000;
const STATUS_TIMEOUT_MS = 2_000;
const FIRST_BYTE_TIMEOUT_MS = 20_000;
const IDLE_TIMEOUT_MS = 45_000;
const TOTAL_TIMEOUT_MS = 150_000;
/** When no live attempt is made, wait this long so the progress state still reads naturally. */
const CACHED_MIN_DELAY_MS = 1_200;

// ---------------------------------------------------------------------------
// Saved answers
// ---------------------------------------------------------------------------

const savedAnswers = (() => {
  const modules = import.meta.glob('../demo/cached/*.json', { eager: true, import: 'default' });
  const byKey: Record<string, unknown> = {};
  for (const [file, value] of Object.entries(modules)) {
    byKey[file.slice(file.lastIndexOf('/') + 1, -'.json'.length)] = value;
  }
  return byKey;
})();

/** Saved answer for a key, or undefined. Text answers are saved as `{ "text": "..." }`. */
export function getSavedAnswer(cacheKey: string): unknown {
  return savedAnswers[cacheKey];
}

function isSavedText(value: unknown): value is { text: string } {
  return typeof value === 'object' && value !== null && typeof (value as { text?: unknown }).text === 'string';
}

/** Dev only: store a live answer as the saved fallback for its key. Resolves false if it could not be saved. */
export async function saveAsFallback(cacheKey: string, answer: unknown): Promise<boolean> {
  if (!import.meta.env.DEV) return false;
  try {
    const res = await fetch('/api/demo-cache', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: cacheKey, answer: typeof answer === 'string' ? { text: answer } : answer }),
    });
    if (!res.ok) return false;
    savedAnswers[cacheKey] = typeof answer === 'string' ? { text: answer } : answer;
    return true;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Gateway status
// ---------------------------------------------------------------------------

let statusPromise: Promise<boolean> | null = null;

/** Whether the dev server has an API key. Remembered for the session once known. */
export function isClaudeConfigured(): Promise<boolean> {
  if (!statusPromise) {
    statusPromise = (async () => {
      const res = await fetch('/api/claude/status', { signal: AbortSignal.timeout(STATUS_TIMEOUT_MS) });
      if (!res.ok) return false;
      const body: unknown = await res.json();
      return typeof body === 'object' && body !== null && (body as { configured?: unknown }).configured === true;
    })().catch(() => {
      statusPromise = null; // a failed check is not remembered, so the next question tries again
      return false;
    });
  }
  return statusPromise;
}

// ---------------------------------------------------------------------------
// Live call
// ---------------------------------------------------------------------------

class LiveFailure extends Error {
  constructor(public reason: FallbackReason, detail: string) {
    super(detail);
  }
}

interface StreamEvent {
  type?: string;
  message?: { model?: string };
  delta?: { type?: string; text?: string; thinking?: string; stop_reason?: string | null };
  error?: { type?: string; message?: string };
}

interface LiveResult {
  text: string;
  model?: string;
}

function buildBody<T>(options: BaseOptions<T>, json: JsonRequest<T> | undefined, withFallbacks: boolean) {
  return {
    model: options.model ?? CLAUDE_MODEL,
    max_tokens: options.maxTokens ?? DEFAULT_MAX_TOKENS,
    stream: true,
    // Thinking is adaptive on every model used here; `summarized` makes the summary stream for the progress panel.
    thinking: { type: 'adaptive', display: 'summarized' },
    output_config: {
      effort: options.effort ?? 'medium',
      ...(json ? { format: { type: 'json_schema', schema: json.schema } } : {}),
    },
    // The system block (the lot record) is the stable prefix: cache it across demo questions.
    system: [{ type: 'text', text: options.system, cache_control: { type: 'ephemeral' } }],
    messages: options.messages,
    ...(withFallbacks ? { fallbacks: 'default' } : {}),
  };
}

async function streamLive<T>(
  options: BaseOptions<T>,
  json: JsonRequest<T> | undefined,
  withFallbacks: boolean,
): Promise<LiveResult> {
  const controller = new AbortController();
  let timedOut: string | null = null;
  const abortWith = (what: string) => () => {
    timedOut = what;
    controller.abort();
  };
  const onCallerAbort = () => controller.abort();
  options.signal?.addEventListener('abort', onCallerAbort, { once: true });

  const totalTimer = setTimeout(abortWith('total time limit'), TOTAL_TIMEOUT_MS);
  let waitTimer = setTimeout(abortWith('no first byte'), FIRST_BYTE_TIMEOUT_MS);
  const restartIdleTimer = () => {
    clearTimeout(waitTimer);
    waitTimer = setTimeout(abortWith('stream went idle'), IDLE_TIMEOUT_MS);
  };

  try {
    const res = await fetch('/api/claude', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(withFallbacks ? { 'anthropic-beta': FALLBACK_BETA } : {}),
      },
      body: JSON.stringify(buildBody(options, json, withFallbacks)),
      signal: controller.signal,
    });

    if (!res.ok || !res.body) {
      const errorText = await res.text().catch(() => '');
      // The fallback beta may not be enabled for this organisation: retry once without it.
      if (res.status === 400 && withFallbacks && /fallback/i.test(errorText)) {
        clearTimeout(totalTimer);
        clearTimeout(waitTimer);
        return await streamLive(options, json, false);
      }
      throw new LiveFailure(res.status === 503 ? 'no-key' : 'http', `HTTP ${res.status} ${errorText.slice(0, 300)}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let text = '';
    let reasoning = '';
    let model: string | undefined;
    let stopReason: string | null | undefined;
    let finished = false;

    const handle = (event: StreamEvent) => {
      switch (event.type) {
        case 'message_start':
          model = event.message?.model;
          break;
        case 'content_block_delta':
          if (event.delta?.type === 'thinking_delta' && event.delta.thinking) {
            reasoning += event.delta.thinking;
            options.onReasoning?.(reasoning);
          } else if (event.delta?.type === 'text_delta' && event.delta.text) {
            // A server-side fallback continues the same text, so plain concatenation stays correct.
            text += event.delta.text;
            options.onText?.(text);
          }
          break;
        case 'message_delta':
          if (event.delta?.stop_reason !== undefined) stopReason = event.delta.stop_reason;
          break;
        case 'message_stop':
          finished = true;
          break;
        case 'error':
          throw new LiveFailure('stream-error', `${event.error?.type ?? 'error'}: ${event.error?.message ?? ''}`);
        default:
          break; // ping, content_block_start/stop and future event types
      }
    };

    for (;;) {
      const { done, value } = await reader.read();
      restartIdleTimer();
      if (done) break;
      buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');
      let boundary: number;
      while ((boundary = buffer.indexOf('\n\n')) !== -1) {
        const block = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);
        const data = block
          .split('\n')
          .filter((line) => line.startsWith('data:'))
          .map((line) => line.slice(5).trimStart())
          .join('\n');
        if (!data) continue;
        let event: StreamEvent;
        try {
          event = JSON.parse(data) as StreamEvent;
        } catch {
          continue; // not an event we understand
        }
        handle(event);
      }
    }

    if (!finished) throw new LiveFailure('stream-error', 'stream ended before message_stop');
    if (stopReason === 'refusal') throw new LiveFailure('refusal', 'stop_reason: refusal');
    if (stopReason === 'max_tokens') throw new LiveFailure('max-tokens', 'stop_reason: max_tokens');
    return { text, model };
  } catch (error) {
    if (error instanceof LiveFailure) throw error;
    if (options.signal?.aborted) throw new DOMException('askClaude aborted', 'AbortError');
    if (timedOut) throw new LiveFailure('timeout', timedOut);
    throw new LiveFailure('network', error instanceof Error ? error.message : String(error));
  } finally {
    clearTimeout(totalTimer);
    clearTimeout(waitTimer);
    options.signal?.removeEventListener('abort', onCallerAbort);
  }
}

// ---------------------------------------------------------------------------
// askClaude
// ---------------------------------------------------------------------------

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (ms <= 0) return resolve();
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(new DOMException('askClaude aborted', 'AbortError'));
      },
      { once: true },
    );
  });
}

export function askClaude<T>(options: AskClaudeJsonOptions<T>): Promise<ClaudeAnswer<T>>;
export function askClaude(options: AskClaudeTextOptions): Promise<ClaudeAnswer<string>>;
export async function askClaude<T>(options: BaseOptions<T> & { json?: JsonRequest<T> }): Promise<ClaudeAnswer<T>> {
  const { json } = options;
  const startedAt = Date.now();

  // Text answers are strings, so in text mode T is string and these casts are sound.
  const accept = (value: unknown): value is T => (json ? json.guard(value) : typeof value === 'string' && value.trim() !== '');

  const cached = (reason: FallbackReason, detail?: string): ClaudeAnswer<T> => {
    const saved = getSavedAnswer(options.cacheKey);
    const candidate = json ? saved : isSavedText(saved) ? saved.text : undefined;
    let data: T;
    if (accept(candidate)) {
      data = candidate;
    } else if (options.fallback !== undefined) {
      data = typeof options.fallback === 'function' ? (options.fallback as () => T)() : options.fallback;
    } else {
      throw new Error(`askClaude: no valid saved answer for "${options.cacheKey}" (src/demo/cached/${options.cacheKey}.json)`);
    }
    if (import.meta.env.DEV) console.info(`[claude] saved answer "${options.cacheKey}" used: ${reason}${detail ? ` (${detail})` : ''}`);
    return { data, source: 'cached', reason, detail };
  };

  const cachedWithoutAttempt = async (reason: FallbackReason) => {
    await sleep(CACHED_MIN_DELAY_MS - (Date.now() - startedAt), options.signal);
    return cached(reason);
  };

  if (options.signal?.aborted) throw new DOMException('askClaude aborted', 'AbortError');
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return cachedWithoutAttempt('offline');
  if (!(await isClaudeConfigured())) return cachedWithoutAttempt('no-key');

  let live: LiveResult;
  try {
    live = await streamLive(options, json, supportsServerFallback(options.model ?? CLAUDE_MODEL));
  } catch (error) {
    if (error instanceof LiveFailure) return cached(error.reason, error.message);
    throw error;
  }

  let parsed: unknown = live.text;
  if (json) {
    try {
      parsed = JSON.parse(live.text);
    } catch {
      return cached('invalid', 'answer is not JSON');
    }
  }
  if (!accept(parsed)) return cached('invalid', 'answer does not match the expected shape');
  return { data: parsed, source: 'live', model: live.model };
}
