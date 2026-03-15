"use client";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/../convex/_generated/api";
import { useLang } from "@/components/LangProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const { lang, t } = useLang();
  const post = useQuery(api.blogPosts.getBySlug, { slug });

  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container blog-post">
            {post === undefined && <p>Loading...</p>}
            {post === null && (
              <div className="empty-state">
                <h1>Post not found</h1>
                <Link href="/blog" className="btn btn-outline">← Back to blog</Link>
              </div>
            )}
            {post && (
              <>
                <p className="blog-date">{t.publishedOn} {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : ""}</p>
                <h1>{lang === "vi" ? post.titleVi : post.titleEn}</h1>
                {post.coverImageUrl && (
                  <div className="card-photo large">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={post.coverImageUrl} alt={lang === "vi" ? post.titleVi : post.titleEn} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                )}
                <div className="blog-content" style={{ whiteSpace: "pre-wrap" }}>
                  {lang === "vi" ? post.contentVi : post.contentEn}
                </div>
                <div style={{ marginTop: "2rem" }}>
                  <Link href="/blog" className="btn btn-outline">← Back to blog</Link>
                </div>
              </>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
