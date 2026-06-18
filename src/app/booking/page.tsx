"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@/../convex/_generated/api";
import { useLang } from "@/components/LangProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const steps = ["service", "stylist", "datetime", "details", "confirm"] as const;
type Step = (typeof steps)[number];

export default function BookingPage() {
  const { lang, t } = useLang();
  const router = useRouter();
  const [step, setStep] = useState<Step>("service");
  const [submitting, setSubmitting] = useState(false);
  const services = useQuery(api.services.list, { activeOnly: true });
  const stylists = useQuery(api.team.list, { activeOnly: true });
  const [selected, setSelected] = useState({
    service: "",
    serviceId: "",
    stylist: "",
    stylistId: "",
    date: "",
    time: "",
    name: "",
    phone: "",
    email: "",
    notes: "",
  });

  const stepIndex = steps.indexOf(step);

  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container">
            <h1>{t.bookingPageTitle}</h1>
            <p className="section-sub">{t.bookingPageSubtitle}</p>

            {/* Progress indicator */}
            <div className="booking-steps">
              {steps.map((s, i) => (
                <div
                  key={s}
                  className={`booking-step ${i <= stepIndex ? "active" : ""}`}
                >
                  <span className="step-number">{i + 1}</span>
                </div>
              ))}
            </div>

            <div className="booking-form-container">
              {step === "service" && (
                <div className="booking-step-content">
                  <h2>{t.selectService}</h2>
                  <div className="option-grid">
                    {services === undefined && (
                      <p style={{ color: "#888" }}>Loading services…</p>
                    )}
                    {services !== undefined && services.length === 0 && (
                      <p style={{ color: "#888" }}>No services available.</p>
                    )}
                    {services?.map((svc) => {
                      const name = lang === "vi" ? svc.nameVi : svc.nameEn;
                      return (
                        <button
                          key={svc._id}
                          className={`option-card ${selected.serviceId === svc._id ? "selected" : ""}`}
                          onClick={() => setSelected({ ...selected, service: svc.nameEn, serviceId: svc._id })}
                        >
                          {name} — ${(svc.price / 100).toFixed(0)}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    className="btn btn-primary"
                    disabled={!selected.service}
                    onClick={() => setStep("stylist")}
                  >
                    Next →
                  </button>
                </div>
              )}

              {step === "stylist" && (
                <div className="booking-step-content">
                  <h2>{t.selectStylist}</h2>
                  <div className="option-grid">
                    <button
                      className={`option-card ${selected.stylist === "Any available" ? "selected" : ""}`}
                      onClick={() => setSelected({ ...selected, stylist: "Any available", stylistId: "" })}
                    >
                      <div className="card-photo tiny">
                        <div className="photo-placeholder">✓</div>
                      </div>
                      {lang === "vi" ? "Bất kỳ ai" : "Any available"}
                    </button>
                    {stylists === undefined && <p style={{ color: "#888" }}>Loading stylists…</p>}
                    {stylists !== undefined && stylists.length === 0 && (
                      <p style={{ color: "#888" }}>No stylists available right now.</p>
                    )}
                    {stylists?.map((s) => (
                      <button
                        key={s._id}
                        className={`option-card ${selected.stylistId === s._id ? "selected" : ""}`}
                        onClick={() => setSelected({ ...selected, stylist: s.name, stylistId: s._id })}
                      >
                        <div className="card-photo tiny">
                          {s.photoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={s.photoUrl} alt={s.name} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "inherit" }} />
                          ) : (
                            <div className="photo-placeholder">{s.name[0]}</div>
                          )}
                        </div>
                        {s.name}
                      </button>
                    ))}
                  </div>
                  <div className="booking-nav">
                    <button className="btn btn-outline" onClick={() => setStep("service")}>← Back</button>
                    <button
                      className="btn btn-primary"
                      disabled={!selected.stylist}
                      onClick={() => setStep("datetime")}
                    >
                      Next →
                    </button>
                  </div>
                </div>
              )}

              {step === "datetime" && (
                <div className="booking-step-content">
                  <h2>{t.selectDate}</h2>
                  <input
                    type="date"
                    className="input"
                    value={selected.date}
                    onChange={(e) => setSelected({ ...selected, date: e.target.value })}
                  />
                  <h2>{t.selectTime}</h2>
                  <div className="time-grid">
                    {["09:00", "09:30", "10:00", "10:30", "11:00", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00"].map((time) => (
                      <button
                        key={time}
                        className={`time-slot ${selected.time === time ? "selected" : ""}`}
                        onClick={() => setSelected({ ...selected, time })}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                  <div className="booking-nav">
                    <button className="btn btn-outline" onClick={() => setStep("stylist")}>← Back</button>
                    <button
                      className="btn btn-primary"
                      disabled={!selected.date || !selected.time}
                      onClick={() => setStep("details")}
                    >
                      Next →
                    </button>
                  </div>
                </div>
              )}

              {step === "details" && (
                <div className="booking-step-content">
                  <h2>{t.yourDetails}</h2>
                  <div className="form-grid">
                    <label>
                      {t.name}
                      <input
                        type="text"
                        className="input"
                        autoComplete="name"
                        value={selected.name}
                        onChange={(e) => setSelected({ ...selected, name: e.target.value })}
                      />
                    </label>
                    <label>
                      {t.phone}
                      <input
                        type="tel"
                        className="input"
                        autoComplete="tel"
                        inputMode="tel"
                        value={selected.phone}
                        onChange={(e) => setSelected({ ...selected, phone: e.target.value })}
                      />
                    </label>
                    <label>
                      {t.email}
                      <input
                        type="email"
                        className="input"
                        autoComplete="email"
                        inputMode="email"
                        spellCheck={false}
                        value={selected.email}
                        onChange={(e) => setSelected({ ...selected, email: e.target.value })}
                      />
                    </label>
                    <label>
                      {t.notes}
                      <textarea
                        className="input textarea"
                        value={selected.notes}
                        onChange={(e) => setSelected({ ...selected, notes: e.target.value })}
                      />
                    </label>
                  </div>
                  <div className="booking-nav">
                    <button className="btn btn-outline" onClick={() => setStep("datetime")}>← Back</button>
                    <button
                      className="btn btn-primary"
                      disabled={!selected.name || !selected.phone}
                      onClick={() => setStep("confirm")}
                    >
                      Next →
                    </button>
                  </div>
                </div>
              )}

              {step === "confirm" && (
                <div className="booking-step-content">
                  <h2>{t.confirmBooking}</h2>
                  <div className="confirm-summary">
                    <div className="confirm-row"><strong>{t.selectService}:</strong> {selected.service}</div>
                    <div className="confirm-row"><strong>{t.selectStylist}:</strong> {selected.stylist}</div>
                    <div className="confirm-row"><strong>{t.selectDate}:</strong> {selected.date}</div>
                    <div className="confirm-row"><strong>{t.selectTime}:</strong> {selected.time}</div>
                    <div className="confirm-row"><strong>{t.name}:</strong> {selected.name}</div>
                    <div className="confirm-row"><strong>{t.phone}:</strong> {selected.phone}</div>
                    {selected.email && <div className="confirm-row"><strong>{t.email}:</strong> {selected.email}</div>}
                    {selected.notes && <div className="confirm-row"><strong>{t.notes}:</strong> {selected.notes}</div>}
                  </div>
                  <div className="booking-nav">
                    <button className="btn btn-outline" onClick={() => setStep("details")}>← Back</button>
                    <button
                      className="btn btn-primary"
                      disabled={submitting}
                      onClick={async () => {
                        setSubmitting(true);
                        try {
                          const res = await fetch("/api/stripe/checkout", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify(selected),
                          });
                          const data = await res.json();
                          if (data.url) {
                            router.push(data.url);
                          } else {
                            alert(data.error ?? "Failed to start checkout");
                            setSubmitting(false);
                          }
                        } catch {
                          alert("Something went wrong. Please try again.");
                          setSubmitting(false);
                        }
                      }}
                    >
                      {submitting ? "Redirecting to payment..." : `Pay & Confirm ✓`}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
