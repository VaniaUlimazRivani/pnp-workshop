import { useEffect, useRef } from "react";
import { Bot, Sparkles } from "lucide-react";
import MessageBubble from "./MessageBubble";

export default function MessageList({
  messages,
  currentUser,
  aiTyping,
  onDeleteMessage,
  roomName,
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, aiTyping]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-8 flex items-center justify-center bg-gradient-to-b from-sky-50/70 to-blue-50/40">
        <div className="max-w-md text-center space-y-4">
          <div className="h-16 w-16 mx-auto rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Sparkles className="h-8 w-8 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Selamat datang di {roomName || "# Umum Workshop"}!
            </h3>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              Belum ada obrolan di room ini. Mulai menyapa teman-teman Anda atau
              ketik{" "}
              <code className="px-1.5 py-0.5 rounded bg-sky-100 text-blue-700 font-bold border border-sky-200">
                @ai
              </code>{" "}
              untuk bertanya langsung ke Gemini 3.5 Flash Lite.
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-sky-200/80 p-4 text-left text-xs text-slate-600 space-y-1.5 shadow-sm">
            <p className="font-bold text-blue-700">Contoh pesan yang bisa dicoba:</p>
            <p>• &ldquo;Halo semua, salam kenal!&rdquo;</p>
            <p>• &ldquo;@ai jelaskan bedanya Firestore dan Realtime Database secara singkat&rdquo;</p>
            <p>• Lampirkan gambar + ketik &ldquo;@ai bantu jelaskan isi gambar ini&rdquo;</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-4 bg-gradient-to-b from-sky-50/70 to-blue-50/40">
      {messages.map((msg) => (
        <MessageBubble
          key={msg.id}
          message={msg}
          currentUser={currentUser}
          onDelete={onDeleteMessage}
        />
      ))}

      {aiTyping && (
        <div className="flex items-start gap-3 max-w-md">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-md shadow-sky-500/20 flex-none">
            <Bot className="h-5 w-5 text-white" />
          </div>
          <div className="rounded-2xl rounded-tl-sm bg-white border border-sky-200 px-4 py-3 shadow-sm">
            <div className="flex items-center gap-2 text-xs text-blue-700 font-semibold">
              <span>FireChat AI sedang menyusun jawaban</span>
              <span className="inline-flex gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-500 animate-bounce [animation-delay:-0.3s]" />
                <span className="h-1.5 w-1.5 rounded-full bg-sky-500 animate-bounce [animation-delay:-0.15s]" />
                <span className="h-1.5 w-1.5 rounded-full bg-sky-500 animate-bounce" />
              </span>
            </div>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
