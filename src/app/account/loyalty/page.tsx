"use client";
import { useLang } from "@/components/LangProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function LoyaltyPage() {
  const { t } = useLang();

  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container">
            <h1>{t.loyaltyPoints}</h1>
            <div className="loyalty-card booking-box">
              <div className="loyalty-balance">
                <span className="loyalty-number">0</span>
                <span>{t.points}</span>
              </div>
              <p>Earn 1 point per 10,000₫ spent. Redeem 100 points for 50,000₫ off.</p>
              <button className="btn btn-primary" disabled>{t.redeemPoints}</button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
