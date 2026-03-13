"use client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function AdminServicesPage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container">
            <h1>💇 Manage Services</h1>
            <p className="section-sub">Add, edit, and update your service menu and pricing.</p>
            <button className="btn btn-primary">+ Add Service</button>
            <p className="section-sub" style={{ marginTop: "2rem" }}>
              Service editor will connect to Convex for CRUD operations.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
