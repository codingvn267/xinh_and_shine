"use client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function AdminCustomersPage() {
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
                    <th>Phone</th>
                    <th>Bookings</th>
                    <th>Loyalty Points</th>
                    <th>Last Visit</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Linh N.</td>
                    <td>(763) xxx-xxxx</td>
                    <td>12</td>
                    <td>240</td>
                    <td>2026-03-10</td>
                  </tr>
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
