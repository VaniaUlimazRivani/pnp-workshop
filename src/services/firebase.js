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
  const recaptchaSiteKey = import.meta.env.VITE_FIREBASE_RECAPTCHA_SITE_KEY?.trim();
  const appCheckDebugToken = import.meta.env.VITE_FIREBASE_APPCHECK_DEBUG_TOKEN?.trim();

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
