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
