import { useCallback, useEffect, useRef, useState } from 'react';
import { useCareerOS } from '../context/CareerOSContext';
import {
  buildStudentContextSnapshot,
  type AssistantHistoryTurn,
} from '../domain/assistantContext';
import { buildBuiltInCareerGuideReply } from '../domain/journeyEngine';
import { requestCareerAssistantReply } from '../services/assistantApi';

export interface AssistantChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  sourceLabel?: 'Career Assistant (AI)' | 'Built-in Career Guide';
}

export interface AssistantErrorState {
  message: string;
  lastQuestion: string;
  canRetry: boolean;
  offerBuiltInGuide: boolean;
}

export function useCareerAssistant(initialWelcome: string) {
  const { workspace, primaryCareer, authReady, authUser, refreshAuthSession } =
    useCareerOS();

  const [messages, setMessages] = useState<AssistantChatMessage[]>([
    {
      id: 'welcome_msg',
      role: 'assistant',
      text: initialWelcome,
    },
  ]);
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorState, setErrorState] = useState<AssistantErrorState | null>(null);

  const inFlightRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesRef = useRef<AssistantChatMessage[]>(messages);
  messagesRef.current = messages;

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const executeRequest = useCallback(
    async (question: string, historyToSend: AssistantHistoryTurn[]) => {
      if (inFlightRef.current || !authReady) return;
      inFlightRef.current = true;
      setIsSending(true);
      setErrorState(null);

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const studentContext = buildStudentContextSnapshot(
          workspace,
          primaryCareer
        );

        let result = await requestCareerAssistantReply({
          question,
          history: historyToSend,
          studentContext,
          signal: controller.signal,
        });

        // If backend returned SESSION_REQUIRED while UI has an active user, re-sync session once transparently
        if (
          !result.ok &&
          result.reason === 'SESSION_REQUIRED' &&
          authUser &&
          !controller.signal.aborted
        ) {
          const stillSignedIn = await refreshAuthSession();
          if (stillSignedIn && !controller.signal.aborted) {
            result = await requestCareerAssistantReply({
              question,
              history: historyToSend,
              studentContext,
              signal: controller.signal,
            });
          }
        }

        if (result.ok) {
          setMessages((prev) => [
            ...prev,
            {
              id: `a_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              role: 'assistant',
              text: result.reply,
              sourceLabel: 'Career Assistant (AI)',
            },
          ]);
        } else if (result.reason !== 'CANCELLED') {
          setErrorState({
            message: result.message,
            lastQuestion: question,
            canRetry: result.canRetry,
            offerBuiltInGuide: result.offerBuiltInGuide,
          });
        }
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        inFlightRef.current = false;
        setIsSending(false);
      }
    },
    [workspace, primaryCareer, authReady, authUser, refreshAuthSession]
  );

  const sendQuestion = useCallback(
    async (rawText: string) => {
      const question = rawText.trim();
      if (!question || inFlightRef.current) return;

      // Capture conversation history prior to appending the new message
      const priorHistory: AssistantHistoryTurn[] = messagesRef.current
        .filter((m) => m.id !== 'welcome_msg')
        .map((m) => ({ role: m.role, text: m.text }));

      const userMsg: AssistantChatMessage = {
        id: `u_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        role: 'user',
        text: question,
      };
      setMessages((prev) => [...prev, userMsg]);
      setDraft('');

      await executeRequest(question, priorHistory);
    },
    [executeRequest]
  );

  const retryLastQuestion = useCallback(async () => {
    if (!errorState || inFlightRef.current) return;
    const questionToRetry = errorState.lastQuestion;

    // Exclude the trailing user message matching this retry so history stays clean
    const current = messagesRef.current.filter((m) => m.id !== 'welcome_msg');
    const historyWithoutLast =
      current.length > 0 &&
      current[current.length - 1].role === 'user' &&
      current[current.length - 1].text === questionToRetry
        ? current.slice(0, -1)
        : current;

    await executeRequest(
      questionToRetry,
      historyWithoutLast.map((m) => ({ role: m.role, text: m.text }))
    );
  }, [errorState, executeRequest]);

  const cancelRequest = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }, []);

  const useBuiltInGuide = useCallback(() => {
    if (!errorState) return;
    const reply = buildBuiltInCareerGuideReply(
      errorState.lastQuestion,
      workspace,
      primaryCareer
    );
    setMessages((prev) => [
      ...prev,
      {
        id: `g_${Date.now()}`,
        role: 'assistant',
        text: reply,
        sourceLabel: 'Built-in Career Guide',
      },
    ]);
    setErrorState(null);
  }, [errorState, workspace, primaryCareer]);

  return {
    messages,
    draft,
    setDraft,
    isSending,
    errorState,
    sendQuestion,
    retryLastQuestion,
    cancelRequest,
    useBuiltInGuide,
  };
}
