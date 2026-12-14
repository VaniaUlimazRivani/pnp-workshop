import { useState } from "react";
import {
  Menu,
  Hash,
  Lock,
  Copy,
  Check,
  Sparkles,
  Loader2,
  UserPlus,
  X,
  Mail,
} from "lucide-react";

export default function ChatHeader({
  activeRoom,
  messageCount,
  onOpenSidebar,
  onSummarize,
  onInviteMembers,
  isSummarizing,
}) {
  const [copied, setCopied] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteInput, setInviteInput] = useState("");
  const [isInviting, setIsInviting] = useState(false);

  const roomCode = activeRoom?.code || activeRoom?.id || "umum-workshop";
  const roomName = activeRoom?.name || "# Diskusi Umum";
  const aiTyping = Boolean(activeRoom?.aiTyping);
  const isPrivate = Boolean(activeRoom?.isPrivate);
  const members = Array.isArray(activeRoom?.members) ? activeRoom.members : [];

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Abaikan jika clipboard diblokir browser
    }
  };

  const handleInviteSubmit = async (e) => {
    e.preventDefault();
    if (!inviteInput.trim() || isInviting || typeof onInviteMembers !== "function") {
      return;
    }

    setIsInviting(true);
    try {
      const ok = await onInviteMembers(inviteInput.trim());
      if (ok) {
        setInviteInput("");
      }
    } finally {
      setIsInviting(false);
    }
  };

  return (
    <>
      <header className="h-16 px-4 sm:px-6 bg-white/85 backdrop-blur-xl border-b border-slate-200/80 flex items-center justify-between gap-3 flex-none shadow-2xs">
        {/* Kiri: Toggle Mobile + Info Room */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenSidebar}
            className="lg:hidden p-2 -ml-1 rounded-xl text-slate-600 hover:text-pink-600 hover:bg-pink-50 transition cursor-pointer"
            aria-label="Buka menu room"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div
            className={`h-10 w-10 rounded-xl border flex items-center justify-center flex-none ${
              isPrivate
                ? "bg-fuchsia-100 border-fuchsia-200"
                : "bg-gradient-to-br from-orange-100 to-pink-100 border-pink-200"
            }`}
          >
            {isPrivate ? (
              <Lock className="h-5 w-5 text-fuchsia-600" />
            ) : (
              <Hash className="h-5 w-5 text-pink-600" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                {roomName}
              </h2>

              {isPrivate ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-fuchsia-50 border border-fuchsia-200 text-[11px] font-bold text-fuchsia-700 flex-none">
                  <Lock className="h-3 w-3" />
                  <span>Privat • {members.length} anggota</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleCopyCode}
                  title="Salin kode room"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-orange-50 hover:bg-orange-100 border border-orange-200 text-[11px] font-mono text-orange-700 transition cursor-pointer flex-none"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-600" />
                      <span className="text-emerald-700 font-semibold">Disalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3 text-orange-500" />
                      <span className="hidden sm:inline">{roomCode}</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 mt-0.5">
              {aiTyping ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600">
                  <span className="h-2 w-2 rounded-full bg-violet-500 animate-ping" />
                  FireChat AI sedang mengetik...
                </span>
              ) : (
                <span className="text-xs text-slate-500 truncate">
                  {messageCount} pesan dimuat • Ketik{" "}
                  <strong className="text-violet-600">@ai</strong> untuk memanggil asisten
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Kanan: Tombol Undang (khusus Privat) + Rangkum Obrolan */}
        <div className="flex items-center gap-2 flex-none">
          {isPrivate && (
            <button
              type="button"
              onClick={() => setInviteOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-fuchsia-50 hover:bg-fuchsia-100 border border-fuchsia-200 text-fuchsia-700 font-semibold text-xs sm:text-sm transition cursor-pointer"
              title="Undang teman ke room privat ini"
            >
              <UserPlus className="h-4 w-4" />
              <span className="hidden sm:inline">Undang</span>
            </button>
          )}

          <button
            type="button"
            onClick={onSummarize}
            disabled={isSummarizing}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-orange-500 hover:from-violet-600 hover:via-fuchsia-600 hover:to-orange-600 hover:-translate-y-0.5 active:translate-y-0 text-white font-semibold text-xs sm:text-sm shadow-md shadow-fuchsia-500/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0 transition-all duration-150 cursor-pointer"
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
        </div>
      </header>

      {/* Modal Undang Teman (Khusus Room Privat) */}
      {inviteOpen && isPrivate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white border border-fuchsia-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-gradient-to-r from-fuchsia-500 to-violet-600 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-white/20 border border-white/30 flex items-center justify-center">
                  <UserPlus className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">
                    Kelola Anggota Privat
                  </h3>
                  <p className="text-[11px] text-indigo-100 truncate">
                    {roomName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <form onSubmit={handleInviteSubmit} className="space-y-2.5">
                <label className="block text-xs font-bold text-slate-700">
                  Undang Teman via Email Google
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={inviteInput}
                    onChange={(e) => setInviteInput(e.target.value)}
                    placeholder="cth: teman@gmail.com"
                    className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 focus:bg-white border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-fuchsia-400 focus:ring-2 focus:ring-fuchsia-100 transition"
                  />
                  <button
                    type="submit"
                    disabled={!inviteInput.trim() || isInviting}
                    className="px-4 py-2 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-700 disabled:opacity-40 text-white font-semibold text-xs transition cursor-pointer flex-none"
                  >
                    {isInviting ? "..." : "Undang"}
                  </button>
                </div>
                <p className="text-[11px] text-slate-500">
                  Bisa memasukkan beberapa email sekaligus (pisahkan dengan koma). Room ini langsung muncul di Sidebar teman yang diundang.
                </p>
              </form>

              <div className="pt-3 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-700 mb-2">
                  Anggota Saat Ini ({members.length})
                </p>
                <div className="max-h-40 overflow-y-auto space-y-1.5">
                  {members.map((email) => (
                    <div
                      key={email}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl bg-fuchsia-50/70 border border-fuchsia-100 text-xs text-slate-700"
                    >
                      <Mail className="h-3.5 w-3.5 text-fuchsia-500 flex-none" />
                      <span className="truncate font-medium">{email}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
