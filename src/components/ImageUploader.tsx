"use client";
import { useRef, useState } from "react";

interface ImageUploaderProps {
  folder: "gallery" | "team" | "blog" | "services";
  onUploaded: (publicUrl: string) => void;
  label?: string;
  currentUrl?: string;
}

export default function ImageUploader({ folder, onUploaded, label = "Upload Image", currentUrl }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string>(currentUrl ?? "");
  const [error, setError] = useState("");

  async function handleFile(file: File) {
    if (!file.type.startsWith("image/")) {
      setError("Only image files are allowed.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("File must be under 10MB.");
      return;
    }

    setError("");
    setUploading(true);

    try {
      // Step 1: Get presigned URL from our API
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type,
          folder,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to get upload URL");

      const { uploadUrl, publicUrl } = data;

      // Step 2: Upload directly to S3 using the presigned URL
      const uploadRes = await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!uploadRes.ok) {
        const errorText = await uploadRes.text().catch(() => "");
        throw new Error(
          `Upload to S3 failed (${uploadRes.status} ${uploadRes.statusText})${
            errorText ? `: ${errorText.slice(0, 200)}` : ""
          }`
        );
      }

      setPreview(publicUrl);
      onUploaded(publicUrl);
    } catch (err) {
      if (err instanceof TypeError) {
        setError("Upload blocked by browser/network (likely S3 CORS or site CSP connect-src). Check console Network + CSP errors.");
      } else {
        setError(err instanceof Error ? err.message : "Upload failed");
      }
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="image-uploader">
      {preview && (
        <div className="upload-preview">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="Preview" style={{ maxWidth: "100%", maxHeight: 200, borderRadius: 8, marginBottom: 8 }} />
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
        style={{ display: "none" }}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />

      <button
        type="button"
        className="btn btn-outline"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        style={{ width: "100%" }}
      >
        {uploading ? "Uploading..." : preview ? "Change Photo" : label}
      </button>

      {error && <p style={{ color: "red", fontSize: "0.85rem", marginTop: 4 }}>{error}</p>}
    </div>
  );
}
