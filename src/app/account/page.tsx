"use client";
import Link from "next/link";
import { useLang } from "@/components/LangProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function AccountPage() {
  const { t } = useLang();

  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container">
            <h1>{t.accountTitle}</h1>

            <div className="account-grid">
              <Link href="/account/bookings" className="account-card">
                <h3>📅 {t.myBookings}</h3>
                <p>{t.noBookings}</p>
              </Link>
              <Link href="/account/loyalty" className="account-card">
                <h3>⭐ {t.loyaltyPoints}</h3>
                <p>0 {t.points}</p>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
