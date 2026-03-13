"use client";
import Link from "next/link";
import { useLang } from "@/components/LangProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const services = {
  hair: [
    { key: "haircut", price: "200,000₫", duration: 45 },
    { key: "coloring", price: "500,000₫", duration: 120 },
    { key: "highlights", price: "700,000₫", duration: 150 },
    { key: "treatment", price: "350,000₫", duration: 60 },
    { key: "blowout", price: "150,000₫", duration: 30 },
    { key: "perm", price: "600,000₫", duration: 120 },
  ],
  makeup: [
    { key: "daily", price: "300,000₫", duration: 45 },
    { key: "party", price: "500,000₫", duration: 60 },
    { key: "bridal", price: "1,500,000₫", duration: 120 },
    { key: "prewedding", price: "1,200,000₫", duration: 90 },
    { key: "editorial", price: "800,000₫", duration: 90 },
  ],
};

const serviceNames: Record<string, { en: string; vi: string }> = {
  haircut: { en: "Haircut & Styling", vi: "Cắt tóc & Tạo kiểu" },
  coloring: { en: "Full Hair Coloring", vi: "Nhuộm tóc toàn đầu" },
  highlights: { en: "Highlights & Balayage", vi: "Highlight & Balayage" },
  treatment: { en: "Hair Treatment & Recovery", vi: "Phục hồi & Chăm sóc tóc" },
  blowout: { en: "Blowout & Styling", vi: "Sấy & Tạo kiểu" },
  perm: { en: "Perm & Texture", vi: "Uốn tóc & Tạo kết cấu" },
  daily: { en: "Natural Daily Makeup", vi: "Makeup tự nhiên hằng ngày" },
  party: { en: "Party & Event Makeup", vi: "Makeup tiệc & Sự kiện" },
  bridal: { en: "Bridal Makeup (Full Day)", vi: "Makeup cô dâu (cả ngày)" },
  prewedding: { en: "Pre-Wedding Shoot Makeup", vi: "Makeup chụp ảnh cưới" },
  editorial: { en: "Editorial / Fashion Makeup", vi: "Makeup thời trang / Editorial" },
};

export default function ServicesPage() {
  const { lang, t } = useLang();

  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container">
            <h1>{t.servicesPageTitle}</h1>
            <p className="section-sub">{t.servicesPageSubtitle}</p>

            <h2 className="service-category-title">{t.hairTitle}</h2>
            <div className="pricing-grid">
              {services.hair.map((svc) => (
                <div key={svc.key} className="pricing-card">
                  <div className="pricing-card-top">
                    <h3>{serviceNames[svc.key][lang]}</h3>
                    <p className="pricing-meta">
                      {t.duration}: {svc.duration} {t.minutes}
                    </p>
                  </div>
                  <div className="pricing-card-bottom">
                    <span className="price">{t.from} {svc.price}</span>
                    <Link href="/booking" className="btn btn-primary btn-sm">
                      {t.bookNow}
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <h2 className="service-category-title">{t.makeupTitle}</h2>
            <div className="pricing-grid">
              {services.makeup.map((svc) => (
                <div key={svc.key} className="pricing-card">
                  <div className="pricing-card-top">
                    <h3>{serviceNames[svc.key][lang]}</h3>
                    <p className="pricing-meta">
                      {t.duration}: {svc.duration} {t.minutes}
                    </p>
                  </div>
                  <div className="pricing-card-bottom">
                    <span className="price">{t.from} {svc.price}</span>
                    <Link href="/booking" className="btn btn-primary btn-sm">
                      {t.bookNow}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
