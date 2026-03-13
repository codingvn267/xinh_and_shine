"use client";
import { useState } from "react";
import { useLang } from "@/components/LangProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

type Filter = "all" | "hair" | "makeup";

const galleryItems = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  category: i % 2 === 0 ? "hair" : "makeup" as "hair" | "makeup",
}));

export default function GalleryPage() {
  const { t } = useLang();
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = filter === "all"
    ? galleryItems
    : galleryItems.filter((item) => item.category === filter);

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
              {filtered.map((item) => (
                <div key={item.id} className="gallery-item card-photo">
                  <div className="photo-placeholder">
                    {item.category === "hair" ? "Hair" : "Makeup"} #{item.id}
                  </div>
                </div>
              ))}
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
