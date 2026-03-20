import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Privacy Policy — Xinh & Shine Hair Lab",
  description: "How Xinh & Shine Hair Lab collects, uses, and protects your personal information.",
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container" style={{ maxWidth: "780px" }}>
            <h1>Privacy Policy</h1>
            <p style={{ color: "#888", fontSize: "0.9rem", marginBottom: "2rem" }}>
              Effective date: March 20, 2026 · Last updated: March 20, 2026
            </p>

            <p>
              Xinh &amp; Shine Hair Lab (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) operates
              the website <strong>www.xinhandshine.com</strong> (the &quot;Service&quot;). This page
              informs you of our policies regarding the collection, use, and disclosure of personal
              data when you use our Service.
            </p>

            <h2>1. Information We Collect</h2>
            <p>When you book an appointment or contact us, we may collect:</p>
            <ul>
              <li><strong>Identity &amp; contact:</strong> full name, phone number, email address</li>
              <li><strong>Appointment details:</strong> service requested, preferred stylist, date, time, and any notes you provide</li>
              <li><strong>Payment information:</strong> processed securely by Stripe — we do not store card numbers</li>
              <li><strong>Account information:</strong> if you sign in via Clerk, your authentication credentials are managed by Clerk</li>
            </ul>

            <h2>2. How We Use Your Information</h2>
            <ul>
              <li>To confirm and manage your bookings</li>
              <li>To send appointment confirmations and reminders via email and SMS</li>
              <li>To process payments through Stripe</li>
              <li>To respond to your inquiries</li>
              <li>To improve our services</li>
            </ul>

            <h2>3. SMS / Text Messages</h2>
            <p>
              By providing your phone number during booking, you consent to receive transactional
              SMS messages including appointment confirmations and reminders from Xinh &amp; Shine
              Hair Lab. Message and data rates may apply. You may opt out at any time by replying
              <strong> STOP</strong> to any message. For help, reply <strong>HELP</strong>.
            </p>
            <p>
              SMS messaging is provided via <strong>Twilio</strong>. Your phone number is never
              sold or shared with third parties for marketing purposes.
            </p>

            <h2>4. Third-Party Service Providers</h2>
            <p>We use the following trusted services to operate our business:</p>
            <ul>
              <li><strong>Stripe</strong> — payment processing (<a href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer">stripe.com/privacy</a>)</li>
              <li><strong>Twilio</strong> — SMS delivery (<a href="https://www.twilio.com/en-us/legal/privacy" target="_blank" rel="noopener noreferrer">twilio.com/legal/privacy</a>)</li>
              <li><strong>Clerk</strong> — user authentication (<a href="https://clerk.com/privacy" target="_blank" rel="noopener noreferrer">clerk.com/privacy</a>)</li>
              <li><strong>Amazon Web Services (SES)</strong> — email delivery</li>
              <li><strong>Convex</strong> — database and backend infrastructure</li>
            </ul>
            <p>These providers only receive data necessary to perform their services and are bound by their own privacy policies.</p>

            <h2>5. Data Retention</h2>
            <p>
              We retain your booking and contact information for as long as necessary to provide
              our services and comply with legal obligations. You may request deletion of your data
              by emailing us at <a href="mailto:hello@xinhandshine.com">hello@xinhandshine.com</a>.
            </p>

            <h2>6. Your Rights</h2>
            <p>
              Depending on your location, you may have rights to access, correct, or delete your
              personal data. To exercise any of these rights, contact us at{" "}
              <a href="mailto:hello@xinhandshine.com">hello@xinhandshine.com</a>.
            </p>

            <h2>7. Children&apos;s Privacy</h2>
            <p>
              Our Service is not directed to children under the age of 13. We do not knowingly
              collect personal information from children.
            </p>

            <h2>8. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. Changes will be posted on this
              page with an updated effective date. Continued use of our Service after changes
              constitutes acceptance of the updated policy.
            </p>

            <h2>9. Contact Us</h2>
            <p>
              Questions about this policy? Contact us at:<br />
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
