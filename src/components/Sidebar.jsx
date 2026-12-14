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
  const [showRoomForm, setShowRoomForm] = useState(false);

  const PERSONA_COLORS = {
    santai: {
      active: "bg-emerald-50 border-emerald-300 text-emerald-900 shadow-xs",
      dot: "bg-emerald-500",
      check: "bg-emerald-500",
    },
    mentor: {
      active: "bg-violet-50 border-violet-300 text-violet-900 shadow-xs",
      dot: "bg-violet-500",
      check: "bg-violet-500",
    },
    moderator: {
      active: "bg-amber-50 border-amber-300 text-amber-900 shadow-xs",
      dot: "bg-amber-500",
      check: "bg-amber-500",
    },
  };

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
        setShowRoomForm(false);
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
              ? "bg-fuchsia-50 text-fuchsia-900 border-fuchsia-300 shadow-xs"
              : "bg-gradient-to-r from-orange-50 to-pink-50 text-rose-900 border-pink-300 shadow-xs"
            : "text-slate-700 hover:bg-slate-50 border-transparent"
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`h-7 w-7 rounded-lg flex items-center justify-center flex-none ${
              isActive
                ? isPriv
                  ? "bg-fuchsia-600 text-white"
                  : "bg-gradient-to-br from-orange-500 to-pink-500 text-white"
                : isPriv
                ? "bg-fuchsia-100 text-fuchsia-600"
                : "bg-orange-100 text-orange-600"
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
    <div className="h-full w-[290px] flex flex-col bg-white/90 backdrop-blur-xl border-r border-slate-200/80 shadow-sm">
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-pink-100 bg-gradient-to-r from-orange-500 via-pink-500 to-violet-600 flex-none">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-white/25 backdrop-blur-xs border border-white/40 flex items-center justify-center">
            <Flame className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-white leading-tight tracking-tight">
              FireChat AI
            </h1>
            <p className="text-[11px] text-white/85">Real-Time Group + Gemini</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="lg:hidden p-1.5 rounded-lg text-white/85 hover:text-white hover:bg-white/20 transition cursor-pointer"
          aria-label="Tutup sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Aksi Cepat: Tombol Buat / Gabung Room (Collapsible agar rapi) */}
      <div className="p-3 border-b border-slate-100 bg-slate-50/70 flex-none">
        <button
          type="button"
          onClick={() => setShowRoomForm((prev) => !prev)}
          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-orange-50 via-pink-50 to-violet-50 hover:from-orange-100 hover:to-violet-100 border border-pink-200/80 text-xs font-bold text-slate-800 transition cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-pink-600" />
            <span>Buat / Gabung Room</span>
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-md bg-white text-pink-700 border border-pink-200">
            {showRoomForm ? "Tutup" : "Baru"}
          </span>
        </button>

        {showRoomForm && (
          <form onSubmit={handleSubmitRoom} className="mt-2.5 space-y-2 animate-msg-in">
            {/* Toggle Publik / Privat */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200">
              <button
                type="button"
                onClick={() => setRoomMode("public")}
                className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  !isPrivateMode
                    ? "bg-white text-orange-600 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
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
                    ? "bg-white text-fuchsia-600 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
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
              placeholder={isPrivateMode ? "Kode privat (cth: tim-alpha)" : "Kode room (cth: tim-ui)"}
              maxLength={32}
              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-pink-400 transition"
            />

            {roomCodeInput.trim() && (
              <input
                type="text"
                value={roomNameInput}
                onChange={(e) => setRoomNameInput(e.target.value)}
                placeholder="Nama room (opsional)"
                maxLength={40}
                className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-pink-400 transition"
              />
            )}

            {isPrivateMode && (
              <input
                type="text"
                value={inviteEmailsInput}
                onChange={(e) => setInviteEmailsInput(e.target.value)}
                placeholder="Email teman (pisah koma)"
                className="w-full px-3 py-1.5 rounded-xl bg-white border border-fuchsia-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-fuchsia-400 transition"
              />
            )}

            <button
              type="submit"
              disabled={!formattedPreview || isSubmitting}
              className={`w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-xs shadow-sm transition cursor-pointer ${
                isPrivateMode
                  ? "bg-gradient-to-r from-fuchsia-500 to-violet-600 hover:from-fuchsia-600 hover:to-violet-700"
                  : "bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600"
              }`}
            >
              {isSubmitting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : isPrivateMode ? (
                <Lock className="h-3.5 w-3.5" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              <span>{isPrivateMode ? "Buat Room Privat" : "Gabung / Buat"}</span>
            </button>
          </form>
        )}
      </div>

      {/* Daftar Room + Persona (Scrollable) */}
      <div className="flex-1 overflow-y-auto p-3 space-y-5">
        {/* Daftar Room Privat */}
        {privateRooms.length > 0 && (
          <div>
            <div className="px-2 mb-2 flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-fuchsia-600" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-fuchsia-700">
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
            <Bot className="h-3.5 w-3.5 text-violet-600" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Persona Asisten @ai
            </span>
          </div>

          <div className="space-y-1.5">
            {personaList.map((persona) => {
              const isSelected = selectedPersona === persona.id;
              const palette = PERSONA_COLORS[persona.id] || PERSONA_COLORS.santai;
              return (
                <button
                  key={persona.id}
                  type="button"
                  onClick={() => onSelectPersona(persona.id)}
                  title={persona.shortDesc}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left transition cursor-pointer border ${
                    isSelected
                      ? palette.active
                      : "bg-slate-50/70 border-slate-200/70 text-slate-700 hover:bg-slate-100/80"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`h-2.5 w-2.5 rounded-full flex-none ${palette.dot}`} />
                    <p className="text-xs font-semibold truncate">{persona.name}</p>
                  </div>
                  {isSelected && (
                    <span className={`h-4 w-4 rounded-full text-white flex items-center justify-center flex-none ${palette.check}`}>
                      <Check className="h-2.5 w-2.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Profil User & Logout */}
      <div className="p-3 border-t border-slate-100 bg-slate-50/80 flex-none">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative flex-none">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || "User"}
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 rounded-full object-cover border-2 border-pink-200"
                />
              ) : (
                <div className="h-9 w-9 rounded-full bg-gradient-to-br from-orange-500 to-pink-500 text-white font-bold text-sm flex items-center justify-center">
                  {(user?.displayName || user?.email || "U").charAt(0).toUpperCase()}
                </div>
              )}
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" title="Online" />
            </div>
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
