import { useState, useEffect, useCallback, useMemo } from "react";
import { Loader2, AlertCircle, CheckCircle2, Info, X } from "lucide-react";

import { isFirebaseConfigured } from "./services/firebase";
import {
  loginWithGoogle,
  logoutUser,
  subscribeToAuthChanges,
} from "./services/authService";
import {
  DEFAULT_ROOM_ID,
  ensureDefaultRoom,
  createOrJoinRoom,
  inviteMemberToRoom,
  subscribeToRooms,
  subscribeToMessages,
  sendMessage,
  deleteMessage,
} from "./services/chatService";
import {
  AI_PERSONAS,
  hasAiMention,
  handleAiReply,
  summarizeConversation,
} from "./services/aiService";

import SetupWarning from "./components/SetupWarning";
import LoginScreen from "./components/LoginScreen";
import Sidebar from "./components/Sidebar";
import ChatHeader from "./components/ChatHeader";
import MessageList from "./components/MessageList";
import ChatInput from "./components/ChatInput";
import SummaryModal from "./components/SummaryModal";

function getFriendlyErrorMessage(error, fallbackMessage) {
  const code = error?.code || "";
  const msg = error?.message || "";

  if (code === "auth/popup-blocked") {
    return "Jendela pop-up diblokir browser. Izinkan pop-up untuk halaman ini lalu coba lagi.";
  }
  if (code === "auth/popup-closed-by-user") {
    return "Login dibatalkan sebelum selesai.";
  }
  if (code === "auth/unauthorized-domain") {
    return "Domain belum terdaftar di Firebase Auth (Authorized Domains). Cek Bab 10 Buku Panduan.";
  }
  if (code === "permission-denied") {
    return "Akses ditolak oleh Firestore Security Rules. Pastikan Anda sudah login dan aturan Firestore sesuai.";
  }
  if (
    msg.includes("429") ||
    msg.toLowerCase().includes("quota") ||
    msg.toLowerCase().includes("resource_exhausted")
  ) {
    return "Kuota Gemini AI sedang sibuk (rate limit). Tunggu beberapa detik lalu coba lagi.";
  }
  if (msg.toLowerCase().includes("network") || code === "unavailable") {
    return "Koneksi internet terganggu. Periksa jaringan Anda lalu coba lagi.";
  }
  return msg || fallbackMessage;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [rooms, setRooms] = useState([]);
  const [activeRoomId, setActiveRoomId] = useState(DEFAULT_ROOM_ID || "umum-workshop");
  const [messages, setMessages] = useState([]);
  const [selectedPersona, setSelectedPersona] = useState("santai");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summaryModalOpen, setSummaryModalOpen] = useState(false);
  const [summaryContent, setSummaryContent] = useState("");

  const [toast, setToast] = useState(null);
  const [quickPromptText, setQuickPromptText] = useState("");

  const showToast = useCallback((message, type = "info") => {
    setToast({ id: Date.now(), message, type });
  }, []);

  // Auto-hide toast setelah 4.5 detik
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  // 1. Listener status autentikasi (aman jika authService masih stub pada branch starter)
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setAuthLoading(false);
      return undefined;
    }

    if (typeof subscribeToAuthChanges !== "function") {
      setAuthLoading(false);
      return undefined;
    }

    try {
      const unsubscribe = subscribeToAuthChanges((currentUser) => {
        setUser(currentUser || null);
        setAuthLoading(false);
      });

      // Jika pada branch starter stub belum memanggil callback, matikan loading
      if (typeof unsubscribe !== "function") {
        setAuthLoading(false);
        return undefined;
      }

      return () => unsubscribe();
    } catch (error) {
      setAuthLoading(false);
      showToast(
        getFriendlyErrorMessage(error, "Gagal memeriksa status login."),
        "error"
      );
      return undefined;
    }
  }, [showToast]);

  // 2. Pastikan room default ada & dengarkan daftar room saat user sudah login
  useEffect(() => {
    if (!user) {
      setRooms([]);
      setMessages([]);
      return undefined;
    }

    let unsubscribeRooms;

    const initRooms = async () => {
      try {
        if (typeof ensureDefaultRoom === "function") {
          await ensureDefaultRoom(user);
        }
      } catch (error) {
        showToast(
          getFriendlyErrorMessage(error, "Gagal menyiapkan room default."),
          "error"
        );
      }
    };

    initRooms();

    try {
      if (typeof subscribeToRooms === "function") {
        unsubscribeRooms = subscribeToRooms(
          user.email,
          (roomList) => {
            setRooms(Array.isArray(roomList) ? roomList : []);
          },
          (error) => {
            showToast(
              getFriendlyErrorMessage(error, "Gagal memuat daftar room."),
              "error"
            );
          }
        );
      }
    } catch (error) {
      showToast(
        getFriendlyErrorMessage(error, "Layanan chat belum aktif (Tahap 3)."),
        "error"
      );
    }

    return () => {
      if (typeof unsubscribeRooms === "function") unsubscribeRooms();
    };
  }, [user, showToast]);

  // 3. Listener pesan real-time untuk room yang sedang aktif
  useEffect(() => {
    if (!user || !activeRoomId) {
      setMessages([]);
      return undefined;
    }

    let unsubscribeMessages;
    try {
      if (typeof subscribeToMessages === "function") {
        unsubscribeMessages = subscribeToMessages(
          activeRoomId,
          (msgList) => {
            setMessages(Array.isArray(msgList) ? msgList : []);
          },
          (error) => {
            showToast(
              getFriendlyErrorMessage(error, "Gagal memuat pesan room."),
              "error"
            );
          }
        );
      }
    } catch (error) {
      showToast(
        getFriendlyErrorMessage(error, "Listener pesan belum aktif (Tahap 3)."),
        "error"
      );
    }

    return () => {
      if (typeof unsubscribeMessages === "function") unsubscribeMessages();
    };
  }, [user, activeRoomId, showToast]);

  const activeRoom = useMemo(() => {
    return (
      rooms.find((r) => r.id === activeRoomId) || {
        id: activeRoomId,
        code: activeRoomId,
        name: activeRoomId === "umum-workshop" ? "# Diskusi Umum" : `# ${activeRoomId}`,
        aiTyping: false,
      }
    );
  }, [rooms, activeRoomId]);

  // Handler Login Google
  const handleLogin = async () => {
    setIsLoggingIn(true);
    try {
      if (typeof loginWithGoogle !== "function") {
        throw new Error("Fungsi login belum diimplementasikan (Tahap 2).");
      }
      await loginWithGoogle();
      showToast("Berhasil masuk! Selamat datang di FireChat AI.", "success");
    } catch (error) {
      showToast(
        getFriendlyErrorMessage(error, "Gagal login dengan Google."),
        "error"
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Handler Logout
  const handleLogout = async () => {
    try {
      if (typeof logoutUser === "function") {
        await logoutUser();
      }
      showToast("Anda telah keluar dari FireChat AI.", "info");
    } catch (error) {
      showToast(getFriendlyErrorMessage(error, "Gagal keluar."), "error");
    }
  };

  // Handler Buat / Gabung Room (Publik maupun Privat)
  const handleCreateOrJoinRoom = async (code, customName, options = {}) => {
    try {
      if (typeof createOrJoinRoom !== "function") {
        throw new Error("Fitur room belum diimplementasikan (Tahap 3).");
      }
      const result = await createOrJoinRoom(code, customName, user, options);
      if (result?.id) {
        setActiveRoomId(result.id);
        showToast(
          result.created
            ? result.isPrivate
              ? `Room privat "${result.id}" berhasil dibuat!`
              : `Room #${result.id} berhasil dibuat!`
            : `Berhasil bergabung ke room ${result.isPrivate ? "privat " : "#"}${result.id}.`,
          "success"
        );
        return true;
      }
      return false;
    } catch (error) {
      showToast(
        getFriendlyErrorMessage(error, "Gagal membuat atau bergabung ke room."),
        "error"
      );
      return false;
    }
  };

  // Handler Undang Teman ke Room Privat
  const handleInviteMembers = async (rawEmails) => {
    try {
      if (typeof inviteMemberToRoom !== "function") {
        throw new Error("Fitur undang anggota belum tersedia.");
      }
      const added = await inviteMemberToRoom(activeRoomId, rawEmails);
      showToast(
        `Berhasil mengundang ${added.join(", ")} ke room privat ini!`,
        "success"
      );
      return true;
    } catch (error) {
      showToast(
        getFriendlyErrorMessage(error, "Gagal mengundang teman."),
        "error"
      );
      return false;
    }
  };

  // Handler Kirim Pesan + Pemicu @ai (ANTI-DOUBLE TRIGGER: dipicu HANYA dari pengirim)
  const handleSendMessage = async ({ text, imageFile }) => {
    try {
      if (typeof sendMessage !== "function") {
        throw new Error("Fitur kirim pesan belum diimplementasikan (Tahap 3).");
      }

      // 1. Simpan pesan user ke Firestore terlebih dahulu
      await sendMessage(activeRoomId, {
        text,
        user,
        hasImageContext: Boolean(imageFile),
      });

      // 2. Jika mengandung @ai, panggil Gemini langsung dari perangkat pengirim
      const triggersAi =
        typeof hasAiMention === "function"
          ? hasAiMention(text)
          : /@ai\b/i.test(text);

      if (triggersAi) {
        if (typeof handleAiReply !== "function") {
          showToast(
            "Asisten @ai belum aktif. Lengkapi Tahap 4 di src/services/aiService.js.",
            "info"
          );
          return true;
        }

        // Jalankan pemanggilan AI secara asinkron tanpa memblokir reset input
        handleAiReply({
          roomId: activeRoomId,
          promptText: text,
          senderName: user?.displayName || "Peserta",
          recentMessages: messages,
          personaId: selectedPersona,
          imageFile,
        }).catch((aiError) => {
          showToast(
            getFriendlyErrorMessage(
              aiError,
              "FireChat AI gagal menjawab. Coba lagi beberapa saat."
            ),
            "error"
          );
        });
      }

      return true;
    } catch (error) {
      showToast(
        getFriendlyErrorMessage(error, "Gagal mengirim pesan."),
        "error"
      );
      return false;
    }
  };

  // Handler Hapus Pesan
  const handleDeleteMessage = async (messageId) => {
    try {
      if (typeof deleteMessage !== "function") return;
      await deleteMessage(activeRoomId, messageId);
      showToast("Pesan dihapus.", "info");
    } catch (error) {
      showToast(
        getFriendlyErrorMessage(error, "Gagal menghapus pesan."),
        "error"
      );
    }
  };

  // Handler Rangkum Obrolan (Auto Catch-Up)
  const handleSummarize = async () => {
    if (messages.length < 3) {
      showToast(
        "Obrolan masih terlalu singkat untuk dirangkum (minimal 3 pesan).",
        "info"
      );
      return;
    }

    if (typeof summarizeConversation !== "function") {
      showToast(
        "Fitur Rangkum Obrolan belum aktif. Lengkapi Tahap 4 di src/services/aiService.js.",
        "info"
      );
      return;
    }

    setIsSummarizing(true);
    try {
      const summary = await summarizeConversation(messages);
      setSummaryContent(summary);
      setSummaryModalOpen(true);
    } catch (error) {
      showToast(
        getFriendlyErrorMessage(error, "Gagal merangkum obrolan dengan AI."),
        "error"
      );
    } finally {
      setIsSummarizing(false);
    }
  };

  // Toast Component (Tema Cerah)
  const toastElement = toast && (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm w-[calc(100%-2.5rem)] animate-in fade-in slide-in-from-bottom-2">
      <div
        className={`flex items-start gap-3 px-4 py-3 rounded-2xl border shadow-xl backdrop-blur-xl text-sm ${
          toast.type === "error"
            ? "bg-rose-50/95 border-rose-200 text-rose-800"
            : toast.type === "success"
            ? "bg-emerald-50/95 border-emerald-200 text-emerald-800"
            : "bg-white/95 border-violet-200 text-slate-800"
        }`}
      >
        {toast.type === "error" ? (
          <AlertCircle className="h-5 w-5 text-rose-500 flex-none mt-0.5" />
        ) : toast.type === "success" ? (
          <CheckCircle2 className="h-5 w-5 text-emerald-500 flex-none mt-0.5" />
        ) : (
          <Info className="h-5 w-5 text-blue-600 flex-none mt-0.5" />
        )}
        <p className="flex-1 leading-snug font-medium">{toast.message}</p>
        <button
          type="button"
          onClick={() => setToast(null)}
          className="text-slate-400 hover:text-slate-700 transition cursor-pointer"
          aria-label="Tutup notifikasi"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );

  // Proteksi Pemula: jika .env belum diisi, tampilkan layar panduan ramah
  if (!isFirebaseConfigured) {
    return <SetupWarning />;
  }

  // Loading awal saat mengecek sesi login
  if (authLoading) {
    return (
      <div className="min-h-screen bg-chat-pattern text-slate-700 flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-fuchsia-600" />
        <p className="text-sm font-medium text-slate-600">Menyiapkan FireChat AI...</p>
      </div>
    );
  }

  // Belum login -> LoginScreen
  if (!user) {
    return (
      <>
        <LoginScreen onLogin={handleLogin} isLoggingIn={isLoggingIn} />
        {toastElement}
      </>
    );
  }

  // Sudah login -> Layout 2 kolom (Sidebar + Chat Area)
  return (
    <div className="h-screen w-screen overflow-hidden bg-[#fffdf9] text-slate-800 flex">
      <Sidebar
        user={user}
        rooms={rooms}
        activeRoomId={activeRoomId}
        onSelectRoom={setActiveRoomId}
        onCreateOrJoinRoom={handleCreateOrJoinRoom}
        selectedPersona={selectedPersona}
        onSelectPersona={setSelectedPersona}
        personas={AI_PERSONAS}
        onLogout={handleLogout}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="flex-1 min-w-0 h-full flex flex-col bg-[#fffdf9]">
        <ChatHeader
          activeRoom={activeRoom}
          messageCount={messages.length}
          onOpenSidebar={() => setSidebarOpen(true)}
          onSummarize={handleSummarize}
          onInviteMembers={handleInviteMembers}
          isSummarizing={isSummarizing}
        />

        <MessageList
          messages={messages}
          currentUser={user}
          aiTyping={Boolean(activeRoom?.aiTyping)}
          onDeleteMessage={handleDeleteMessage}
          onQuickPrompt={(prompt) => setQuickPromptText(prompt)}
          roomName={activeRoom?.name}
        />

        <ChatInput
          onSendMessage={handleSendMessage}
          onNotifyError={(msg) => showToast(msg, "error")}
          quickPromptText={quickPromptText}
          onClearQuickPrompt={() => setQuickPromptText("")}
          disabled={!activeRoomId}
        />
      </main>

      <SummaryModal
        isOpen={summaryModalOpen}
        summary={summaryContent}
        roomName={activeRoom?.name}
        onClose={() => setSummaryModalOpen(false)}
      />

      {toastElement}
    </div>
  );
}
