# 🔥 BUKU PANDUAN WORKSHOP: FIRECHAT AI
### Membangun Group Chat Real-Time + Asisten Gemini AI dengan React & Firebase (100% Gratis — Spark Plan)

---

**Durasi Workshop:** 3 Jam (180 Menit)  
**Level Peserta:** Pemula hingga Menengah (Format Copy-Paste Bertahap + Pemahaman Arsitektur)  
**Tim Pemateri:** 2 Pemateri (Pemateri 1: Fondasi Firebase & Real-Time Chat | Pemateri 2: Integrasi Gemini AI & Deploy)  
**Tech Stack:** React + Vite (JavaScript), Tailwind CSS, Firebase Modular SDK (`Auth`, `Firestore`, `AI Logic`, `Hosting`), Model `gemini-3.5-flash-lite`

---

## Gambaran Proyek & Arsitektur FireChat AI

Dalam workshop ini, kita akan membangun **FireChat AI** — aplikasi *Group Chat* real-time ala WhatsApp yang memiliki asisten AI pintar langsung di dalam ruang obrolan. Seluruh layanan yang dipakai berjalan **100% gratis di Firebase Spark Plan tanpa kartu kredit** (tanpa Cloud Functions dan tanpa Firebase Storage).

### Fitur Utama yang Akan Kita Bangun
1. **Login Google Instan** dengan Firebase Authentication.
2. **Multi-Room Real-Time Chat** berbasis Cloud Firestore (otomatis memiliki room `# Umum Workshop` dan bisa membuat/bergabung ke room teman lewat kode room).
3. **Asisten `@ai` Kontekstual** menggunakan Firebase AI Logic (`gemini-3.5-flash-lite`) yang membaca 15 pesan terakhir agar paham konteks percakapan banyak orang.
4. **3 Persona AI** (*Asisten Santai*, *Mentor Coding IT*, *Moderator Diskusi*) + indikator real-time *"FireChat AI sedang mengetik..."*.
5. **Multimodal Gambar Tanpa Storage** — kirim foto/screenshot lokal (maks 2 MB) langsung ke `@ai` via Base64 `inlineData`.
6. **Rangkum Obrolan ✨ (Auto Catch-Up)** — merangkum 20 pesan terakhir menjadi ringkasan terstruktur dalam 1 klik.
7. **Deploy Online** ke Firebase Hosting agar bisa langsung dibuka dari HP dan laptop teman.

### Pembagian 4 Tahap Praktik (Area Copy-Paste)

Agar peserta fokus memahami logika Firebase & AI tanpa habis waktu menulis CSS, seluruh tampilan UI di folder `src/components/` **sudah siap pakai**. Peserta hanya akan mengisi **4 file** di dalam folder `src/services/` secara bertahap:

| Tahap | File Target | Pemateri | Fokus Materi | Estimasi |
| :--- | :--- | :--- | :--- | :--- |
| **Setup** | Firebase Console & `.env` | Pemateri 1 | Buat Project, Auth, Firestore, AI Logic | 30 menit |
| **Tahap 1** | `src/services/firebase.js` | Pemateri 1 | Koneksi Firebase App, Auth, Firestore & AI | 15 menit |
| **Tahap 2** | `src/services/authService.js` | Pemateri 1 | Login Google, Logout & Listener User | 20 menit |
| **Tahap 3** | `src/services/chatService.js` | Pemateri 1 | Multi-Room, Kirim/Hapus Pesan & `onSnapshot` | 35 menit |
| **Tahap 4** | `src/services/aiService.js` | Pemateri 2 | `@ai`, Konteks 15 Pesan, Gambar Base64 & Ringkasan | 45 menit |
| **Deploy** | `firestore.rules` & Hosting | Pemateri 2 | Security Rules & Deploy Online | 25 menit |
| **Q&A** | Demo Bersama & Side Quest | Pemateri 1 & 2 | Tes Multi-Device & Tantangan Bonus | 10 menit |

---

# Bab 1: Persiapan Sebelum Acara (H-1)

