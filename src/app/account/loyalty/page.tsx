"use client";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/../convex/_generated/api";
import { useLang } from "@/components/LangProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function LoyaltyPage() {
  const { t } = useLang();
  const { user } = useUser();
  const clerkId = user?.id ?? "";
  const loyalty = useQuery(api.loyaltyPoints.getByCustomer, clerkId ? { customerId: clerkId } : "skip");

  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container">
            <h1>{t.loyaltyPoints}</h1>
            <div className="loyalty-card booking-box">
              <div className="loyalty-balance">
                <span className="loyalty-number">{loyalty?.total ?? 0}</span>
                <span>{t.points}</span>
              </div>
              <p>Earn 1 point per $1 spent. Redeem 100 points for $5 off.</p>
              <button className="btn btn-primary" disabled={!loyalty || loyalty.total < 100}>{t.redeemPoints}</button>
            </div>

            {loyalty && loyalty.history.length > 0 && (
              <table className="admin-table" style={{ marginTop: "1.5rem" }}>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Points</th>
                    <th>Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {loyalty.history.map((entry) => (
                    <tr key={entry._id}>
                      <td>{new Date(entry.createdAt).toLocaleDateString()}</td>
                      <td>{entry.points > 0 ? `+${entry.points}` : entry.points}</td>
                      <td>{entry.reason}</td>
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
