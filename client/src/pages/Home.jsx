import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';
import {
  ArrowDown,
  ArrowRight,
  ShieldCheck,
  Truck,
  RefreshCw,
  MoveUpRight
} from 'lucide-react';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const heroRef = useRef(null);
  const heroImageRef = useRef(null);
  const heroContentRef = useRef(null);

  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [touchedCategory, setTouchedCategory] = useState(null);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const [watchesRes, sunglassesRes] = await Promise.all([
          api.get('/api/products?category=watches&sort=featured&inStock=true&limit=4'),
          api.get('/api/products?category=sunglasses&sort=featured&inStock=true&limit=4')
        ]);

        const watches = watchesRes.data?.products || [];
        const sunglasses = sunglassesRes.data?.products || [];

        const alternating = [];
        const maxLen = Math.max(watches.length, sunglasses.length);

        for (let i = 0; i < maxLen && alternating.length < 4; i++) {
          if (watches[i] && alternating.length < 4) {
            alternating.push(watches[i]);
          }
          if (sunglasses[i] && alternating.length < 4) {
            alternating.push(sunglasses[i]);
          }
        }

        setFeaturedProducts(alternating);
      } catch (err) {
        console.error('Error fetching featured products:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFeatured();
  }, []);

  // Mouse movement for subtle cinematic parallax
  useEffect(() => {
    const handleMouseMove = (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;

      setMouse({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  // Scroll-based hero movement
  useEffect(() => {
    const handleScroll = () => {
      if (!heroRef.current) return;

      const scrollY = window.scrollY;
      const heroHeight = heroRef.current.offsetHeight;

      if (scrollY > heroHeight) return;

      const progress = Math.min(scrollY / heroHeight, 1);

      if (heroImageRef.current) {
        heroImageRef.current.style.transform = `
          translate3d(
            ${mouse.x * 10}px,
            ${scrollY * 0.12 + mouse.y * 8}px,
            0
          )
          scale(${1.08 + progress * 0.08})
        `;
      }

      if (heroContentRef.current) {
        heroContentRef.current.style.transform = `
          translate3d(0, ${scrollY * 0.28}px, 0)
        `;

        heroContentRef.current.style.opacity =
          Math.max(1 - progress * 1.5, 0);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [mouse]);

  return (
    <div className="bg-black text-white overflow-hidden">

      {/* =========================================================
          GLOBAL ANIMATIONS
      ========================================================== */}
      <style>{`
        @keyframes heroReveal {
          0% {
            opacity: 0;
            transform: translateY(50px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slowZoom {
          0%, 100% {
            transform: scale(1.05);
          }
          50% {
            transform: scale(1.09);
          }
        }

        @keyframes scrollPulse {
          0%, 100% {
            transform: translateY(0);
            opacity: 0.4;
          }
          50% {
            transform: translateY(8px);
            opacity: 1;
          }
        }

        @keyframes lineReveal {
          0% {
            width: 0;
          }
          100% {
            width: 100%;
          }
        }

        .hero-reveal {
          animation: heroReveal 1.1s cubic-bezier(.16,1,.3,1) forwards;
        }

        .hero-delay-1 {
          animation-delay: .15s;
          opacity: 0;
        }

        .hero-delay-2 {
          animation-delay: .3s;
          opacity: 0;
        }

        .hero-delay-3 {
          animation-delay: .45s;
          opacity: 0;
        }

        .hero-delay-4 {
          animation-delay: .6s;
          opacity: 0;
        }

        .slow-zoom {
          animation: slowZoom 10s ease-in-out infinite;
        }

        .scroll-pulse {
          animation: scrollPulse 2s ease-in-out infinite;
        }

        .reveal-line {
          animation: lineReveal 1.5s cubic-bezier(.16,1,.3,1) forwards;
        }
      `}</style>

      {/* =========================================================
          1. CINEMATIC HERO
      ========================================================== */}
      <section
        ref={heroRef}
        className="relative h-[78svh] min-h-[500px] md:h-[100svh] md:min-h-[680px] overflow-hidden bg-black"
      >

        {/* Background */}
        <div className="absolute inset-0 overflow-hidden">

          <img
            ref={heroImageRef}
            src="https://images.unsplash.com/photo-1619134778706-7015533a6150?w=1400&auto=format&fit=crop&q=75&fm=webp"
            alt="Crown $ Cuff luxury watch"
            fetchPriority="high"
            decoding="async"
            className="absolute inset-[-5%] w-[110%] h-[110%] object-cover opacity-55 slow-zoom transition-transform duration-300 ease-out"
          />

          {/* Dark cinematic layers */}
          <div className="absolute inset-0 bg-black/35" />

          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/25 to-transparent" />

          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/40" />

          {/* Red atmospheric glow */}
          <div className="absolute w-[500px] h-[500px] bg-crimson/10 blur-[160px] rounded-full -right-40 top-1/3" />
        </div>

        {/* Huge background typography */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">

          <div className="text-[18vw] md:text-[15vw] font-bold tracking-[-0.08em] text-white/[0.035] whitespace-nowrap">
            CROWN
          </div>

        </div>

        {/* Hero content */}
        <div
          ref={heroContentRef}
          className="relative z-10 h-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16 flex items-end pb-16 md:pb-28 transition-opacity"
        >

          <div className="max-w-4xl">

            <div className="overflow-hidden mb-5">
              <span className="hero-reveal hero-delay-1 block text-crimson text-[10px] md:text-xs uppercase tracking-[0.45em] font-semibold">
                CROWN $ CUFF
              </span>
            </div>

            <div className="overflow-hidden">

              <h1 className="hero-reveal hero-delay-2 font-playfair text-[15vw] sm:text-[11vw] lg:text-[9vw] leading-[0.78] tracking-[-0.055em] font-medium">
                TIME
                <br />
                <span className="italic font-normal text-white/85">
                  REDEFINED.
                </span>
              </h1>

            </div>

            <div className="mt-8 max-w-xl">

              <p className="hero-reveal hero-delay-3 text-white/60 text-sm md:text-base leading-relaxed">
                Watches that make an entrance before you do.
                Discover carefully selected timepieces built for
                everyday confidence.
              </p>

            </div>

            <div className="hero-reveal hero-delay-4 mt-8 flex flex-wrap items-center gap-4">

              <Link
                to="/watches"
                className="group relative overflow-hidden bg-crimson text-white px-7 py-4 text-[10px] uppercase tracking-[0.25em] font-semibold"
              >
                <span className="relative z-10">
                  Explore Watches
                </span>

                <span className="absolute inset-0 bg-white translate-y-full group-hover:translate-y-0 transition-transform duration-500" />

                <span className="absolute inset-0 flex items-center justify-center text-black opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-20">
                  Explore Watches
                </span>
              </Link>

              <Link
                to="/shop"
                className="group flex items-center gap-3 text-[10px] uppercase tracking-[0.25em] text-white/70 hover:text-white transition-colors"
              >
                View Collection

                <ArrowRight className="w-4 h-4 transition-transform duration-500 group-hover:translate-x-2" />
              </Link>

            </div>

          </div>
        </div>

        {/* Side text */}
        <div className="absolute right-7 bottom-28 hidden lg:block rotate-90 origin-right text-[9px] uppercase tracking-[0.5em] text-white/30">
          Precision • Presence • Time
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-7 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/40">

          <span className="text-[8px] uppercase tracking-[0.4em]">
            Scroll
          </span>

          <ArrowDown className="w-4 h-4 scroll-pulse" />

        </div>

      </section>


      {/* =========================================================
          2. BRAND STATEMENT
      ========================================================== */}
      <section className="relative py-14 md:py-48 px-6 bg-black">

        <div className="max-w-6xl mx-auto">

          <p className="text-crimson text-[10px] uppercase tracking-[0.45em] mb-4 md:mb-8">
            The Crown $ Cuff Philosophy
          </p>

          <h2 className="font-playfair text-4xl sm:text-6xl md:text-8xl leading-[0.95] tracking-[-0.04em]">
            You don't wear
            <br />
            <span className="text-white/30">
              time.
            </span>
            <br />
            <span className="italic">
              You own it.
            </span>
          </h2>

          <div className="mt-7 md:mt-12 flex flex-col md:flex-row md:items-end justify-between gap-5 md:gap-10">

            <p className="max-w-md text-sm leading-7 text-white/45">
              Discover watches selected for people who care about
              how every detail looks, feels and moves.
            </p>

            <Link
              to="/watches"
              className="group flex items-center gap-3 text-xs uppercase tracking-[0.25em]"
            >
              Discover the collection

              <MoveUpRight className="w-4 h-4 transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1" />
            </Link>

          </div>

        </div>
      </section>


      {/* =========================================================
          3. CATEGORY STORY
      ========================================================== */}
      <section className="px-3 md:px-8 pb-14 md:pb-32">

        <div className="grid grid-cols-3 gap-1.5 md:gap-[2px] bg-white/10">

          {[
            {
              title: 'WATCHES',
              subtitle: 'THE TIMEPIECES',
              image:
                'https://res.cloudinary.com/x59kod6y/image/upload/v1794835203/crown-cuff/products/z4flvbdwvhrzdgqd9euz.png',
              link: '/watches'
            },
            {
              title: 'SUNGLASSES',
              subtitle: 'THE STATEMENT',
              image:
                'https://res.cloudinary.com/x59kod6y/image/upload/v1794835575/crown-cuff/products/oa9jabwweh0xxddmnkg9.png',
              link: '/sunglasses'
            },
            {
              title: 'PERFUMES',
              subtitle: 'THE SIGNATURE',
              image:
                'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=1000&auto=format&fit=crop&q=90',
              link: '/perfumes'
            }
          ].map((category, index) => {
            const isTouched = touchedCategory === category.title;

            return (
              <Link
                key={category.title}
                to={category.link}
                onTouchStart={() => setTouchedCategory(category.title)}
                onTouchEnd={() => setTimeout(() => setTouchedCategory(null), 350)}
                className={`group relative h-[210px] sm:h-[270px] md:h-[65vh] md:min-h-[500px] overflow-hidden bg-[#080808] touch-manipulation transition-all duration-300 active:scale-[0.96] md:active:scale-100 ${
                  isTouched ? 'scale-[0.97] ring-1 ring-crimson/80 md:scale-100 md:ring-0' : ''
                }`}
              >

                <img
                  src={category.image}
                  alt={category.title}
                  loading="lazy"
                  decoding="async"
                  className={`absolute inset-0 w-full h-full object-cover opacity-55 md:opacity-50 grayscale group-hover:grayscale-0 group-active:grayscale-0 group-hover:scale-110 group-active:scale-110 transition-all duration-500 md:duration-[1.2s] ease-out ${
                    isTouched ? 'grayscale-0 scale-110 opacity-85' : ''
                  }`}
                />

                <div
                  className={`absolute inset-0 bg-black/35 group-hover:bg-black/10 group-active:bg-crimson/15 transition-colors duration-300 md:duration-700 ${
                    isTouched ? 'bg-crimson/15' : ''
                  }`}
                />

                <div className="absolute inset-0 flex flex-col justify-between p-2.5 sm:p-5 md:p-10">

                  <div className="flex justify-between items-start">

                    <span className="text-[8px] md:text-[9px] uppercase tracking-[0.25em] md:tracking-[0.4em] text-white/50 md:text-white/40">
                      0{index + 1}
                    </span>

                    <ArrowRight
                      className={`w-3.5 h-3.5 md:w-5 md:h-5 text-white/50 -rotate-45 group-hover:rotate-0 group-active:rotate-0 group-active:text-crimson transition-transform duration-300 md:duration-700 ${
                        isTouched ? 'rotate-0 text-crimson' : ''
                      }`}
                    />

                  </div>

                  <div>

                    {category.title === 'PERFUMES' && (
                      <span className="inline-block px-1.5 py-0.5 md:px-2.5 md:py-1 text-[6px] sm:text-[7px] md:text-[8px] uppercase tracking-[0.15em] md:tracking-[0.25em] bg-crimson text-white font-semibold mb-1 md:mb-3">
                        Coming Soon
                      </span>
                    )}

                    <p className="text-crimson text-[7px] sm:text-[8px] md:text-[9px] uppercase tracking-[0.15em] md:tracking-[0.35em] mb-0.5 md:mb-3 truncate">
                      {category.subtitle}
                    </p>

                    <h3 className="font-playfair text-[13px] sm:text-xl md:text-5xl tracking-tight leading-none">
                      {category.title}
                    </h3>

                    <div className="mt-2 md:mt-5 h-px bg-white/20 overflow-hidden">
                      <div
                        className={`h-full bg-crimson w-0 group-hover:w-full group-active:w-full transition-all duration-500 md:duration-1000 ${
                          isTouched ? 'w-full' : ''
                        }`}
                      />
                    </div>

                  </div>

                </div>

              </Link>
            );
          })}

        </div>
      </section>


      {/* =========================================================
          4. SIGNATURE COLLECTION
      ========================================================== */}
      <section className="relative bg-[#050505] py-14 md:py-40 border-y border-white/5">

        <div className="max-w-[1500px] mx-auto px-4 md:px-10">

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-8 mb-8 md:mb-16">

            <div>

              <p className="text-crimson text-[10px] uppercase tracking-[0.45em] mb-5">
                Curated For You
              </p>

              <h2 className="font-playfair text-5xl md:text-7xl tracking-[-0.04em]">
                Signature
                <br />
                <span className="text-white/30 italic">
                  Collection
                </span>
              </h2>

            </div>

            <Link
              to="/shop"
              className="group flex items-center gap-3 text-[10px] uppercase tracking-[0.3em] text-white/60 hover:text-white"
            >
              View all products

              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-2" />
            </Link>

          </div>

          {loading ? (

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">

              {[...Array(4)].map((_, index) => (

                <div key={index}>

                  <div className="aspect-[4/5] bg-white/[0.03] animate-pulse" />

                  <div className="mt-4 h-3 w-2/3 bg-white/[0.04] animate-pulse" />

                  <div className="mt-3 h-3 w-1/3 bg-white/[0.04] animate-pulse" />

                </div>

              ))}

            </div>

          ) : (

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 md:gap-5">

              {featuredProducts.slice(0, 4).map((product, index) => (

                <div
                  key={product._id}
                  className={`group relative ${
                    index % 2 === 1
                      ? 'translate-y-3 md:translate-y-[35px]'
                      : ''
                  }`}
                >

                  <ProductCard
                    product={product}
                    onQuickView={(p) => setSelectedProduct(p)}
                  />

                </div>

              ))}

            </div>

          )}

        </div>
      </section>


      {/* =========================================================
          5. CINEMATIC MESSAGE
      ========================================================== */}
      <section className="relative min-h-[45vh] py-14 md:py-0 md:min-h-[75vh] flex items-center overflow-hidden">

        <img
          src="https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=1200&auto=format&fit=crop&q=75&fm=webp"
          alt="Watch detail"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />

        <div className="absolute inset-0 bg-black/65" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 w-full">

          <p className="text-crimson text-[10px] uppercase tracking-[0.45em] mb-4 md:mb-8">
            Every second matters
          </p>

          <h2 className="font-playfair text-5xl sm:text-7xl md:text-9xl leading-[0.82] tracking-[-0.06em]">
            MAKE
            <br />
            <span className="italic text-white/70">
              IT COUNT.
            </span>
          </h2>

          <Link
            to="/watches"
            className="inline-flex items-center gap-4 mt-7 md:mt-12 text-[10px] uppercase tracking-[0.35em] group"
          >
            Find your watch

            <span className="w-10 h-10 rounded-full border border-white/30 flex items-center justify-center group-hover:bg-crimson group-hover:border-crimson transition-all duration-500">
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </span>

          </Link>

        </div>

      </section>


      {/* =========================================================
          6. TRUST
      ========================================================== */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 md:px-10 py-12 md:py-28">

        <div className="grid grid-cols-3 gap-2.5 sm:gap-4 md:gap-16">

          <div className="group border border-white/10 md:border-0 bg-white/[0.02] md:bg-transparent p-3 sm:p-4 md:p-0 active:scale-95 md:active:scale-100 active:border-crimson/50 transition-all duration-300">

            <ShieldCheck className="w-4 h-4 md:w-6 md:h-6 text-crimson mb-2.5 md:mb-7" />

            <h3 className="font-playfair text-xs sm:text-sm md:text-xl mb-1.5 md:mb-3 leading-snug">
              Quality First
            </h3>

            <p className="text-white/45 md:text-white/40 text-[10px] leading-4 md:text-xs md:leading-6 max-w-xs">
              Every piece is selected with attention to design,
              finishing and everyday wearability.
            </p>

          </div>

          <div className="group border border-white/10 md:border-0 bg-white/[0.02] md:bg-transparent p-3 sm:p-4 md:p-0 active:scale-95 md:active:scale-100 active:border-crimson/50 transition-all duration-300">

            <Truck className="w-4 h-4 md:w-6 md:h-6 text-crimson mb-2.5 md:mb-7" />

            <h3 className="font-playfair text-xs sm:text-sm md:text-xl mb-1.5 md:mb-3 leading-snug">
              Delivered With Care
            </h3>

            <p className="text-white/45 md:text-white/40 text-[10px] leading-4 md:text-xs md:leading-6 max-w-xs">
              Carefully packed orders delivered directly to your door.
            </p>

          </div>

          <div className="group border border-white/10 md:border-0 bg-white/[0.02] md:bg-transparent p-3 sm:p-4 md:p-0 active:scale-95 md:active:scale-100 active:border-crimson/50 transition-all duration-300">

            <RefreshCw className="w-4 h-4 md:w-6 md:h-6 text-crimson mb-2.5 md:mb-7" />

            <h3 className="font-playfair text-xs sm:text-sm md:text-xl mb-1.5 md:mb-3 leading-snug">
              Customer First
            </h3>

            <p className="text-white/45 md:text-white/40 text-[10px] leading-4 md:text-xs md:leading-6 max-w-xs">
              Straightforward support and a shopping experience
              designed around you.
            </p>

          </div>

        </div>

      </section>


      {/* =========================================================
          7. FINAL CTA
      ========================================================== */}
      <section className="border-t border-white/5 py-14 md:py-44 px-6 text-center">

        <p className="text-crimson text-[10px] uppercase tracking-[0.5em] mb-4 md:mb-7">
          Crown $ Cuff
        </p>

        <h2 className="font-playfair text-5xl sm:text-7xl md:text-9xl tracking-[-0.06em] leading-none">
          YOUR TIME.
          <br />
          <span className="italic text-white/30">
            YOUR CROWN.
          </span>
        </h2>

        <Link
          to="/watches"
          className="inline-flex items-center gap-4 mt-7 md:mt-12 bg-white text-black px-8 py-4 text-[10px] uppercase tracking-[0.3em] font-semibold hover:bg-crimson hover:text-white transition-colors duration-500"
        >
          Shop Watches

          <ArrowRight className="w-4 h-4" />

        </Link>

      </section>


      {/* =========================================================
          QUICK VIEW
      ========================================================== */}
      {selectedProduct && (
        <QuickViewModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}

    </div>
  );
};

export default Home;