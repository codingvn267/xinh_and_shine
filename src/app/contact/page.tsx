"use client";
import { useState, type FormEvent } from "react";
import { useLang } from "@/components/LangProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ContactPage() {
  const { t } = useLang();
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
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
                      <input type="text" className="input" required />
                    </label>
                    <label>
                      {t.email}
                      <input type="email" className="input" required />
                    </label>
                    <label>
                      {t.phone}
                      <input type="tel" className="input" />
                    </label>
                    <label>
                      {t.yourMessage}
                      <textarea className="input textarea" rows={5} required />
                    </label>
                    <button type="submit" className="btn btn-primary">
                      {t.sendMessage}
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
