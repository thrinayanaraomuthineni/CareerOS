import type {
  InterviewAnswerFeedback,
  InterviewDifficulty,
  InterviewFocusType,
  InterviewPracticeQuestion,
} from '../types/domain';
import { buildAuthHeaders } from './sessionToken';

export type InterviewQuestionApiResult =
  | { ok: true; question: InterviewPracticeQuestion }
  | { ok: false; message: string; reason?: string };

export type InterviewFeedbackApiResult =
  | { ok: true; feedback: InterviewAnswerFeedback }
  | { ok: false; message: string; reason?: string };

async function postInterviewEndpoint<T>(
  url: string,
  body: Record<string, unknown>
): Promise<{ ok: boolean; status: number; payload: T | null }> {
  const maxAttempts = 2;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
        credentials: 'same-origin',
        body: JSON.stringify(body),
      });
      const payload = (await res.json().catch(() => null)) as T | null;
      if (
        !res.ok &&
        attempt === 0 &&
        (res.status === 429 || res.status === 502 || res.status === 503 || res.status === 504)
      ) {
        await new Promise((r) => setTimeout(r, 850));
        continue;
      }
      return { ok: res.ok, status: res.status, payload };
    } catch {
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 850));
        continue;
      }
      return { ok: false, status: 0, payload: null };
    }
  }
  return { ok: false, status: 0, payload: null };
}

export async function generateInterviewQuestion(params: {
  careerTitle: string;
  domain: string;
  educationLevel: string;
  focusType: InterviewFocusType;
  difficulty: InterviewDifficulty;
  previousPrompts: string[];
}): Promise<InterviewQuestionApiResult> {
  const { ok, payload } = await postInterviewEndpoint<{
    available?: boolean;
    question?: InterviewPracticeQuestion;
    message?: string;
    reason?: string;
    error?: string;
  }>('/api/ai/interview/question', params);

  if (ok && payload?.available && payload.question) {
    return { ok: true, question: payload.question };
  }

  return {
    ok: false,
    reason: payload?.reason,
    message:
      payload?.message ||
      payload?.error ||
      'Unable to generate a practice question right now. Please try again.',
  };
}

export async function evaluateInterviewAnswer(params: {
  question: InterviewPracticeQuestion;
  studentAnswer: string;
  selectedOptionIndex?: number;
}): Promise<InterviewFeedbackApiResult> {
  const { ok, payload } = await postInterviewEndpoint<{
    available?: boolean;
    feedback?: InterviewAnswerFeedback;
    message?: string;
    reason?: string;
    error?: string;
  }>('/api/ai/interview/feedback', params);

  if (ok && payload?.available && payload.feedback) {
    return { ok: true, feedback: payload.feedback };
  }

  return {
    ok: false,
    reason: payload?.reason,
    message:
      payload?.message ||
      payload?.error ||
      'Unable to evaluate your answer right now. Please try submitting again.',
  };
}
