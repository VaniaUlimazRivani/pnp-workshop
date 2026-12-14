import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Bot, Copy, Check, Trash2, Image as ImageIcon } from "lucide-react";

const PERSONA_LABELS = {
  santai: "Asisten Santai",
  mentor: "Mentor Coding IT",
  moderator: "Moderator Diskusi",
};

function formatMessageTime(createdAt) {
  if (!createdAt) return "Mengirim...";
  try {
    const date =
      typeof createdAt.toDate === "function"
        ? createdAt.toDate()
        : new Date(createdAt);
    if (Number.isNaN(date.getTime())) return "Mengirim...";
    return date.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  } catch {
    return "Mengirim...";
  }
}

export default function MessageBubble({ message, currentUser, onDelete }) {
  const [copied, setCopied] = useState(false);

  const isAI = Boolean(message.isAI);
  const isMe = !isAI && message.senderId === currentUser?.uid;
  const timeLabel = formatMessageTime(message.createdAt);

  const handleCopyAiText = async () => {
    try {
      await navigator.clipboard.writeText(message.text || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Abaikan jika clipboard tidak tersedia
    }
  };

  // 1. Bubble Pesan AI (Biru-Cyan Cerah)
  if (isAI) {
    const personaName = PERSONA_LABELS[message.personaUsed] || "FireChat AI";

    return (
      <div className="flex items-start gap-3 max-w-3xl animate-msg-in">
        <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-orange-500 flex items-center justify-center shadow-md shadow-fuchsia-500/25 ring-2 ring-white flex-none mt-0.5">
          <Bot className="h-5 w-5 text-white" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-xs font-bold text-violet-700">FireChat AI</span>
            <span className="px-2 py-0.5 rounded-full bg-fuchsia-100 border border-fuchsia-200 text-[10px] font-bold text-fuchsia-700">
              {personaName}
            </span>
            <span className="text-[11px] text-slate-400">{timeLabel}</span>
          </div>

          <div className="rounded-2xl rounded-tl-sm bg-white/95 backdrop-blur-sm border border-violet-200/80 ring-1 ring-pink-100/80 px-4 py-3.5 shadow-md shadow-violet-100/50">
            <div className="ai-markdown">
              <ReactMarkdown>{message.text || ""}</ReactMarkdown>
            </div>

            <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-end">
              <button
                type="button"
                onClick={handleCopyAiText}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-500 hover:text-violet-700 hover:bg-violet-50 transition cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Salin Jawaban</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. Bubble Pesan Saya (Kanan — Biru Cerah)
  if (isMe) {
    return (
      <div className="group flex items-end justify-end gap-2 animate-msg-in">
        <button
          type="button"
          onClick={() => onDelete(message.id)}
          title="Hapus pesan"
          className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer mb-1"
          aria-label="Hapus pesan"
        >
          <Trash2 className="h-4 w-4" />
        </button>

        <div className="max-w-[82%] sm:max-w-[70%]">
          <div className="rounded-2xl rounded-br-sm bg-gradient-to-br from-orange-500 via-pink-500 to-violet-600 text-white px-4 py-2.5 shadow-md shadow-pink-500/20">
            {message.hasImageContext && (
              <div className="mb-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/20 text-white text-[11px] font-semibold">
                <ImageIcon className="h-3 w-3" />
                <span>Mengirim gambar ke @ai</span>
              </div>
            )}
            <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
              {message.text}
            </p>
          </div>
          <div className="mt-1 flex items-center justify-end gap-1.5 pr-1">
            <span className="text-[11px] text-slate-400">{timeLabel}</span>
          </div>
        </div>
      </div>
    );
  }

  // 3. Bubble Pesan Teman (Kiri — Putih Bersih)
  return (
    <div className="flex items-start gap-2.5 max-w-[85%] sm:max-w-[72%] animate-msg-in">
      {message.senderPhoto ? (
        <img
          src={message.senderPhoto}
          alt={message.senderName || "Pengguna"}
          referrerPolicy="no-referrer"
          className="h-8 w-8 rounded-full object-cover border-2 border-white shadow-xs flex-none mt-1"
        />
      ) : (
        <div className="h-8 w-8 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-800 font-bold text-xs flex items-center justify-center flex-none mt-1">
          {(message.senderName || "U").charAt(0).toUpperCase()}
        </div>
      )}

      <div className="min-w-0">
        <div className="flex items-center gap-2 mb-1 pl-1">
          <span className="text-xs font-bold text-slate-700 truncate">
            {message.senderName || "Peserta"}
          </span>
          <span className="text-[11px] text-slate-400">{timeLabel}</span>
        </div>

        <div className="rounded-2xl rounded-tl-sm bg-white border border-slate-200/80 px-4 py-2.5 text-slate-800 shadow-xs">
          {message.hasImageContext && (
            <div className="mb-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-semibold">
              <ImageIcon className="h-3 w-3" />
              <span>Melampirkan gambar untuk @ai</span>
            </div>
          )}
          <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
            {message.text}
          </p>
        </div>
      </div>
    </div>
  );
}
