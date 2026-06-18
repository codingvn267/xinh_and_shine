"use client";
import { useState, type FormEvent } from "react";
import { useMutation } from "convex/react";
import { api } from "@/../convex/_generated/api";
import { useLang } from "@/components/LangProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ContactPage() {
  const { t } = useLang();
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const sendMessage = useMutation(api.contactMessages.send);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    const form = e.currentTarget;
    const data = new FormData(form);
    try {
      await sendMessage({
        name: data.get("name") as string,
        email: data.get("email") as string,
        phone: (data.get("phone") as string) || undefined,
        message: data.get("message") as string,
      });
      setSubmitted(true);
    } catch {
      alert("Failed to send message. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container">
            <h1>{t.contactTitle}</h1>
            <p className="section-sub">{t.contactSubtitle}</p>

            <div className="contact-grid">
              <div className="contact-info">
                <div className="contact-block">
                  <h3>{t.address}</h3>
                  <p>9109 42nd Ave N, New Hope, MN 55427</p>
                </div>
                <div className="contact-block">
                  <h3>{t.openingHours}</h3>
                  <p>Mon - Sat: 9:00 AM - 7:00 PM</p>
                  <p>Sun: 10:00 AM - 5:00 PM</p>
                </div>
                <div className="contact-block">
                  <h3>{t.phone}</h3>
                  <p><a href="tel:+17630000000">(763) 000-0000</a></p>
                </div>

                {/* Google Maps placeholder */}
                <div className="map-placeholder card-photo large">
                  <div className="photo-placeholder">Google Map — API key required</div>
                </div>
              </div>

              <div className="contact-form-container">
                {submitted ? (
                  <div className="success-message">
                    <h3>✓ Message sent!</h3>
                    <p>We&apos;ll get back to you shortly.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="contact-form">
                    <label>
                      {t.name}
                      <input type="text" name="name" className="input" autoComplete="name" required />
                    </label>
                    <label>
                      {t.email}
                      <input type="email" name="email" className="input" autoComplete="email" inputMode="email" spellCheck={false} required />
                    </label>
                    <label>
                      {t.phone}
                      <input type="tel" name="phone" className="input" autoComplete="tel" inputMode="tel" />
                    </label>
                    <label>
                      {t.yourMessage}
                      <textarea name="message" className="input textarea" rows={5} required />
                    </label>
                    <button type="submit" className="btn btn-primary" disabled={sending}>
                      {sending ? "Sending…" : t.sendMessage}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
