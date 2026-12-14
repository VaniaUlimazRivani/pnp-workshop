import { useState, useRef, useEffect } from "react";
import { Send, Sparkles, ImagePlus, X, Clock, Loader2 } from "lucide-react";

const ALLOWED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_RAW_IMAGE_BYTES = 10 * 1024 * 1024; // Terima file asli hingga 10 MB
const MAX_DIRECT_IMAGE_BYTES = 2 * 1024 * 1024; // Kompres otomatis jika > 2 MB
const AI_COOLDOWN_SECONDS = 5;

function compressImageIfNeeded(file) {
  if (file.size <= MAX_DIRECT_IMAGE_BYTES) {
    return Promise.resolve(file);
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1600;
      let { width, height } = img;

      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Browser tidak mendukung kompresi gambar."));
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error("Gagal mengompres gambar."));
            return;
          }
          const baseName = file.name.replace(/\.[^/.]+$/, "");
          const compressedFile = new File([blob], `${baseName}.jpg`, {
            type: "image/jpeg",
          });
          resolve(compressedFile);
        },
        "image/jpeg",
        0.82
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Gagal membaca file gambar."));
    };

    img.src = objectUrl;
  });
}

export default function ChatInput({ onSendMessage, onNotifyError, disabled }) {
  const [text, setText] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [aiCooldown, setAiCooldown] = useState(0);

  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);

  // Hitung mundur cooldown 5 detik setelah memicu @ai
  useEffect(() => {
    if (aiCooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setAiCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [aiCooldown]);

  // Bersihkan ObjectURL saat preview berubah atau komponen unmount
  useEffect(() => {
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
    };
  }, [imagePreviewUrl]);

  const containsAiMention = /@ai\b/i.test(text);

  const handleInsertAi = () => {
    if (containsAiMention) {
      textareaRef.current?.focus();
      return;
    }
    const prefix = text.trim().length > 0 ? `@ai ${text}` : "@ai ";
    setText(prefix);
    textareaRef.current?.focus();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      onNotifyError("Format gambar tidak didukung. Gunakan PNG, JPEG, atau WebP.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_RAW_IMAGE_BYTES) {
      onNotifyError("Ukuran gambar terlalu besar (di atas 10 MB). Pilih gambar yang lebih kecil.");
      e.target.value = "";
      return;
    }

    try {
      const processedFile = await compressImageIfNeeded(file);

      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }

      setImageFile(processedFile);
      setImagePreviewUrl(URL.createObjectURL(processedFile));

      if (!text.trim()) {
        setText("@ai ");
      }
      textareaRef.current?.focus();
    } catch (err) {
      onNotifyError(err?.message || "Gagal memproses gambar.");
      e.target.value = "";
    }
  };

  const handleRemoveImage = () => {
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    setImageFile(null);
    setImagePreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || isSending || disabled) return;

    const triggersAi = /@ai\b/i.test(trimmed);

    if (triggersAi && aiCooldown > 0) {
      onNotifyError(
        `Tunggu ${aiCooldown} detik lagi sebelum memanggil @ai kembali (anti-spam).`
      );
      return;
    }

    if (imageFile && !triggersAi) {
      onNotifyError(
        "Lampiran gambar hanya diproses oleh asisten AI. Tambahkan @ai pada pesan Anda."
      );
      return;
    }

    setIsSending(true);
    const attachedFile = imageFile;

    try {
      const sent = await onSendMessage({
        text: trimmed,
        imageFile: attachedFile,
      });

      if (sent) {
        setText("");
        handleRemoveImage();
        if (triggersAi) {
          setAiCooldown(AI_COOLDOWN_SECONDS);
        }
      }
    } finally {
      setIsSending(false);
      requestAnimationFrame(() => {
        textareaRef.current?.focus();
      });
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="px-4 sm:px-6 py-3.5 bg-white border-t border-sky-100 flex-none">
      {/* Preview Lampiran Gambar */}
      {imagePreviewUrl && (
        <div className="mb-3 flex items-center gap-3 p-2.5 rounded-2xl bg-sky-50 border border-sky-200 w-fit max-w-full">
          <img
            src={imagePreviewUrl}
            alt="Preview lampiran"
            className="h-14 w-14 rounded-xl object-cover border border-sky-200 flex-none"
          />
          <div className="min-w-0 pr-2">
            <p className="text-xs font-bold text-slate-800 truncate max-w-[200px]">
              {imageFile?.name}
            </p>
            <p className="text-[11px] text-blue-600 mt-0.5 font-medium">
              {(imageFile?.size / 1024).toFixed(0)} KB • Dikirim langsung ke Gemini AI
            </p>
          </div>
          <button
            type="button"
            onClick={handleRemoveImage}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
            aria-label="Hapus lampiran gambar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Baris Input */}
      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        {/* Tombol Cepat @ai */}
        <button
          type="button"
          onClick={handleInsertAi}
          disabled={aiCooldown > 0}
          title="Sisipkan @ai untuk memanggil Gemini"
          className={`h-11 px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition flex-none cursor-pointer ${
            aiCooldown > 0
              ? "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed"
              : containsAiMention
              ? "bg-sky-100 border-blue-400 text-blue-700 shadow-2xs"
              : "bg-sky-50 border-sky-200 text-blue-600 hover:bg-sky-100 hover:border-blue-300"
          }`}
        >
          {aiCooldown > 0 ? (
            <>
              <Clock className="h-4 w-4 text-sky-500" />
              <span>{aiCooldown}d</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span className="hidden sm:inline">@ai</span>
            </>
          )}
        </button>

        {/* Tombol Lampirkan Gambar */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title="Lampirkan gambar (PNG/JPEG/WebP, maks 10MB, kompres otomatis)"
          className={`h-11 w-11 rounded-xl border flex items-center justify-center transition flex-none cursor-pointer ${
            imageFile
              ? "bg-sky-100 border-blue-400 text-blue-700"
              : "bg-sky-50 border-sky-200 text-slate-600 hover:text-blue-600 hover:bg-sky-100 hover:border-blue-300"
          }`}
          aria-label="Lampirkan gambar"
        >
          <ImagePlus className="h-5 w-5" />
        </button>

        {/* Textarea Pesan */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            readOnly={isSending}
            maxLength={4000}
            placeholder="Tulis pesan... (ketik @ai untuk memanggil asisten Gemini)"
            className="w-full min-h-[44px] max-h-32 px-4 py-2.5 rounded-xl bg-sky-50/70 focus:bg-white border border-sky-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-sky-200 resize-none leading-relaxed transition"
          />
        </div>

        {/* Tombol Kirim */}
        <button
          type="submit"
          disabled={!text.trim() || isSending || disabled || (containsAiMention && aiCooldown > 0)}
          className="h-11 px-4 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-sm shadow-blue-500/20 transition flex-none cursor-pointer"
          aria-label="Kirim pesan"
        >
          {isSending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          <span className="hidden sm:inline">Kirim</span>
        </button>
      </form>

      {/* Hint bawah */}
      <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400 px-1">
        <span>Enter untuk kirim • Shift+Enter untuk baris baru</span>
        {aiCooldown > 0 && (
          <span className="text-blue-600 font-semibold">
            Cooldown @ai aktif ({aiCooldown} detik)
          </span>
        )}
      </div>
    </div>
  );
}
