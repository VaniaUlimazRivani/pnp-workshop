import {
  collection,
  doc,
  getDoc,
  setDoc,
  addDoc,
  deleteDoc,
  query,
  orderBy,
  limitToLast,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";

export const DEFAULT_ROOM_ID = "umum-workshop";

/**
 * Format kode room agar seragam: huruf kecil, spasi menjadi tanda strip (-),
 * dan hanya menyisakan huruf, angka, strip, atau garis bawah.
 */
export function formatRoomCode(rawCode) {
  return String(rawCode || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-_]/g, "");
}

/**
 * Memastikan room default "# Umum Workshop" selalu tersedia saat user login.
 */
export async function ensureDefaultRoom(user) {
  if (!db || !user) return;

  const defaultRoomRef = doc(db, "rooms", DEFAULT_ROOM_ID);
  const snapshot = await getDoc(defaultRoomRef);

  if (!snapshot.exists()) {
    await setDoc(defaultRoomRef, {
      name: "# Umum Workshop",
      code: DEFAULT_ROOM_ID,
      createdBy: user.uid,
      createdByName: user.displayName || "Peserta",
      createdAt: serverTimestamp(),
      aiTyping: false,
    });
  }
}

/**
 * Membuat room baru jika kode belum ada, atau langsung bergabung jika sudah ada.
 */
export async function createOrJoinRoom(rawCode, customName, user) {
  if (!db) {
    throw new Error("Firestore belum siap. Pastikan Tahap 1 sudah selesai.");
  }

  const code = formatRoomCode(rawCode);
  if (!code) {
    throw new Error("Kode room tidak valid. Gunakan huruf atau angka.");
  }

  const roomRef = doc(db, "rooms", code);
  const snapshot = await getDoc(roomRef);

  if (!snapshot.exists()) {
    const displayName =
      customName && customName.trim().length > 0
        ? customName.trim()
        : `# ${code}`;

    await setDoc(roomRef, {
      name: displayName,
      code,
      createdBy: user.uid,
      createdByName: user.displayName || "Peserta",
      createdAt: serverTimestamp(),
      aiTyping: false,
    });

    return { id: code, created: true };
  }

  return { id: code, created: false };
}

/**
 * Listener real-time untuk seluruh daftar room (diurutkan berdasarkan waktu dibuat).
 */
export function subscribeToRooms(callback, onError) {
  if (!db) return () => {};

  const roomsQuery = query(
    collection(db, "rooms"),
    orderBy("createdAt", "asc")
  );

  return onSnapshot(
    roomsQuery,
    (snapshot) => {
      const rooms = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));
      callback(rooms);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

/**
 * Listener real-time untuk 50 pesan terakhir pada room yang sedang aktif.
 */
export function subscribeToMessages(roomId, callback, onError) {
  if (!db || !roomId) return () => {};

  const messagesQuery = query(
    collection(db, "rooms", roomId, "messages"),
    orderBy("createdAt", "asc"),
    limitToLast(50)
  );

  return onSnapshot(
    messagesQuery,
    (snapshot) => {
      const messages = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));
      callback(messages);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

/**
 * Mengirim pesan baru ke sub-koleksi rooms/{roomId}/messages.
 * Catatan: Gambar TIDAK disimpan ke Firestore (batas dokumen 1MB), cukup flag hasImageContext.
 */
export async function sendMessage(roomId, { text, user, hasImageContext = false }) {
  if (!db || !roomId || !user) {
    throw new Error("Tidak dapat mengirim pesan. Pastikan Anda sudah login.");
  }

  const messagesRef = collection(db, "rooms", roomId, "messages");
  const docRef = await addDoc(messagesRef, {
    text: text.trim(),
    senderId: user.uid,
    senderName: user.displayName || "Peserta",
    senderPhoto: user.photoURL || null,
    isAI: false,
    personaUsed: null,
    hasImageContext: Boolean(hasImageContext),
    createdAt: serverTimestamp(),
  });

  return docRef.id;
}

/**
 * Menghapus pesan tertentu berdasarkan ID (hanya pesan milik user yang login).
 */
export async function deleteMessage(roomId, messageId) {
  if (!db || !roomId || !messageId) return;
  await deleteDoc(doc(db, "rooms", roomId, "messages", messageId));
}
