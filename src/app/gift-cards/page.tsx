"use client";
import { useState, type FormEvent } from "react";
import { useMutation } from "convex/react";
import { api } from "@/../convex/_generated/api";
import { useLang } from "@/components/LangProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const amounts = [25_00, 50_00, 100_00, 200_00]; // USD cents

export default function GiftCardsPage() {
  const { t } = useLang();
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const createGiftCard = useMutation(api.giftCards.create);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedAmount) return;
    setSending(true);
    const form = e.currentTarget;
    const data = new FormData(form);
    try {
      await createGiftCard({
        amount: selectedAmount,
        recipientName: data.get("recipientName") as string,
        recipientEmail: data.get("recipientEmail") as string,
        senderName: (data.get("senderName") as string) || undefined,
        message: (data.get("message") as string) || undefined,
      });
      setSubmitted(true);
    } catch {
      alert("Failed to create gift card. Please try again.");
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
            <h1>{t.giftCardsTitle}</h1>
            <p className="section-sub">{t.giftCardsSubtitle}</p>

            <div className="gift-card-preview booking-box">
              <div className="gift-card-visual">
                <p className="brand">Xinh &amp; Shine Hair Lab</p>
                <p className="gift-card-amount">
                  {selectedAmount ? `$${(selectedAmount / 100).toFixed(0)}` : "---"}
                </p>
                <p className="gift-card-tag">{t.giftCardsTitle}</p>
              </div>
            </div>

            {submitted ? (
              <div className="success-message" style={{ textAlign: "center", padding: "2rem" }}>
                <h3>✓ Gift card created!</h3>
                <p>The recipient will receive an email with their gift card code.</p>
              </div>
            ) : (
              <>
                <h2>{t.giftCardAmount}</h2>
                <div className="amount-grid">
                  {amounts.map((amount) => (
                    <button
                      key={amount}
                      className={`option-card ${selectedAmount === amount ? "selected" : ""}`}
                      onClick={() => setSelectedAmount(amount)}
                    >
                      ${(amount / 100).toFixed(0)}
                    </button>
                  ))}
                </div>

                <form className="gift-card-form form-grid" onSubmit={handleSubmit}>
                  <label>
                    {t.recipientName}
                    <input type="text" name="recipientName" className="input" required />
                  </label>
                  <label>
                    {t.recipientEmail}
                    <input type="email" name="recipientEmail" className="input" required />
                  </label>
                  <label>
                    Your name
                    <input type="text" name="senderName" className="input" />
                  </label>
                  <label>
                    {t.personalMessage}
                    <textarea name="message" className="input textarea" rows={3} />
                  </label>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={!selectedAmount || sending}
                  >
                    {sending ? "Processing..." : `${t.buyGiftCard} — ${selectedAmount ? `$${(selectedAmount / 100).toFixed(0)}` : ""}`}
                  </button>
                </form>
              </>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