Pastikan seluruh perangkat lunak berikut sudah terpasang di laptop Anda sebelum workshop dimulai agar sesi praktik berjalan lancar.

### 1. Daftar Aplikasi Wajib
1. **Node.js (Versi LTS — minimal v20 atau v22)**  
   Unduh di: https://nodejs.org (pilih tombol **LTS**).
2. **Git**  
   Unduh di: https://git-scm.com/downloads
3. **Visual Studio Code (VS Code)**  
   Unduh di: https://code.visualstudio.com
4. **Akun Google / Gmail Aktif**  
   Digunakan untuk masuk ke [Firebase Console](https://console.firebase.google.com) dan mencoba login di aplikasi.

### 2. Cek Instalasi di Terminal
Buka Terminal / Command Prompt / PowerShell, lalu jalankan perintah berikut:

```bash
node -v
npm -v
git --version
```

Jika ketiga perintah menampilkan nomor versi (misalnya `v22.x.x`, `10.x.x`, `git version 2.x.x`), berarti laptop Anda sudah siap tempur!

---

# Bab 2: Setup Firebase Console dari Nol (Step-by-Step)

Ikuti langkah berikut secara berurutan di browser Anda:

### Langkah 1: Buat Project Firebase Baru
1. Buka **https://console.firebase.google.com** dan login dengan akun Google Anda.
2. Klik tombol **Create a project** (atau **Add project**).
3. Beri nama project, misalnya: `firechat-ai-namaanda` (gunakan huruf kecil tanpa spasi).
4. Pada langkah Google Analytics, Anda boleh **menonaktifkan** (*toggle off*) agar pembuatan project lebih cepat, lalu klik **Create project**.
5. Setelah selesai, klik **Continue**.

### Langkah 2: Daftarkan Web App & Catat Konfigurasi
1. Di halaman utama project (Project Overview), klik ikon **Web (`</>`)**.
2. Isi *App nickname* dengan `FireChat Web`.
3. Biarkan opsi *Firebase Hosting* tidak dicentang dulu, lalu klik **Register app**.
4. Anda akan melihat blok kode `const firebaseConfig = { ... }`. **Jangan tutup tab ini** (atau salin nilainya ke Notepad sementara), karena kita akan memasukkannya ke file `.env` pada Bab 3.
5. Klik **Continue to console**.

### Langkah 3: Aktifkan Authentication (Google Sign-In)
1. Di menu sebelah kiri, buka **Build → Authentication**.
2. Klik tombol **Get started**.
3. Di tab **Sign-in method**, pilih **Google**.
4. Aktifkan sakelar **Enable**.
5. Pilih email Anda pada kolom **Support email for project**.
6. Klik **Save**.

### Langkah 4: Buat Database Cloud Firestore
1. Di menu sebelah kiri, buka **Build → Firestore Database**.
2. Klik tombol **Create database**.
3. Pilih lokasi server terdekat: **`asia-southeast2` (Jakarta)** atau **`asia-southeast1` (Singapore)**, lalu klik **Next**.
4. Pilih **Start in test mode** (kita akan menggantinya dengan aturan keamanan produksi pada Bab 8), lalu klik **Create**.

### Langkah 5: Aktifkan Firebase AI Logic & App Check (100% Gratis — Tanpa Kartu Kredit!)
1. Di menu sebelah kiri, buka **Build → AI Logic** (sebelumnya bernama *Vertex AI in Firebase* / *Firebase AI*).
2. Klik **Get started** → pilih **Gemini Developer API** (opsi gratis / Spark Plan — **TIDAK** memerlukan kartu kredit).
3. Selesaikan **Step 1** (API diaktifkan), **Step 2** (AI Monitoring boleh di-uncheck agar cepat), hingga **Step 3 (Finish setup)**.
4. **Penting (App Check untuk `localhost`):** Firebase AI Logic secara default mewajibkan **App Check**. Setelah menjalankan `npm run dev` di Bab 4, buka Console browser (`F12 → Console`), salin **App Check debug token** (UUID) yang tercetak otomatis, lalu daftarkan di **Firebase Console → Build → App Check → tab Apps → klik ikon titik tiga (`⋮`) di Web App Anda → Manage debug tokens → Add debug token**.
5. *(Untuk Deploy Online di Bab 8)*: Buat key **reCAPTCHA v3** gratis di https://www.google.com/recaptcha/admin/create, masukkan *Secret Key* ke **App Check → Apps → Web App → reCAPTCHA v3**, dan masukkan *Site Key* ke `.env` pada `VITE_FIREBASE_RECAPTCHA_SITE_KEY`.

---

# Bab 3: Menjalankan Starter Kit

Sekarang kita akan mengunduh proyek starter kit, memasang dependensi, dan mengisi file `.env`.

### Langkah 1: Clone Branch `starter`
Buka terminal di folder kerja Anda, lalu jalankan:

```bash
git clone -b starter https://github.com/VaniaUlimazRivani/pnp-workshop.git
cd pnp-workshop
```

### Langkah 2: Pasang Dependensi
```bash
npm install
```

### Langkah 3: Buat & Isi File `.env`
1. Salin file `.env.example` menjadi `.env` di folder root proyek:
   - **Windows PowerShell:** `Copy-Item .env.example .env`
   - **Mac / Linux / Git Bash:** `cp .env.example .env`
2. Buka file `.env` di VS Code, lalu ganti seluruh nilainya dengan `firebaseConfig` dari Bab 2 Langkah 2:

```env
VITE_FIREBASE_API_KEY=AIzaSy...isi_milik_anda
VITE_FIREBASE_AUTH_DOMAIN=project-anda.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=project-anda
VITE_FIREBASE_STORAGE_BUCKET=project-anda.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
VITE_FIREBASE_APP_ID=1:123456789012:web:abcdef123456
```

> **Catatan Keamanan:** File `.env` sudah masuk di `.gitignore` sehingga tidak akan ikut terunggah ke GitHub.

### Langkah 4: Jalankan Development Server
```bash
npm run dev
```
Buka alamat yang muncul (biasanya `http://localhost:5173`).  
Pada kondisi starter kit, Anda akan melihat layar **"FireChat AI Belum Terhubung ke Firebase"** (`SetupWarning.jsx`). Itu normal! Mari kita aktifkan Tahap 1 sekarang.

---

# Bab 4: Tahap 1 — Koneksi Firebase (`src/services/firebase.js`)
> **Dibawakan oleh: Pemateri 1**

Buka file `src/services/firebase.js`, hapus seluruh isinya, lalu **copy-paste** kode berikut:

```javascript
import { initializeApp } from "firebase/app";
import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAI, getGenerativeModel, GoogleAIBackend } from "firebase/ai";

// 1. Membaca konfigurasi Firebase dari file .env
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// 2. Cek apakah file .env sudah diisi nilai asli (bukan kosong atau placeholder)
function isValidEnvValue(value) {
  if (!value || typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  const placeholders = ["ISI_", "nama-project-anda", "YOUR_", "placeholder"];
  return !placeholders.some((p) =>
    trimmed.toLowerCase().includes(p.toLowerCase())
  );
}

export const isFirebaseConfigured =
  isValidEnvValue(firebaseConfig.apiKey) &&
  isValidEnvValue(firebaseConfig.projectId);

// 3. Inisialisasi layanan Firebase hanya jika .env sudah valid
let app = null;
let auth = null;
let db = null;
let ai = null;

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig);

  // Aktifkan Firebase App Check (wajib untuk Firebase AI Logic, 100% gratis)
  const recaptchaSiteKey = import.meta.env.VITE_FIREBASE_RECAPTCHA_SITE_KEY;
  const appCheckDebugToken = import.meta.env.VITE_FIREBASE_APPCHECK_DEBUG_TOKEN;

  if (import.meta.env.DEV) {
    // Di localhost, aktifkan Debug Token agar bisa dites tanpa domain publik
    self.FIREBASE_APPCHECK_DEBUG_TOKEN =
      appCheckDebugToken && isValidEnvValue(appCheckDebugToken)
        ? appCheckDebugToken
        : true;
  }

  if (recaptchaSiteKey && isValidEnvValue(recaptchaSiteKey)) {
    initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider(recaptchaSiteKey),
      isTokenAutoRefreshEnabled: true,
    });
  } else if (import.meta.env.DEV) {
    // Fallback di localhost agar Debug Token otomatis muncul di Console browser (F12)
    initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider("debug-placeholder-site-key"),
      isTokenAutoRefreshEnabled: true,
    });
  }

  auth = getAuth(app);
  db = getFirestore(app);
  // Firebase AI Logic menggunakan Gemini Developer API (100% gratis di Spark Plan)
  ai = getAI(app, { backend: new GoogleAIBackend() });
}

// 4. Helper membuat instance model Gemini 3.5 Flash Lite dengan instruksi sistem opsional
export function getGeminiModel(systemInstruction) {
  if (!ai) {
    throw new Error("Firebase AI belum terinisialisasi. Periksa konfigurasi .env Anda.");
  }

  return getGenerativeModel(ai, {
    model: "gemini-3.5-flash-lite",
    ...(systemInstruction ? { systemInstruction } : {}),
  });
}

export { app, auth, db, ai };
```

### Apa yang Terjadi di Balik Layar?
- **`import.meta.env.VITE_*`**: Cara resmi Vite membaca variabel rahasia dari file `.env`.
- **`isFirebaseConfigured`**: Pelindung pintar bagi pemula. Jika `.env` belum diisi, aplikasi menampilkan panduan rapi alih-alih layar putih (*crash*).
- **`getAI(app, { backend: new GoogleAIBackend() })`**: Menghubungkan aplikasi ke **Firebase AI Logic** dengan backend **Gemini Developer API** (gratis di paket Spark) memakai model **`gemini-3.5-flash-lite`** yang cepat dan mendukung teks + gambar.

### Cara Tes Tahap 1
Simpan file lalu muat ulang browser (jika sebelumnya baru saja mengubah `.env`, hentikan server dengan `Ctrl+C` dan jalankan ulang `npm run dev`). Layar `SetupWarning` akan hilang dan berganti menjadi **Halaman Login FireChat AI**!

---

# Bab 5: Tahap 2 — Login Google (`src/services/authService.js`)
> **Dibawakan oleh: Pemateri 1**

Buka file `src/services/authService.js`, hapus seluruh isinya, lalu **copy-paste** kode berikut:

```javascript
import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import { auth } from "./firebase";

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account",
});

/**
 * Login menggunakan jendela pop-up Google Sign-In.
 */
export async function loginWithGoogle() {
  if (!auth) {
    throw new Error("Firebase Auth belum siap. Pastikan Tahap 1 sudah selesai.");
  }
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

/**
 * Logout user yang sedang aktif.
 */
export async function logoutUser() {
  if (!auth) return;
  await signOut(auth);
}

/**
 * Mendengarkan perubahan status login secara real-time.
 * Mengembalikan fungsi unsubscribe untuk dibersihkan saat unmount.
 */
export function subscribeToAuthChanges(callback) {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}
```

### Penjelasan Singkat
- **`signInWithPopup`**: Membuka pop-up login Google dan mengembalikan data profil user (`uid`, `displayName`, `email`, `photoURL`).
- **`prompt: "select_account"`**: Memudahkan peserta berganti akun Google saat tes.
- **`onAuthStateChanged`**: Listener otomatis dari Firebase. Jika halaman di-refresh, sesi login tetap tersimpan tanpa perlu login ulang.

### Cara Tes Tahap 2
1. Klik tombol **"Masuk dengan Google"** di layar login.
2. Pilih akun Google Anda.
3. Anda akan langsung masuk ke tampilan utama FireChat AI dan melihat foto profil + nama Anda di pojok kiri bawah Sidebar!
4. Coba klik ikon **Logout** lalu login kembali untuk memastikan keduanya bekerja.

---

# Bab 6: Tahap 3 — Group Chat Real-Time (`src/services/chatService.js`)
> **Dibawakan oleh: Pemateri 1**

Buka file `src/services/chatService.js`, hapus seluruh isinya, lalu **copy-paste** kode berikut:

```javascript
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
 * Daftar kata kasar (Indonesia & Inggris) untuk moderasi otomatis sebelum pesan disimpan.
 */
const BLOCKED_WORDS = [
  "anjing", "anjir", "anjay", "anjg", "ajg", "asw", "asu",
  "bangsat", "bgst", "bajingan", "bego", "begok", "bloon", "bodoh",
  "brengsek", "bacot", "bct", "bangke", "babi",
  "cok", "cuk", "jancok", "jancuk", "dancok", "dancuk", "jangkrik",
  "goblok", "gblk", "goblog", "gila", "geblek",
  "kampret", "keparat", "kontol", "kntl", "kntol", "kimak", "kimaq",
  "kunyuk", "lonte", "memek", "mmk", "monyet", "ngentot", "ngntot", "entot",
  "pantek", "perek", "pepek", "puki", "pukimak", "setan", "sialan", "sinting",
  "tai", "taik", "taek", "tolol", "tll", "tot", "ngentod",
  "fuck", "fck", "fuk", "shit", "bitch", "asshole", "bastard", "dick", "pussy", "stupid", "idiot",
];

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
```

### Konsep Penting: Struktur NoSQL & `onSnapshot`
1. **Struktur Hirarki Firestore**:
   ```text
   rooms (Collection)
    └── umum-workshop (Document — ID = kode room!)
         ├── name: "# Umum Workshop"
         ├── code: "umum-workshop"
         ├── aiTyping: false
         └── messages (Sub-Collection)
              └── autoGeneratedId (Document)
                   ├── text: "Halo semua!"
                   ├── senderId, senderName, senderPhoto
                   ├── isAI: false
                   └── createdAt: Timestamp
   ```
   Karena `roomId` langsung memakai kode room (`umum-workshop`), pencarian room instan cukup dengan `doc(db, "rooms", code)` tanpa perlu membuat *Composite Index* manual!
2. **`onSnapshot`**: Berbeda dengan `getDocs` (yang hanya mengambil data sekali), `onSnapshot` membuka koneksi *real-time*. Setiap kali ada pesan baru dari perangkat lain, Firestore otomatis mendorong data baru ke layar kita dalam hitungan milidetik.

### Cara Tes Tahap 3 (Tes di 2 Tab Browser)
1. Buka `http://localhost:5173` di **2 tab berbeda** (atau 1 tab normal + 1 tab Incognito dengan akun Google berbeda).
2. Kirim pesan dari Tab 1 — pesan akan langsung muncul secara real-time di Tab 2!
3. Coba buat room baru di Sidebar (misal kode `diskusi-ai`), lalu gabung ke room yang sama dari Tab 2.
4. Arahkan kursor (*hover*) ke pesan Anda sendiri, lalu klik ikon **Tempat Sampah** untuk mencoba fitur hapus pesan.

---

# Bab 7: Tahap 4 — Integrasi Asisten `@ai` & Rangkum Obrolan (`src/services/aiService.js`)
> **Dibawakan oleh: Pemateri 2**

Buka file `src/services/aiService.js`, hapus seluruh isinya, lalu **copy-paste** kode berikut:

```javascript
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
```

### 3 Konsep Arsitektur Penting di Tahap 4
1. **Anti-Double Trigger**: Bayangkan ada 30 peserta di 1 room yang sama. Jika kita memanggil AI di dalam `onSnapshot`, maka 30 browser akan serentak memanggil Gemini untuk 1 pesan yang sama! Karena itu, `handleAiReply` **HANYA** dipanggil dari perangkat milik si pengirim pesan tepat setelah `sendMessage` sukses.
2. **Multi-User Context Injection**: AI tidak otomatis hafal obrolan grup. Kita menyusun transkrip `[Nama Pengirim]: isi pesan` dari 15 pesan terakhir agar AI bisa menjawab pertanyaan seperti *"@ai menurutmu usulan Budi atau Ani yang lebih cocok?"*.
3. **Multimodal Gambar Tanpa Firebase Storage**: File gambar dibaca oleh `FileReader` menjadi Base64 di browser lalu dikirim langsung sebagai `inlineData` ke Gemini. Yang disimpan ke Firestore hanyalah teks pesan + flag `hasImageContext: true` agar dokumen tetap ringan (di bawah batas 1 MB).

### Cara Tes Tahap 4
1. Ketik pesan biasa 2–3 kali, lalu ketik: `@ai halo, jelaskan apa itu Firebase dalam 2 kalimat`.
2. Perhatikan indikator **"FireChat AI sedang mengetik..."** muncul di header, lalu jawaban AI tampil rapi dengan format Markdown!
3. Ubah Persona di Sidebar ke **Mentor Coding IT**, lalu coba: `@ai berikan contoh fungsi filter array di JavaScript`.
4. Klik ikon **Gambar** di kolom chat, pilih foto/screenshot (maks 2 MB), ketik `@ai jelaskan isi gambar ini`, lalu kirim!
5. Setelah ada minimal 3 pesan di room, klik tombol **"Rangkum Obrolan ✨"** di pojok kanan atas.

---

# Bab 8: Pengamanan & Deploy Online
> **Dibawakan oleh: Pemateri 2**

### Bagian A: Pasang Firestore Security Rules
Saat Bab 2 tadi kita memilih *Test Mode* (yang terbuka untuk umum selama 30 hari). Sekarang mari kita amankan database!

1. Buka **Firebase Console → Firestore Database → tab Rules**.
2. Salin isi file `firestore.rules` dari proyek Anda (atau salin di bawah ini) lalu klik **Publish**:

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    match /rooms/{roomId} {
      allow read: if request.auth != null;
      allow create, update: if request.auth != null;
      allow delete: if false;

      match /messages/{messageId} {
        allow read: if request.auth != null;
        allow create: if request.auth != null
          && request.resource.data.text is string
          && request.resource.data.text.size() > 0
          && request.resource.data.text.size() <= 4000;
        allow update: if false;
        allow delete: if request.auth != null
          && resource.data.senderId == request.auth.uid;
      }
    }
  }
}
```

### Bagian B: Deploy ke Firebase Hosting (Gratis!)
Jalankan perintah berikut di terminal proyek `firechat-ai`:

```bash
# 1. Pasang Firebase CLI secara global (cukup sekali)
npm install -g firebase-tools

