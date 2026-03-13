"use client";
import { useState } from "react";
import { useLang } from "@/components/LangProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const steps = ["service", "stylist", "datetime", "details", "confirm"] as const;
type Step = (typeof steps)[number];

export default function BookingPage() {
  const { t } = useLang();
  const [step, setStep] = useState<Step>("service");
  const [selected, setSelected] = useState({
    service: "",
    stylist: "",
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
                    {["Haircut & Styling", "Hair Coloring", "Highlights", "Hair Treatment", "Daily Makeup", "Party Makeup", "Bridal Makeup"].map((svc) => (
                      <button
                        key={svc}
                        className={`option-card ${selected.service === svc ? "selected" : ""}`}
                        onClick={() => setSelected({ ...selected, service: svc })}
                      >
                        {svc}
                      </button>
                    ))}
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
                    {["Any available", "Linh", "Mai", "Trang"].map((stylist) => (
                      <button
                        key={stylist}
                        className={`option-card ${selected.stylist === stylist ? "selected" : ""}`}
                        onClick={() => setSelected({ ...selected, stylist })}
                      >
                        <div className="card-photo tiny">
                          <div className="photo-placeholder">{stylist[0]}</div>
                        </div>
                        {stylist}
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
                        value={selected.name}
                        onChange={(e) => setSelected({ ...selected, name: e.target.value })}
                      />
                    </label>
                    <label>
                      {t.phone}
                      <input
                        type="tel"
                        className="input"
                        value={selected.phone}
                        onChange={(e) => setSelected({ ...selected, phone: e.target.value })}
                      />
                    </label>
                    <label>
                      {t.email}
                      <input
                        type="email"
                        className="input"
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
                    <button className="btn btn-primary">
                      {t.confirmBooking} ✓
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
