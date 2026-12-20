import React from 'react';
import { Link } from 'react-router-dom';

const TermsConditions = () => {
  return (
    <main className="min-h-screen bg-black text-white py-20 px-6 md:py-28">
      <div className="max-w-4xl mx-auto">
        <div className="text-center space-y-4 mb-14 border-b border-white/10 pb-10">
          <p className="text-crimson text-[10px] uppercase tracking-[0.45em]">
            Crown &amp; Cuff Legal
          </p>
          <h1 className="font-playfair text-4xl md:text-6xl tracking-tight">
            Terms &amp; Conditions
          </h1>
          <p className="text-white/45 text-xs uppercase tracking-[0.25em]">
            Last Updated: December 2026
          </p>
        </div>

        <div className="space-y-10 text-sm text-white/65 leading-7">
          <section className="space-y-3">
            <h2 className="font-playfair text-2xl text-white">1. Acceptance of Terms</h2>
            <p>
              By accessing this website or placing an order with Crown &amp; Cuff, you agree to be bound by these Terms &amp; Conditions, along with our{' '}
              <Link to="/privacy-policy" className="text-crimson hover:underline">Privacy Policy</Link>,{' '}
              <Link to="/shipping-policy" className="text-crimson hover:underline">Shipping Policy</Link>, and{' '}
              <Link to="/refund-policy" className="text-crimson hover:underline">Cancellation &amp; Refund Policy</Link>.
              You confirm that you are at least 18 years of age or accessing the site under the supervision of a parent or legal guardian.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-playfair text-2xl text-white">2. Products, Availability &amp; Pricing</h2>
            <p>
              All prices listed on Crown &amp; Cuff are in <strong className="text-white">Indian Rupees (INR ₹)</strong>. Applicable taxes and shipping fees are calculated and displayed clearly before payment. Product images and specifications are presented as accurately as possible; however, slight color variations may occur due to lighting or screen calibration. We reserve the right to update prices or discontinue products without prior notice, though confirmed paid orders will not be affected.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-playfair text-2xl text-white">3. Orders &amp; Online Payments</h2>
            <p>
              Orders are confirmed only after successful payment verification via <strong className="text-white">Razorpay</strong> (supporting UPI, Credit/Debit Cards, Netbanking, and Wallets) and subject to inventory availability. If a payment is captured for an out-of-stock or cancelled item, a full refund will be initiated promptly in accordance with our{' '}
              <Link to="/refund-policy" className="text-crimson hover:underline">Cancellation &amp; Refund Policy</Link>.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-playfair text-2xl text-white">4. Shipping &amp; Delivery</h2>
            <p>
              We ship across serviceable Indian PIN codes through our logistics partner <strong className="text-white">Delhivery</strong>. Customers must provide an accurate street address, 6-digit PIN code, and 10-digit Indian mobile number at checkout. Delivery timelines and charges are detailed in our{' '}
              <Link to="/shipping-policy" className="text-crimson hover:underline">Shipping &amp; Delivery Policy</Link>.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-playfair text-2xl text-white">5. Cancellations, Returns &amp; Refunds</h2>
            <p>
              Pre-dispatch cancellations, 7-day return eligibility, damaged-item claims, and refund settlement timelines (5–7 business days to the original Razorpay payment method) are governed by our{' '}
              <Link to="/refund-policy" className="text-crimson hover:underline">Cancellation &amp; Refund Policy</Link>.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-playfair text-2xl text-white">6. Intellectual Property</h2>
            <p>
              All trademarks, brand assets, product photography, designs, text, and code on this website belong to Crown &amp; Cuff or its respective licensors. Unauthorized copying, reproduction, or commercial redistribution is strictly prohibited.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-playfair text-2xl text-white">7. Limitation of Liability</h2>
            <p>
              To the maximum extent permitted by law, Crown &amp; Cuff shall not be liable for indirect, incidental, or consequential damages arising from use of the website or courier delays beyond our reasonable control. Our total liability for any order shall not exceed the amount paid by you for that order.
            </p>
          </section>

          <section className="space-y-3 border-t border-white/10 pt-8">
            <h2 className="font-playfair text-2xl text-white">8. Governing Law &amp; Contact</h2>
            <p>
              These Terms &amp; Conditions are governed by the laws of <strong className="text-white">India</strong>, and any disputes shall be subject to the exclusive jurisdiction of the courts in <strong className="text-white">Fatehgarh Sahib, Punjab</strong>.
            </p>
            <div className="bg-[#0a0a0a] border border-white/10 p-6 space-y-1 text-white/75">
              <p><strong className="text-white">Crown &amp; Cuff</strong></p>
              <p>Brahman Majra, Sirhind, Fatehgarh Sahib, Punjab 140406, India</p>
              <p>Support Email: concierge@crowncuff.com</p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};

export default TermsConditions;
