import { Flame, KeyRound, FileCode2, RefreshCw, Terminal } from "lucide-react";

export default function SetupWarning() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-100 via-blue-50 to-white text-slate-800 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-2xl rounded-3xl bg-white border border-sky-200/80 shadow-xl shadow-sky-200/40 overflow-hidden">
        {/* Header */}
        <div className="p-6 sm:p-8 border-b border-sky-100 bg-gradient-to-r from-sky-500/10 via-blue-500/5 to-transparent">
          <div className="flex items-center gap-3.5 mb-3">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
              <Flame className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600">
                <KeyRound className="h-3.5 w-3.5" /> Konfigurasi Diperlukan
              </span>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                FireChat AI Belum Terhubung ke Firebase
              </h1>
            </div>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Tenang, aplikasi tidak error! File{" "}
            <code className="px-1.5 py-0.5 rounded bg-sky-100 text-blue-700 text-xs font-semibold border border-sky-200">
              .env
            </code>{" "}
            Anda belum terisi dengan kredensial project Firebase, atau kode{" "}
            <code className="px-1.5 py-0.5 rounded bg-sky-100 text-blue-700 text-xs font-semibold border border-sky-200">
              src/services/firebase.js
            </code>{" "}
            belum dilengkapi.
          </p>
        </div>

        {/* Langkah Cepat */}
        <div className="p-6 sm:p-8 space-y-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Langkah Cepat Mengaktifkan Aplikasi
          </h2>

          <ol className="space-y-4 text-sm text-slate-700">
            <li className="flex gap-3">
              <span className="flex-none h-6 w-6 rounded-full bg-sky-100 text-blue-700 font-bold text-xs flex items-center justify-center border border-sky-200">
                1
              </span>
              <div>
                <p className="font-semibold text-slate-900">
                  Salin file <code className="text-blue-600">.env.example</code> menjadi{" "}
                  <code className="text-blue-600">.env</code>
                </p>
                <p className="text-slate-500 mt-0.5">
                  Letakkan file <code className="text-slate-700 font-medium">.env</code> di folder root proyek
                  (sejajar dengan <code className="text-slate-700 font-medium">package.json</code>).
                </p>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="flex-none h-6 w-6 rounded-full bg-sky-100 text-blue-700 font-bold text-xs flex items-center justify-center border border-sky-200">
                2
              </span>
              <div className="w-full">
                <p className="font-semibold text-slate-900">
                  Isi konfigurasi Web App dari Firebase Console
                </p>
                <div className="mt-2 rounded-2xl bg-slate-900 border border-slate-800 p-4 font-mono text-xs text-slate-200 overflow-x-auto">
                  <div className="flex items-center gap-2 text-sky-400 mb-2">
                    <FileCode2 className="h-3.5 w-3.5" />
                    <span>.env</span>
                  </div>
                  <pre className="leading-relaxed text-sky-200">{`VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=project-anda.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=project-anda
VITE_FIREBASE_STORAGE_BUCKET=project-anda.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
VITE_FIREBASE_APP_ID=1:1234567890:web:abcdef`}</pre>
                </div>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="flex-none h-6 w-6 rounded-full bg-sky-100 text-blue-700 font-bold text-xs flex items-center justify-center border border-sky-200">
                3
              </span>
              <div>
                <p className="font-semibold text-slate-900">
                  Lengkapi Tahap 1 di <code className="text-blue-600">src/services/firebase.js</code> &amp; Restart Server
                </p>
                <p className="text-slate-500 mt-0.5 flex items-center gap-1.5 flex-wrap">
                  <span>Setelah mengubah</span>
                  <code className="text-slate-700 font-medium">.env</code>,
                  <span>hentikan server (Ctrl+C) lalu jalankan ulang</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-sky-100 text-blue-700 font-mono text-xs font-semibold border border-sky-200">
                    <Terminal className="h-3 w-3" /> npm run dev
                  </span>
                </p>
              </div>
            </li>
          </ol>

          <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-sky-100">
            <p className="text-xs text-slate-500">
              Panduan lengkap tersedia di <strong className="text-slate-800">BUKU_PANDUAN_WORKSHOP.md</strong> (Bab 2 &amp; Bab 4).
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-500/20 transition cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
