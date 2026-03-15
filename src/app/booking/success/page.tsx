"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface BookingSummary {
  service: string;
  stylist: string;
  date: string;
  time: string;
  name: string;
}

export default function BookingSuccessPage() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <BookingSuccessContent />
    </Suspense>
  );
}

function BookingSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [summary, setSummary] = useState<BookingSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sessionId) {
      setError("No session found.");
      setLoading(false);
      return;
    }

    fetch(`/api/stripe/session?session_id=${sessionId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          setError(data.error);
        } else {
          setSummary(data);
        }
      })
      .catch(() => setError("Could not load booking details."))
      .finally(() => setLoading(false));
  }, [sessionId]);

  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container" style={{ maxWidth: 600, textAlign: "center" }}>
            {loading && <p>Loading your booking confirmation...</p>}

            {error && (
              <>
                <div className="hero-badge">⚠️ Error</div>
                <h1>Something went wrong</h1>
                <p>{error}</p>
                <Link href="/booking" className="btn btn-primary">Try Again</Link>
              </>
            )}

            {!loading && !error && summary && (
              <>
                <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>✅</div>
                <h1>Booking Confirmed!</h1>
                <p className="section-sub">
                  Thank you, {summary.name}! Your appointment has been booked and payment received.
                </p>

                <div className="confirm-summary" style={{ textAlign: "left", margin: "2rem 0" }}>
                  <div className="confirm-row"><strong>Service:</strong> {summary.service}</div>
                  <div className="confirm-row"><strong>Stylist:</strong> {summary.stylist}</div>
                  <div className="confirm-row"><strong>Date:</strong> {summary.date}</div>
                  <div className="confirm-row"><strong>Time:</strong> {summary.time}</div>
                </div>

                <p style={{ color: "var(--muted)", fontSize: "0.9rem", marginBottom: "2rem" }}>
                  A confirmation email has been sent to you. See you soon! 💅
                </p>

                <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
                  <Link href="/" className="btn btn-outline">Back to Home</Link>
                  <Link href="/account" className="btn btn-primary">View My Bookings</Link>
                </div>
              </>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