# 2. Login ke akun Google Firebase Anda
firebase login

# 3. Hubungkan folder ini dengan project Firebase Anda
firebase init hosting
```

Saat menjawab pertanyaan interaktif `firebase init hosting`:
- *Please select an option:* pilih **Use an existing project** → pilih project FireChat Anda.
- *What do you want to use as your public directory?* ketik **`dist`**
- *Configure as a single-page app (rewrite all urls to /index.html)?* ketik **`y`**
- *Set up automatic builds and deploys with GitHub?* ketik **`n`**
- *File dist/index.html already exists. Overwrite?* ketik **`n`**

Terakhir, build aplikasi produksi dan deploy:

```bash
# 4. Build aplikasi ke folder dist/
npm run build

# 5. Deploy ke internet!
firebase deploy
```

Selamat! Dalam beberapa detik Anda akan mendapatkan URL publik `https://nama-project-anda.web.app`. Bagikan link tersebut ke teman sebelah Anda dan mulai mengobrol bersama!

---

# Bab 9: Tantangan Bonus (Side Quest untuk Peserta Menengah)

Sudah selesai lebih cepat? Coba 3 tantangan pengembangan berikut untuk meningkatkan skill Anda:

### Side Quest 1: Tambah Persona AI ke-4 ("Guru Bahasa Inggris")
- **Target File:** `src/services/aiService.js` dan `src/components/MessageBubble.jsx`
- **Petunjuk:** Tambahkan objek baru di array `AI_PERSONAS` dengan `id: "english"`, `name: "Tutor Bahasa Inggris"`, dan `instruction` agar AI menjawab sambil memperbaiki tata bahasa Inggris pengirim. Tambahkan juga label `"english": "Tutor Bahasa Inggris"` pada `PERSONA_LABELS` di `MessageBubble.jsx`.

