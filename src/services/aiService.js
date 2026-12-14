import {
  collection,
  doc,
  addDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db, getGeminiModel } from "./firebase";

/**
 * 3 Persona AI yang dapat dipilih pengguna di Sidebar.
 */
export const AI_PERSONAS = [
  {
    id: "santai",
    name: "Asisten Santai",
    shortDesc: "Ramah, ringkas, kasual",
    instruction:
      "Kamu adalah FireChat AI dengan gaya Asisten Santai. Jawab pertanyaan grup dalam bahasa Indonesia yang ramah, kasual, ringkas, dan mudah dibaca di ruang obrolan. Gunakan format Markdown ringan bila membantu.",
  },
  {
    id: "mentor",
    name: "Mentor Coding IT",
    shortDesc: "Teknis, jelas, contoh kode",
    instruction:
      "Kamu adalah FireChat AI dengan gaya Mentor Coding IT senior. Jawab pertanyaan secara teknis, terstruktur, jelas, dan sertakan contoh kode singkat menggunakan blok kode Markdown jika relevan. Gunakan bahasa Indonesia yang mudah dipahami pemula hingga menengah.",
  },
  {
    id: "moderator",
    name: "Moderator Diskusi",
    shortDesc: "Netral, pro/kontra, solusi",
    instruction:
      "Kamu adalah FireChat AI dengan gaya Moderator Diskusi yang netral dan objektif. Bantu peserta grup mengambil keputusan dengan merangkum sudut pandang, memetakan pro & kontra, serta mengusulkan langkah lanjut yang adil dalam bahasa Indonesia.",
  },
];

/**
 * Mendeteksi apakah teks pesan mengandung panggilan @ai (case-insensitive).
 */
export function hasAiMention(text) {
  return /@ai\b/i.test(String(text || ""));
}

/**
 * Menyusun transkrip N pesan terakhir agar AI memahami konteks multi-user di grup.
 */
function buildConversationTranscript(messages, maxMessages = 15) {
  if (!Array.isArray(messages) || messages.length === 0) {
    return "(Belum ada riwayat obrolan sebelumnya)";
  }

  return messages
    .slice(-maxMessages)
    .map((msg) => {
      const speaker = msg.isAI ? "FireChat AI" : msg.senderName || "Peserta";
      return `[${speaker}]: ${msg.text}`;
    })
    .join("\n");
}

/**
 * Mengonversi file gambar lokal ke format inlineData Base64 untuk Gemini Multimodal
 * tanpa perlu upload ke Firebase Storage (100% gratis di Spark Plan).
 */
function fileToInlineData(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const parts = dataUrl.split(",");
      if (parts.length !== 2) {
        reject(new Error("Gagal membaca data gambar."));
        return;
      }

      const mimeMatch = parts[0].match(/data:(.*?);base64/);
      const mimeType = mimeMatch ? mimeMatch[1] : file.type || "image/jpeg";
      const base64Data = parts[1];

      resolve({
        inlineData: {
          mimeType,
          data: base64Data,
        },
      });
    };

    reader.onerror = () => reject(new Error("Gagal mengonversi gambar ke Base64."));
    reader.readAsDataURL(file);
  });
}

/**
 * Memproses panggilan @ai secara langsung dari perangkat pengirim (Anti-Double Trigger).
 * - Mengaktifkan status aiTyping di dokumen room
 * - Mengirim konteks 15 pesan terakhir + opsional gambar Base64 ke Gemini 3.5 Flash Lite
 * - Menyimpan jawaban AI ke Firestore
 * - Wajib mematikan aiTyping di blok finally
 */
export async function handleAiReply({
  roomId,
  promptText,
  senderName,
  recentMessages = [],
  personaId = "santai",
  imageFile = null,
}) {
  if (!db || !roomId) {
    throw new Error("Room atau database belum siap.");
  }

  const roomRef = doc(db, "rooms", roomId);
  const selectedPersona =
    AI_PERSONAS.find((p) => p.id === personaId) || AI_PERSONAS[0];

  try {
    // 1. Tampilkan indikator "FireChat AI sedang mengetik..." ke seluruh peserta room
    await updateDoc(roomRef, { aiTyping: true });

    // 2. Susun konteks 15 pesan terakhir agar AI tahu siapa mengatakan apa
    const transcript = buildConversationTranscript(recentMessages, 15);
    const fullPrompt = [
      "Berikut adalah riwayat obrolan grup terbaru sebagai konteks:",
      transcript,
      "",
      `Pertanyaan / instruksi terbaru dari [${senderName || "Peserta"}]:`,
      promptText,
      "",
      "Berikan jawaban langsung yang relevan dengan konteks grup di atas (jangan awali dengan label '[FireChat AI]:').",
    ].join("\n");

    // 3. Siapkan payload teks + gambar (jika user melampirkan gambar)
    const parts = [{ text: fullPrompt }];
    if (imageFile) {
      const inlineImagePart = await fileToInlineData(imageFile);
      parts.push(inlineImagePart);
    }

    // 4. Panggil model Gemini 3.5 Flash Lite via Firebase AI Logic
    const model = getGeminiModel(selectedPersona.instruction);
    const result = await model.generateContent(parts);
    const replyText = result.response.text()?.trim();

    if (!replyText) {
      throw new Error("Gemini mengembalikan jawaban kosong.");
    }

    // 5. Simpan jawaban AI ke sub-koleksi pesan room aktif
    await addDoc(collection(db, "rooms", roomId, "messages"), {
      text: replyText,
      senderId: "firechat-ai",
      senderName: "FireChat AI",
      senderPhoto: null,
      isAI: true,
      personaUsed: selectedPersona.id,
      hasImageContext: false,
      createdAt: serverTimestamp(),
    });
  } finally {
    // WAJIB: Selalu matikan indikator mengetik meskipun terjadi error
    try {
      await updateDoc(roomRef, { aiTyping: false });
    } catch {
      // Abaikan jika gagal update saat koneksi terputus
    }
  }
}

/**
 * Fitur "Rangkum Obrolan" (Auto Catch-Up) untuk maksimal 20 pesan terakhir.
 */
export async function summarizeConversation(recentMessages = []) {
  const transcript = buildConversationTranscript(recentMessages, 20);

  const summaryPrompt = [
    "Tolong buatkan rangkuman yang rapi dari obrolan grup berikut dalam bahasa Indonesia.",
    "WAJIB gunakan format Markdown dengan tepat 3 bagian berikut:",
    "## Ringkasan Singkat",
    "(1 paragraf singkat tentang topik utama diskusi)",
    "",
    "## Poin Penting per Peserta",
    "(Daftar bullet berisi nama peserta dan poin penting yang ia sampaikan)",
    "",
    "## Kesimpulan / Tindak Lanjut",
    "(Daftar bullet keputusan yang disepakati atau langkah selanjutnya)",
    "",
    "Transkrip obrolan:",
    transcript,
  ].join("\n");

  const model = getGeminiModel(
    "Kamu adalah asisten notulis profesional yang merangkum diskusi grup secara padat, akurat, dan terstruktur dalam bahasa Indonesia."
  );

  const result = await model.generateContent(summaryPrompt);
  const summaryText = result.response.text()?.trim();

  if (!summaryText) {
    throw new Error("Gagal menghasilkan ringkasan dari AI.");
  }

  return summaryText;
}
