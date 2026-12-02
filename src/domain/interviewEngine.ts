import type {
  InterviewAnswerFeedback,
  InterviewDifficulty,
  InterviewFocusType,
  InterviewPracticeQuestion,
} from '../types/domain';

export const INTERVIEW_FOCUS_TYPES: readonly InterviewFocusType[] = [
  'Conceptual & Basics',
  'Scenario & Problem Solving',
  'Behavioral & Communication',
  'Quick Multiple-Choice Check',
];

export const INTERVIEW_DIFFICULTIES: readonly InterviewDifficulty[] = [
  'Beginner',
  'Intermediate',
];

export const INTERVIEW_EDUCATION_LEVELS: readonly string[] = [
  'High School (Class 9–10)',
  'High School (Class 11–12)',
  'College Undergraduate',
  'Graduate / Recent Grad',
];

export const INTERVIEW_SAMPLE_CAREERS: ReadonlyArray<{
  title: string;
  domain: string;
}> = [
  { title: 'Product Manager', domain: 'Product Management' },
  { title: 'Software Engineer', domain: 'Software Engineering' },
  { title: 'AI Engineer', domain: 'AI & Machine Learning' },
  { title: 'Data Analyst', domain: 'Data Science & Analytics' },
  { title: 'Clinical Psychologist', domain: 'Medicine & Healthcare' },
  { title: 'Chartered Accountant', domain: 'Commerce, Finance & Business' },
  { title: 'Financial Analyst', domain: 'Commerce, Finance & Business' },
  { title: 'UX / Product Designer', domain: 'UX & Product Design' },
  { title: 'Doctor / General Physician', domain: 'Medicine & Healthcare' },
  { title: 'Civil Engineer', domain: 'Civil & Core Engineering' },
  { title: 'Corporate Lawyer', domain: 'Arts, Humanities & Law' },
  { title: 'Research Scientist', domain: 'Science & Research' },
];

