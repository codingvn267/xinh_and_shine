"use client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function AdminGalleryPage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container">
            <h1>🖼️ Manage Gallery</h1>
            <p className="section-sub">Upload before/after photos and manage your portfolio.</p>
            <button className="btn btn-primary">+ Upload Photos</button>
            <p className="section-sub" style={{ marginTop: "2rem" }}>
              Image uploads will use Uploadthing. Gallery data stored in Convex.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
