import React, { useState } from 'react';
import {
  ChevronDown,
  ArrowRight,
  HelpCircle
} from 'lucide-react';

const FAQ = () => {
  const faqs = [
    {
      q: 'Are the watches automatic or battery-powered?',
      a: 'Our collection features both automatic and quartz watches. The movement type is clearly mentioned on each individual product page so you can choose the timepiece that suits you best.'
    },
    {
      q: 'What type of UV protection do the sunglasses offer?',
      a: 'Our sunglasses are designed with UV protection for everyday use. Please check the individual product description for the exact lens specifications and protection details.'
    },
    {
      q: 'How long do the fragrances last?',
      a: 'Fragrance longevity depends on the individual scent, concentration, skin type, and environment. Product descriptions include the fragrance concentration and notes to help you choose.'
    },
    {
      q: 'Do you ship internationally?',
      a: 'We currently focus on serving customers in India. Shipping availability, delivery time, and charges are shown during checkout based on the delivery address.'
    },
    {
      q: 'What is your return policy?',
      a: 'Return eligibility depends on the product and its condition. Items should be unused and returned in their original condition. Please contact our support team before sending an item back.'
    },
    {
      q: 'How can I track my order?',
      a: 'After your order has been confirmed, you can view your order information from your account. Tracking information will be provided when the order has been dispatched.'
    },
    {
      q: 'What payment methods do you accept?',
      a: 'Payments are securely processed through Razorpay. Available payment methods are displayed inside the Razorpay checkout window.'
    },
    {
      q: 'Can I cancel my order?',
      a: 'If you need to cancel an order, contact our support team as soon as possible. Cancellation may not be possible once an order has already been processed or dispatched.'
    }
  ];

  const [openIndex, setOpenIndex] = useState(null);

  const toggleFAQ = (index) => {
    setOpenIndex(
      openIndex === index ? null : index
    );
  };

  return (
    <main className="min-h-screen bg-black text-white">

      {/* =====================================================
          HERO
      ====================================================== */}

      <section className="relative overflow-hidden border-b border-white/10">

        <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
          <span className="text-[22vw] font-bold tracking-tight text-white/5 whitespace-nowrap">
            FAQ
          </span>
        </div>

        <div className="relative max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 pt-28 pb-20 md:pt-36 md:pb-28">

          <p className="text-crimson text-xs uppercase tracking-widest mb-6">
            Crown $ Cuff
          </p>

          <h1 className="font-playfair text-5xl md:text-7xl lg:text-8xl leading-none">
            Questions?
            <span className="italic text-white/30">
              {' '}Answered.
            </span>
          </h1>

          <p className="max-w-xl mt-8 text-sm md:text-base text-white/40 leading-7">
            Everything you need to know about our products,
            orders, payments, delivery, and customer service.
          </p>

        </div>

      </section>


      {/* =====================================================
          FAQ CONTENT
      ====================================================== */}

      <section className="max-w-5xl mx-auto px-6 sm:px-10 py-20 md:py-28">

        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-14">


          {/* =================================================
              SIDE INTRO
          ================================================== */}

          <div className="lg:sticky lg:top-28 lg:h-fit">

            <div className="w-12 h-12 border border-white/10 flex items-center justify-center text-crimson mb-6">
              <HelpCircle className="w-5 h-5" />
            </div>

            <p className="text-crimson text-xs uppercase tracking-widest mb-3">
              Help Center
            </p>

            <h2 className="font-playfair text-3xl leading-tight">
              Everything
              <br />
              you need to know.
            </h2>

            <p className="text-white/40 text-sm leading-6 mt-5">
              Can't find what you're looking for?
              Our team is always ready to help.
            </p>

            <a
              href="/contact-us"
              className="group inline-flex items-center gap-3 mt-7 text-xs uppercase tracking-widest text-white hover:text-crimson transition-colors"
            >
              Contact Us

              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>

          </div>


          {/* =================================================
              QUESTIONS
          ================================================== */}

          <div className="space-y-3">

            {faqs.map((faq, index) => {

              const isOpen =
                openIndex === index;

              return (
                <div
                  key={index}
                  className="border border-white/10 bg-[#0a0a0a]"
                >

                  <button
                    type="button"
                    onClick={() =>
                      toggleFAQ(index)
                    }
                    className="w-full flex items-center justify-between gap-6 px-6 py-6 text-left hover:bg-white/5 transition-colors"
                    aria-expanded={isOpen}
                  >

                    <div className="flex items-start gap-5">

                      <span className="text-xs text-crimson font-semibold pt-1">
                        {String(index + 1).padStart(2, '0')}
                      </span>

                      <span className="font-playfair text-lg md:text-xl text-white">
                        {faq.q}
                      </span>

                    </div>

                    <div
                      className={`
                        w-8
                        h-8
                        flex-shrink-0
                        border
                        flex
                        items-center
                        justify-center
                        transition-colors
                        ${isOpen
                          ? 'border-crimson text-crimson'
                          : 'border-white/10 text-white/40'
                        }
                      `}
                    >

                      <ChevronDown
                        className={`
                          w-4
                          h-4
                          transition-transform
                          duration-300
                          ${isOpen
                            ? 'rotate-180'
                            : ''
                          }
                        `}
                      />

                    </div>

                  </button>


                  {/* ANSWER */}

                  {isOpen && (
                    <div className="border-t border-white/10 px-6 py-6 bg-black">

                      <div className="pl-10 max-w-2xl">

                        <p className="text-sm text-white/40 leading-7">
                          {faq.a}
                        </p>

                      </div>

                    </div>
                  )}

                </div>
              );
            })}

          </div>

        </div>

      </section>


      {/* =====================================================
          CONTACT CTA
      ====================================================== */}

      <section className="border-t border-white/10">

        <div className="max-w-5xl mx-auto px-6 sm:px-10 py-16 md:py-20">

          <div className="bg-[#0a0a0a] border border-white/10 p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">

            <div>

              <p className="text-crimson text-xs uppercase tracking-widest mb-3">
                Still Need Help?
              </p>

              <h3 className="font-playfair text-3xl md:text-4xl">
                Talk to our
                <span className="italic text-white/30">
                  {' '}team.
                </span>
              </h3>

              <p className="text-sm text-white/40 mt-4 max-w-md leading-6">
                Our concierge team is ready to answer
                any questions that aren't covered here.
              </p>

            </div>

            <a
              href="/contact-us"
              className="group flex items-center gap-3 bg-crimson text-white px-7 py-4 text-xs uppercase tracking-widest font-semibold hover:bg-white hover:text-black transition-colors"
            >
              Contact Us

              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>

          </div>

        </div>

      </section>

    </main>
  );
};

export default FAQ;