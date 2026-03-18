"use client";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/../convex/_generated/api";
import { useLang } from "@/components/LangProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(0)}`;
}

export default function ServicesPage() {
  const { lang, t } = useLang();
  const hairServices = useQuery(api.services.list, { category: "hair", activeOnly: true });
  const makeupServices = useQuery(api.services.list, { category: "makeup", activeOnly: true });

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
              {hairServices === undefined && <p className="section-sub">Loading services...</p>}
              {hairServices !== undefined && hairServices.length === 0 && (
                <p className="section-sub">No hair services available yet.</p>
              )}
              {hairServices?.map((svc) => (
                <div key={svc._id} className="pricing-card">
                  <div className="pricing-card-top">
                    <h3>{lang === "vi" ? svc.nameVi : svc.nameEn}</h3>
                    <p className="pricing-meta">
                      {t.duration}: {svc.durationMinutes} {t.minutes}
                    </p>
                  </div>
                  <div className="pricing-card-bottom">
                    <span className="price">{t.from} {formatPrice(svc.price)}</span>
                    <Link href="/booking" className="btn btn-primary btn-sm">
                      {t.bookNow}
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <h2 className="service-category-title">{t.makeupTitle}</h2>
            <div className="pricing-grid">
              {makeupServices === undefined && <p className="section-sub">Loading services...</p>}
              {makeupServices !== undefined && makeupServices.length === 0 && (
                <p className="section-sub">No makeup services available yet.</p>
              )}
              {makeupServices?.map((svc) => (
                <div key={svc._id} className="pricing-card">
                  <div className="pricing-card-top">
                    <h3>{lang === "vi" ? svc.nameVi : svc.nameEn}</h3>
                    <p className="pricing-meta">
                      {t.duration}: {svc.durationMinutes} {t.minutes}
                    </p>
                  </div>
                  <div className="pricing-card-bottom">
                    <span className="price">{t.from} {formatPrice(svc.price)}</span>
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
