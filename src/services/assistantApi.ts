import type {
  AssistantHistoryTurn,
  AssistantStudentContext,
} from '../domain/assistantContext';
import { buildAuthHeaders } from './sessionToken';

export interface AssistantApiSuccess {
  ok: true;
  reply: string;
}

export interface AssistantApiFailure {
  ok: false;
  reason:
    | 'API_KEY_NOT_CONFIGURED'
    | 'SESSION_REQUIRED'
    | 'TIMEOUT'
    | 'CANCELLED'
    | 'NETWORK_ERROR'
    | 'RATE_LIMIT'
    | 'AUTH_ERROR'
    | 'UPSTREAM_ERROR';
  message: string;
  canRetry: boolean;
  offerBuiltInGuide: boolean;
}

export type AssistantApiResult = AssistantApiSuccess | AssistantApiFailure;

const CLIENT_TIMEOUT_MS = 28_000;
const CLIENT_RETRY_DELAY_MS = 900;

async function singleAssistantAttempt(params: {
  question: string;
  history: AssistantHistoryTurn[];
  studentContext: AssistantStudentContext;
  signal?: AbortSignal;
}): Promise<{ result: AssistantApiResult; retryable: boolean }> {
  const controller = new AbortController();
  let timedOut = false;
  let externallyCancelled = false;

  const onExternalAbort = () => {
    externallyCancelled = true;
    controller.abort();
  };

  if (params.signal) {
    if (params.signal.aborted) {
      return {
        retryable: false,
        result: {
          ok: false,
          reason: 'CANCELLED',
          message: 'Request cancelled.',
          canRetry: true,
          offerBuiltInGuide: false,
        },
      };
    }
    params.signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  const timer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, CLIENT_TIMEOUT_MS);

  try {
    const res = await fetch('/api/ai/assistant', {
      method: 'POST',
      headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'same-origin',
      body: JSON.stringify({
        question: params.question,
        history: params.history,
        studentContext: params.studentContext,
      }),
      signal: controller.signal,
    });

    const rawText = await res.text();
    let payload: {
      available?: boolean;
      reply?: string;
      reason?: string;
      message?: string;
      error?: string;
    } | null = null;

    if (rawText) {
      try {
        payload = JSON.parse(rawText) as {
          available?: boolean;
          reply?: string;
          reason?: string;
          message?: string;
          error?: string;
        };
      } catch {
        payload = null;
      }
    }

    if (
      res.ok &&
      payload?.available &&
      typeof payload.reply === 'string' &&
      payload.reply.trim()
    ) {
      return {
        retryable: false,
        result: {
          ok: true,
          reply: payload.reply.trim(),
        },
      };
    }

    if (payload?.reason === 'API_KEY_NOT_CONFIGURED') {
      return {
        retryable: false,
        result: {
          ok: false,
          reason: 'API_KEY_NOT_CONFIGURED',
          message:
            payload.message ||
            'Live AI chat is not configured on the server right now (missing GEMINI_API_KEY).',
          canRetry: false,
          offerBuiltInGuide: true,
        },
      };
    }

    if (payload?.reason === 'SESSION_REQUIRED' || res.status === 401) {
      return {
        retryable: false,
        result: {
          ok: false,
          reason: 'SESSION_REQUIRED',
          message:
            payload?.error ||
            payload?.message ||
            'Your session has expired. Please sign in again to continue.',
          canRetry: false,
          offerBuiltInGuide: false,
        },
      };
    }

    if (payload?.reason === 'AUTH_ERROR' || res.status === 403) {
      return {
        retryable: false,
        result: {
          ok: false,
          reason: 'AUTH_ERROR',
          message:
            payload?.message ||
            payload?.error ||
            'The AI service rejected the request configuration. Please try again later.',
          canRetry: false,
          offerBuiltInGuide: true,
        },
      };
    }

    if (res.status === 429 || payload?.reason === 'RATE_LIMIT') {
      return {
        retryable: true,
        result: {
          ok: false,
          reason: 'RATE_LIMIT',
          message:
            payload?.message ||
            'The Career Assistant is busy right now. Please wait a few seconds and try again.',
          canRetry: true,
          offerBuiltInGuide: true,
        },
      };
    }

    if (res.status === 504 || payload?.reason === 'TIMEOUT') {
      return {
        retryable: true,
        result: {
          ok: false,
          reason: 'TIMEOUT',
          message:
            payload?.message ||
            'The assistant took too long to respond. Please try again.',
          canRetry: true,
          offerBuiltInGuide: true,
        },
      };
    }

    const isTransientStatus = res.status >= 500 && res.status <= 504;
    return {
      retryable: isTransientStatus,
      result: {
        ok: false,
        reason: 'UPSTREAM_ERROR',
        message:
          payload?.message ||
          payload?.error ||
          'The Career Assistant could not respond right now. Please try again.',
        canRetry: true,
        offerBuiltInGuide: true,
      },
    };
  } catch (err) {
    if (externallyCancelled) {
      return {
        retryable: false,
        result: {
          ok: false,
          reason: 'CANCELLED',
          message: 'Response cancelled. You can send another question anytime.',
          canRetry: true,
          offerBuiltInGuide: false,
        },
      };
    }
    if (timedOut || (err instanceof DOMException && err.name === 'AbortError')) {
      return {
        retryable: false,
        result: {
          ok: false,
          reason: 'TIMEOUT',
          message:
            'The assistant took too long to respond. Please check your connection and try again.',
          canRetry: true,
          offerBuiltInGuide: true,
        },
      };
    }
    return {
      retryable: true,
      result: {
        ok: false,
        reason: 'NETWORK_ERROR',
        message:
          'Could not reach the Career Assistant right now. Please check your internet connection and try again.',
        canRetry: true,
        offerBuiltInGuide: true,
      },
    };
  } finally {
    window.clearTimeout(timer);
    if (params.signal) {
      params.signal.removeEventListener('abort', onExternalAbort);
    }
  }
}

export async function requestCareerAssistantReply(params: {
  question: string;
  history: AssistantHistoryTurn[];
  studentContext: AssistantStudentContext;
  signal?: AbortSignal;
}): Promise<AssistantApiResult> {
  const first = await singleAssistantAttempt(params);
  if (first.result.ok || !first.retryable || params.signal?.aborted) {
    return first.result;
  }

  // At most one bounded client-side retry after short backoff for transient 429/5xx/network glitches
  await new Promise<void>((resolve) => {
    const t = window.setTimeout(resolve, CLIENT_RETRY_DELAY_MS);
    params.signal?.addEventListener(
      'abort',
      () => {
        window.clearTimeout(t);
        resolve();
      },
      { once: true }
    );
  });

  if (params.signal?.aborted) {
    return {
      ok: false,
      reason: 'CANCELLED',
      message: 'Response cancelled.',
      canRetry: true,
      offerBuiltInGuide: false,
    };
  }

  const second = await singleAssistantAttempt(params);
  return second.result;
}
