import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Sparkles, X, Copy, Check } from "lucide-react";

export default function SummaryModal({ isOpen, summary, roomName, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summary || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Abaikan jika clipboard gagal
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-3xl bg-white border border-pink-200 shadow-2xl overflow-hidden">
        {/* Header Modal */}
        <div className="px-6 py-4 border-b border-pink-100 bg-gradient-to-r from-orange-500 via-pink-500 to-violet-600 flex items-center justify-between gap-3 flex-none">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-white/20 border border-white/30 flex items-center justify-center flex-none">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-white truncate">
                Ringkasan Obrolan
              </h3>
              <p className="text-xs text-white/85 truncate">
                {roomName || "# Diskusi Umum"} • Dihasilkan oleh Gemini 3.5 Flash Lite
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/15 transition cursor-pointer"
            aria-label="Tutup modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Konten Ringkasan */}
        <div className="p-6 overflow-y-auto flex-1 bg-white">
          <div className="ai-markdown">
            <ReactMarkdown>{summary || ""}</ReactMarkdown>
          </div>
        </div>

        {/* Footer Aksi */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/80 flex items-center justify-end gap-2.5 flex-none">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-orange-500 via-pink-500 to-violet-600 hover:from-orange-600 hover:via-pink-600 hover:to-violet-700 text-white font-semibold text-sm shadow-md shadow-pink-500/20 transition cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" />
                <span>Ringkasan Disalin!</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Salin Ringkasan</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-semibold text-sm transition cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
