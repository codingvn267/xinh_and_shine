import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Terms of Service — Xinh & Shine Hair Lab",
  description: "Terms and conditions for booking and using Xinh & Shine Hair Lab services.",
};

export default function TermsOfServicePage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container" style={{ maxWidth: "780px" }}>
            <h1>Terms of Service</h1>
            <p style={{ color: "#888", fontSize: "0.9rem", marginBottom: "2rem" }}>
              Effective date: March 20, 2026 · Last updated: March 20, 2026
            </p>

            <p>
              Welcome to Xinh &amp; Shine Hair Lab. By booking an appointment or using our website
              at <strong>www.xinhandshine.com</strong>, you agree to the following terms and conditions.
            </p>

            <h2>1. Services</h2>
            <p>
              Xinh &amp; Shine Hair Lab provides professional hair and makeup services at our salon
              located at 9109 42nd Ave N, New Hope, MN 55427. Service availability, pricing, and
              stylists are subject to change without notice.
            </p>

            <h2>2. Booking &amp; Payment</h2>
            <ul>
              <li>Appointments are confirmed only after full payment is received via Stripe.</li>
              <li>All prices are in USD. Payments are processed securely by Stripe.</li>
              <li>A booking confirmation will be sent to the email address provided at checkout.</li>
              <li>By completing a booking, you confirm the appointment details are accurate.</li>
            </ul>

            <h2>3. Cancellation &amp; Rescheduling Policy</h2>
            <ul>
              <li>
                <strong>24-hour notice required:</strong> Cancellations or rescheduling requests
                must be made at least 24 hours before your appointment time.
              </li>
              <li>
                <strong>Late cancellations:</strong> Cancellations made less than 24 hours before
                the appointment may not be eligible for a refund.
              </li>
              <li>
                To cancel or reschedule, contact us at{" "}
                <a href="mailto:hello@xinhandshine.com">hello@xinhandshine.com</a> or call us directly.
              </li>
            </ul>

            <h2>4. No-Show Policy</h2>
            <p>
              Clients who do not arrive for their scheduled appointment without prior notice
              (&quot;no-shows&quot;) forfeit their payment. Repeat no-shows may result in
              requiring a non-refundable deposit for future bookings.
            </p>

            <h2>5. Refunds</h2>
            <p>
              Refunds are issued at our discretion. If you are dissatisfied with a service, please
              contact us within 7 days and we will work to make it right. Refunds are not issued
              for completed services absent a documented service failure.
            </p>

            <h2>6. Gift Cards</h2>
            <ul>
              <li>Gift cards are non-refundable and have no cash value.</li>
              <li>Gift cards do not expire.</li>
              <li>Lost or stolen gift card codes cannot be replaced.</li>
            </ul>

            <h2>7. SMS Communications</h2>
            <p>
              By providing your phone number, you consent to receive transactional SMS messages
              (appointment confirmations and reminders) from Xinh &amp; Shine Hair Lab. Reply
              <strong> STOP</strong> to opt out at any time. Standard message and data rates may apply.
            </p>

            <h2>8. Liability</h2>
            <p>
              Xinh &amp; Shine Hair Lab is not liable for any allergic reactions or skin sensitivities
              arising from services. It is your responsibility to inform your stylist of any known
              allergies or sensitivities before services begin.
            </p>

            <h2>9. Intellectual Property</h2>
            <p>
              All content on this website — including photos, text, and branding — is owned by
              Xinh &amp; Shine Hair Lab and may not be reproduced without written permission.
            </p>

            <h2>10. Changes to Terms</h2>
            <p>
              We reserve the right to update these Terms at any time. Continued use of our website
              or services after changes are posted constitutes acceptance of the updated terms.
            </p>

            <h2>11. Governing Law</h2>
            <p>
              These Terms are governed by the laws of the State of Minnesota, USA. Any disputes
              shall be resolved in the courts of Hennepin County, Minnesota.
            </p>

            <h2>12. Contact Us</h2>
            <p>
              Questions about these Terms? Contact us at:<br />
              <strong>Xinh &amp; Shine Hair Lab</strong><br />
              9109 42nd Ave N, New Hope, MN 55427<br />
              <a href="mailto:hello@xinhandshine.com">hello@xinhandshine.com</a>
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
