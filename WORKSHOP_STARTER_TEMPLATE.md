# Workshop Starter Template — FireChat AI

Dokumen ini khusus untuk **Pemateri / Panitia Workshop** guna menyiapkan dua branch di GitHub:
- Branch **`final`**: Berisi proyek lengkap yang sudah berfungsi 100% (untuk referensi pemateri & peserta yang tertinggal).
- Branch **`starter`**: Berisi seluruh UI (`src/components/`, `src/App.jsx`, styling Tailwind) yang sudah jadi, namun **4 file di `src/services/` masih berupa kerangka kosong (stub)** yang aman dari crash.

Seluruh kode stub di bawah ini sudah dirancang agar aplikasi tetap bisa dijalankan (`npm run dev`) tanpa *blank screen* atau *unhandled error* saat peserta mengerjakan Tahap 1 hingga Tahap 4 secara bertahap.

---

## 1. Kerangka Stub 4 File di `src/services/` (Untuk Branch `starter`)

### A. `src/services/firebase.js` (Stub Tahap 1)

```javascript
// === [TAHAP 1] COPY-PASTE KODE DARI BUKU PANDUAN DI SINI ===
// Tugas Tahap 1 (Pemateri 1):
// Menghubungkan aplikasi React ke Firebase App, Auth, Firestore, dan AI Logic (Gemini 3.5 Flash Lite).

export const isFirebaseConfigured = false;
export const app = null;
export const auth = null;
export const db = null;
export const ai = null;

export function getGeminiModel() {
  throw new Error("Tahap 1 (firebase.js) belum dilengkapi.");
}
```

---

### B. `src/services/authService.js` (Stub Tahap 2)

```javascript
// === [TAHAP 2] COPY-PASTE KODE DARI BUKU PANDUAN DI SINI ===
// Tugas Tahap 2 (Pemateri 1):
// Mengaktifkan Google Sign-In, Logout, dan listener status autentikasi user.

export async function loginWithGoogle() {
  throw new Error(
    "Fitur Login Google belum aktif. Lengkapi Tahap 2 di src/services/authService.js."
  );
}

export async function logoutUser() {
  return;
}

export function subscribeToAuthChanges(callback) {
  // Sementara kembalikan null agar LoginScreen tetap tampil tanpa crash
  callback(null);
  return () => {};
}
```

---

### C. `src/services/chatService.js` (Stub Tahap 3)

```javascript
// === [TAHAP 3] COPY-PASTE KODE DARI BUKU PANDUAN DI SINI ===
// Tugas Tahap 3 (Pemateri 1):
// Mengaktifkan Multi-Room, room default #umum-workshop, kirim/hapus pesan, dan onSnapshot real-time.

export const DEFAULT_ROOM_ID = "umum-workshop";

export function formatRoomCode(rawCode) {
  return String(rawCode || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-_]/g, "");
}

export async function ensureDefaultRoom() {
  return;
}

export async function createOrJoinRoom() {
  throw new Error(
    "Fitur Multi-Room belum aktif. Lengkapi Tahap 3 di src/services/chatService.js."
  );
}

export function subscribeToRooms(callback) {
  callback([]);
  return () => {};
}

export function subscribeToMessages(_roomId, callback) {
  callback([]);
  return () => {};
}

export async function sendMessage() {
  throw new Error(
    "Fitur kirim pesan belum aktif. Lengkapi Tahap 3 di src/services/chatService.js."
  );
}

export async function deleteMessage() {
  return;
}
```

---

### D. `src/services/aiService.js` (Stub Tahap 4)

```javascript
// === [TAHAP 4] COPY-PASTE KODE DARI BUKU PANDUAN DI SINI ===
// Tugas Tahap 4 (Pemateri 2):
// Mengaktifkan deteksi @ai, konteks 15 pesan terakhir, multimodal Base64, aiTyping, dan Rangkum Obrolan.

export const AI_PERSONAS = [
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

export function hasAiMention(text) {
  return /@ai\b/i.test(String(text || ""));
}

export async function handleAiReply() {
  throw new Error(
    "Asisten @ai belum aktif. Lengkapi Tahap 4 di src/services/aiService.js."
  );
}

export async function summarizeConversation() {
  throw new Error(
    "Fitur Rangkum Obrolan belum aktif. Lengkapi Tahap 4 di src/services/aiService.js."
  );
}
```

---

## 2. Perintah Git Step-by-Step untuk Pemateri

Ikuti langkah berikut dari folder root `firechat-ai/` untuk menyiapkan repository GitHub dengan branch `final` dan branch `starter`:

### Langkah 1: Inisialisasi Git & Push Branch `final`

```bash
# 1. Masuk ke folder proyek
cd firechat-ai

# 2. Inisialisasi repository Git dengan branch utama bernama final
git init -b final

# 3. Pastikan file .env TIDAK ikut ter-commit (cek .gitignore)
git status

# 4. Commit seluruh kode final yang sudah teruji
git add .
git commit -m "feat: proyek lengkap FireChat AI (branch final)"

# 5. Hubungkan ke repository GitHub Anda (ganti URL dengan repo Anda)
git remote add origin https://github.com/VaniaUlimazRivani/pnp-workshop.git

# 6. Push branch final ke GitHub
git push -u origin final
```

### Langkah 2: Buat Branch `starter` & Ganti 4 File Services dengan Stub

```bash
# 1. Buat branch starter dari kondisi final
git checkout -b starter
```

Sekarang, buka ke-4 file berikut dan **ganti seluruh isinya** dengan kode stub dari Bagian 1 di atas:
1. `src/services/firebase.js`
2. `src/services/authService.js`
3. `src/services/chatService.js`
4. `src/services/aiService.js`

Setelah diganti, lakukan uji cepat untuk memastikan `npm run build` tetap lulus 100% di branch `starter`:

```bash
# 2. Uji build pada branch starter
npm run build

# 3. Commit dan push branch starter ke GitHub
git add src/services/
git commit -m "chore: siapkan kerangka stub 4 file services untuk peserta workshop"
git push -u origin starter
```

### Langkah 3: Tips Pengaturan Default Branch di GitHub
- Di halaman repository GitHub Anda, buka **Settings → General → Default branch**, lalu Anda bisa menjadikan `starter` sebagai default branch selama acara berlangsung agar peserta langsung mendapatkan starter kit, atau tetap biarkan peserta menjalankan:
  ```bash
  git clone -b starter https://github.com/VaniaUlimazRivani/pnp-workshop.git
  ```
- Jika ada peserta yang tertinggal di tengah sesi, mereka cukup melihat kode referensi pada branch `final` di GitHub!
