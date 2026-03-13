"use client";
import Link from "next/link";
import { useLang } from "@/components/LangProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const posts = [
  {
    slug: "hair-color-trends-2026",
    title: { en: "Top Hair Color Trends for 2026", vi: "Xu hướng nhuộm tóc nổi bật 2026" },
    excerpt: {
      en: "Discover the hottest hair color trends this year — from copper balayage to pastel lavender.",
      vi: "Khám phá các xu hướng nhuộm tóc nóng nhất năm nay — từ balayage đồng đến tím pastel.",
    },
    date: "2026-03-01",
    category: "hair",
  },
  {
    slug: "bridal-makeup-guide",
    title: { en: "The Ultimate Bridal Makeup Guide", vi: "Hướng dẫn makeup cô dâu toàn diện" },
    excerpt: {
      en: "Everything you need to know about choosing the perfect bridal makeup look for your big day.",
      vi: "Tất cả những gì bạn cần biết để chọn phong cách makeup cô dâu hoàn hảo.",
    },
    date: "2026-02-15",
    category: "makeup",
  },
  {
    slug: "hair-care-tips",
    title: { en: "5 Hair Care Tips for Minnesota Weather", vi: "5 mẹo chăm sóc tóc cho thời tiết Minnesota" },
    excerpt: {
      en: "Cold winters and dry indoor air can damage your hair. Here are 5 tips to keep it healthy.",
      vi: "Mùa đông lạnh và không khí khô có thể làm hư tóc. Đây là 5 mẹo giữ tóc khỏe đẹp.",
    },
    date: "2026-02-01",
    category: "hair",
  },
];

export default function BlogPage() {
  const { lang, t } = useLang();

  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container">
            <h1>{t.blogTitle}</h1>
            <p className="section-sub">{t.blogSubtitle}</p>

            <div className="blog-grid">
              {posts.map((post) => (
                <Link key={post.slug} href={`/blog/${post.slug}`} className="blog-card">
                  <div className="card-photo blog-photo">
                    <div className="photo-placeholder">{post.category}</div>
                  </div>
                  <div className="blog-card-body">
                    <p className="blog-date">{t.publishedOn} {post.date}</p>
                    <h3>{post.title[lang]}</h3>
                    <p className="blog-excerpt">{post.excerpt[lang]}</p>
                    <span className="blog-read-more">{t.readMore} →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
