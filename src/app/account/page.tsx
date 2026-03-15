"use client";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/../convex/_generated/api";
import { useLang } from "@/components/LangProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function AccountPage() {
  const { t } = useLang();
  const { user } = useUser();
  const clerkId = user?.id ?? "";
  const bookings = useQuery(api.bookings.list, clerkId ? { customerId: clerkId } : "skip");
  const loyalty = useQuery(api.loyaltyPoints.getByCustomer, clerkId ? { customerId: clerkId } : "skip");

  const upcomingCount = bookings?.filter((b) => b.status !== "cancelled" && b.status !== "completed" && b.status !== "no-show").length ?? 0;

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
                <p>{upcomingCount > 0 ? `${upcomingCount} upcoming` : t.noBookings}</p>
              </Link>
              <Link href="/account/loyalty" className="account-card">
                <h3>⭐ {t.loyaltyPoints}</h3>
                <p>{loyalty?.total ?? 0} {t.points}</p>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
