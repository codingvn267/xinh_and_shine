"use client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function AdminBookingsPage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container">
            <h1>📅 Manage Bookings</h1>
            <p className="section-sub">View, confirm, and manage all appointments.</p>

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
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Linh N.</td>
                    <td>Haircut & Styling</td>
                    <td>Trang</td>
                    <td>2026-03-13</td>
                    <td>10:00</td>
                    <td><span className="badge badge-confirmed">Confirmed</span></td>
                  </tr>
                  <tr>
                    <td>Mai T.</td>
                    <td>Bridal Makeup</td>
                    <td>Mai</td>
                    <td>2026-03-13</td>
                    <td>14:00</td>
                    <td><span className="badge badge-pending">Pending</span></td>
                  </tr>
                </tbody>
              </table>
              <p className="section-sub">Real data will load from Convex once connected.</p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
