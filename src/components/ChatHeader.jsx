import { useState } from "react";
import { Menu, Hash, Copy, Check, Sparkles, Loader2 } from "lucide-react";

export default function ChatHeader({
  activeRoom,
  messageCount,
  onOpenSidebar,
  onSummarize,
  isSummarizing,
}) {
  const [copied, setCopied] = useState(false);

  const roomCode = activeRoom?.code || activeRoom?.id || "umum-workshop";
  const roomName = activeRoom?.name || "# Umum Workshop";
  const aiTyping = Boolean(activeRoom?.aiTyping);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Abaikan jika clipboard diblokir browser
    }
  };

  return (
    <header className="h-16 px-4 sm:px-6 bg-white/95 backdrop-blur-md border-b border-sky-100 flex items-center justify-between gap-3 flex-none shadow-2xs">
      {/* Kiri: Toggle Mobile + Info Room */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="lg:hidden p-2 -ml-1 rounded-xl text-slate-600 hover:text-blue-700 hover:bg-sky-100 transition cursor-pointer"
          aria-label="Buka menu room"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="h-10 w-10 rounded-xl bg-sky-100 border border-sky-200 flex items-center justify-center flex-none">
          <Hash className="h-5 w-5 text-blue-600" />
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-sm sm:text-base font-bold text-slate-900 truncate">
              {roomName}
            </h2>
            <button
              type="button"
              onClick={handleCopyCode}
              title="Salin kode room"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[11px] font-mono text-blue-700 transition cursor-pointer flex-none"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-600" />
                  <span className="text-emerald-700 font-semibold">Disalin</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3 text-sky-600" />
                  <span className="hidden sm:inline">{roomCode}</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2 mt-0.5">
            {aiTyping ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600">
                <span className="h-2 w-2 rounded-full bg-sky-500 animate-ping" />
                FireChat AI sedang mengetik...
              </span>
            ) : (
              <span className="text-xs text-slate-500 truncate">
                {messageCount} pesan dimuat • Ketik{" "}
                <strong className="text-blue-600">@ai</strong> untuk memanggil asisten
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Kanan: Tombol Rangkum Obrolan */}
      <button
        type="button"
        onClick={onSummarize}
        disabled={isSummarizing}
        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-semibold text-xs sm:text-sm shadow-sm shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer flex-none"
      >
        {isSummarizing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin text-white" />
            <span className="hidden sm:inline">Merangkum...</span>
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4 text-sky-100" />
            <span className="hidden sm:inline">Rangkum Obrolan ✨</span>
            <span className="sm:hidden">Rangkum</span>
          </>
        )}
      </button>
    </header>
  );
}
