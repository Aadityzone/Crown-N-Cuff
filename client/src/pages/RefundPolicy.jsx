import React from 'react';
import { Link } from 'react-router-dom';

const RefundPolicy = () => {
  return (
    <main className="min-h-screen bg-black text-white py-20 px-6 md:py-28">
      <div className="max-w-4xl mx-auto">
        <div className="text-center space-y-4 mb-14 border-b border-white/10 pb-10">
          <p className="text-crimson text-[10px] uppercase tracking-[0.45em]">
            Crown &amp; Cuff Legal
          </p>
          <h1 className="font-playfair text-4xl md:text-6xl tracking-tight">
            Cancellation &amp; Refund Policy
          </h1>
          <p className="text-white/45 text-xs uppercase tracking-[0.25em]">
            Last Updated: December 2026
          </p>
        </div>

        <div className="space-y-10 text-sm text-white/65 leading-7">
          <section className="space-y-3">
            <h2 className="font-playfair text-2xl text-white">1. Order Cancellations</h2>
            <p>
              You may request cancellation of your order <strong className="text-white">before it is packed or dispatched</strong> (typically within 12 hours of placing the order, prior to Delhivery AWB manifestation). To cancel, email{' '}
              <span className="text-white">concierge@crowncuff.com</span> with your Order ID.
            </p>
            <p>
              Once an order has been handed over to our courier partner, it cannot be cancelled in transit; however, eligible items may be returned after delivery under the return guidelines below.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-playfair text-2xl text-white">2. Return &amp; Replacement Eligibility</h2>
            <p>
              Crown &amp; Cuff offers a <strong className="text-white">7-day return or replacement window</strong> from the date of delivery for eligible watches and sunglasses under the following conditions:
            </p>
            <ul className="list-disc pl-6 space-y-1.5 text-white/60">
              <li>The item is unused, unworn, and in its original condition with no scratches or signs of wear.</li>
              <li>All original packaging, protective films/tags, cases, warranty/authenticity cards, and the invoice are intact.</li>
              <li>For damaged, defective, or incorrect items received, please notify us within <strong className="text-white">48 hours of delivery</strong> with clear unboxing photos or video for priority replacement or refund.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-playfair text-2xl text-white">3. Non-Returnable Items</h2>
            <ul className="list-disc pl-6 space-y-1.5 text-white/60">
              <li>Items showing signs of wear, physical damage after delivery, or missing original packaging/tags.</li>
              <li>Fragrances / perfumes once the outer seal or box has been opened (due to hygiene and safety reasons), unless delivered damaged or leaked.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-playfair text-2xl text-white">4. Refund Process &amp; Settlement Timelines</h2>
            <ul className="list-disc pl-6 space-y-1.5 text-white/60">
              <li><strong className="text-white">Pre-Dispatch Cancellations:</strong> Refunds are initiated within <strong className="text-white">2 business days</strong> of cancellation approval.</li>
              <li><strong className="text-white">Returned Items:</strong> Once the returned product reaches our Sirhind, Punjab fulfillment hub, our quality team inspects it within <strong className="text-white">2–3 business days</strong> and notifies you of approval.</li>
              <li><strong className="text-white">Refund Credit:</strong> Approved refunds are processed via <strong className="text-white">Razorpay</strong> back to your original payment method (UPI, Credit/Debit Card, Netbanking, or Wallet) within <strong className="text-white">5–7 business days</strong>. Bank or card-issuer settlement may take an additional 2–5 business days depending on your provider.</li>
            </ul>
          </section>

          <section className="space-y-3 border-t border-white/10 pt-8">
            <h2 className="font-playfair text-2xl text-white">5. How to Request a Cancellation or Return</h2>
            <p>
              Please contact our support team with your Order ID, registered email/phone, and reason (plus photos/video if damaged):
            </p>
            <div className="bg-[#0a0a0a] border border-white/10 p-6 space-y-1 text-white/75">
              <p><strong className="text-white">Crown &amp; Cuff Customer Care</strong></p>
              <p>Email: concierge@crowncuff.com</p>
              <p>Hub: Brahman Majra, Sirhind, Fatehgarh Sahib, Punjab 140406, India</p>
              <p>Support Hours: Monday – Saturday, 10:00 AM – 6:00 PM IST</p>
            </div>
            <p className="text-xs text-white/45 pt-2">
              You can also check your order status anytime in{' '}
              <Link to="/my-account" className="text-crimson hover:underline">My Account</Link>{' '}
              or reach us via{' '}
              <Link to="/contact-us" className="text-crimson hover:underline">Contact Us</Link>.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
};

export default RefundPolicy;
