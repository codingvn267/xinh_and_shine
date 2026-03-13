"use client";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const adminLinks = [
  { href: "/admin/bookings", label: "📅 Bookings", desc: "View and manage appointments" },
  { href: "/admin/services", label: "💇 Services", desc: "Edit service menu & pricing" },
  { href: "/admin/gallery", label: "🖼️ Gallery", desc: "Upload and manage photos" },
  { href: "/admin/team", label: "👥 Team", desc: "Manage stylists and staff" },
  { href: "/admin/blog", label: "📝 Blog", desc: "Write and publish blog posts" },
  { href: "/admin/customers", label: "👤 Customers", desc: "View customer data & loyalty" },
];

export default function AdminDashboard() {
  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container">
            <h1>Admin Dashboard</h1>
            <p className="section-sub">Manage your Xinh &amp; Shine salon.</p>

            <div className="admin-stats">
              <div className="stat-card">
                <span className="stat-number">24</span>
                <span className="stat-label">Bookings today</span>
              </div>
              <div className="stat-card">
                <span className="stat-number">156</span>
                <span className="stat-label">This month</span>
              </div>
              <div className="stat-card">
                <span className="stat-number">89%</span>
                <span className="stat-label">Show rate</span>
              </div>
              <div className="stat-card">
                <span className="stat-number">45.2M₫</span>
                <span className="stat-label">Revenue (month)</span>
              </div>
            </div>

            <div className="admin-grid">
              {adminLinks.map((link) => (
                <Link key={link.href} href={link.href} className="admin-card">
                  <h3>{link.label}</h3>
                  <p>{link.desc}</p>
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
