import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowDown, ArrowUpRight } from 'lucide-react';

const AboutUs = () => {
  return (
    <div className="bg-black text-white overflow-hidden">

      {/* =========================================================
          HERO
      ========================================================== */}

      <section className="relative min-h-[90vh] flex items-end overflow-hidden">

        <img
          src="https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=2200&auto=format&fit=crop&q=90"
          alt="Crown $ Cuff watch"
          className="
            absolute
            inset-0
            w-full
            h-full
            object-cover
            scale-105
            opacity-55
          "
        />

        <div className="absolute inset-0 bg-black/50" />

        <div className="
          absolute
          inset-0
          bg-gradient-to-t
          from-black
          via-black/20
          to-black/40
        " />

        {/* Background text */}

        <div className="
          absolute
          inset-0
          flex
          items-center
          justify-center
          pointer-events-none
          select-none
        ">
          <span className="
            text-[25vw]
            font-bold
            tracking-[-0.1em]
            text-white/[0.035]
            leading-none
          ">
            STORY
          </span>
        </div>


        <div className="
          relative
          z-10
          w-full
          max-w-[1600px]
          mx-auto
          px-6
          sm:px-10
          lg:px-16
          pb-20
          md:pb-28
        ">

          <p className="
            text-crimson
            text-[10px]
            uppercase
            tracking-[0.5em]
            mb-7
          ">
            Crown $ Cuff
          </p>

          <h1 className="
            font-playfair
            text-7xl
            sm:text-8xl
            md:text-[10rem]
            leading-[0.78]
            tracking-[-0.06em]
          ">
            OUR
            <br />
            <span className="italic text-white/65">
              STORY.
            </span>
          </h1>

          <p className="
            mt-8
            max-w-lg
            text-sm
            md:text-base
            leading-7
            text-white/55
          ">
            Accessories are more than objects.
            They become part of the person wearing them.
          </p>

        </div>


        {/* Scroll */}

        <div className="
          absolute
          bottom-8
          right-8
          md:right-12
          flex
          items-center
          gap-3
          text-white/35
        ">

          <span className="
            text-[8px]
            uppercase
            tracking-[0.4em]
          ">
            Scroll
          </span>

          <ArrowDown className="w-4 h-4" />

        </div>

      </section>


      {/* =========================================================
          INTRODUCTION
      ========================================================== */}

      <section className="
        max-w-6xl
        mx-auto
        px-6
        py-32
        md:py-44
      ">

        <div className="
          grid
          grid-cols-1
          md:grid-cols-[0.7fr_1.3fr]
          gap-12
          md:gap-24
        ">

          <div>

            <p className="
              text-crimson
              text-[9px]
              uppercase
              tracking-[0.45em]
            ">
              01 — Philosophy
            </p>

          </div>


          <div>

            <h2 className="
              font-playfair
              text-4xl
              sm:text-5xl
              md:text-7xl
              leading-[0.95]
              tracking-[-0.04em]
            ">
              The Crown
              <br />
              <span className="italic text-white/35">
                Philosophy
              </span>
            </h2>

            <div className="
              w-16
              h-px
              bg-crimson
              my-9
            " />

            <p className="
              text-white/55
              text-sm
              md:text-base
              leading-8
              mb-6
            ">
              Founded on the belief that accessories are not merely
              decorative, but an extension of one's identity,
              Crown $ Cuff was established to curate the finest
              elements of fashion for those who walk their own path.
            </p>

            <p className="
              text-white/55
              text-sm
              md:text-base
              leading-8
            ">
              Every watch mechanism, sunglasses acetate rim,
              and perfume scent note represents careful selection
              and dedication to the standards we want Crown $ Cuff
              to represent.
            </p>

          </div>

        </div>

      </section>


      {/* =========================================================
          CINEMATIC IMAGE
      ========================================================== */}

      <section className="
        relative
        h-[70vh]
        min-h-[500px]
        overflow-hidden
      ">

        <img
          src="https://images.unsplash.com/photo-1619134778706-7015533a6150?w=2200&auto=format&fit=crop&q=90"
          alt="Luxury timepiece"
          className="
            absolute
            inset-0
            w-full
            h-full
            object-cover
            grayscale
            opacity-70
            hover:grayscale-0
            hover:scale-105
            transition-all
            duration-[1.5s]
          "
        />

        <div className="absolute inset-0 bg-black/35" />

        <div className="
          relative
          z-10
          h-full
          max-w-[1600px]
          mx-auto
          px-6
          sm:px-10
          lg:px-16
          flex
          items-end
          pb-12
          md:pb-16
        ">

          <div className="flex items-end justify-between w-full">

            <p className="
              text-[9px]
              uppercase
              tracking-[0.4em]
              text-white/50
            ">
              Precision / Presence / Time
            </p>

            <span className="
              hidden
              md:block
              text-[9px]
              uppercase
              tracking-[0.4em]
              text-white/40
            ">
              Crown $ Cuff
            </span>

          </div>

        </div>

      </section>


      {/* =========================================================
          MATERIALS
      ========================================================== */}

      <section className="
        max-w-[1400px]
        mx-auto
        px-6
        sm:px-10
        lg:px-16
        py-32
        md:py-44
      ">

        <div className="
          grid
          grid-cols-1
          lg:grid-cols-2
          gap-16
          lg:gap-24
          items-center
        ">

          {/* IMAGE */}

          <div className="
            relative
            aspect-[4/5]
            overflow-hidden
            bg-white/[0.03]
          ">

            <img
              src="https://images.unsplash.com/photo-1541643600914-78b084683601?w=1200&auto=format&fit=crop&q=90"
              alt="Signature fragrance"
              className="
                w-full
                h-full
                object-cover
                grayscale
                opacity-75
                hover:grayscale-0
                hover:scale-105
                transition-all
                duration-[1.5s]
              "
            />

            <div className="
              absolute
              top-5
              left-5
              text-[8px]
              uppercase
              tracking-[0.4em]
              text-white/50
            ">
              02 — Materials
            </div>

          </div>


          {/* TEXT */}

          <div>

            <p className="
              text-crimson
              text-[9px]
              uppercase
              tracking-[0.45em]
              mb-7
            ">
              Curated Materials
            </p>

            <h2 className="
              font-playfair
              text-5xl
              md:text-7xl
              leading-[0.9]
              tracking-[-0.05em]
            ">
              Details
              <br />
              <span className="italic text-white/30">
                Matter.
              </span>
            </h2>

            <div className="
              w-16
              h-px
              bg-crimson
              my-9
            " />

            <p className="
              text-white/55
              text-sm
              md:text-base
              leading-8
              mb-6
            ">
              We collaborate with suppliers globally.
              From 316L stainless steel and carefully finished
              materials to distinctive fragrance compositions,
              our collection is selected with attention to detail.
            </p>

            <p className="
              text-white/55
              text-sm
              md:text-base
              leading-8
            ">
              Wear your crown.
              Define your style.
              Choose statement pieces that become part of your
              everyday story.
            </p>

          </div>

        </div>

      </section>


      {/* =========================================================
          BRAND STATEMENT
      ========================================================== */}

      <section className="
        relative
        border-y
        border-white/[0.07]
        bg-[#050505]
        py-32
        md:py-48
        overflow-hidden
      ">

        <div className="
          absolute
          inset-0
          flex
          items-center
          justify-center
          pointer-events-none
          select-none
        ">

          <span className="
            text-[30vw]
            font-bold
            tracking-[-0.1em]
            text-white/[0.025]
          ">
            CC
          </span>

        </div>


        <div className="
          relative
          max-w-5xl
          mx-auto
          px-6
          text-center
        ">

          <p className="
            text-crimson
            text-[9px]
            uppercase
            tracking-[0.5em]
            mb-8
          ">
            The Crown $ Cuff Standard
          </p>

          <h2 className="
            font-playfair
            text-5xl
            sm:text-6xl
            md:text-8xl
            leading-[0.9]
            tracking-[-0.06em]
          ">
            Wear your crown.
            <br />
            <span className="italic text-white/30">
              Define your style.
            </span>
          </h2>

        </div>

      </section>


      {/* =========================================================
          FINAL CTA
      ========================================================== */}

      <section className="
        max-w-6xl
        mx-auto
        px-6
        py-32
        md:py-44
        text-center
      ">

        <p className="
          text-crimson
          text-[9px]
          uppercase
          tracking-[0.5em]
          mb-7
        ">
          Discover the collection
        </p>

        <h2 className="
          font-playfair
          text-5xl
          sm:text-7xl
          md:text-8xl
          tracking-[-0.06em]
          leading-none
        ">
          Find something
          <br />
          <span className="italic text-white/30">
            worth wearing.
          </span>
        </h2>

        <Link
          to="/watches"
          className="
            group
            inline-flex
            items-center
            gap-4
            mt-12
            bg-white
            text-black
            px-8
            py-4
            text-[10px]
            uppercase
            tracking-[0.3em]
            font-semibold
            hover:bg-crimson
            hover:text-white
            transition-colors
            duration-500
          "
        >
          Explore Watches

          <ArrowRight className="
            w-4
            h-4
            transition-transform
            duration-500
            group-hover:translate-x-2
          " />

        </Link>

      </section>

    </div>
  );
};

export default AboutUs;