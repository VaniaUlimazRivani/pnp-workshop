import {
  collection,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  arrayUnion,
  where,
  query,
  orderBy,
  limitToLast,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";

export const DEFAULT_ROOM_ID = "umum-workshop";

/**
 * Daftar kata kasar (Indonesia & Inggris) untuk moderasi otomatis sebelum pesan disimpan.
 * Menggunakan batas kata (\b) agar tidak salah memblokir kata normal.
 */
const BLOCKED_WORDS = [
  // Bahasa Indonesia (umum)
  "anjing", "anjir", "anjay", "anjg", "ajg", "asw", "asu",
  "bangsat", "bgst", "bajingan", "bego", "begok", "bloon", "bodoh",
  "brengsek", "bacot", "bct", "bangke", "babi",
  "cok", "cuk", "jancok", "jancuk", "dancok", "dancuk", "jangkrik",
  "goblok", "gblk", "goblog", "gila", "geblek",
  "kampret", "keparat", "kontol", "kntl", "kntol", "kimak", "kimaq",
  "kunyuk", "lonte", "memek", "mmk", "monyet", "ngentot", "ngntot", "entot",
  "pantek", "perek", "pepek", "puki", "pukimak", "setan", "sialan", "sinting",
  "tai", "taik", "taek", "tolol", "tll", "tot", "ngentod",
  // Bahasa Inggris (umum)
  "fuck", "fck", "fuk", "shit", "bitch", "asshole", "bastard", "dick", "pussy", "stupid", "idiot",
];

/**
 * Menormalkan teks dari penyamaran angka/simbol (leetspeak), misal: "g0bl0k" -> "goblok",
 * "b@ngsat" -> "bangsat", lalu mengecek apakah mengandung kata kasar.
 */
export function containsProfanity(text) {
  const normalized = String(text || "")
    .toLowerCase()
    .replace(/0/g, "o")
    .replace(/[1!|]/g, "i")
    .replace(/3/g, "e")
    .replace(/[4@]/g, "a")
    .replace(/[5$]/g, "s")
    .replace(/7/g, "t")
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!normalized) return false;

  return BLOCKED_WORDS.some((word) => {
    const pattern = new RegExp(`\\b${word}\\b`, "i");
    return pattern.test(normalized);
  });
}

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

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function parseEmailList(rawEmails) {
  if (!rawEmails) return [];
  const items = Array.isArray(rawEmails)
    ? rawEmails
    : String(rawEmails).split(/[\s,;]+/);

  const unique = new Set();
  for (const item of items) {
    const cleaned = normalizeEmail(item);
    if (cleaned && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      unique.add(cleaned);
    }
  }
  return Array.from(unique);
}

/**
 * Memastikan room default "# Diskusi Umum" selalu tersedia dan berstatus publik (isPrivate: false).
 */
export async function ensureDefaultRoom(user) {
  if (!db || !user) return;

  const defaultRoomRef = doc(db, "rooms", DEFAULT_ROOM_ID);
  const snapshot = await getDoc(defaultRoomRef);

  if (!snapshot.exists()) {
    await setDoc(defaultRoomRef, {
      name: "# Diskusi Umum",
      code: DEFAULT_ROOM_ID,
      isPrivate: false,
      members: [],
      createdBy: user.uid,
      createdByName: user.displayName || "Peserta",
      createdAt: serverTimestamp(),
      aiTyping: false,
    });
  } else {
    const data = snapshot.data();
    const updates = {};
    if (data?.isPrivate === undefined) {
      updates.isPrivate = false;
      updates.members = [];
    }
    if (data?.name === "# Umum Workshop") {
      updates.name = "# Diskusi Umum";
    }
    if (Object.keys(updates).length > 0) {
      await setDoc(defaultRoomRef, updates, { merge: true });
    }
  }
}

/**
 * Membuat room baru (Publik atau Privat) atau bergabung ke room publik yang sudah ada.
 * Jika room yang sudah ada bersifat Privat, hanya anggota terdaftar yang boleh masuk.
 */
