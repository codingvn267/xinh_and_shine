"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/../convex/_generated/api";
import { useLang } from "@/components/LangProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useScrollReveal } from "@/lib/useScrollReveal";

const Scene3D = dynamic(() => import("@/components/Scene3D"), { ssr: false });

/* ── Scroll-reveal wrapper ── */
function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const [ref, visible] = useScrollReveal<HTMLDivElement>(0.12);
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(36px)",
        transition: `opacity 0.7s cubic-bezier(.4,0,.2,1) ${delay}s, transform 0.7s cubic-bezier(.4,0,.2,1) ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}

/* ── Placeholder data ── */
const SERVICES = [
  { num: "01", title: "Haircuts & Styling", desc: "Precision cuts, blowouts, and trending styles for every texture and face shape." },
  { num: "02", title: "Coloring & Highlights", desc: "Balayage, ombré, vivid colors, and root touch-ups with professional-grade products." },
  { num: "03", title: "Makeup Artistry", desc: "Bridal glam, editorial looks, and everyday beauty — flawless from base to lashes." },
  { num: "04", title: "Treatments & Care", desc: "Deep conditioning, keratin smoothing, and scalp therapies to restore and protect." },
];

const STYLISTS = [
  { name: "Linh Nguyen", role: "Founder & Lead Stylist", specialty: "Balayage & Color Correction", placeholder: "LN" },
  { name: "Mai Tran", role: "Senior Stylist", specialty: "Precision Cuts & Updos", placeholder: "MT" },
  { name: "An Pham", role: "Makeup Artist", specialty: "Bridal & Editorial Makeup", placeholder: "AP" },
];

const PRODUCTS = [
  { name: "Silk Repair Serum", desc: "Lightweight heat protectant with argan oil for frizz-free shine.", price: "$38" },
  { name: "Volume Root Spray", desc: "Buildable lift and texture without weighing hair down.", price: "$28" },
  { name: "Color Lock Shampoo", desc: "Sulfate-free formula that extends color vibrancy by 40%.", price: "$32" },
];

export default function Home() {
  const { lang, t } = useLang();
  const testimonials = useQuery(api.testimonials.list, { approvedOnly: true });
  const galleryItems = useQuery(api.gallery.list, { featuredOnly: true });

  return (
    <>
      <Scene3D />
      <Navbar />
      <main>
        {/* ═══════ HERO ═══════ */}
        <section className="hero-luxe section">
          <div className="container hero-luxe-inner">
            <Reveal>
              <p className="eyebrow-luxe">{t.heroTag}</p>
            </Reveal>
            <Reveal delay={0.1}>
              <h1 className="hero-headline">{t.heroTitle}</h1>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="hero-lead">{t.heroSubtitle}</p>
            </Reveal>
            <Reveal delay={0.3}>
              <div className="hero-cta-row">
                <Link href="/booking" className="btn btn-glow">{t.bookNow}</Link>
                <Link href="/services" className="btn btn-glass">{t.viewServices}</Link>
              </div>
            </Reveal>
            <Reveal delay={0.4}>
              <p className="hero-meta">
                New Hope, Minnesota
                <span className="dot" aria-hidden="true" />
                Hair &amp; Makeup Studio
              </p>
            </Reveal>
            <Reveal delay={0.45}>
              <div className="hero-photo-luxe">
                <Image
                  src="/hero-salon.jpg"
                  alt="Beautiful styled hair at Xinh & Shine Hair Lab"
                  width={1400}
                  height={935}
                  priority
                  sizes="(max-width: 768px) 100vw, 680px"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 25%' }}
                />
              </div>
            </Reveal>
          </div>
        </section>

        {/* ═══════ SERVICES ═══════ */}
        <section id="services" className="section section-dark">
          <div className="container">
            <Reveal>
              <p className="section-eyebrow">What We Do</p>
              <h2 className="section-headline">{t.servicesTitle}</h2>
            </Reveal>
            <div className="services-luxe-grid">
              {SERVICES.map((svc, i) => (
                <Reveal key={svc.title} delay={i * 0.1}>
                  <article className="service-card-luxe">
                    <span className="service-number" aria-hidden="true">{svc.num}</span>
                    <h3>{svc.title}</h3>
                    <p>{svc.desc}</p>
                  </article>
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.4}>
              <div className="section-cta">
                <Link href="/services" className="btn btn-glass">{t.viewServices} →</Link>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ═══════ BEFORE / AFTER GALLERY ═══════ */}
        <section className="section">
          <div className="container">
            <Reveal>
              <p className="section-eyebrow">Transformations</p>
              <h2 className="section-headline">{t.galleryTitle}</h2>
            </Reveal>
            <div className="gallery-luxe-grid">
              {(galleryItems ?? []).slice(0, 4).map((item, i) => (
                <Reveal key={item._id} delay={i * 0.1}>
                  <div className="gallery-card-luxe">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.afterImageUrl} alt={lang === "vi" ? (item.titleVi ?? "") : (item.titleEn ?? "")} />
                    <div className="gallery-card-overlay">
                      <span>{lang === "vi" ? (item.titleVi ?? "View") : (item.titleEn ?? "View")}</span>
                    </div>
                  </div>
                </Reveal>
              ))}
              {(!galleryItems || galleryItems.length === 0) && [1, 2, 3, 4].map((n, i) => (
                <Reveal key={n} delay={i * 0.1}>
                  <div className="gallery-card-luxe placeholder">
                    <div className="photo-placeholder-luxe">Before → After {n}</div>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.4}>
              <div className="section-cta">
                <Link href="/gallery" className="btn btn-glass">{t.galleryPageTitle ?? "View Gallery"} →</Link>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ═══════ MEET THE STYLISTS ═══════ */}
        <section className="section section-dark">
          <div className="container">
            <Reveal>
              <p className="section-eyebrow">Our Team</p>
              <h2 className="section-headline">Meet the Stylists</h2>
            </Reveal>
            <div className="stylists-grid">
              {STYLISTS.map((s, i) => (
                <Reveal key={s.name} delay={i * 0.12}>
                  <article className="stylist-card">
                    <div className="stylist-avatar">
                      <span>{s.placeholder}</span>
                    </div>
                    <h3>{s.name}</h3>
                    <p className="stylist-role">{s.role}</p>
                    <p className="stylist-specialty">{s.specialty}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════ PRODUCT HIGHLIGHTS ═══════ */}
        <section className="section">
          <div className="container">
            <Reveal>
              <p className="section-eyebrow">Shop Our Picks</p>
              <h2 className="section-headline">Product Highlights</h2>
            </Reveal>
            <div className="products-grid">
              {PRODUCTS.map((p, i) => (
                <Reveal key={p.name} delay={i * 0.1}>
                  <article className="product-card">
                    <div className="product-image-placeholder">
                      <span aria-hidden="true">📦</span>
                    </div>
                    <h3>{p.name}</h3>
                    <p>{p.desc}</p>
                    <span className="product-price">{p.price}</span>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════ TESTIMONIALS ═══════ */}
        <section className="section section-dark">
          <div className="container">
            <Reveal>
              <p className="section-eyebrow">Client Love</p>
              <h2 className="section-headline">{t.testimonialsTitle}</h2>
            </Reveal>
            <div className="testimonials-luxe-grid">
              {(testimonials ?? []).slice(0, 6).map((review, i) => (
                <Reveal key={review._id} delay={i * 0.08}>
                  <div className="testimonial-card-luxe">
                    <div className="stars-luxe">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</div>
                    <blockquote>&ldquo;{lang === "vi" && review.textVi ? review.textVi : review.textEn}&rdquo;</blockquote>
                    <p className="testimonial-author-luxe">— {review.customerName}</p>
                  </div>
                </Reveal>
              ))}
              {testimonials?.length === 0 && (
                <Reveal>
                  <p style={{ textAlign: "center", color: "var(--muted)" }}>No reviews yet — be the first!</p>
                </Reveal>
              )}
            </div>
          </div>
        </section>

        {/* ═══════ BOOKING CTA ═══════ */}
        <section id="booking" className="section">
          <div className="container">
            <Reveal>
              <div className="booking-box-luxe">
                <p className="booking-eyebrow">Book Your Appointment</p>
                <h2>{t.bookingTitle}</h2>
                <p>{t.bookingText}</p>
                <div className="hero-cta-row">
                  <Link href="/booking" className="btn btn-glow">{t.bookNow}</Link>
                  <a href="tel:+17630000000" className="btn btn-glass">{t.callNow}</a>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ═══════ LOCATION & HOURS ═══════ */}
        <section className="section section-dark">
          <div className="container">
            <Reveal>
              <p className="section-eyebrow">Visit Us</p>
              <h2 className="section-headline">Location &amp; Hours</h2>
            </Reveal>
            <div className="location-grid">
              <Reveal delay={0.1}>
                <div className="location-info">
                  <h3><span aria-hidden="true">📍</span> Address</h3>
                  <p>9109 42nd Ave N<br />New Hope, MN 55427</p>
                  <h3><span aria-hidden="true">📞</span> Contact</h3>
                  <p><a href="tel:+17630000000">(763) 000-0000</a></p>
                  <p><a href="mailto:hello@xinhandshine.com">hello@xinhandshine.com</a></p>
                </div>
              </Reveal>
              <Reveal delay={0.2}>
                <div className="hours-card">
                  <h3><span aria-hidden="true">🕐</span> Hours</h3>
                  <ul className="hours-list">
                    <li><span>Monday – Friday</span><span>10 AM – 7 PM</span></li>
                    <li><span>Saturday</span><span>9 AM – 6 PM</span></li>
                    <li><span>Sunday</span><span>Closed</span></li>
                  </ul>
                </div>
              </Reveal>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
