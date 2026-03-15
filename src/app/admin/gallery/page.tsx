"use client";
import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/../convex/_generated/api";
import { Id } from "@/../convex/_generated/dataModel";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ImageUploader from "@/components/ImageUploader";

export default function AdminGalleryPage() {
  const items = useQuery(api.gallery.list, {});
  const addItem = useMutation(api.gallery.add);
  const removeItem = useMutation(api.gallery.remove);

  const [form, setForm] = useState({
    category: "hair" as "hair" | "makeup",
    titleEn: "",
    titleVi: "",
    afterImageUrl: "",
    beforeImageUrl: "",
    isFeatured: false,
  });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.afterImageUrl) return alert("Please upload an after photo first.");
    setSaving(true);
    try {
      await addItem({
        category: form.category,
        titleEn: form.titleEn || undefined,
        titleVi: form.titleVi || undefined,
        afterImageUrl: form.afterImageUrl,
        beforeImageUrl: form.beforeImageUrl || undefined,
        isFeatured: form.isFeatured,
      });
      setForm({ category: "hair", titleEn: "", titleVi: "", afterImageUrl: "", beforeImageUrl: "", isFeatured: false });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container">
            <h1>🖼️ Manage Gallery</h1>
            <p className="section-sub">Upload before/after photos and manage your portfolio.</p>

            {/* Upload Form */}
            <div className="card" style={{ maxWidth: 600, marginBottom: "2rem", padding: "1.5rem" }}>
              <h2 style={{ marginBottom: "1rem" }}>Add New Photo</h2>
              <form onSubmit={handleSubmit}>
                <div className="form-grid">
                  <label>
                    Category
                    <select
                      className="input"
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value as "hair" | "makeup" })}
                    >
                      <option value="hair">Hair</option>
                      <option value="makeup">Makeup</option>
                    </select>
                  </label>

                  <label>
                    Title (English)
                    <input className="input" value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} placeholder="e.g. Balayage Transformation" />
                  </label>

                  <label>
                    Title (Vietnamese)
                    <input className="input" value={form.titleVi} onChange={(e) => setForm({ ...form, titleVi: e.target.value })} placeholder="e.g. Nhuộm Balayage" />
                  </label>

                  <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />
                    Feature on homepage
                  </label>
                </div>

                <div style={{ marginTop: "1rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div>
                    <p style={{ fontWeight: 600, marginBottom: 6 }}>After Photo *</p>
                    <ImageUploader
                      folder="gallery"
                      label="Upload After Photo"
                      currentUrl={form.afterImageUrl}
                      onUploaded={(url) => setForm((f) => ({ ...f, afterImageUrl: url }))}
                    />
                  </div>
                  <div>
                    <p style={{ fontWeight: 600, marginBottom: 6 }}>Before Photo (optional)</p>
                    <ImageUploader
                      folder="gallery"
                      label="Upload Before Photo"
                      currentUrl={form.beforeImageUrl}
                      onUploaded={(url) => setForm((f) => ({ ...f, beforeImageUrl: url }))}
                    />
                  </div>
                </div>

                <button className="btn btn-primary" type="submit" disabled={saving || !form.afterImageUrl} style={{ marginTop: "1rem", width: "100%" }}>
                  {saving ? "Saving..." : "Add to Gallery"}
                </button>
                {success && <p style={{ color: "green", marginTop: 8 }}>✅ Photo added to gallery!</p>}
              </form>
            </div>

            {/* Existing Gallery */}
            <h2>Current Gallery ({items?.length ?? 0} photos)</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "1rem", marginTop: "1rem" }}>
              {items?.map((item) => (
                <div key={item._id} className="card" style={{ padding: "0.75rem", position: "relative" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.afterImageUrl} alt={item.titleEn ?? "Gallery"} style={{ width: "100%", height: 150, objectFit: "cover", borderRadius: 6 }} />
                  <p style={{ fontSize: "0.85rem", marginTop: 4, fontWeight: 600 }}>{item.titleEn ?? "Untitled"}</p>
                  <p style={{ fontSize: "0.75rem", color: "var(--muted)" }}>{item.category} {item.isFeatured ? "⭐" : ""}</p>
                  <button
                    className="btn btn-outline"
                    style={{ fontSize: "0.75rem", padding: "4px 8px", marginTop: 4, color: "red", borderColor: "red", width: "100%" }}
                    onClick={() => {
                      if (confirm("Delete this photo?")) removeItem({ id: item._id as Id<"gallery"> });
                    }}
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
            {items?.length === 0 && <p style={{ color: "var(--muted)", marginTop: "1rem" }}>No gallery photos yet. Upload your first one above!</p>}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
