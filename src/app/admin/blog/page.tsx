"use client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function AdminBlogPage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container">
            <h1>📝 Manage Blog</h1>
            <p className="section-sub">Write, edit, and publish blog posts in English and Vietnamese.</p>
            <button className="btn btn-primary">+ New Post</button>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
