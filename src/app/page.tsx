"use client";
import Link from "next/link";
import { useLang } from "@/components/LangProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const testimonials = [
  { name: "Linh N.", text: "Best hair salon experience I've ever had! The stylists are so talented.", rating: 5 },
  { name: "Mai T.", text: "My bridal makeup was absolutely perfect. Thank you Xinh & Shine!", rating: 5 },
  { name: "Sarah K.", text: "Amazing color work. My highlights look so natural and beautiful.", rating: 5 },
];

export default function Home() {
  const { t } = useLang();

  return (
    <>
      <Navbar />
      <main>
        {/* Hero */}
        <section className="hero section">
          <div className="container hero-grid">
            <div>
              <p className="eyebrow">{t.heroTag}</p>
              <h1>{t.heroTitle}</h1>
              <p className="lead">{t.heroSubtitle}</p>
              <div className="hero-cta">
                <Link href="/booking" className="btn btn-primary">{t.bookNow}</Link>
                <Link href="/services" className="btn btn-outline">{t.viewServices}</Link>
              </div>
            </div>
            <div className="hero-photo card-photo">
              <div className="photo-placeholder">Hero Photo</div>
            </div>
          </div>
        </section>

        {/* Services Preview */}
        <section id="services" className="section">
          <div className="container">
            <h2>{t.servicesTitle}</h2>
            <p className="section-sub">{t.servicesSubtitle}</p>
            <div className="service-grid">
              <article className="service-card">
                <div className="card-photo small">
                  <div className="photo-placeholder">Hair Service Photo</div>
                </div>
                <h3>{t.hairTitle}</h3>
                <ul>
                  <li>{t.hairItem1}</li>
                  <li>{t.hairItem2}</li>
                  <li>{t.hairItem3}</li>
                </ul>
              </article>
              <article className="service-card">
                <div className="card-photo small">
                  <div className="photo-placeholder">Makeup Service Photo</div>
                </div>
                <h3>{t.makeupTitle}</h3>
                <ul>
                  <li>{t.makeupItem1}</li>
                  <li>{t.makeupItem2}</li>
                  <li>{t.makeupItem3}</li>
                </ul>
              </article>
            </div>
            <div className="section-cta">
              <Link href="/services" className="btn btn-outline">{t.viewServices} →</Link>
            </div>
          </div>
        </section>

        {/* Gallery Preview */}
        <section className="section gallery">
          <div className="container">
            <h2>{t.galleryTitle}</h2>
            <p className="section-sub">{t.gallerySubtitle}</p>
            <div className="gallery-grid">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="card-photo">
                  <div className="photo-placeholder">Before/After {n}</div>
                </div>
              ))}
            </div>
            <div className="section-cta">
              <Link href="/gallery" className="btn btn-outline">{t.galleryPageTitle} →</Link>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="section">
          <div className="container">
            <h2>{t.testimonialsTitle}</h2>
            <p className="section-sub">{t.testimonialsSubtitle}</p>
            <div className="testimonial-grid">
              {testimonials.map((review) => (
                <div key={review.name} className="testimonial-card">
                  <div className="stars">{"★".repeat(review.rating)}</div>
                  <p className="testimonial-text">&ldquo;{review.text}&rdquo;</p>
                  <p className="testimonial-author">— {review.name}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Booking CTA */}
        <section id="booking" className="section booking">
          <div className="container booking-box">
            <h2>{t.bookingTitle}</h2>
            <p>{t.bookingText}</p>
            <div className="hero-cta">
              <Link href="/booking" className="btn btn-primary">{t.bookNow}</Link>
              <a href="tel:+17630000000" className="btn btn-outline">{t.callNow}</a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
