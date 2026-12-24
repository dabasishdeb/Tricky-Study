import { useState } from 'react';
import {
  ArrowLeft,
  Languages,
  Sun,
  Moon,
  Send,
  MessageSquare,
  Sparkles,
  Mic,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { answerFromDocument } from '../utils/documentProcessor';
import { Button, Card, Input, EmptyState, Skeleton } from '../components/ui';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  source?: string;
}

export function DocumentChatPage() {
  const { t, lang, toggleLang, theme, toggleTheme, goBack, activeDoc } = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const loading = false;

  const handleVoiceInput = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;
    if (!SpeechRec) return;

    const rec = new SpeechRec() as {
      lang: string;
      interimResults: boolean;
      onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
    };
    rec.lang = lang === 'bn' ? 'bn-BD' : 'en-US';
    rec.interimResults = false;
    rec.onresult = (e) => {
      const transcript = e.results[0]?.[0]?.transcript || '';
      if (transcript) setInput(transcript);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    setListening(true);
    rec.start();
  };

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    const docReply = activeDoc ? answerFromDocument(activeDoc, trimmed) : null;
    const reply: ChatMessage = {
      id: `a-${Date.now()}`,
      role: 'assistant',
      text: docReply
        ? docReply.text
        : lang === 'bn'
        ? 'অনুগ্রহ করে প্রথমে Upload পেজ থেকে একটি PDF বা নোট আপলোড করুন।'
        : 'Please upload a PDF or note from the Upload page first so I can answer from your document.',
      source: docReply ? docReply.source : undefined,
    };
    setMessages((prev) => [...prev, reply]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/85 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<ArrowLeft className="w-4 h-4" />}
            onClick={goBack}
          >
            {t.chat.backHome}
          </Button>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLang}
              leftIcon={<Languages className="w-4 h-4" />}
            >
              {t.nav.toggleLang}
            </Button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={t.nav.toggleTheme}
              className="w-9 h-9 inline-flex items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1">{t.chat.title}</h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)]">{t.chat.subtitle}</p>
        </div>

        {/* Quick Prompts (derived from activeDoc) */}
        {activeDoc && (
          <div className="flex flex-wrap gap-2">
            {(lang === 'bn'
              ? [
                  `${activeDoc.keyTerms[0] || activeDoc.title} সহজভাবে বোঝাও`,
                  `${activeDoc.title}-এর মূল সারাংশ দাও`,
                  `${activeDoc.title} থেকে পরীক্ষার টিপস দাও`,
                ]
              : [
                  `Explain ${activeDoc.keyTerms[0] || activeDoc.title} simply`,
                  `Summarize ${activeDoc.title}`,
                  `Give 2 exam tips from ${activeDoc.title}`,
                ]
            ).map((prompt) => (
              <Button
                key={prompt}
                variant="outline"
                size="sm"
                leftIcon={<Sparkles className="w-3.5 h-3.5 text-[var(--accent-primary)]" />}
                onClick={() => sendMessage(prompt)}
              >
                {prompt}
              </Button>
            ))}
          </div>
        )}

        {/* Messages */}
        <Card className="flex-1 flex flex-col gap-4 min-h-[280px]">
          {messages.length === 0 && !loading ? (
            <EmptyState
              icon={<MessageSquare className="w-6 h-6" />}
              title={t.chat.emptyTitle}
              description={t.chat.emptyDesc}
            />
          ) : (
            <div data-testid="chat-messages" className="flex flex-col gap-3">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`p-3.5 rounded-[var(--radius-md)] max-w-[85%] text-sm ${
                    m.role === 'user'
                      ? 'self-end bg-[var(--accent-primary)] text-white'
                      : 'self-start bg-[var(--bg-tertiary)] text-[var(--text-primary)]'
                  }`}
                >
                  <p>{m.text}</p>
                  {m.source && (
                    <span className="inline-block mt-2 text-xs px-2 py-0.5 rounded-[var(--radius-full)] bg-[var(--accent-soft)] text-[var(--accent-primary)] font-semibold">
                      {m.source}
                    </span>
                  )}
                </div>
              ))}
              {loading && (
                <div className="self-start w-2/3 flex flex-col gap-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              )}
            </div>
          )}
        </Card>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex gap-2"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.chat.placeholder}
          />
          <Button
            type="button"
            variant={listening ? 'danger' : 'outline'}
            onClick={handleVoiceInput}
            aria-label="Voice input"
            leftIcon={<Mic className="w-4 h-4" />}
          >
            {listening ? (lang === 'bn' ? 'শুনছি...' : 'Listening...') : ''}
          </Button>
          <Button type="submit" disabled={!input.trim() || loading} leftIcon={<Send className="w-4 h-4" />}>
            {t.chat.sendBtn}
          </Button>
        </form>
      </main>
    </div>
  );
}
