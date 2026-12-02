import React, { useEffect, useRef, useState } from 'react';
import { MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { useCareerOS } from '../../context/CareerOSContext';
import { buildBuiltInCareerGuideReply } from '../../domain/journeyEngine';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  sourceLabel?: 'Career Assistant (AI)' | 'Built-in Career Guide';
}

const STARTER_PROMPTS = [
  'What should I do next?',
  'Which skills should I learn first?',
  'Suggest a beginner project for me',
  'How do I build my student resume?',
];

export function AssistantDrawer() {
  const {
    workspace,
    primaryCareer,
    isAssistantOpen,
    openAssistant,
    closeAssistant,
  } = useCareerOS();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome_msg',
      role: 'assistant',
      text: 'Hi! Ask me anything about choosing a career, your roadmap steps, skills to learn, or beginner projects.',
      sourceLabel: 'Built-in Career Guide',
    },
  ]);
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [liveAiNotice, setLiveAiNotice] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isAssistantOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isAssistantOpen]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && isAssistantOpen) {
        closeAssistant();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isAssistantOpen, closeAssistant]);

  const askQuestion = async (rawText: string) => {
    const question = rawText.trim();
    if (!question || isSending) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: question,
    };
    setMessages((prev) => [...prev, userMsg]);
    setDraft('');
    setIsSending(true);

    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ question }),
      });
      const payload = (await res.json()) as {
        available?: boolean;
        reply?: string;
        message?: string;
      };

      if (payload.available && payload.reply) {
        setLiveAiNotice(null);
        setMessages((prev) => [
          ...prev,
          {
            id: `a_${Date.now()}`,
            role: 'assistant',
            text: payload.reply!,
            sourceLabel: 'Career Assistant (AI)',
          },
        ]);
      } else {
        setLiveAiNotice(
          payload.message ||
            'Live AI chat is not connected right now, so replies below come from our Built-in Career Guide.'
        );
        const guideReply = buildBuiltInCareerGuideReply(
          question,
          workspace,
          primaryCareer
        );
        setMessages((prev) => [
          ...prev,
          {
            id: `g_${Date.now()}`,
            role: 'assistant',
            text: guideReply,
            sourceLabel: 'Built-in Career Guide',
          },
        ]);
      }
    } catch {
      setLiveAiNotice(
        'Live AI chat is currently offline, so replies below come from our Built-in Career Guide.'
      );
      const guideReply = buildBuiltInCareerGuideReply(
        question,
        workspace,
        primaryCareer
      );
      setMessages((prev) => [
        ...prev,
        {
          id: `g_${Date.now()}`,
          role: 'assistant',
          text: guideReply,
          sourceLabel: 'Built-in Career Guide',
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <>
      {/* Consistent floating Assistant button */}
      {!isAssistantOpen ? (
        <button
          type="button"
          onClick={openAssistant}
          aria-label="Open Career Assistant"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium shadow-md hover:bg-blue-700 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#090E1A]"
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          <span>Ask Assistant</span>
        </button>
      ) : null}

      {/* Slide-over Assistant Drawer */}
      {isAssistantOpen ? (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Career Assistant"
        >
          <div
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-[1px]"
            onClick={closeAssistant}
            aria-hidden="true"
          />

          <div className="relative w-full max-w-md h-full bg-white dark:bg-[#0D1322] border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col">
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-[#0B132B] dark:text-white font-display">
                    Career Assistant
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {primaryCareer
                      ? `Helping with ${primaryCareer.title}`
                      : 'Simple guidance for your next step'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeAssistant}
                aria-label="Close Career Assistant"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {liveAiNotice ? (
              <div className="px-5 py-2.5 bg-slate-50 dark:bg-slate-900/70 border-b border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                {liveAiNotice}
              </div>
            ) : null}

            {/* Messages */}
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
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-[#0B132B] dark:bg-slate-800/80 dark:text-slate-100'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                  </div>
                  {msg.sourceLabel ? (
                    <span className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                      {msg.sourceLabel}
                    </span>
                  ) : null}
                </div>
              ))}
              {isSending ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Thinking...
                </p>
              ) : null}
              <div ref={endRef} />
            </div>

            {/* Quick question starters */}
            <div className="px-5 pb-3 flex flex-wrap gap-1.5">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isSending}
                  onClick={() => void askQuestion(prompt)}
                  className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 text-slate-600 hover:border-blue-400 hover:text-blue-700 dark:border-slate-700 dark:text-slate-300 dark:hover:border-blue-500 transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void askQuestion(draft);
              }}
              className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 shrink-0"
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
                className="flex-1 h-10 px-3.5 text-sm rounded-lg bg-slate-50 border border-slate-200 text-[#0B132B] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
              />
              <button
                type="submit"
                disabled={isSending || !draft.trim()}
                aria-label="Send question"
                className="h-10 px-3.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors cursor-pointer flex items-center justify-center"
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
