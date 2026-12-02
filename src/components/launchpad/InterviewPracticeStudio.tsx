import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  Loader2,
  Mic,
  RefreshCw,
  Send,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { CAREER_CATALOG } from '../../data/careerCatalog';
import { useCareerOS } from '../../context/CareerOSContext';
import {
  INTERVIEW_DIFFICULTIES,
  INTERVIEW_EDUCATION_LEVELS,
  INTERVIEW_FOCUS_TYPES,
  INTERVIEW_SAMPLE_CAREERS,
} from '../../domain/interviewEngine';
import {
  evaluateInterviewAnswer,
  generateInterviewQuestion,
} from '../../services/interviewApi';
import type {
  InterviewAnswerFeedback,
  InterviewDifficulty,
  InterviewFocusType,
  InterviewPracticeQuestion,
} from '../../types/domain';
import { ActionButton, Panel, SectionHeader } from '../ui/Primitives';

export function InterviewPracticeStudio() {
  const {
    workspace,
    primaryCareer,
    authReady,
    authUser,
    refreshAuthSession,
    triggerClickSound,
    triggerSuccessSound,
  } = useCareerOS();

  const careerOptions = useMemo(() => {
    const items: Array<{ title: string; domain: string }> = [];
    const seen = new Set<string>();
    const add = (title: string, domain: string) => {
      const key = title.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      items.push({ title, domain });
    };
    if (primaryCareer) {
      add(primaryCareer.title, primaryCareer.domain);
    }
    for (const c of INTERVIEW_SAMPLE_CAREERS) {
      add(c.title, c.domain);
    }
    for (const c of CAREER_CATALOG) {
      add(c.title, c.domain);
    }
    return items;
  }, [primaryCareer]);

  const defaultEducationLevel = useMemo(() => {
    const yr = workspace.studentProfile.academicYear;
    if (yr.includes('9–10')) return 'High School (Class 9–10)';
    if (yr.includes('11–12')) return 'High School (Class 11–12)';
    if (yr.includes('Graduate') || yr.includes('Grad')) {
      return 'Graduate / Recent Grad';
    }
    return 'College Undergraduate';
  }, [workspace.studentProfile.academicYear]);

  const [selectedCareerTitle, setSelectedCareerTitle] = useState(
    primaryCareer?.title || careerOptions[0]?.title || 'Software Engineer'
  );
  const [educationLevel, setEducationLevel] = useState(defaultEducationLevel);
  const [focusType, setFocusType] = useState<InterviewFocusType>(
    'Conceptual & Basics'
  );
  const [difficulty, setDifficulty] = useState<InterviewDifficulty>('Beginner');

  const [currentQuestion, setCurrentQuestion] =
    useState<InterviewPracticeQuestion | null>(null);
  const [previousPrompts, setPreviousPrompts] = useState<string[]>([]);
  const [writtenAnswer, setWrittenAnswer] = useState('');
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);

  const [feedback, setFeedback] = useState<InterviewAnswerFeedback | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [completedCount, setCompletedCount] = useState(0);

  const selectedCareerObj =
    careerOptions.find((c) => c.title === selectedCareerTitle) ?? careerOptions[0];

  const handleGenerateQuestion = async () => {
    if (!authReady || isGenerating) return;
    triggerClickSound();
    setErrorMessage(null);
    setFeedback(null);
    setWrittenAnswer('');
    setSelectedOption(null);
    setShowHint(false);
    setIsGenerating(true);

    try {
      const payload = {
        careerTitle: selectedCareerObj.title,
        domain: selectedCareerObj.domain,
        educationLevel,
        focusType,
        difficulty,
        previousPrompts,
      };
      let res = await generateInterviewQuestion(payload);

      if (!res.ok && res.reason === 'SESSION_REQUIRED' && authUser) {
        const synced = await refreshAuthSession();
        if (synced) {
          res = await generateInterviewQuestion(payload);
        }
      }

      if (res.ok) {
        setCurrentQuestion(res.question);
        setPreviousPrompts((prev) => [...prev, res.question.prompt].slice(-8));
        triggerSuccessSound();
      } else {
        setErrorMessage(res.message);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentQuestion || !authReady || isEvaluating) return;
    setErrorMessage(null);

    if (
      currentQuestion.questionType === 'open-ended' &&
      writtenAnswer.trim().length < 5
    ) {
      setErrorMessage('Please write at least a brief sentence before submitting.');
      return;
    }
    if (
      currentQuestion.questionType === 'multiple-choice' &&
      selectedOption === null
    ) {
      setErrorMessage('Please pick one option before submitting.');
      return;
    }

    setIsEvaluating(true);
    try {
      const payload = {
        question: currentQuestion,
        studentAnswer:
          currentQuestion.questionType === 'multiple-choice' &&
          selectedOption !== null
            ? currentQuestion.options?.[selectedOption] ?? ''
            : writtenAnswer.trim(),
        selectedOptionIndex:
          currentQuestion.questionType === 'multiple-choice' &&
          selectedOption !== null
            ? selectedOption
            : undefined,
      };
      let res = await evaluateInterviewAnswer(payload);

      if (!res.ok && res.reason === 'SESSION_REQUIRED' && authUser) {
        const synced = await refreshAuthSession();
        if (synced) {
          res = await evaluateInterviewAnswer(payload);
        }
      }

      if (res.ok) {
        setFeedback(res.feedback);
        setCompletedCount((c) => c + 1);
        triggerSuccessSound();
      } else {
        setErrorMessage(res.message);
      }
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Studio Setup Panel */}
      <Panel className="p-5 sm:p-6">
        <SectionHeader
          meta={
            completedCount > 0
              ? `Interview Practice Studio · ${completedCount} question${
                  completedCount === 1 ? '' : 's'
                } practised this session`
              : 'Interview Practice Studio · Powered by Gemini'
          }
          title="Practise Realistic Career Interviews"
          subtitle="Choose any career path, education stage, and focus area. Answer one question at a time and receive honest, structured feedback."
        />

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label
              htmlFor="interview-career-select"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Career or Domain
            </label>
            <select
              id="interview-career-select"
              value={selectedCareerTitle}
              onChange={(e) => setSelectedCareerTitle(e.target.value)}
              className="w-full h-10 px-3 text-xs sm:text-sm rounded-xl bg-indigo-50/50 border border-indigo-200/80 text-[#0B132B] dark:bg-[#091026] dark:border-indigo-400/25 dark:text-white"
            >
              {careerOptions.map((c) => (
                <option key={c.title} value={c.title}>
                  {c.title} ({c.domain})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="interview-edu-select"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Education Level
            </label>
            <select
              id="interview-edu-select"
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value)}
              className="w-full h-10 px-3 text-xs sm:text-sm rounded-xl bg-indigo-50/50 border border-indigo-200/80 text-[#0B132B] dark:bg-[#091026] dark:border-indigo-400/25 dark:text-white"
            >
              {INTERVIEW_EDUCATION_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="interview-focus-select"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Practice Focus
            </label>
            <select
              id="interview-focus-select"
              value={focusType}
              onChange={(e) => setFocusType(e.target.value as InterviewFocusType)}
              className="w-full h-10 px-3 text-xs sm:text-sm rounded-xl bg-indigo-50/50 border border-indigo-200/80 text-[#0B132B] dark:bg-[#091026] dark:border-indigo-400/25 dark:text-white"
            >
              {INTERVIEW_FOCUS_TYPES.map((ft) => (
                <option key={ft} value={ft}>
                  {ft}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="interview-difficulty-select"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Difficulty
            </label>
            <select
              id="interview-difficulty-select"
              value={difficulty}
              onChange={(e) =>
                setDifficulty(e.target.value as InterviewDifficulty)
              }
              className="w-full h-10 px-3 text-xs sm:text-sm rounded-xl bg-indigo-50/50 border border-indigo-200/80 text-[#0B132B] dark:bg-[#091026] dark:border-indigo-400/25 dark:text-white"
            >
              {INTERVIEW_DIFFICULTIES.map((diff) => (
                <option key={diff} value={diff}>
                  {diff}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Questions adapt to your chosen field — supporting Science, Medicine, Law, Commerce, Design, Engineering & Tech.
          </p>
          <ActionButton
            onClick={() => void handleGenerateQuestion()}
            disabled={isGenerating || isEvaluating}
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating Question...</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                <span>
                  {currentQuestion ? 'Generate New Question' : 'Start Practice Question'}
                </span>
              </>
            )}
          </ActionButton>
        </div>
      </Panel>

      {/* Honest Error Display */}
      {errorMessage ? (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-amber-50/90 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-amber-950 dark:text-amber-200"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <span>{errorMessage}</span>
          </div>
          <ActionButton
            variant="secondary"
            size="sm"
            disabled={isGenerating}
            onClick={() => void handleGenerateQuestion()}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Try Again</span>
          </ActionButton>
        </div>
      ) : null}

      {/* Active Question Workspace */}
      {currentQuestion ? (
        <Panel className="p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-lg font-semibold bg-indigo-100/90 text-indigo-800 dark:bg-indigo-500/20 dark:text-cyan-200">
                {currentQuestion.careerTitle}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {currentQuestion.focusType}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {currentQuestion.difficulty}
              </span>
            </div>

            {currentQuestion.hint ? (
              <button
                type="button"
                onClick={() => setShowHint((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-cyan-300 hover:underline cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
              </button>
            ) : null}
          </div>

          <div className="rounded-2xl p-5 bg-gradient-to-br from-indigo-50/90 via-white to-sky-50/70 dark:from-[#0F193B] dark:via-[#121C44] dark:to-[#181642] border border-indigo-200/70 dark:border-indigo-400/25">
            <p className="text-base sm:text-lg font-semibold text-[#0B132B] dark:text-white font-display leading-snug">
              {currentQuestion.prompt}
            </p>
            {showHint && currentQuestion.hint ? (
              <div className="mt-3 pt-3 border-t border-indigo-200/60 dark:border-indigo-400/20 flex items-start gap-2 text-xs text-indigo-900 dark:text-indigo-200">
                <Lightbulb className="w-4 h-4 shrink-0 text-amber-500 mt-0.5" />
                <span>{currentQuestion.hint}</span>
              </div>
            ) : null}
          </div>

          <form onSubmit={handleSubmitAnswer} className="space-y-4">
            {currentQuestion.questionType === 'multiple-choice' &&
            currentQuestion.options ? (
              <fieldset className="space-y-2.5">
                <legend className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                  Select the best answer:
                </legend>
                {currentQuestion.options.map((opt, idx) => {
                  const chosen = selectedOption === idx;
                  const showCorrect =
                    Boolean(feedback) &&
                    currentQuestion.correctOptionIndex === idx;
                  const showWrongChoice =
                    Boolean(feedback) &&
                    chosen &&
                    currentQuestion.correctOptionIndex !== idx;

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={Boolean(feedback) || isEvaluating}
                      onClick={() => setSelectedOption(idx)}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-all flex items-center gap-3 cursor-pointer disabled:cursor-default ${
                        showCorrect
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-200'
                          : showWrongChoice
                          ? 'border-rose-400 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-200'
                          : chosen
                          ? 'border-indigo-500 bg-indigo-50/90 dark:border-cyan-400 dark:bg-indigo-500/20 text-[#0B132B] dark:text-white'
                          : 'border-indigo-100 dark:border-indigo-400/20 bg-white/80 dark:bg-[#091026] text-slate-700 dark:text-slate-200 hover:border-indigo-300 dark:hover:border-indigo-400/40'
                      }`}
                    >
                      <span className="w-6 h-6 rounded-full border border-current text-xs font-mono font-semibold flex items-center justify-center shrink-0">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="flex-1">{opt}</span>
                      {showCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      ) : showWrongChoice ? (
                        <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                      ) : null}
                    </button>
                  );
                })}
              </fieldset>
            ) : (
              <div>
                <label
                  htmlFor="interview-written-answer"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Your Answer
                </label>
                <textarea
                  id="interview-written-answer"
                  rows={4}
                  disabled={Boolean(feedback) || isEvaluating}
                  value={writtenAnswer}
                  onChange={(e) => setWrittenAnswer(e.target.value)}
                  placeholder="Write how you would answer this in a real conversation or interview..."
                  className="w-full px-4 py-3 text-sm rounded-xl bg-white dark:bg-[#091026] border border-indigo-200/80 dark:border-indigo-400/25 text-[#0B132B] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 disabled:opacity-75"
                />
              </div>
            )}

            {!feedback ? (
              <div className="flex flex-wrap items-center justify-end gap-3">
                <ActionButton
                  variant="ghost"
                  size="sm"
                  disabled={isGenerating || isEvaluating}
                  onClick={() => void handleGenerateQuestion()}
                >
                  Skip & Try Another
                </ActionButton>
                <ActionButton
                  type="submit"
                  disabled={
                    isEvaluating ||
                    (currentQuestion.questionType === 'open-ended'
                      ? !writtenAnswer.trim()
                      : selectedOption === null)
                  }
                >
                  {isEvaluating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Reviewing Answer...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Submit for Feedback</span>
                    </>
                  )}
                </ActionButton>
              </div>
            ) : null}
          </form>

          {/* Structured Feedback Display */}
          {feedback ? (
            <div className="pt-5 border-t border-indigo-100/80 dark:border-indigo-400/20 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-5 h-5 text-indigo-600 dark:text-cyan-300" />
                  <h3 className="font-display text-base font-bold text-[#0B132B] dark:text-white">
                    {feedback.scoreLabel}
                  </h3>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                    feedback.isObjective
                      ? feedback.isCorrect
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200'
                      : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-cyan-200'
                  }`}
                >
                  {feedback.isObjective
                    ? 'Objective MCQ Check'
                    : 'Indicative Feedback (Not an Exam Score)'}
                </span>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {feedback.summary}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl p-4 bg-emerald-50/75 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-700/40">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-2">
                    What Went Well
                  </h4>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-emerald-950 dark:text-emerald-100">
                    {feedback.whatWentWell.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl p-4 bg-amber-50/75 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-700/40">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-2">
                    What to Improve
                  </h4>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-amber-950 dark:text-amber-100">
                    {feedback.whatToImprove.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <ArrowRight className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-xl p-4 bg-indigo-50/70 dark:bg-[#0D1636] border border-indigo-200/70 dark:border-indigo-400/20">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-cyan-300 mb-1.5">
                  Model Answer / Key Takeaway
                </h4>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {feedback.modelAnswer}
                </p>
              </div>

              {feedback.disclaimer ? (
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {feedback.disclaimer}
                </p>
              ) : null}

              <div className="flex justify-end pt-1">
                <ActionButton
                  onClick={() => void handleGenerateQuestion()}
                  disabled={isGenerating}
                >
                  <span>Next Practice Question</span>
                  <ArrowRight className="w-4 h-4" />
                </ActionButton>
              </div>
            </div>
          ) : null}
        </Panel>
      ) : null}
    </div>
  );
}
