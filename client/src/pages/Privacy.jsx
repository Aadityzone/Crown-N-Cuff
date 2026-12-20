import React from 'react';
import { Link } from 'react-router-dom';

const PrivacyPolicy = () => {
  return (
    <main className="min-h-screen bg-black text-white py-20 px-6 md:py-28">
      <div className="max-w-4xl mx-auto">
        <div className="text-center space-y-4 mb-14 border-b border-white/10 pb-10">
          <p className="text-crimson text-[10px] uppercase tracking-[0.45em]">
            Crown &amp; Cuff Legal
          </p>
          <h1 className="font-playfair text-4xl md:text-6xl tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-white/45 text-xs uppercase tracking-[0.25em]">
            Last Updated: December 2026
          </p>
        </div>

        <div className="space-y-10 text-sm text-white/65 leading-7">
          <section className="space-y-3">
            <h2 className="font-playfair text-2xl text-white">1. Introduction</h2>
            <p>
              Crown &amp; Cuff (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;) respects your privacy and is committed to protecting the personal information you share with us when visiting our website or purchasing luxury watches, sunglasses, and accessories.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-playfair text-2xl text-white">2. Information We Collect</h2>
            <p>When you create an account, browse our store, or place an order, we may collect:</p>
            <ul className="list-disc pl-6 space-y-1.5 text-white/60">
              <li>Identity and contact details: full name, email address, and 10-digit mobile phone number.</li>
              <li>Delivery information: street address, city, state, postal PIN code, and country.</li>
              <li>Order and transaction references: purchased items, invoice totals, Razorpay Order IDs/Payment IDs, and shipment tracking numbers (AWB).</li>
              <li>Technical data: essential authentication cookies and optional push-notification device tokens.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-playfair text-2xl text-white">3. Payment Security &amp; Razorpay Processing</h2>
            <p>
              All online payments on Crown &amp; Cuff are processed securely through <strong className="text-white">Razorpay</strong> over TLS/SSL-encrypted connections. Razorpay complies with PCI-DSS security standards. We <strong className="text-white">do not</strong> store your credit/debit card numbers, CVV, netbanking credentials, or UPI PIN on our servers; we only retain transaction reference IDs returned by Razorpay to confirm and fulfill your order.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-playfair text-2xl text-white">4. How We Use &amp; Share Your Data</h2>
            <p>
              We never sell, rent, or trade your personal information. Your data is used strictly to:
            </p>
            <ul className="list-disc pl-6 space-y-1.5 text-white/60">
              <li>Process and verify payments through <strong className="text-white">Razorpay</strong>.</li>
              <li>Pack, dispatch, and deliver orders through our logistics partner <strong className="text-white">Delhivery</strong>.</li>
              <li>Send order confirmation, shipment tracking, and customer support updates.</li>
              <li>Prevent fraudulent transactions and comply with applicable Indian legal and tax obligations.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-playfair text-2xl text-white">5. Cookies &amp; Session Security</h2>
            <p>
              We use secure, HTTP-only authentication cookies solely to keep your account signed in, maintain your shopping cart, and protect against unauthorized requests. You may clear cookies anytime from your browser settings.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-playfair text-2xl text-white">6. Data Retention &amp; Your Rights</h2>
            <p>
              We retain order and invoice records as required under Indian accounting and tax laws. You may review or update your profile and saved addresses in your{' '}
              <Link to="/my-account" className="text-crimson hover:underline">My Account</Link>{' '}
              page, or contact us to request correction or deletion of your personal data.
            </p>
          </section>

          <section className="space-y-3 border-t border-white/10 pt-8">
            <h2 className="font-playfair text-2xl text-white">7. Grievance Officer &amp; Contact</h2>
            <p>
              For any privacy questions or data requests, please reach out to our Grievance &amp; Support Desk:
            </p>
            <div className="bg-[#0a0a0a] border border-white/10 p-6 space-y-1 text-white/75">
              <p><strong className="text-white">Crown &amp; Cuff</strong></p>
              <p>Fulfillment &amp; Operations: Brahman Majra, Sirhind, Fatehgarh Sahib, Punjab 140406, India</p>
              <p>Email: concierge@crowncuff.com</p>
              <p>Response Time: Within 48 business hours</p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};

export default PrivacyPolicy;
