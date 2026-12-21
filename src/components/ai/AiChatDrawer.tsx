import { useEffect, useRef, useState, type FormEvent } from 'react';
import { RotateCcw, Send, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { askAiAssistant } from '../../lib/gemini';
import type { ChatMessage } from '../../types/database';
import { formatSimpleMarkdown } from '../../utils/format';

interface ExtendedChatMessage extends ChatMessage {
  source?: 'gemini' | 'local';
}

const WELCOME_MSG: ExtendedChatMessage = {
  id: 'welcome',
  role: 'ai',
  text: 'Halo Owner! Saya **AI Asisten Laporan BRILink**. Saya terhubung langsung dengan data kas, transaksi, dan anomali semua cabang secara real-time. Pilih pertanyaan cepat di atas atau ketik pertanyaan Anda.',
};

const QUICK_PROMPTS = [
  {
    label: 'Bandingkan profit cabang',
    prompt: 'Bandingkan profit & performa semua cabang hari ini',
  },
  {
    label: 'Cek anomali',
    prompt: 'Cek semua transaksi mencurigakan & anomali',
  },
  {
    label: 'Saran Drop / Setor',
    prompt: 'Cabang mana yang butuh Drop Cash atau Setor Tunai?',
  },
  {
    label: 'Ringkasan hari ini',
    prompt: 'Buat ringkasan eksekutif laporan kas hari ini',
  },
];

export function AiChatDrawer() {
  const { state, accounting, anomalies } = useAuth();
  const [messages, setMessages] = useState<ExtendedChatMessage[]>([WELCOME_MSG]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (question: string) => {
    const q = question.trim();
    if (!q || sending) return;

    const userMsg: ExtendedChatMessage = { id: `u-${Date.now()}`, role: 'user', text: q };
    const placeholderId = `a-${Date.now() + 1}`;
    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: placeholderId, role: 'ai', text: 'Sedang menganalisis data live...' },
    ]);
    setInput('');
    setSending(true);

    try {
      const res = await askAiAssistant('chat', state, accounting, anomalies, q);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === placeholderId ? { ...m, text: res.text, source: res.source } : m
        )
      );
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="treasury-card rounded-2xl overflow-hidden flex flex-col h-[calc(100dvh-260px)] min-h-[430px] max-h-[600px]">
      {/* Header */}
      <div className="px-4 py-3.5 bg-gradient-to-r from-bri-navy to-bri-dark text-white flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-bri-orange" />
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-[13px] sm:text-sm leading-tight truncate">
              AI Asisten Laporan Owner
            </h3>
            <p className="text-[10.5px] text-blue-200/80 truncate mt-0.5">
              Terhubung langsung ke data kas &amp; arsip tutup buku
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            setMessages([
              {
                id: `reset-${Date.now()}`,
                role: 'ai',
                text: 'Riwayat chat direset. Ada yang bisa saya bantu analisis dari data BRILink hari ini?',
              },
            ])
          }
          title="Reset riwayat chat"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[11px] font-semibold shrink-0 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
      </div>

      {/* Single-Row Scrollable Quick Prompts on Mobile */}
      <div className="px-3 py-2.5 bg-slate-50 border-b border-slate-200/80 flex items-center gap-1.5 overflow-x-auto sm:flex-wrap">
        {QUICK_PROMPTS.map((qp) => (
          <button
            key={qp.label}
            type="button"
            disabled={sending}
            onClick={() => void sendMessage(qp.prompt)}
            className="px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-bri-blue hover:text-bri-blue disabled:opacity-50 text-[11px] font-semibold text-slate-600 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            {qp.label}
          </button>
        ))}
      </div>

      {/* Chat Messages */}
      <div className="flex-1 p-3.5 sm:p-4 overflow-y-auto space-y-3 text-xs bg-white">
        {messages.map((m) => {
          const isUser = m.role === 'user';
          return (
            <div key={m.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
              <div
                className={`max-w-[88%] sm:max-w-[80%] px-3.5 py-2.5 rounded-2xl leading-relaxed ${
                  isUser
                    ? 'bg-gradient-to-r from-bri-navy to-bri-dark text-white rounded-br-sm'
                    : 'bg-slate-50 text-slate-800 rounded-bl-sm border border-slate-200/80'
                }`}
              >
                {isUser ? (
                  m.text
                ) : (
                  <div
                    className="space-y-1"
                    dangerouslySetInnerHTML={{ __html: formatSimpleMarkdown(m.text) }}
                  />
                )}
              </div>
              {!isUser && m.source && (
                <span
                  className={`mt-1 px-2 py-0.5 rounded-full text-[9px] font-bold ${
                    m.source === 'gemini'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-slate-100 text-slate-500 border border-slate-200'
                  }`}
                >
                  {m.source === 'gemini' ? 'Gemini AI Live' : 'Analisis Lokal'}
                </span>
              )}
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="p-2.5 sm:p-3 border-t border-slate-200 bg-slate-50/70 flex items-center gap-2"
      >
        <input
          type="text"
          required
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Tanya profit, cabang, atau anomali..."
          className="flex-1 h-10 px-3.5 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-bri-blue focus:ring-2 focus:ring-bri-blue/15"
        />
        <button
          type="submit"
          disabled={sending}
          aria-label="Kirim pertanyaan"
          className="h-10 px-4 rounded-xl bg-gradient-to-r from-bri-navy to-bri-dark hover:opacity-95 disabled:opacity-60 text-white text-xs font-bold shrink-0 inline-flex items-center gap-1.5 transition-all cursor-pointer"
        >
          <Send className="w-3.5 h-3.5 text-bri-orange" />
          <span className="hidden sm:inline">Kirim</span>
        </button>
      </form>
    </div>
  );
}