### Side Quest 2: Kustomisasi Cooldown & Filter Kata Kasar
- **Target File:** `src/components/ChatInput.jsx` dan `src/services/chatService.js`
- **Petunjuk:** Ubah konstanta `AI_COOLDOWN_SECONDS` di `ChatInput.jsx` (misal menjadi 10 detik), lalu tambahkan fungsi sederhana di `sendMessage` (`chatService.js`) yang menyensor daftar kata tertentu dengan `***` sebelum disimpan ke Firestore.

### Side Quest 3: Ekspor Transkrip Chat ke File `.txt`
- **Target File:** `src/components/ChatHeader.jsx` dan `src/App.jsx`
- **Petunjuk:** Tambahkan tombol "Unduh Chat" di `ChatHeader.jsx` yang menyusun array `messages` menjadi teks `[Nama]: pesan`, lalu buat `new Blob([content], { type: "text/plain" })` dan picu unduhan menggunakan elemen `<a>` dinamis.

---

# Bab 10: Panduan Troubleshooting Cepat

Berikut 6 masalah yang paling sering ditemui peserta workshop beserta solusi cepatnya:

| No | Gejala / Error | Penyebab | Solusi Cepat |
| :--- | :--- | :--- | :--- |
| **1** | Layar terus menampilkan **"FireChat AI Belum Terhubung ke Firebase"** | File `.env` belum dibuat, masih berisi teks placeholder, atau server Vite belum di-restart. | Pastikan file bernama `.env` (bukan `.env.example`), isi nilai asli dari Firebase Console, lalu hentikan terminal (`Ctrl+C`) dan jalankan ulang `npm run dev`. |
| **2** | Error `auth/unauthorized-domain` saat login di link hasil deploy | Domain hosting baru belum terdaftar di daftar domain terpercaya Firebase Auth. | Buka **Firebase Console → Authentication → Settings → Authorized domains**, klik **Add domain**, lalu tambahkan domain Anda (misal `project-anda.web.app`). |
| **3** | Error `Failed to resolve import "firebase/ai"` | Versi package `firebase` terlalu lama (di bawah v11.6). | Jalankan `npm install firebase@latest` lalu restart `npm run dev`. |
| **4** | Error **429 / Quota Exceeded / Resource Exhausted** saat memanggil `@ai` | Terlalu banyak request Gemini dalam 1 menit (terutama saat demo ramai-ramai). | Tunggu 15–30 detik lalu coba lagi. Manfaatkan cooldown 5 detik dan hindari menekan kirim berulang kali. |
| **5** | Gambar ditolak saat dilampirkan | Format bukan PNG/JPEG/WebP atau ukuran file di atas 2 MB. | Kompres gambar atau ambil screenshot dengan resolusi lebih kecil (< 2 MB) lalu lampirkan kembali. |
| **6** | Gagal saat `firebase deploy` (Error `not recognized` atau `permission`) | Firebase CLI belum terpasang atau terminal PowerShell memblokir eksekusi skrip. | Di Windows PowerShell, jalankan `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, atau gunakan Command Prompt (`cmd`) untuk menjalankan `firebase deploy`. |
| **7** | Error `403 Permission denied` atau `App Check` saat memanggil `@ai` | Firebase AI Logic mewajibkan **App Check**, dan Debug Token `localhost` belum didaftarkan. | Buka DevTools (`F12 → Console`), salin `App Check debug token`, lalu tambahkan di **Firebase Console → App Check → Apps → `⋮` → Manage debug tokens → Add debug token**, lalu refresh halaman. |

---

**Selamat berkarya!** Jika ada pertanyaan setelah workshop, Anda dapat membandingkan kode Anda dengan branch `final` pada repository workshop.
