import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  FaFacebookF,
  FaInstagram,
  FaTwitter
} from 'react-icons/fa';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();

    if (!email.trim()) return;

    setSubscribed(true);
    setEmail('');
  };

  const shopLinks = [
    ['Luxury Watches', '/watches'],
    ['Premium Sunglasses', '/sunglasses'],
    ['Signature Perfumes', '/perfumes'],
    ['New Arrivals', '/shop']
  ];

  const customerLinks = [
    ['Contact Us', '/contact-us'],
    ['FAQs', '/faq'],
    ['Shipping Policy', '/shipping-policy'],
    ['Cancellation & Refunds', '/refund-policy'],
    ['Track Order', '/track-order']
  ];

  return (
    <footer className="relative overflow-hidden bg-black text-white">

      {/* Top line */}
      <div className="h-px bg-crimson/60" />

      {/* =========================
          BIG BRAND SECTION
      ========================== */}

      <section className="relative border-b border-white/10 overflow-hidden">

        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="
            font-bold
            text-[24vw]
            leading-none
            tracking-[-0.1em]
            text-white/[0.025]
            select-none
          ">
            CROWN
          </span>
        </div>

        <div className="
          relative
          max-w-[1600px]
          mx-auto
          px-6
          sm:px-10
          lg:px-16
          py-12
          md:py-32
        ">

          <div className="
            flex
            flex-col
            lg:flex-row
            lg:items-end
            lg:justify-between
            gap-6
            md:gap-12
          ">

            <div>

              <p className="
                text-crimson
                text-[9px]
                uppercase
                tracking-[0.5em]
                mb-6
              ">
                Crown $ Cuff
              </p>

              <h2 className="
                font-playfair
                text-6xl
                sm:text-8xl
                md:text-[10rem]
                leading-[0.75]
                tracking-[-0.07em]
              ">
                YOUR
                <br />
                <span className="italic text-white/30">
                  TIME.
                </span>
              </h2>

            </div>

            <Link
              to="/watches"
              className="
                group
                inline-flex
                items-center
                gap-4
                text-[10px]
                uppercase
                tracking-[0.3em]
                text-white/60
                hover:text-white
                transition-colors
              "
            >
              Explore Collection

              <span className="
                w-11
                h-11
                rounded-full
                border
                border-white/20
                flex
                items-center
                justify-center
                group-hover:bg-crimson
                group-hover:border-crimson
                transition-all
                duration-500
              ">
                <ArrowUpRight className="
                  w-4
                  h-4
                  transition-transform
                  duration-500
                  group-hover:translate-x-1
                  group-hover:-translate-y-1
                " />
              </span>

            </Link>

          </div>

        </div>

      </section>


      {/* =========================
          MAIN FOOTER
      ========================== */}

      <div className="
        max-w-[1600px]
        mx-auto
        px-6
        sm:px-10
        lg:px-16
        py-12
        md:py-24
      ">

        <div className="
          grid
          grid-cols-2
          md:grid-cols-2
          lg:grid-cols-12
          gap-x-6
          gap-y-9
          md:gap-14
          lg:gap-10
        ">

          {/* BRAND */}

          <div className="col-span-2 md:col-span-1 lg:col-span-4">

            <Link
              to="/"
              className="inline-block group"
            >
              <img
                src="/logo.png"
                alt="Crown $ Cuff"
                className="
                  h-16
                  sm:h-20
                  md:h-28
                  w-auto
                  object-contain
                  transition-transform
                  duration-500
                  group-hover:scale-105
                "
                onError={(e) => {
                  e.currentTarget.src = '/mobile-logo-white.png';
                }}
              />
            </Link>

            <p className="
              mt-4
              md:mt-7
              max-w-sm
              text-xs
              leading-6
              md:leading-7
              text-white/40
            ">
              Luxury in every detail. Discover carefully selected
              watches, sunglasses and fragrances designed for those
              who stand apart.
            </p>


            {/* SOCIAL ICONS */}

            <div className="flex items-center gap-3 mt-5 md:mt-8">

              <a
                href="https://instagram.com/crown.cuff"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="
                  w-10
                  h-10
                  rounded-full
                  border
                  border-white/10
                  flex
                  items-center
                  justify-center
                  text-white/40
                  hover:text-white
                  hover:bg-crimson
                  hover:border-crimson
                  transition-all
                  duration-500
                "
              >
                <FaInstagram size={16} />
              </a>


              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="
                  w-10
                  h-10
                  rounded-full
                  border
                  border-white/10
                  flex
                  items-center
                  justify-center
                  text-white/40
                  hover:text-white
                  hover:bg-crimson
                  hover:border-crimson
                  transition-all
                  duration-500
                "
              >
                <FaFacebookF size={15} />
              </a>


              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Twitter"
                className="
                  w-10
                  h-10
                  rounded-full
                  border
                  border-white/10
                  flex
                  items-center
                  justify-center
                  text-white/40
                  hover:text-white
                  hover:bg-crimson
                  hover:border-crimson
                  transition-all
                  duration-500
                "
              >
                <FaTwitter size={15} />
              </a>

            </div>

          </div>


          {/* SHOP */}

          <div className="col-span-1 lg:col-span-2">

            <p className="
              mb-4
              md:mb-7
              text-[9px]
              uppercase
              tracking-[0.4em]
              text-crimson
            ">
              Shop
            </p>

            <ul className="space-y-2.5 md:space-y-4">

              {shopLinks.map(([name, path]) => (

                <li key={path}>

                  <Link
                    to={path}
                    className="
                      group
                      inline-flex
                      items-center
                      gap-2
                      text-xs
                      text-white/45
                      hover:text-white
                      transition-colors
                    "
                  >

                    {name}

                    <ArrowUpRight className="
                      w-3
                      h-3
                      opacity-0
                      -translate-x-2
                      group-hover:opacity-100
                      group-hover:translate-x-0
                      text-crimson
                      transition-all
                    " />

                  </Link>

                </li>

              ))}

            </ul>

          </div>


          {/* CUSTOMER CARE */}

          <div className="col-span-1 lg:col-span-2">

            <p className="
              mb-4
              md:mb-7
              text-[9px]
              uppercase
              tracking-[0.4em]
              text-crimson
            ">
              Customer Care
            </p>

            <ul className="space-y-2.5 md:space-y-4">

              {customerLinks.map(([name, path]) => (

                <li key={path}>

                  <Link
                    to={path}
                    className="
                      group
                      inline-flex
                      items-center
                      gap-2
                      text-xs
                      text-white/45
                      hover:text-white
                      transition-colors
                    "
                  >

                    {name}

                    <ArrowUpRight className="
                      w-3
                      h-3
                      opacity-0
                      -translate-x-2
                      group-hover:opacity-100
                      group-hover:translate-x-0
                      text-crimson
                      transition-all
                    " />

                  </Link>

                </li>

              ))}

            </ul>

          </div>


          {/* NEWSLETTER */}

          <div className="col-span-2 md:col-span-1 lg:col-span-4">

            <p className="
              mb-4
              md:mb-7
              text-[9px]
              uppercase
              tracking-[0.4em]
              text-crimson
            ">
              Stay In The Loop
            </p>

            <h3 className="
              font-playfair
              text-xl
              md:text-3xl
              leading-tight
              mb-3
              md:mb-4
            ">
              Enter the world
              <br />
              <span className="italic text-white/30">
                of Crown $ Cuff.
              </span>
            </h3>

            <p className="
              max-w-sm
              mb-5
              md:mb-7
              text-xs
              leading-6
              text-white/35
            ">
              Subscribe for new releases, exclusive offers and
              carefully curated updates.
            </p>


            {subscribed ? (

              <div className="
                border
                border-crimson/40
                bg-crimson/5
                px-5
                py-4
              ">
                <p className="text-xs text-crimson">
                  You're on the list.
                </p>

                <p className="mt-1 text-[10px] text-white/40">
                  Thank you for joining Crown $ Cuff.
                </p>
              </div>

            ) : (

              <form
                onSubmit={handleSubscribe}
                className="relative max-w-md"
              >

                <input
                  type="email"
                  placeholder="Your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="
                    w-full
                    bg-white/[0.03]
                    border
                    border-white/10
                    px-4
                    pr-14
                    py-4
                    text-xs
                    text-white
                    placeholder-white/20
                    outline-none
                    focus:border-crimson
                    transition-colors
                  "
                />

                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="
                    absolute
                    right-2
                    top-1/2
                    -translate-y-1/2
                    w-10
                    h-10
                    flex
                    items-center
                    justify-center
                    bg-white/5
                    hover:bg-crimson
                    transition-colors
                    duration-500
                  "
                >
                  <ArrowRight className="w-4 h-4" />
                </button>

              </form>

            )}

          </div>

        </div>

      </div>


      {/* =========================
          BOTTOM
      ========================== */}

      <div className="border-t border-white/10">

        <div className="
          max-w-[1600px]
          mx-auto
          px-6
          sm:px-10
          lg:px-16
          py-5
          md:py-7
        ">

          <div className="
            flex
            flex-col
            md:flex-row
            items-center
            justify-between
            gap-3
            md:gap-5
          ">

            <p className="
              text-[9px]
              uppercase
              tracking-[0.18em]
              text-white/25
            ">
              © {new Date().getFullYear()} Crown $ Cuff.
              All rights reserved.
            </p>

            <div className="flex flex-wrap items-center gap-6">

              <Link
                to="/privacy-policy"
                className="
                  text-[9px]
                  uppercase
                  tracking-[0.18em]
                  text-white/25
                  hover:text-white
                  transition-colors
                "
              >
                Privacy
              </Link>

              <Link
                to="/terms-conditions"
                className="
                  text-[9px]
                  uppercase
                  tracking-[0.18em]
                  text-white/25
                  hover:text-white
                  transition-colors
                "
              >
                Terms
              </Link>

              <Link
                to="/refund-policy"
                className="
                  text-[9px]
                  uppercase
                  tracking-[0.18em]
                  text-white/25
                  hover:text-white
                  transition-colors
                "
              >
                Refunds
              </Link>

              <Link
                to="/shipping-policy"
                className="
                  text-[9px]
                  uppercase
                  tracking-[0.18em]
                  text-white/25
                  hover:text-white
                  transition-colors
                "
              >
                Shipping
              </Link>

            </div>

          </div>

        </div>

      </div>

    </footer>
  );
};

export default Footer;