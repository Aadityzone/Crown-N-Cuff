import React from 'react';
import { Link } from 'react-router-dom';

const ShippingPolicy = () => {
  return (
    <main className="min-h-screen bg-black text-white py-20 px-6 md:py-28">
      <div className="max-w-4xl mx-auto">
        <div className="text-center space-y-4 mb-14 border-b border-white/10 pb-10">
          <p className="text-crimson text-[10px] uppercase tracking-[0.45em]">
            Crown &amp; Cuff Legal
          </p>
          <h1 className="font-playfair text-4xl md:text-6xl tracking-tight">
            Shipping &amp; Delivery Policy
          </h1>
          <p className="text-white/45 text-xs uppercase tracking-[0.25em]">
            Last Updated: December 2026
          </p>
        </div>

        <div className="space-y-10 text-sm text-white/65 leading-7">
          <section className="space-y-3">
            <h2 className="font-playfair text-2xl text-white">1. Serviceable Regions &amp; Courier Partner</h2>
            <p>
              Crown &amp; Cuff ships across India to serviceable 6-digit Indian postal PIN codes through our logistics partner <strong className="text-white">Delhivery</strong>. At this time, we do not offer international shipping outside India.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-playfair text-2xl text-white">2. Order Processing &amp; Dispatch Time</h2>
            <p>
              All confirmed orders undergo quality inspection and secure luxury packaging at our Sirhind (Punjab) fulfillment hub and are typically dispatched within <strong className="text-white">1–2 business days</strong> (excluding Sundays and public holidays).
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-playfair text-2xl text-white">3. Estimated Delivery Timelines</h2>
            <ul className="list-disc pl-6 space-y-1.5 text-white/60">
              <li><strong className="text-white">Punjab, Chandigarh &amp; Delhi NCR:</strong> 1–3 business days after dispatch.</li>
              <li><strong className="text-white">Metro Cities &amp; Rest of India:</strong> 4–7 business days after dispatch, depending on PIN code serviceability.</li>
            </ul>
            <p className="text-white/50 text-xs">
              Note: Unexpected weather events, regional holidays, or courier operational disruptions may occasionally extend transit timelines.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-playfair text-2xl text-white">4. Shipping Charges</h2>
            <ul className="list-disc pl-6 space-y-1.5 text-white/60">
              <li><strong className="text-white">Orders above ₹500:</strong> Complimentary (Free) shipping across India.</li>
              <li><strong className="text-white">Orders of ₹500 or below:</strong> Flat ₹50 standard shipping fee (displayed clearly in your cart and checkout summary before payment).</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-playfair text-2xl text-white">5. Shipment Tracking</h2>
            <p>
              Once your shipment is manifested with Delhivery, an Air Waybill (AWB) tracking number is assigned automatically. You can track live delivery updates anytime under{' '}
              <Link to="/my-account" className="text-crimson hover:underline">My Account → Orders</Link>.
            </p>
          </section>

          <section className="space-y-3 border-t border-white/10 pt-8">
            <h2 className="font-playfair text-2xl text-white">6. Delivery Attempts &amp; Damaged Parcels</h2>
            <p>
              Delhivery makes up to three delivery attempts at your provided address. If an order is returned to origin (RTO) due to an incorrect address or repeated unavailability, our team will coordinate re-dispatch or refund in line with our{' '}
              <Link to="/refund-policy" className="text-crimson hover:underline">Cancellation &amp; Refund Policy</Link>.
            </p>
            <p>
              If the outer package appears tampered with or damaged on arrival, please record an unboxing photo/video and contact <span className="text-white">concierge@crowncuff.com</span> within 48 hours.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
};

export default ShippingPolicy;
