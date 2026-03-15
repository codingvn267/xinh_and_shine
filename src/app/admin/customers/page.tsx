"use client";
import { useQuery } from "convex/react";
import { api } from "@/../convex/_generated/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function AdminCustomersPage() {
  const users = useQuery(api.users.list, { role: "customer" });

  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container">
            <h1>👤 Customers</h1>
            <p className="section-sub">View customer profiles, booking history, and loyalty points.</p>
            <div className="admin-table-placeholder">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Total Visits</th>
                    <th>Last Visit</th>
                  </tr>
                </thead>
                <tbody>
                  {users?.map((user) => (
                    <tr key={user._id}>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>{user.phone ?? "—"}</td>
                      <td>{user.totalVisits}</td>
                      <td>{user.lastVisitAt ? new Date(user.lastVisitAt).toLocaleDateString() : "—"}</td>
                    </tr>
                  ))}
                  {users?.length === 0 && (
                    <tr><td colSpan={5} style={{ textAlign: "center" }}>No customers yet.</td></tr>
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
