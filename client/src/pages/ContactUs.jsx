import React, { useState } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  ArrowRight,
  CheckCircle
} from 'lucide-react';

const ContactUs = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const [sent, setSent] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      form.name.trim() &&
      form.email.trim() &&
      form.message.trim()
    ) {
      setSent(true);

      setForm({
        name: '',
        email: '',
        subject: '',
        message: ''
      });
    }
  };

  return (
    <main className="min-h-screen bg-black text-white">

      {/* =====================================================
          HERO
      ====================================================== */}

      <section className="relative overflow-hidden border-b border-white/10">

        <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
          <span className="text-[22vw] font-bold tracking-tight text-white/5 whitespace-nowrap">
            CONTACT
          </span>
        </div>

        <div className="relative max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 pt-28 pb-20 md:pt-36 md:pb-28">

          <p className="text-crimson text-xs uppercase tracking-widest mb-6">
            Crown $ Cuff Concierge
          </p>

          <h1 className="font-playfair text-5xl md:text-7xl lg:text-8xl leading-none">
            Let's
            <span className="italic text-white/30">
              {' '}talk.
            </span>
          </h1>

          <p className="max-w-xl mt-8 text-sm md:text-base text-white/40 leading-7">
            Questions about an order, a product, or our collection?
            Our concierge team is here to help.
          </p>

        </div>

      </section>


      {/* =====================================================
          CONTENT
      ====================================================== */}

      <section className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-20 md:py-28">

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">


          {/* =================================================
              LEFT
          ================================================== */}

          <div>

            <p className="text-crimson text-xs uppercase tracking-widest mb-4">
              Concierge Service
            </p>

            <h2 className="font-playfair text-3xl md:text-5xl leading-tight">
              We're here when
              <br />
              you need us.
            </h2>

            <p className="text-white/40 text-sm leading-7 mt-7 max-w-lg">
              Whether you need help choosing the perfect
              timepiece, have a question about your order,
              or simply want to know more about Crown $ Cuff,
              get in touch with our team.
            </p>


            {/* CONTACT DETAILS */}

            <div className="mt-12 space-y-7">

              {/* ADDRESS */}

              <div className="group flex gap-5">

                <div className="w-12 h-12 flex-shrink-0 border border-white/10 flex items-center justify-center text-crimson group-hover:border-crimson transition-colors">
                  <MapPin className="w-5 h-5" />
                </div>

                <div>

                  <p className="text-xs uppercase tracking-widest text-white/30 mb-2">
                    Location
                  </p>

                  <p className="text-sm text-white/70">
                    Crown &amp; Cuff
                  </p>

                  <p className="text-xs text-white/40 mt-1">
                    Brahman Majra, Sirhind, Fatehgarh Sahib, Punjab 140406, India
                  </p>

                </div>

              </div>


              {/* PHONE */}

              <div className="group flex gap-5">

                <div className="w-12 h-12 flex-shrink-0 border border-white/10 flex items-center justify-center text-crimson group-hover:border-crimson transition-colors">
                  <Phone className="w-5 h-5" />
                </div>

                <div>

                  <p className="text-xs uppercase tracking-widest text-white/30 mb-2">
                    Phone
                  </p>

                  <p className="text-sm text-white/70">
                    Customer Support
                  </p>

                  <p className="text-xs text-white/40 mt-1">
                    Monday – Saturday, 10:00 AM – 6:00 PM IST
                  </p>

                </div>

              </div>


              {/* EMAIL */}

              <div className="group flex gap-5">

                <div className="w-12 h-12 flex-shrink-0 border border-white/10 flex items-center justify-center text-crimson group-hover:border-crimson transition-colors">
                  <Mail className="w-5 h-5" />
                </div>

                <div>

                  <p className="text-xs uppercase tracking-widest text-white/30 mb-2">
                    Email
                  </p>

                  <p className="text-sm text-white/70">
                    concierge@crowncuff.com
                  </p>

                  <p className="text-xs text-white/40 mt-1">
                    We normally respond within 24 hours
                  </p>

                </div>

              </div>

            </div>


            {/* SMALL STATEMENT */}

            <div className="mt-14 border-l-2 border-crimson pl-5">

              <p className="font-playfair text-xl text-white/70 italic">
                "Every detail matters."
              </p>

              <p className="text-xs uppercase tracking-widest text-white/30 mt-3">
                Crown $ Cuff
              </p>

            </div>

          </div>


          {/* =================================================
              RIGHT — FORM
          ================================================== */}

          <div>

            {!sent ? (

              <div className="bg-[#0a0a0a] border border-white/10 p-7 md:p-10">

                <div className="mb-9">

                  <p className="text-crimson text-xs uppercase tracking-widest mb-3">
                    Send an Enquiry
                  </p>

                  <h2 className="font-playfair text-3xl">
                    How can we
                    <span className="italic text-white/30">
                      {' '}help?
                    </span>
                  </h2>

                </div>


                <form
                  onSubmit={handleSubmit}
                  className="space-y-6"
                >

                  {/* NAME + EMAIL */}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                    <div>

                      <label className="block text-xs uppercase tracking-widest text-white/40 mb-3">
                        Name
                      </label>

                      <input
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Your name"
                        required
                        className="w-full bg-black border border-white/10 px-4 py-4 text-sm text-white placeholder-white/20 outline-none focus:border-crimson transition-colors"
                      />

                    </div>


                    <div>

                      <label className="block text-xs uppercase tracking-widest text-white/40 mb-3">
                        Email
                      </label>

                      <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="you@example.com"
                        required
                        className="w-full bg-black border border-white/10 px-4 py-4 text-sm text-white placeholder-white/20 outline-none focus:border-crimson transition-colors"
                      />

                    </div>

                  </div>


                  {/* SUBJECT */}

                  <div>

                    <label className="block text-xs uppercase tracking-widest text-white/40 mb-3">
                      Subject
                    </label>

                    <input
                      type="text"
                      name="subject"
                      value={form.subject}
                      onChange={handleChange}
                      placeholder="What can we help with?"
                      className="w-full bg-black border border-white/10 px-4 py-4 text-sm text-white placeholder-white/20 outline-none focus:border-crimson transition-colors"
                    />

                  </div>


                  {/* MESSAGE */}

                  <div>

                    <label className="block text-xs uppercase tracking-widest text-white/40 mb-3">
                      Message
                    </label>

                    <textarea
                      name="message"
                      value={form.message}
                      onChange={handleChange}
                      placeholder="Tell us how we can help..."
                      rows={7}
                      required
                      className="w-full bg-black border border-white/10 px-4 py-4 text-sm text-white placeholder-white/20 outline-none focus:border-crimson transition-colors resize-none"
                    />

                  </div>


                  {/* SUBMIT */}

                  <button
                    type="submit"
                    className="group w-full bg-crimson text-white py-4 text-xs uppercase tracking-widest font-semibold hover:bg-white hover:text-black transition-colors flex items-center justify-center gap-3"
                  >

                    Send Message

                    <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform" />

                  </button>

                </form>

              </div>

            ) : (

              /* =============================================
                 SUCCESS
              ============================================== */

              <div className="bg-[#0a0a0a] border border-white/10 min-h-[500px] flex items-center justify-center p-10">

                <div className="text-center max-w-md">

                  <div className="w-20 h-20 mx-auto border border-green-500/30 rounded-full flex items-center justify-center mb-7">

                    <CheckCircle className="w-9 h-9 text-green-500" />

                  </div>

                  <p className="text-green-500 text-xs uppercase tracking-widest mb-4">
                    Message Received
                  </p>

                  <h2 className="font-playfair text-4xl">
                    Thank you.
                  </h2>

                  <p className="text-white/40 text-sm leading-7 mt-5">
                    Your message has been received by our
                    concierge team. We'll get back to you
                    as soon as possible.
                  </p>

                  <button
                    onClick={() => setSent(false)}
                    className="mt-8 border border-white/10 px-7 py-4 text-xs uppercase tracking-widest hover:border-white transition-colors"
                  >
                    Send Another Message
                  </button>

                </div>

              </div>

            )}

          </div>

        </div>

      </section>


      {/* =====================================================
          BOTTOM CTA
      ====================================================== */}

      <section className="border-t border-white/10">

        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-16 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">

          <div>

            <p className="text-xs uppercase tracking-widest text-white/30 mb-3">
              Explore
            </p>

            <h3 className="font-playfair text-3xl">
              Find your next
              <span className="italic text-white/30">
                {' '}signature piece.
              </span>
            </h3>

          </div>

          <a
            href="/shop"
            className="group flex items-center gap-3 bg-white text-black px-7 py-4 text-xs uppercase tracking-widest font-semibold hover:bg-crimson hover:text-white transition-colors"
          >
            Shop Collection

            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </a>

        </div>

      </section>

    </main>
  );
};

export default ContactUs;