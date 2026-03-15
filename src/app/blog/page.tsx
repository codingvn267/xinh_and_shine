"use client";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/../convex/_generated/api";
import { useLang } from "@/components/LangProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function BlogPage() {
  const { lang, t } = useLang();
  const posts = useQuery(api.blogPosts.list, { publishedOnly: true });

  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container">
            <h1>{t.blogTitle}</h1>
            <p className="section-sub">{t.blogSubtitle}</p>

            <div className="blog-grid">
              {posts?.map((post) => (
                <Link key={post._id} href={`/blog/${post.slug}`} className="blog-card">
                  <div className="card-photo blog-photo">
                    {post.coverImageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={post.coverImageUrl} alt={lang === "vi" ? post.titleVi : post.titleEn} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      <div className="photo-placeholder">{post.category}</div>
                    )}
                  </div>
                  <div className="blog-card-body">
                    <p className="blog-date">{t.publishedOn} {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : ""}</p>
                    <h3>{lang === "vi" ? post.titleVi : post.titleEn}</h3>
                    <p className="blog-excerpt">{lang === "vi" ? post.excerptVi : post.excerptEn}</p>
                    <span className="blog-read-more">{t.readMore} →</span>
                  </div>
                </Link>
              ))}
              {posts?.length === 0 && <p>No blog posts yet.</p>}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
