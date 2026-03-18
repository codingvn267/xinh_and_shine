"use client";
import { useState } from "react";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "@/../convex/_generated/api";
import type { Id } from "@/../convex/_generated/dataModel";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const STATUS_OPTIONS = ["pending_payment", "pending", "confirmed", "completed", "cancelled", "no-show"] as const;

export default function AdminBookingsPage() {
  const { isAuthenticated } = useConvexAuth();
  const bookings = useQuery(api.bookings.list, isAuthenticated ? {} : "skip");
  const updateStatus = useMutation(api.bookings.updateStatus);
  const [filter, setFilter] = useState<string>("all");

  const filtered = bookings?.filter((b) => filter === "all" || b.status === filter) ?? [];

  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container">
            <h1>📅 Manage Bookings</h1>
            <p className="section-sub">View, confirm, and manage all appointments.</p>

            <div style={{ marginBottom: "1rem", display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {["all", ...STATUS_OPTIONS].map((s) => (
                <button
                  key={s}
                  className={`btn ${filter === s ? "btn-primary" : "btn-outline"} btn-sm`}
                  onClick={() => setFilter(s)}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="admin-table-placeholder">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Client</th>
                    <th>Service</th>
                    <th>Stylist</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((b) => (
                    <tr key={b._id}>
                      <td>{b.customerName}</td>
                      <td>{b.serviceName ?? "—"}</td>
                      <td>{b.stylistName ?? "—"}</td>
                      <td>{b.date}</td>
                      <td>{b.time}</td>
                      <td><span className={`badge badge-${b.status}`}>{b.status}</span></td>
                      <td>
                        <select
                          value={b.status}
                          onChange={(e) => updateStatus({ id: b._id as Id<"bookings">, status: e.target.value as typeof STATUS_OPTIONS[number] })}
                          className="input"
                          style={{ padding: "0.25rem", fontSize: "0.8rem" }}
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr><td colSpan={7} style={{ textAlign: "center" }}>No bookings found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