export function buildInterviewQuestionPrompt(params: {
  careerTitle: string;
  domain: string;
  educationLevel: string;
  focusType: InterviewFocusType;
  difficulty: InterviewDifficulty;
  previousPrompts: string[];
}): string {
  const isMcq = params.focusType === 'Quick Multiple-Choice Check';
  const medicalGuard = /medicine|doctor|surgeon|physician|healthcare|nurse|pharmac/i.test(
    `${params.careerTitle} ${params.domain}`
  )
    ? 'IMPORTANT FOR MEDICINE/HEALTHCARE: Ask only age-appropriate educational knowledge, study reasoning, or communication/ethics questions — NEVER clinical diagnosis or medical licensing exam questions.'
    : '';

  const avoidList =
    params.previousPrompts.length > 0
      ? `Avoid repeating or paraphrasing these previously asked questions:\n${params.previousPrompts
          .slice(-6)
          .map((q, i) => `${i + 1}. ${q}`)
          .join('\n')}`
      : '';

  return [
    'You are CareerOS Interview Practice Studio, a supportive beginner-friendly career coach.',
    `Generate ONE realistic, practical practice question for a student interested in: ${params.careerTitle} (${params.domain}).`,
    `Student Education Level: ${params.educationLevel}.`,
    `Interview Focus: ${params.focusType}.`,
    `Difficulty: ${params.difficulty}.`,
    medicalGuard,
    avoidList,
    isMcq
      ? 'Format as a multiple-choice conceptual/reasoning question with EXACTLY 4 clear options and 1 unambiguously correct answer (0-indexed correctOptionIndex).'
      : 'Format as an open-ended interview question suited to the student education level, with a brief helpful hint and 3 concise expected key points.',
    'Return ONLY valid JSON matching this exact schema (no markdown fences, no extra prose):',
    isMcq
      ? '{"prompt":"...","hint":"...","options":["Option A","Option B","Option C","Option D"],"correctOptionIndex":0,"keyPointsExpected":["...","..."]}'
      : '{"prompt":"...","hint":"...","keyPointsExpected":["...","...","..."]}',
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildInterviewFeedbackPrompt(params: {
  question: InterviewPracticeQuestion;
  studentAnswer: string;
  selectedOptionIndex?: number;
}): string {
  const isMcq = params.question.questionType === 'multiple-choice';
  const selectedText =
    isMcq &&
    typeof params.selectedOptionIndex === 'number' &&
    params.question.options?.[params.selectedOptionIndex]
      ? params.question.options[params.selectedOptionIndex]
      : params.studentAnswer;

  const expectedOptionText =
    isMcq &&
    typeof params.question.correctOptionIndex === 'number' &&
    params.question.options?.[params.question.correctOptionIndex]
      ? params.question.options[params.question.correctOptionIndex]
      : '';

  return [
    'You are CareerOS Interview Practice Studio evaluating a student practice answer.',
    `Career: ${params.question.careerTitle} (${params.question.domain}).`,
    `Education Level: ${params.question.educationLevel}.`,
    `Question Type: ${params.question.questionType} (${params.question.focusType}).`,
    `Question: ${params.question.prompt}`,
    isMcq
      ? `Options: ${JSON.stringify(params.question.options ?? [])}\nCorrect Option: ${expectedOptionText}\nStudent Selected: ${selectedText}`
      : `Expected Key Points: ${JSON.stringify(params.question.keyPointsExpected ?? [])}\nStudent Written Answer: ${params.studentAnswer}`,
    'Be encouraging, specific, honest, and beginner-friendly. Never invent facts about the student.',
    isMcq
      ? 'Explain clearly why the right option works and give a concise takeaway.'
      : 'Provide an indicativeScore from 1 to 10 clearly meant as indicative learning feedback (not an objective exam grade), 2-3 specific strengths in whatWentWell, 2-3 actionable improvements in whatToImprove, and a concise modelAnswer.',
    'Return ONLY valid JSON matching this exact schema (no markdown fences):',
    '{"summary":"...","whatWentWell":["..."],"whatToImprove":["..."],"modelAnswer":"...","indicativeScore":7}',
  ].join('\n');
}

function extractJsonObject(rawText: string): Record<string, unknown> | null {
  const trimmed = rawText.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace <= firstBrace) return null;
  try {
    const parsed = JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    return null;
  }
  return null;
}

export function parseGeneratedInterviewQuestion(
  rawText: string,
  meta: {
    careerTitle: string;
    domain: string;
    educationLevel: string;
    focusType: InterviewFocusType;
    difficulty: InterviewDifficulty;
  }
): InterviewPracticeQuestion | null {
  const parsed = extractJsonObject(rawText);
  if (!parsed) return null;

  const prompt =
    typeof parsed.prompt === 'string' ? parsed.prompt.trim().slice(0, 800) : '';
  if (prompt.length < 10) return null;

  const hint =
    typeof parsed.hint === 'string' ? parsed.hint.trim().slice(0, 300) : undefined;
  const keyPointsExpected = Array.isArray(parsed.keyPointsExpected)
    ? parsed.keyPointsExpected
        .filter((k): k is string => typeof k === 'string')
        .map((k) => k.trim().slice(0, 220))
        .filter(Boolean)
        .slice(0, 5)
    : [];

  const wantsMcq = meta.focusType === 'Quick Multiple-Choice Check';
  const rawOptions = Array.isArray(parsed.options)
    ? parsed.options
        .filter((o): o is string => typeof o === 'string')
        .map((o) => o.trim().slice(0, 240))
        .filter(Boolean)
        .slice(0, 4)
    : [];

  const hasValidMcq =
    wantsMcq &&
    rawOptions.length === 4 &&
    typeof parsed.correctOptionIndex === 'number' &&
    Number.isInteger(parsed.correctOptionIndex) &&
    parsed.correctOptionIndex >= 0 &&
    parsed.correctOptionIndex < 4;

  return {
    id: `iq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    careerTitle: meta.careerTitle,
    domain: meta.domain,
    educationLevel: meta.educationLevel,
    focusType: meta.focusType,
    difficulty: meta.difficulty,
    questionType: hasValidMcq ? 'multiple-choice' : 'open-ended',
    prompt,
    hint,
    options: hasValidMcq ? rawOptions : undefined,
    correctOptionIndex: hasValidMcq ? (parsed.correctOptionIndex as number) : undefined,
    keyPointsExpected,
  };
}

export function parseInterviewFeedback(
  rawText: string,
  question: InterviewPracticeQuestion,
  selectedOptionIndex?: number
): InterviewAnswerFeedback | null {
  const parsed = extractJsonObject(rawText);
  if (!parsed) return null;

  const summary =
    typeof parsed.summary === 'string' ? parsed.summary.trim().slice(0, 500) : '';
  const modelAnswer =
    typeof parsed.modelAnswer === 'string'
      ? parsed.modelAnswer.trim().slice(0, 1200)
      : '';
  if (!summary && !modelAnswer) return null;

  const cleanList = (value: unknown): string[] =>
    Array.isArray(value)
      ? value
          .filter((item): item is string => typeof item === 'string')
          .map((item) => item.trim().slice(0, 280))
          .filter(Boolean)
          .slice(0, 4)
      : [];

  const whatWentWell = cleanList(parsed.whatWentWell);
  const whatToImprove = cleanList(parsed.whatToImprove);

  if (
    question.questionType === 'multiple-choice' &&
    typeof question.correctOptionIndex === 'number' &&
    typeof selectedOptionIndex === 'number'
  ) {
    const isCorrect = selectedOptionIndex === question.correctOptionIndex;
    return {
      isObjective: true,
      isCorrect,
      scoreLabel: isCorrect ? 'Correct Answer (1 / 1)' : 'Not Quite Yet (0 / 1)',
      scoreValue: isCorrect ? 1 : 0,
      scoreMax: 1,
      summary:
        summary ||
        (isCorrect
          ? 'Great job — you selected the strongest option for this concept.'
          : 'Good attempt! Review the reasoning below to strengthen this concept.'),
      whatWentWell:
        whatWentWell.length > 0
          ? whatWentWell
          : [
              isCorrect
                ? 'You identified the accurate concept clearly.'
                : 'Practising tricky conceptual checks builds strong fundamentals.',
            ],
      whatToImprove:
        whatToImprove.length > 0
          ? whatToImprove
          : isCorrect
          ? ['Try explaining why the other three options are weaker to deepen mastery.']
          : ['Review the model explanation below and notice what distinguished the right option.'],
      modelAnswer:
        modelAnswer ||
        (question.options?.[question.correctOptionIndex] ??
          'Review the key principles for this topic.'),
    };
  }

  const rawScore =
    typeof parsed.indicativeScore === 'number' && Number.isFinite(parsed.indicativeScore)
      ? Math.max(1, Math.min(10, Math.round(parsed.indicativeScore)))
      : undefined;

  return {
    isObjective: false,
    scoreLabel: rawScore
      ? `Indicative Practice Rating: ${rawScore} / 10`
      : 'Qualitative Practice Feedback',
    scoreValue: rawScore,
    scoreMax: rawScore ? 10 : undefined,
    summary:
      summary || 'Thoughtful effort! Here is how you can make your answer even clearer.',
    whatWentWell:
      whatWentWell.length > 0
        ? whatWentWell
        : ['You engaged directly with the prompt and shared your thinking.'],
    whatToImprove:
      whatToImprove.length > 0
        ? whatToImprove
        : ['Try adding one concrete example or step-by-step reason to strengthen your answer.'],
    modelAnswer:
      modelAnswer ||
      'A strong response clearly defines the goal, walks through 2–3 logical steps, and finishes with a concise example.',
    disclaimer:
      'Indicative feedback only — designed to help you practise and reflect, not an objective test score.',
  };
}
