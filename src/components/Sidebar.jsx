import { useState } from "react";
import {
  Flame,
  Hash,
  Lock,
  Globe,
  Plus,
  LogOut,
  Bot,
  X,
  Check,
  Loader2,
  Users,
} from "lucide-react";

const FALLBACK_PERSONAS = [
  {
    id: "santai",
    name: "Asisten Santai",
    shortDesc: "Ramah, ringkas, kasual",
  },
  {
    id: "mentor",
    name: "Mentor Coding IT",
    shortDesc: "Teknis, jelas, contoh kode",
  },
  {
    id: "moderator",
    name: "Moderator Diskusi",
    shortDesc: "Netral, pro/kontra, solusi",
  },
];

export default function Sidebar({
  user,
  rooms,
  activeRoomId,
  onSelectRoom,
  onCreateOrJoinRoom,
  selectedPersona,
  onSelectPersona,
  personas,
  onLogout,
  isOpen,
  onClose,
}) {
  const [roomMode, setRoomMode] = useState("public"); // "public" | "private"
  const [roomCodeInput, setRoomCodeInput] = useState("");
  const [roomNameInput, setRoomNameInput] = useState("");
  const [inviteEmailsInput, setInviteEmailsInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const personaList =
    Array.isArray(personas) && personas.length > 0 ? personas : FALLBACK_PERSONAS;

  const isPrivateMode = roomMode === "private";

  const formattedPreview = roomCodeInput
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-_]/g, "");

  const publicRooms = rooms.filter((r) => !r.isPrivate);
  const privateRooms = rooms.filter((r) => Boolean(r.isPrivate));

  const handleSubmitRoom = async (e) => {
    e.preventDefault();
    if (!formattedPreview || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const success = await onCreateOrJoinRoom(
        formattedPreview,
        roomNameInput.trim(),
        {
          isPrivate: isPrivateMode,
          invitedEmails: isPrivateMode ? inviteEmailsInput.trim() : "",
        }
      );
      if (success) {
        setRoomCodeInput("");
        setRoomNameInput("");
        setInviteEmailsInput("");
        onClose();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderRoomItem = (room) => {
    const isActive = room.id === activeRoomId;
    const isPriv = Boolean(room.isPrivate);
    const memberCount = Array.isArray(room.members) ? room.members.length : 0;

    return (
      <button
        key={room.id}
        type="button"
        onClick={() => {
          onSelectRoom(room.id);
          onClose();
        }}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left transition cursor-pointer border ${
          isActive
            ? isPriv
              ? "bg-indigo-100/90 text-indigo-900 border-indigo-300 shadow-xs"
              : "bg-sky-100/90 text-blue-800 border-sky-300 shadow-xs"
            : "text-slate-700 hover:bg-sky-50 border-transparent"
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`h-7 w-7 rounded-lg flex items-center justify-center flex-none ${
              isActive
                ? isPriv
                  ? "bg-indigo-600 text-white"
                  : "bg-blue-600 text-white"
                : isPriv
                ? "bg-indigo-100 text-indigo-600"
                : "bg-sky-100 text-sky-600"
            }`}
          >
            {isPriv ? (
              <Lock className="h-3.5 w-3.5" />
            ) : (
              <Hash className="h-3.5 w-3.5" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">
              {room.name || room.id}
            </p>
            <p className="text-[11px] text-slate-500 truncate flex items-center gap-1">
              {isPriv ? (
                <>
                  <Users className="h-3 w-3 inline flex-none" />
                  <span>{memberCount} anggota • Privat</span>
                </>
              ) : (
                <span>{room.code || room.id}</span>
              )}
            </p>
          </div>
        </div>

        {room.aiTyping && (
          <span
            className="h-2.5 w-2.5 rounded-full bg-sky-500 animate-pulse flex-none"
            title="AI sedang mengetik"
          />
        )}
      </button>
    );
  };

  const sidebarContent = (
    <div className="h-full w-[290px] flex flex-col bg-white border-r border-sky-100 shadow-sm">
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-sky-100 bg-gradient-to-r from-sky-500 to-blue-600 flex-none">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-white/20 backdrop-blur-xs border border-white/30 flex items-center justify-center">
            <Flame className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-white leading-tight tracking-tight">
              FireChat AI
            </h1>
            <p className="text-[11px] text-sky-100">Real-Time Group + Gemini</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="lg:hidden p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition cursor-pointer"
          aria-label="Tutup sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Form Buat / Gabung Room (Publik vs Privat) */}
      <div className="p-3.5 border-b border-sky-100 bg-sky-50/50 flex-none">
        <form onSubmit={handleSubmitRoom} className="space-y-2">
          {/* Toggle Publik / Privat */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-sky-100/80 border border-sky-200/70">
            <button
              type="button"
              onClick={() => setRoomMode("public")}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                !isPrivateMode
                  ? "bg-white text-blue-700 shadow-2xs"
                  : "text-slate-600 hover:text-blue-700"
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              <span>Publik</span>
            </button>
            <button
              type="button"
              onClick={() => setRoomMode("private")}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                isPrivateMode
                  ? "bg-white text-indigo-700 shadow-2xs"
                  : "text-slate-600 hover:text-indigo-700"
              }`}
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Privat</span>
            </button>
          </div>

          <input
            type="text"
            value={roomCodeInput}
            onChange={(e) => setRoomCodeInput(e.target.value)}
            placeholder={isPrivateMode ? "Kode privat (cth: chat-vania)" : "Kode room (cth: tim-ui)"}
            maxLength={32}
            className="w-full px-3 py-2 rounded-xl bg-white border border-sky-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-sky-200 transition"
          />

          {roomCodeInput.trim() && (
            <input
              type="text"
              value={roomNameInput}
              onChange={(e) => setRoomNameInput(e.target.value)}
              placeholder="Nama tampilan room (opsional)"
              maxLength={40}
              className="w-full px-3 py-1.5 rounded-xl bg-white border border-sky-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-sky-200 transition"
            />
          )}

          {isPrivateMode && (
            <div className="space-y-1">
              <input
                type="text"
                value={inviteEmailsInput}
                onChange={(e) => setInviteEmailsInput(e.target.value)}
                placeholder="Email diundang (pisah koma)"
                className="w-full px-3 py-1.5 rounded-xl bg-white border border-indigo-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
              />
              <p className="text-[10px] text-indigo-600/90 px-0.5 leading-snug">
                Hanya Anda &amp; email yang diundang yang dapat melihat room ini.
              </p>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <span className="text-[11px] text-slate-500 truncate">
              {formattedPreview
                ? `${isPrivateMode ? "🔒" : "#"} ${formattedPreview}`
                : "Otomatis huruf kecil"}
            </span>
            <button
              type="submit"
              disabled={!formattedPreview || isSubmitting}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-xs shadow-sm transition cursor-pointer flex-none ${
                isPrivateMode
                  ? "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/20"
                  : "bg-blue-600 hover:bg-blue-700 shadow-blue-500/20"
              }`}
            >
              {isSubmitting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : isPrivateMode ? (
                <Lock className="h-3.5 w-3.5" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              <span>{isPrivateMode ? "Buat Privat" : "Gabung"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Daftar Room + Persona (Scrollable) */}
      <div className="flex-1 overflow-y-auto p-3 space-y-5">
        {/* Daftar Room Privat */}
        {privateRooms.length > 0 && (
          <div>
            <div className="px-2 mb-2 flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-indigo-600" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                Room Privat ({privateRooms.length})
              </span>
            </div>
            <div className="space-y-1">{privateRooms.map(renderRoomItem)}</div>
          </div>
        )}

        {/* Daftar Room Publik */}
        <div>
          <div className="px-2 mb-2 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Room Publik ({publicRooms.length})
            </span>
          </div>

          {publicRooms.length === 0 ? (
            <p className="px-2 py-2 text-xs text-slate-400">
              Belum ada room publik.
            </p>
          ) : (
            <div className="space-y-1">{publicRooms.map(renderRoomItem)}</div>
          )}
        </div>

        {/* Pemilih Persona AI */}
        <div>
          <div className="px-2 mb-2 flex items-center gap-1.5">
            <Bot className="h-3.5 w-3.5 text-blue-600" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Persona Asisten @ai
            </span>
          </div>

          <div className="space-y-1.5">
            {personaList.map((persona) => {
              const isSelected = selectedPersona === persona.id;
              return (
                <button
                  key={persona.id}
                  type="button"
                  onClick={() => onSelectPersona(persona.id)}
                  className={`w-full flex items-start justify-between gap-2 px-3 py-2.5 rounded-xl text-left transition cursor-pointer border ${
                    isSelected
                      ? "bg-gradient-to-r from-sky-50 to-blue-50 border-blue-300 text-blue-900 shadow-xs"
                      : "bg-slate-50/70 border-slate-200/70 text-slate-700 hover:bg-sky-50/60 hover:border-sky-200"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">{persona.name}</p>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      {persona.shortDesc}
                    </p>
                  </div>
                  {isSelected && (
                    <span className="h-5 w-5 rounded-full bg-blue-600 text-white flex items-center justify-center flex-none mt-0.5">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Profil User & Logout */}
      <div className="p-3 border-t border-sky-100 bg-sky-50/60 flex-none">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || "User"}
                referrerPolicy="no-referrer"
                className="h-9 w-9 rounded-full object-cover border-2 border-sky-200 flex-none"
              />
            ) : (
              <div className="h-9 w-9 rounded-full bg-blue-600 text-white font-bold text-sm flex items-center justify-center flex-none">
                {(user?.displayName || user?.email || "U").charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate">
                {user?.displayName || "Pengguna"}
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                {user?.email || "Online"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            title="Keluar"
            className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer flex-none"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block h-full flex-none">{sidebarContent}</aside>

      {/* Mobile Slide-Over Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="relative z-50 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
