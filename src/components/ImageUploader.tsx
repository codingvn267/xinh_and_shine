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

  // Team photos are admin-only and frequently uploaded from locked-down browsers.
  // Relay-first avoids direct cross-origin S3 PUT failures (CORS/CSP/network policy).
  const relayFirst = folder === "team" || process.env.NEXT_PUBLIC_UPLOAD_STRATEGY === "relay";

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
      if (relayFirst) {
        const relay = await uploadViaRelay(file, folder);
        setPreview(relay.publicUrl);
        onUploaded(relay.publicUrl);
        return;
      }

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
      // Retry once for transient upstream/network failures.
      let uploadRes = await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!uploadRes.ok && uploadRes.status >= 500) {
        uploadRes = await fetch(uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": file.type },
          body: file,
        });
      }

      if (!uploadRes.ok) {
        const errorText = await uploadRes.text().catch(() => "");

        // CORS/CSP/blocked cross-origin uploads: fallback to same-origin relay upload.
        if ([0, 403, 405].includes(uploadRes.status)) {
          const relay = await uploadViaRelay(file, folder);
          setPreview(relay.publicUrl);
          onUploaded(relay.publicUrl);
          return;
        }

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
        try {
          const relay = await uploadViaRelay(file, folder);
          setPreview(relay.publicUrl);
          onUploaded(relay.publicUrl);
          return;
        } catch {
          setError("Upload blocked by browser/network (likely S3 CORS or site CSP connect-src). Tried relay fallback too. Check console + S3 CORS.");
        }
      } else {
        setError(err instanceof Error ? err.message : "Upload failed");
      }
    } finally {
      setUploading(false);
    }
  }

  async function uploadViaRelay(file: File, folderName: ImageUploaderProps["folder"]) {
    const formData = new FormData();
    formData.append("folder", folderName);
    formData.append("file", file);

    const res = await fetch("/api/upload/relay", {
      method: "POST",
      body: formData,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.publicUrl) {
      throw new Error(data?.error ?? "Fallback upload failed");
    }
    return { publicUrl: data.publicUrl as string };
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
