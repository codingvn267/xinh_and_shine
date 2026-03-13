"use client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function AdminTeamPage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container">
            <h1>👥 Manage Team</h1>
            <p className="section-sub">Add and manage stylists and staff members.</p>
            <button className="btn btn-primary">+ Add Team Member</button>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
