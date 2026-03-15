"use client";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/../convex/_generated/api";
import { useLang } from "@/components/LangProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function MyBookingsPage() {
  const { t } = useLang();
  const { user } = useUser();
  const clerkId = user?.id ?? "";
  const bookings = useQuery(api.bookings.list, clerkId ? { customerId: clerkId } : "skip");

  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container">
            <h1>{t.myBookings}</h1>
            {(!bookings || bookings.length === 0) ? (
              <div className="empty-state">
                <p>{t.noBookings}</p>
              </div>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Stylist</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b._id}>
                      <td>{b.serviceName ?? "—"}</td>
                      <td>{b.date}</td>
                      <td>{b.time}</td>
                      <td>{b.stylistName ?? "—"}</td>
                      <td><span className={`badge badge-${b.status}`}>{b.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
