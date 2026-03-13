"use client";
import { useState } from "react";
import { useLang } from "@/components/LangProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const amounts = [200000, 500000, 1000000, 2000000];

export default function GiftCardsPage() {
  const { t } = useLang();
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);

  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container">
            <h1>{t.giftCardsTitle}</h1>
            <p className="section-sub">{t.giftCardsSubtitle}</p>

            <div className="gift-card-preview booking-box">
              <div className="gift-card-visual">
                <p className="brand">Xinh &amp; Shine</p>
                <p className="gift-card-amount">
                  {selectedAmount ? `${selectedAmount.toLocaleString()}₫` : "---"}
                </p>
                <p className="gift-card-tag">{t.giftCardsTitle}</p>
              </div>
            </div>

            <h2>{t.giftCardAmount}</h2>
            <div className="amount-grid">
              {amounts.map((amount) => (
                <button
                  key={amount}
                  className={`option-card ${selectedAmount === amount ? "selected" : ""}`}
                  onClick={() => setSelectedAmount(amount)}
                >
                  {amount.toLocaleString()}₫
                </button>
              ))}
            </div>

            <form className="gift-card-form form-grid" onSubmit={(e) => e.preventDefault()}>
              <label>
                {t.recipientName}
                <input type="text" className="input" required />
              </label>
              <label>
                {t.recipientEmail}
                <input type="email" className="input" required />
              </label>
              <label>
                {t.personalMessage}
                <textarea className="input textarea" rows={3} />
              </label>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!selectedAmount}
              >
                {t.buyGiftCard} — {selectedAmount ? `${selectedAmount.toLocaleString()}₫` : ""}
              </button>
            </form>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
