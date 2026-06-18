"use client";
import Link from "next/link";
import { useLang } from "./LangProvider";

export default function Footer() {
  const { t } = useLang();

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <p className="brand footer-brand">Xinh &amp; Shine Hair Lab</p>
          <p className="footer-tagline">{t.footerNote}</p>
          <div className="social-links">
            <a href="#" aria-label="Instagram" className="social-icon">IG</a>
            <a href="#" aria-label="Facebook" className="social-icon">FB</a>
            <a href="#" aria-label="TikTok" className="social-icon">TT</a>
          </div>
        </div>

        <div>
          <p className="footer-heading">{t.quickLinks}</p>
          <nav className="footer-nav">
            <Link href="/services">{t.navServices}</Link>
            <Link href="/booking">{t.navBooking}</Link>
            <Link href="/gallery">{t.navGallery}</Link>
            <Link href="/gift-cards">{t.navGiftCards}</Link>
            <Link href="/contact">{t.navContact}</Link>
          </nav>
        </div>

        <div>
          <p className="footer-heading">{t.legal}</p>
          <nav className="footer-nav">
            <Link href="/privacy">{t.privacyPolicy}</Link>
            <Link href="/terms">{t.termsOfService}</Link>
          </nav>
        </div>

        <div>
          <p className="footer-heading">{t.contactTitle}</p>
          <p className="footer-info"><span aria-hidden="true">📍</span> {t.address}: 9109 42nd Ave N, New Hope, MN 55427</p>
          <p className="footer-info"><span aria-hidden="true">📞</span> (763) 000-0000</p>
          <p className="footer-info"><span aria-hidden="true">✉️</span> hello@xinhandshine.com</p>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>© {new Date().getFullYear()} Xinh &amp; Shine Hair Lab. All rights reserved.</p>
      </div>
    </footer>
  );
}