export async function createOrJoinRoom(
  rawCode,
  customName,
  user,
  options = {}
) {
  if (!db || !user) {
    throw new Error("Firestore belum siap. Pastikan Anda sudah login.");
  }

  const { isPrivate = false, invitedEmails = "" } = options;
  const code = formatRoomCode(rawCode);
  if (!code) {
    throw new Error("Kode room tidak valid. Gunakan huruf atau angka.");
  }

  const userEmail = normalizeEmail(user.email);
  const roomRef = doc(db, "rooms", code);

  let snapshot;
  try {
    snapshot = await getDoc(roomRef);
  } catch (error) {
    if (error?.code === "permission-denied") {
      throw new Error(
        "Room ini bersifat privat. Anda hanya bisa masuk jika diundang oleh pembuat room."
      );
    }
    throw error;
  }

  if (!snapshot.exists()) {
    const displayName =
      customName && customName.trim().length > 0
        ? customName.trim()
        : isPrivate
        ? code
        : `# ${code}`;

    const invitedList = parseEmailList(invitedEmails);
    const members = isPrivate
      ? Array.from(new Set([userEmail, ...invitedList].filter(Boolean)))
      : [];

    await setDoc(roomRef, {
      name: displayName,
      code,
      isPrivate: Boolean(isPrivate),
      members,
      createdBy: user.uid,
      createdByName: user.displayName || "Peserta",
      createdAt: serverTimestamp(),
      aiTyping: false,
    });

    return { id: code, created: true, isPrivate: Boolean(isPrivate) };
  }

  const existingData = snapshot.data();
  if (existingData?.isPrivate) {
    const existingMembers = Array.isArray(existingData.members)
      ? existingData.members.map(normalizeEmail)
      : [];
    if (!existingMembers.includes(userEmail)) {
      throw new Error(
        "Room ini bersifat privat. Minta pembuat room mengundang email Anda terlebih dahulu."
      );
    }
  }

  return { id: code, created: false, isPrivate: Boolean(existingData?.isPrivate) };
}

/**
 * Mengundang teman baru ke Room Privat berdasarkan alamat email Google mereka.
 */
export async function inviteMemberToRoom(roomId, rawEmails) {
  if (!db || !roomId) {
    throw new Error("Room belum dipilih.");
  }

  const validEmails = parseEmailList(rawEmails);
  if (validEmails.length === 0) {
    throw new Error("Masukkan alamat email Google yang valid (cth: teman@gmail.com).");
  }

  const roomRef = doc(db, "rooms", roomId);
  await updateDoc(roomRef, {
    members: arrayUnion(...validEmails),
  });

  return validEmails;
}

function getCreatedAtMillis(room) {
  const ts = room?.createdAt;
  if (!ts) return Number.MAX_SAFE_INTEGER;
  if (typeof ts.toMillis === "function") return ts.toMillis();
  const date = new Date(ts);
  return Number.isNaN(date.getTime()) ? Number.MAX_SAFE_INTEGER : date.getTime();
}

/**
 * Listener real-time untuk daftar room:
 * - Room Publik (isPrivate == false)
 * - Room Privat milik user / tempat user diundang (members array-contains userEmail)
 * Memakai 2 query terpisah agar TIDAK membutuhkan Composite Index manual di Firestore.
 */
export function subscribeToRooms(userEmail, callback, onError) {
  if (!db) return () => {};

  const normalizedEmail = normalizeEmail(userEmail);
  let publicRooms = [];
  let privateRooms = [];

  const emitMergedRooms = () => {
    const map = new Map();
    for (const room of [...publicRooms, ...privateRooms]) {
      map.set(room.id, room);
    }
    const merged = Array.from(map.values()).sort(
      (a, b) => getCreatedAtMillis(a) - getCreatedAtMillis(b)
    );
    callback(merged);
  };

  // Query 1: Semua room publik
  const publicQuery = query(
    collection(db, "rooms"),
    where("isPrivate", "==", false)
  );

  const unsubPublic = onSnapshot(
    publicQuery,
    (snapshot) => {
      publicRooms = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));
      emitMergedRooms();
    },
    (error) => {
      if (onError) onError(error);
    }
  );

  // Query 2: Room privat di mana email user terdaftar di array members
  let unsubPrivate = () => {};
  if (normalizedEmail) {
    const privateQuery = query(
      collection(db, "rooms"),
      where("members", "array-contains", normalizedEmail)
    );

    unsubPrivate = onSnapshot(
      privateQuery,
      (snapshot) => {
        privateRooms = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        emitMergedRooms();
      },
      (error) => {
        if (onError) onError(error);
      }
    );
  }

  return () => {
    unsubPublic();
    unsubPrivate();
  };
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
 * Catatan: Pesan dengan kata kasar otomatis diblokir sebelum masuk ke Firestore.
 */
export async function sendMessage(roomId, { text, user, hasImageContext = false }) {
  if (!db || !roomId || !user) {
    throw new Error("Tidak dapat mengirim pesan. Pastikan Anda sudah login.");
  }

  const trimmedText = text.trim();

  // Moderasi otomatis: blokir pesan kasar sebelum masuk ke Firestore
  if (containsProfanity(trimmedText)) {
    throw new Error(
      "Pesan diblokir karena mengandung kata yang kurang pantas. Mari jaga obrolan tetap sopan!"
    );
  }

  const messagesRef = collection(db, "rooms", roomId, "messages");
  const docRef = await addDoc(messagesRef, {
    text: trimmedText,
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
