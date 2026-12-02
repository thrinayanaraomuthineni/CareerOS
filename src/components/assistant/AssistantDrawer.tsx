import React, { useEffect, useRef } from 'react';
import {
  AlertCircle,
  Loader2,
  MessageCircle,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { useCareerOS } from '../../context/CareerOSContext';
import { useCareerAssistant } from '../../hooks/useCareerAssistant';
import { AssistantMessageText } from './AssistantMessageText';

const STARTER_PROMPTS = [
  'What career options are available after Class 12 Commerce?',
  'Which subjects or skills should I focus on next?',
  'Suggest a beginner project for me',
  'How do I start building my resume?',
];

export function AssistantDrawer() {
  const { primaryCareer, isAssistantOpen, openAssistant, closeAssistant } =
    useCareerOS();

  const {
    messages,
    draft,
    setDraft,
    isSending,
    errorState,
    sendQuestion,
    retryLastQuestion,
    cancelRequest,
    useBuiltInGuide,
  } = useCareerAssistant(
    'Hi! Ask me anything about careers across any stream, subjects, exams, skills, projects, or building your resume.'
  );

  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isAssistantOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, errorState, isSending, isAssistantOpen]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && isAssistantOpen) {
        closeAssistant();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isAssistantOpen, closeAssistant]);

  return (
    <>
      {!isAssistantOpen ? (
        <button
          type="button"
          onClick={openAssistant}
          aria-label="Open Career Assistant"
          className="fixed bottom-[72px] right-4 lg:bottom-5 lg:right-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#2563EB] via-[#4F46E5] to-[#7C3AED] text-white text-sm font-medium shadow-[0_10px_28px_-8px_rgba(79,70,229,0.65)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#050816]"
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          <span>Ask Assistant</span>
        </button>
      ) : null}

      {isAssistantOpen ? (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Career Assistant"
        >
          <div
            className="fixed inset-0 bg-[#050816]/45"
            onClick={closeAssistant}
            aria-hidden="true"
          />

          <div className="relative w-full max-w-md h-full bg-gradient-to-b from-[#F1F5FF] via-[#F4F0FF] to-[#ECF2FF] dark:bg-none dark:bg-[#0A1128] border-l border-indigo-200/90 dark:border-indigo-400/20 shadow-2xl flex flex-col">
            <div className="px-5 py-4 border-b border-indigo-200/75 dark:border-indigo-400/15 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-cyan-300 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-[#0B132B] dark:text-white font-display">
                    Career Assistant
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-indigo-200/70 truncate">
                    {primaryCareer
                      ? `Helping with ${primaryCareer.title}`
                      : 'Simple guidance across all career areas'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeAssistant}
                aria-label="Close Career Assistant"
                className="p-2 rounded-lg text-slate-500 hover:bg-indigo-50 dark:text-slate-400 dark:hover:bg-indigo-500/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white shadow-[0_6px_18px_-8px_rgba(37,99,235,0.5)]'
                        : 'bg-white/90 text-[#0B132B] dark:bg-[#121D42] dark:text-slate-100 border border-indigo-200/80 dark:border-indigo-400/15 shadow-[0_4px_16px_-10px_rgba(79,70,229,0.22)]'
                    }`}
                  >
                    {msg.role === 'assistant' ? (
                      <AssistantMessageText text={msg.text} />
                    ) : (
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    )}
                  </div>
                  {msg.sourceLabel ? (
                    <span className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                      {msg.sourceLabel}
                    </span>
                  ) : null}
                </div>
              ))}

              {errorState ? (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-amber-50/85 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-900/60 space-y-2.5 text-xs text-amber-950 dark:text-amber-200"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                    <p className="leading-relaxed">{errorState.message}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {errorState.canRetry ? (
                      <button
                        type="button"
                        onClick={() => void retryLastQuestion()}
                        disabled={isSending}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Try Again</span>
                      </button>
                    ) : null}
                    {errorState.offerBuiltInGuide ? (
                      <button
                        type="button"
                        onClick={useBuiltInGuide}
                        className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#0D1533] border border-amber-300 dark:border-amber-800 text-xs font-medium text-[#0B132B] dark:text-slate-100 hover:bg-amber-50 dark:hover:bg-[#131F48] cursor-pointer"
                      >
                        Get Built-in Career Guide Tip
                      </button>
                    ) : null}
                  </div>
                </div>
              ) : null}

              {isSending ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-indigo-50/70 dark:bg-[#111B3D] border border-indigo-100 dark:border-indigo-400/20 text-xs text-slate-600 dark:text-indigo-200"
                >
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600 dark:text-cyan-300" />
                    <span>Thinking...</span>
                  </span>
                  <button
                    type="button"
                    onClick={cancelRequest}
                    className="text-xs font-medium text-slate-500 hover:text-[#0B132B] dark:text-slate-400 dark:hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : null}
              <div ref={endRef} />
            </div>

            {messages.length <= 1 ? (
              <div className="px-5 pb-3 flex flex-wrap gap-1.5 shrink-0">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={isSending}
                    onClick={() => void sendQuestion(prompt)}
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-indigo-200/80 text-slate-600 hover:border-indigo-400 hover:text-indigo-700 disabled:opacity-50 dark:border-indigo-400/25 dark:text-slate-300 dark:hover:border-cyan-400 dark:hover:text-cyan-200 transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            ) : null}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendQuestion(draft);
              }}
              className="p-4 border-t border-indigo-200/75 dark:border-indigo-400/15 flex items-center gap-2 shrink-0"
            >
              <label htmlFor="assistant-drawer-input" className="sr-only">
                Ask Career Assistant a question
              </label>
              <input
                id="assistant-drawer-input"
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Ask a question..."
                className="flex-1 h-10 px-3.5 text-sm rounded-xl bg-white/90 border border-indigo-200/90 text-[#0B132B] placeholder:text-slate-500/80 focus:outline-none focus:bg-white focus:border-indigo-500 dark:bg-[#0D1533] dark:border-indigo-400/25 dark:text-white"
              />
              <button
                type="submit"
                disabled={isSending || !draft.trim()}
                aria-label="Send question"
                className="h-10 px-3.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white hover:brightness-110 disabled:opacity-50 transition-all cursor-pointer flex items-center justify-center"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
