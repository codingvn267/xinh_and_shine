"use client";
import { useLang } from "@/components/LangProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function BlogPostPage() {
  const { t } = useLang();

  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container blog-post">
            <p className="blog-date">{t.publishedOn} 2026-03-01</p>
            <h1>Top Hair Color Trends for 2026</h1>
            <div className="card-photo large">
              <div className="photo-placeholder">Blog Hero Image</div>
            </div>
            <div className="blog-content">
              <p>This is a placeholder blog post. Content will be loaded from Convex database once connected.</p>
              <p>The blog system supports rich text, images, categories, and bilingual content (EN/VI).</p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
