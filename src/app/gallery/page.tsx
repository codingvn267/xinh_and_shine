"use client";
import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/../convex/_generated/api";
import { useLang } from "@/components/LangProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

type Filter = "all" | "hair" | "makeup";

export default function GalleryPage() {
  const { t, lang } = useLang();
  const [filter, setFilter] = useState<Filter>("all");
  const items = useQuery(api.gallery.list, filter === "all" ? {} : { category: filter });

  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container">
            <h1>{t.galleryPageTitle}</h1>
            <p className="section-sub">{t.galleryPageSubtitle}</p>

            <div className="filter-bar">
              {(["all", "hair", "makeup"] as Filter[]).map((f) => (
                <button
                  key={f}
                  className={`filter-btn ${filter === f ? "active" : ""}`}
                  onClick={() => setFilter(f)}
                >
                  {f === "all" ? t.filterAll : f === "hair" ? t.filterHair : t.filterMakeup}
                </button>
              ))}
            </div>

            <div className="gallery-grid-full">
              {items?.map((item) => (
                <div key={item._id} className="gallery-item card-photo" style={{ position: "relative", overflow: "hidden" }}>
                  {item.beforeImageUrl ? (
                    /* Before / After side-by-side */
                    <div style={{ display: "flex", width: "100%", height: "100%" }}>
                      <div style={{ flex: 1, position: "relative" }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.beforeImageUrl} alt={`${(lang === "vi" ? item.titleVi : item.titleEn) ?? "Gallery"} — before`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        <span style={{ position: "absolute", top: 6, left: 6, background: "rgba(0,0,0,0.6)", color: "#fff", fontSize: "0.7rem", padding: "2px 6px", borderRadius: 4 }}>Before</span>
                      </div>
                      <div style={{ flex: 1, position: "relative" }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.afterImageUrl} alt={`${(lang === "vi" ? item.titleVi : item.titleEn) ?? "Gallery"} — after`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        <span style={{ position: "absolute", top: 6, right: 6, background: "rgba(0,0,0,0.6)", color: "#fff", fontSize: "0.7rem", padding: "2px 6px", borderRadius: 4 }}>After</span>
                      </div>
                    </div>
                  ) : (
                    /* After only */
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.afterImageUrl} alt={(lang === "vi" ? item.titleVi : item.titleEn) ?? "Gallery"} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  )}
                  {(item.titleEn || item.titleVi) && (
                    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "0.5rem", background: "linear-gradient(transparent, rgba(0,0,0,0.6))", color: "#fff", fontSize: "0.85rem" }}>
                      {lang === "vi" ? (item.titleVi ?? item.titleEn) : (item.titleEn ?? item.titleVi)}
                    </div>
                  )}
                </div>
              ))}
              {items?.length === 0 && (
                <p style={{ gridColumn: "1 / -1", textAlign: "center", color: "var(--muted)" }}>
                  {lang === "vi" ? "Chưa có ảnh nào." : "No photos yet. Check back soon!"}
                </p>
              )}
            </div>

            {/* Instagram feed placeholder */}
            <div className="instagram-section">
              <h2>📸 @xinhandshine</h2>
              <p className="section-sub">Follow us on Instagram for daily inspiration</p>
              <div className="instagram-grid">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="card-photo small">
                    <div className="photo-placeholder">IG Post {n}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
