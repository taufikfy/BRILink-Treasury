import { useEffect, useRef, useState, type FormEvent } from 'react';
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
  text: 'Halo Owner! Saya **AI Asisten Laporan BRILink**. Saya terhubung langsung dengan data kas, transaksi, dan anomali semua cabang secara real-time. Silakan pilih pertanyaan cepat di atas atau ketik pertanyaan Anda.',
};

const QUICK_PROMPTS = [
  {
    label: 'Bandingkan profit semua cabang',
    prompt: 'Bandingkan profit & performa semua cabang hari ini',
  },
  {
    label: 'Cek transaksi anomali',
    prompt: 'Cek semua transaksi mencurigakan & anomali',
  },
  {
    label: 'Rekomendasi Drop / Setor',
    prompt: 'Cabang mana yang butuh Drop Cash atau Setor Tunai?',
  },
  {
    label: 'Ringkasan eksekutif',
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
    <div className="treasury-card rounded-2xl overflow-hidden flex flex-col h-[560px]">
      <div className="p-4 bg-gradient-to-r from-bri-navy via-bri-dark to-bri-blue text-white flex items-center justify-between">
        <div>
          <h3 className="font-bold text-sm">AI Asisten Laporan Owner</h3>
          <p className="text-[11px] text-blue-200">
            Tanya apa saja tentang profit, saldo, cabang, atau anomali secara real-time
          </p>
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
          className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-semibold cursor-pointer"
        >
          Reset Chat
        </button>
      </div>

      <div className="p-3 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-1.5">
        {QUICK_PROMPTS.map((qp) => (
          <button
            key={qp.label}
            type="button"
            disabled={sending}
            onClick={() => void sendMessage(qp.prompt)}
            className="px-2.5 py-1 rounded-full bg-white border border-slate-200 hover:border-bri-blue text-[11px] font-semibold text-slate-700 cursor-pointer"
          >
            {qp.label}
          </button>
        ))}
      </div>

      <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs">
        {messages.map((m) => {
          const isUser = m.role === 'user';
          return (
            <div key={m.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
              <div
                className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl leading-relaxed ${
                  isUser
                    ? 'bg-bri-blue text-white rounded-br-none'
                    : 'bg-slate-100 text-slate-800 rounded-bl-none border border-slate-200'
                }`}
              >
                {isUser ? (
                  m.text
                ) : (
                  <div dangerouslySetInnerHTML={{ __html: formatSimpleMarkdown(m.text) }} />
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

      <form onSubmit={handleSubmit} className="p-3 border-t border-slate-200 bg-white flex gap-2">
        <input
          type="text"
          required
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ketik pertanyaan untuk AI Asisten Owner..."
          className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-bri-blue outline-none"
        />
        <button
          type="submit"
          disabled={sending}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-bri-navy to-bri-blue hover:opacity-95 disabled:opacity-60 text-white text-xs font-bold shrink-0 shadow-sm cursor-pointer"
        >
          Kirim
        </button>
      </form>
    </div>
  );
}
