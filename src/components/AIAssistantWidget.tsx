import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, MessageCircle, MessageSquareText, Send, X } from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import {
  ASSISTANT_TOPICS,
  type AssistantTopic,
} from '../data/siteContent';
import { logAssistantInteraction } from '../lib/cmsService';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  jumpTarget?: AssistantTopic['jumpTarget'];
  jumpLabel?: string;
}

export default function AIAssistantWidget() {
  const { t, isRtl, currentCode } = useLanguage();
  const { settings, hasCustomSettings } = useSiteData();
  const greetingText =
    hasCustomSettings && currentCode === 'en'
      ? settings.assistantGreeting
      : t.assistant.greeting;
  const fallbackText =
    hasCustomSettings && currentCode === 'en'
      ? settings.assistantFallback
      : t.assistant.fallbackReply;

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'greeting',
      role: 'assistant',
      text: greetingText,
    },
  ]);

  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep greeting updated when visitor switches language or admin edits copy
  useEffect(() => {
    setMessages((prev) =>
      prev.map((msg) => (msg.id === 'greeting' ? { ...msg, text: greetingText } : msg)),
    );
  }, [greetingText]);

  useEffect(() => {
    if (!open) return;
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const getAssistantReply = (query: string): Omit<ChatMessage, 'id' | 'role'> => {
    const normalized = query.toLowerCase();

    let bestIndex = -1;
    let score = 0;

    ASSISTANT_TOPICS.forEach((topic, index) => {
      let matches = 0;
      for (const kw of topic.keywords) {
        if (normalized.includes(kw)) matches += 1;
      }
      if (matches > score) {
        score = matches;
        bestIndex = index;
      }
    });

    if (bestIndex >= 0) {
      const baseTopic = ASSISTANT_TOPICS[bestIndex];
      const localized = t.assistant.topics.find((item) => item.id === baseTopic.id);
      return {
        text: localized?.reply || baseTopic.reply,
        jumpTarget: baseTopic.jumpTarget,
        jumpLabel: localized?.jumpLabel || baseTopic.jumpLabel,
      };
    }

    return {
      text: fallbackText,
      jumpTarget: 'contact',
      jumpLabel: t.assistant.fallbackJump,
    };
  };

  const sendMessage = (text: string, presetId?: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    let matchedTopic = presetId || 'general';
    let reply: Omit<ChatMessage, 'id' | 'role'>;
    if (presetId) {
      const baseTopic = ASSISTANT_TOPICS.find((item) => item.id === presetId);
      const localized = t.assistant.topics.find((item) => item.id === presetId);
      reply = {
        text: localized?.reply || baseTopic?.reply || fallbackText,
        jumpTarget: baseTopic?.jumpTarget || 'contact',
        jumpLabel: localized?.jumpLabel || baseTopic?.jumpLabel || t.assistant.fallbackJump,
      };
    } else {
      const found = ASSISTANT_TOPICS.find((topic) =>
        topic.keywords.some((kw) => trimmed.toLowerCase().includes(kw)),
      );
      if (found) matchedTopic = found.id;
      reply = getAssistantReply(trimmed);
    }

    const assistantMessage: ChatMessage = {
      id: `bot-${Date.now() + 1}`,
      role: 'assistant',
      ...reply,
    };

    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setInput('');
    void logAssistantInteraction({
      question: trimmed,
      matchedTopic,
      language: currentCode,
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendMessage(input);
  };

  const handleJump = (target?: AssistantTopic['jumpTarget']) => {
    if (!target) return;
    setOpen(false);
    document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
  };

  if (!settings.showAssistant) {
    return null;
  }

  return (
    <div
      className={`fixed bottom-4 z-40 flex flex-col sm:bottom-6 ${
        isRtl ? 'left-4 items-start sm:left-6' : 'right-4 items-end sm:right-6'
      }`}
    >
      <AnimatePresence>
        {open && (
          <motion.aside
            key="ai-assistant-drawer"
            aria-label="AI Assistant chat panel"
            initial={{ opacity: 0, y: 18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mb-3 flex w-[calc(100vw-2rem)] max-w-[370px] flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-[var(--shadow-floating)]"
          >
            {/* Panel Header */}
            <div className="flex items-center justify-between bg-navy px-4 py-3.5 text-white">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-crimson text-white">
                  <MessageSquareText className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-bold leading-tight">{t.assistant.title}</h2>
                  <p className="text-[11px] text-slate-300">{t.assistant.subtitle}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.assistant.triggerClose}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Chat History */}
            <div className="max-h-[290px] space-y-3 overflow-y-auto bg-slate-band px-4 py-4">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'rounded-br-sm bg-emerald-deep text-white'
                        : 'rounded-bl-sm border border-border-subtle bg-surface text-espresso shadow-2xs'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {msg.jumpLabel && msg.jumpTarget && (
                    <motion.button
                      type="button"
                      whileHover={{ x: 2 }}
                      onClick={() => handleJump(msg.jumpTarget)}
                      className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-gold-btn hover:text-gold-hover cursor-pointer"
                    >
                      {msg.jumpLabel}
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </motion.button>
                  )}
                </motion.div>
              ))}
              <div ref={endRef} />
            </div>

            {/* 4 Quick-Prompt Chips */}
            <div className="flex flex-wrap gap-1.5 border-t border-border-subtle bg-surface px-4 py-3">
              {t.assistant.topics.map((topic) => (
                <motion.button
                  key={topic.id}
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => sendMessage(topic.chipLabel, topic.id)}
                  className="rounded-full border border-gold/35 bg-slate-band px-3 py-1 text-xs font-semibold text-espresso transition-colors hover:border-gold hover:bg-gold-soft hover:text-emerald-deep cursor-pointer"
                >
                  {topic.chipLabel}
                </motion.button>
              ))}
            </div>

            {/* Input Form */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-border-subtle bg-surface px-3 py-2.5"
            >
              <label htmlFor="ai-assistant-input" className="sr-only">
                {t.assistant.inputPlaceholder}
              </label>
              <input
                ref={inputRef}
                id="ai-assistant-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t.assistant.inputPlaceholder}
                className="min-w-0 flex-1 rounded-lg border border-border-subtle bg-slate-band px-3 py-2 text-sm text-espresso placeholder:text-text-muted/75 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
              />
              <motion.button
                type="submit"
                whileTap={{ scale: 0.92 }}
                aria-label="Send message"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gold-btn text-white transition-colors hover:bg-gold-hover cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </motion.button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Floating Trigger Button (Icon Only) */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? t.assistant.triggerClose : t.assistant.triggerOpen}
        title={open ? t.assistant.triggerClose : t.assistant.triggerOpen}
        className={`inline-flex h-14 w-14 items-center justify-center rounded-full text-white shadow-[var(--shadow-floating)] ring-2 ring-white/25 transition-colors duration-150 cursor-pointer ${
          !open
            ? 'assistant-float bg-gold-btn hover:bg-gold-hover'
            : 'bg-emerald-deep hover:bg-emerald-rich'
        }`}
      >
        {open ? (
          <X className="h-6 w-6" aria-hidden="true" />
        ) : (
          <MessageCircle className="h-6 w-6" aria-hidden="true" />
        )}
      </motion.button>
    </div>
  );
}
