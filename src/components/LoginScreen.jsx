import { Flame, MessageSquareText, Sparkles, ImagePlus, ShieldCheck, Loader2 } from "lucide-react";

const FEATURES = [
  {
    icon: MessageSquareText,
    title: "Group Chat Real-Time",
    desc: "Multi-room instan dengan sinkronisasi langsung berbasis Cloud Firestore.",
    color: "text-blue-600 bg-sky-100 border-sky-200",
  },
  {
    icon: Sparkles,
    title: "Asisten @ai Kontekstual",
    desc: "Panggil @ai kapan saja. AI membaca 15 pesan terakhir & 3 pilihan persona.",
    color: "text-cyan-600 bg-cyan-100 border-cyan-200",
  },
  {
    icon: ImagePlus,
    title: "Multimodal Gambar & Ringkasan",
    desc: "Tanya AI tentang gambar langsung di chat atau rangkum obrolan panjang 1 klik.",
    color: "text-indigo-600 bg-indigo-100 border-indigo-200",
  },
];

export default function LoginScreen({ onLogin, isLoggingIn }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-100 via-blue-50 to-white text-slate-800 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Dekorasi lingkaran biru cerah lembut */}
      <div className="pointer-events-none absolute -top-28 -left-28 h-96 w-96 rounded-full bg-sky-300/35 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -right-28 h-96 w-96 rounded-full bg-blue-300/30 blur-3xl" />

      <div className="relative w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl bg-white/95 border border-sky-200/80 shadow-2xl shadow-sky-200/50 backdrop-blur-xl overflow-hidden">
        {/* Kiri: Brand & Highlight Fitur */}
        <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-sky-100">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-100 border border-sky-200 text-blue-700 text-xs font-bold mb-6">
              <Flame className="h-3.5 w-3.5 text-sky-600" />
              <span>Firebase + Gemini 3.5 Flash Lite • 100% Spark Plan</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              FireChat{" "}
              <span className="bg-gradient-to-r from-sky-500 to-blue-600 bg-clip-text text-transparent">
                AI
              </span>
            </h1>
            <p className="mt-3 text-slate-600 text-sm sm:text-base leading-relaxed">
              Aplikasi group chat real-time modern dengan asisten AI terintegrasi langsung di ruang obrolan.
              Diskusi bareng tim, tanya{" "}
              <code className="px-1.5 py-0.5 rounded bg-sky-100 text-blue-700 font-semibold">@ai</code>,
              dan rangkum percakapan panjang secara instan.
            </p>

            <div className="mt-8 space-y-3.5">
              {FEATURES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-sky-50/70 border border-sky-100"
                  >
                    <div
                      className={`h-10 w-10 rounded-xl border flex items-center justify-center flex-none ${item.color}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-sky-100 flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="h-4 w-4 text-sky-600 flex-none" />
            <span>Autentikasi aman menggunakan Google Sign-In via Firebase Auth.</span>
          </div>
        </div>

        {/* Kanan: Card Login */}
        <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-center bg-gradient-to-b from-sky-50/60 to-blue-50/40">
          <div className="text-center lg:text-left">
            <div className="h-14 w-14 mx-auto lg:mx-0 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/25 mb-5">
              <Flame className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Mulai Mengobrol</h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              Masuk dengan akun Google Anda untuk bergabung ke room workshop atau membuat room baru.
            </p>
          </div>

          <button
            type="button"
            onClick={onLogin}
            disabled={isLoggingIn}
            className="mt-7 w-full flex items-center justify-center gap-3 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm shadow-lg shadow-blue-500/25 transition cursor-pointer"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin text-white" />
                <span>Menghubungkan ke Google...</span>
              </>
            ) : (
              <>
                <span className="h-6 w-6 rounded-full bg-white flex items-center justify-center flex-none">
                  <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                    />
                  </svg>
                </span>
                <span>Masuk dengan Google</span>
              </>
            )}
          </button>

          <p className="mt-5 text-xs text-center lg:text-left text-slate-500 leading-relaxed">
            Pastikan pop-up browser diizinkan untuk halaman ini agar jendela Google Sign-In dapat terbuka.
          </p>
        </div>
      </div>
    </div>
  );
}
