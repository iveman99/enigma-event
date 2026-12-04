"use client";
import { useEffect, useState } from "react";
import { UploadCloud, CheckCircle2, Eye, FileImage, LoaderCircle, X } from "lucide-react";

interface Props {
  kind: "id" | "receipt" | "qr";
  label: string;
  uploaded?: boolean;
  uploadedPath?: string;
  onBusyChange?: (busy: boolean) => void;
  onUploaded: (path: string) => void | Promise<void>;
}

export default function DocumentUpload({
  kind,
  label,
  onUploaded,
  onBusyChange,
  uploaded = false,
  uploadedPath = "",
}: Props) {
  const [filename, setFilename] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(uploaded);
  const [preview, setPreview] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [path, setPath] = useState(uploadedPath);

  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const viewImage = async () => {
    if (showPreview) {
      setShowPreview(false);
      return;
    }
    if (preview) {
      setShowPreview(true);
      return;
    }
    setLoadingPreview(true);
    setError("");
    try {
      const response = await fetch(
        `/api/documents?${new URLSearchParams({ kind, ...(path ? { path } : {}) })}`,
        { cache: "no-store" }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Couldn't open the image.");
      setPreview(data.url);
      setShowPreview(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Couldn't open the image. Please try again."
      );
    } finally {
      setLoadingPreview(false);
    }
  };

  return (
    <div className="space-y-3 rounded-2xl border border-white/15 bg-[#0a1324]/90 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
              saved
                ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-300"
                : "border-cyan-300/35 bg-cyan-300/10 text-cyan-200"
            }`}
          >
            {busy ? (
              <LoaderCircle size={20} className="animate-spin" />
            ) : saved ? (
              <CheckCircle2 size={20} />
            ) : (
              <UploadCloud size={20} />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white">{label}</p>
            <p className="mt-0.5 truncate text-xs text-slate-400">
              {filename || (saved ? "Attached securely" : "JPG, PNG or WebP · max 1 MB")}
            </p>
          </div>
        </div>

        {saved && kind !== "qr" && (
          <button
            type="button"
            disabled={busy || loadingPreview}
            onClick={() => void viewImage()}
            aria-expanded={showPreview}
            className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/35 bg-cyan-300/10 px-3.5 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-300/20 transition-colors disabled:opacity-40 cursor-pointer"
          >
            {showPreview ? <X size={14} /> : <Eye size={14} />}
            <span>{loadingPreview ? "Opening…" : showPreview ? "Hide image" : "Preview"}</span>
          </button>
        )}
      </div>

      {showPreview && preview && (
        <div className="rounded-xl border border-white/15 bg-black/70 p-3">
          <img
            src={preview}
            alt={`Uploaded ${kind === "id" ? "college ID card" : "payment screenshot"}`}
            className="mx-auto max-h-72 max-w-full rounded-lg object-contain"
            onError={() => {
              setPreview("");
              setShowPreview(false);
              setError("Preview expired or couldn't load. Click Preview to try again.");
            }}
          />
        </div>
      )}

      {/* Custom Sleek Dropzone Label (Replaces Raw Browser File Input Button) */}
      <label className="group flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-cyan-300/35 bg-cyan-300/[0.04] px-4 py-3.5 hover:border-cyan-300/65 hover:bg-cyan-300/[0.08] transition-all">
        <div className="flex items-center gap-3 text-xs text-slate-300">
          <FileImage size={18} className="shrink-0 text-cyan-300" />
          <span>
            {busy
              ? "Uploading securely…"
              : saved
                ? "Click to replace image"
                : "Click to choose image from your device"}
          </span>
        </div>
        <span className="shrink-0 rounded-full border border-cyan-300/40 bg-cyan-300/15 px-3 py-1 text-[11px] font-semibold text-cyan-200 group-hover:bg-cyan-300/25">
          {saved ? "Change" : "Browse"}
        </span>
        <input
          aria-label={label}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={busy}
          className="sr-only"
          onChange={async (e) => {
            const input = e.currentTarget;
            const file = input.files?.[0];
            if (!file) return;
            setError("");
            if (file.size > 1048576) {
              setError("Choose an image up to 1 MB.");
              input.value = "";
              return;
            }
            if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
              setError("Choose a JPG, PNG or WebP image.");
              input.value = "";
              return;
            }
            setBusy(true);
            onBusyChange?.(true);
            try {
              const form = new FormData();
              form.set("file", file);
              form.set("kind", kind);
              const response = await fetch("/api/documents", { method: "POST", body: form });
              const data = await response.json();
              if (!response.ok) throw new Error(data.error);
              await onUploaded(data.path);
              setPath(data.path);
              setFilename(file.name);
              setSaved(true);
              setPreview(URL.createObjectURL(file));
              setShowPreview(false);
            } catch (err) {
              setError(
                err instanceof Error ? err.message : "Upload failed. Please try again."
              );
            } finally {
              setBusy(false);
              onBusyChange?.(false);
              input.value = "";
            }
          }}
        />
      </label>

      {saved && !busy && (
        <p role="status" className="text-xs font-medium text-emerald-300">
          Image saved securely.
        </p>
      )}
      {error && (
        <p role="alert" className="text-xs text-rose-300">
          {error}
        </p>
      )}
    </div>
  );
}
