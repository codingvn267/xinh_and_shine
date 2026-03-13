"use client";
import { useLang } from "@/components/LangProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function MyBookingsPage() {
  const { t } = useLang();

  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container">
            <h1>{t.myBookings}</h1>
            <div className="empty-state">
              <p>{t.noBookings}</p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
