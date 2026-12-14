import { useEffect, useRef } from "react";
import { Bot, Sparkles } from "lucide-react";
import MessageBubble from "./MessageBubble";

export default function MessageList({
  messages,
  currentUser,
  aiTyping,
  onDeleteMessage,
  onQuickPrompt,
  roomName,
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, aiTyping]);

  if (messages.length === 0) {
    const quickCards = [
      {
        label: "Sapa Grup",
        tag: "Chat",
        prompt: "Halo semua, salam kenal!",
        style:
          "bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200 hover:border-emerald-400 hover:shadow-emerald-100",
        tagColor: "bg-emerald-500 text-white",
      },
      {
        label: "Tanya @ai Teknis",
        tag: "Gemini",
        prompt: "@ai jelaskan bedanya Firestore dan Realtime Database secara singkat",
        style:
          "bg-gradient-to-br from-violet-50 to-fuchsia-50 border-violet-200 hover:border-violet-400 hover:shadow-violet-100",
        tagColor: "bg-violet-500 text-white",
      },
      {
        label: "Cari Ide Proyek",
        tag: "Inspirasi",
        prompt: "@ai berikan 3 ide proyek AI yang cocok untuk mahasiswa IT",
        style:
          "bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200 hover:border-orange-400 hover:shadow-orange-100",
        tagColor: "bg-orange-500 text-white",
      },
    ];

    return (
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-8 flex items-center justify-center bg-chat-pattern">
        <div className="max-w-2xl w-full text-center space-y-6 animate-msg-in">
          <div className="relative h-16 w-16 mx-auto">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-orange-400 via-pink-400 to-violet-500 blur-xl opacity-45" />
            <div className="relative h-16 w-16 rounded-2xl bg-gradient-to-br from-orange-500 via-pink-500 to-violet-600 flex items-center justify-center shadow-lg shadow-pink-500/25 ring-4 ring-white">
              <Sparkles className="h-8 w-8 text-white" />
            </div>
          </div>

          <div>
            <h3 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Selamat datang di{" "}
              <span className="bg-gradient-to-r from-orange-500 via-pink-500 to-violet-600 bg-clip-text text-transparent">
                {roomName || "# Diskusi Umum"}
              </span>
            </h3>
            <p className="text-sm text-slate-600 mt-1.5">
              Pilih kartu di bawah untuk langsung memulai percakapan atau ketik{" "}
              <code className="px-1.5 py-0.5 rounded bg-violet-100 text-violet-700 font-semibold border border-violet-200">@ai</code>.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
            {quickCards.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => onQuickPrompt && onQuickPrompt(item.prompt)}
                className={`p-4 rounded-2xl ${item.style} border shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex flex-col justify-between gap-2.5`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900">{item.label}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.tagColor}`}>
                    {item.tag}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                  &ldquo;{item.prompt}&rdquo;
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-4 bg-chat-pattern">
      {messages.map((msg) => (
        <MessageBubble
          key={msg.id}
          message={msg}
          currentUser={currentUser}
          onDelete={onDeleteMessage}
        />
      ))}

      {aiTyping && (
        <div className="flex items-start gap-3 max-w-md animate-msg-in">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-orange-500 flex items-center justify-center shadow-md shadow-fuchsia-500/20 ring-2 ring-white flex-none">
            <Bot className="h-5 w-5 text-white" />
          </div>
          <div className="rounded-2xl rounded-tl-sm bg-white border border-violet-200 px-4 py-3 shadow-sm">
            <div className="flex items-center gap-2 text-xs text-violet-700 font-semibold">
              <span>FireChat AI sedang menyusun jawaban</span>
              <span className="inline-flex gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-orange-500 animate-bounce [animation-delay:-0.3s]" />
                <span className="h-1.5 w-1.5 rounded-full bg-pink-500 animate-bounce [animation-delay:-0.15s]" />
                <span className="h-1.5 w-1.5 rounded-full bg-violet-500 animate-bounce" />
              </span>
            </div>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
