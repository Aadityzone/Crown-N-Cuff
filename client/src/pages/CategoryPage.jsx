import React, { useState, useEffect } from 'react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';
import {
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  X,
  RotateCcw,
  ArrowDown,
  Sparkles
} from 'lucide-react';

const CategoryPage = ({ category }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Filters
  const [brand, setBrand] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [rating, setRating] = useState('');
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState('featured');

  // UI
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  /* =========================================================
      FETCH PRODUCTS
  ========================================================== */

  const fetchProducts = async () => {
    setLoading(true);

    try {
      const params = {
        category,
        page,
        limit: 12,
        sort
      };

      if (brand) params.brand = brand;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;
      if (rating) params.rating = rating;
      if (inStock) params.inStock = true;

      const { data } = await api.get('/api/products', { params });

      setProducts(data.products || []);
      setTotalPages(data.pages || 1);
      setTotalCount(data.total || 0);
    } catch (error) {
      console.error(`Error loading ${category}:`, error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
    handleResetFilters();
  }, [category]);

  useEffect(() => {
    fetchProducts();
  }, [
    category,
    brand,
    minPrice,
    maxPrice,
    rating,
    inStock,
    sort,
    page
  ]);

  const handleResetFilters = () => {
    setBrand('');
    setMinPrice('');
    setMaxPrice('');
    setRating('');
    setInStock(false);
    setSort('featured');
    setPage(1);
  };

  /* =========================================================
      CATEGORY HERO
  ========================================================== */

  const getBannerDetails = () => {
    switch (category) {
      case 'watches':
        return {
          title: 'Luxury Timepieces',
          smallTitle: 'Time / Precision / Presence',
          subtitle:
            'Precision engineering and premium designs for every moment.',
          img: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=1400&auto=format&fit=crop&q=75&fm=webp'
        };

      case 'sunglasses':
        return {
          title: 'Premium Eyewear',
          smallTitle: 'Vision / Attitude / Style',
          subtitle:
            'Bold silhouettes designed to make an impression.',
          img: '/sunglasses-hero.jpg'
        };

      case 'perfumes':
        return {
          title: 'Signature Fragrances',
          smallTitle: 'Scent / Memory / Identity',
          subtitle:
            'Distinctive fragrances leaving unforgettable impressions.',
          img: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=1400&auto=format&fit=crop&q=75&fm=webp'
        };

      default:
        return {
          title: 'Premium Collection',
          smallTitle: 'Crown $ Cuff',
          subtitle:
            'Discover the collection curated for those who stand apart.',
          img: 'https://images.unsplash.com/photo-1619134778706-7015533a6150?w=1400&auto=format&fit=crop&q=75&fm=webp'
        };
    }
  };

  const banner = getBannerDetails();

  const categoryName =
    category === 'watches'
      ? 'Watches'
      : category === 'sunglasses'
        ? 'Sunglasses'
        : category === 'perfumes'
          ? 'Perfumes'
          : 'Collection';

  return (
    <div className="bg-black text-white min-h-screen overflow-hidden">

      {/* =====================================================
          CINEMATIC HERO
      ====================================================== */}

      <section className="
        relative
        min-h-[34svh]
        md:min-h-[78vh]
        flex
        items-end
        overflow-hidden
        select-none
      ">

        <img
          src={banner.img}
          alt={banner.title}
          className="
            absolute
            inset-0
            w-full
            h-full
            object-cover
            scale-105
            opacity-55
            transition-transform
            duration-[2s]
          "
        />

        <div className="
          absolute
          inset-0
          bg-black/35
        " />

        <div className="
          absolute
          inset-0
          bg-gradient-to-t
          from-black
          via-black/20
          to-black/50
        " />

        {/* Giant background word */}

        <div className="
          absolute
          inset-0
          flex
          items-center
          justify-center
          pointer-events-none
        ">
          <span className="
            text-[25vw]
            font-bold
            tracking-[-0.12em]
            text-white/[0.035]
            leading-none
            uppercase
          ">
            {categoryName}
          </span>
        </div>


        {/* Hero content */}

        <div className="
          relative
          z-10
          w-full
          max-w-[1600px]
          mx-auto
          px-4
          sm:px-10
          lg:px-16
          pt-8
          pb-6
          md:pt-0
          md:pb-24
        ">

          <p className="
            text-crimson
            text-[8px]
            md:text-[9px]
            uppercase
            tracking-[0.35em]
            md:tracking-[0.55em]
            mb-2.5
            md:mb-6
          ">
            Crown $ Cuff — {banner.smallTitle}
          </p>


          <h1 className="
            font-playfair
            text-4xl
            sm:text-6xl
            md:text-[8rem]
            lg:text-[9.5rem]
            leading-[0.88]
            md:leading-[0.78]
            tracking-[-0.04em]
            md:tracking-[-0.07em]
            max-w-5xl
          ">
            {banner.title.split(' ').map((word, index) => (
              <React.Fragment key={word}>
                {index > 0 && ' '}
                <span className={index % 2 === 1 ? 'italic text-white/55' : ''}>
                  {word}
                </span>
              </React.Fragment>
            ))}
          </h1>


          <div className="
            flex
            flex-col
            sm:flex-row
            sm:items-end
            justify-between
            gap-3
            md:gap-8
            mt-3
            md:mt-10
          ">

            <p className="
              max-w-md
              text-xs
              md:text-sm
              leading-5
              md:leading-7
              text-white/55
              md:text-white/50
            ">
              {banner.subtitle}
            </p>


            <div className="
              hidden
              md:flex
              items-center
              gap-3
              text-white/35
            ">
              <span className="
                text-[8px]
                uppercase
                tracking-[0.4em]
              ">
                Explore
              </span>

              <ArrowDown className="w-4 h-4" />
            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          COLLECTION INTRO
      ====================================================== */}

      <section className="
        max-w-[1600px]
        mx-auto
        px-4
        sm:px-10
        lg:px-16
        pt-6
        md:pt-28
      ">

        <div className="
          flex
          flex-row
          md:items-end
          justify-between
          items-end
          gap-3
          md:gap-8
          border-b
          border-white/[0.08]
          pb-4
          md:pb-8
        ">

          <div>

            <p className="
              text-crimson
              text-[8px]
              md:text-[9px]
              uppercase
              tracking-[0.35em]
              md:tracking-[0.45em]
              mb-1.5
              md:mb-4
            ">
              The Collection
            </p>

            <h2 className="
              font-playfair
              text-2xl
              sm:text-3xl
              md:text-5xl
              tracking-[-0.04em]
            ">
              Curated for
              <span className="italic text-white/30">
                {' '}you.
              </span>
            </h2>

          </div>


          <div className="text-right shrink-0">

            <p className="
              text-[9px]
              uppercase
              tracking-[0.25em]
              md:tracking-[0.3em]
              text-white/40
              md:text-white/30
            ">
              {totalCount} Designs
            </p>

            <p className="
              hidden
              md:block
              text-xs
              text-white/40
              mt-2
            ">
              Discover your next statement piece.
            </p>

          </div>

        </div>

      </section>


      {/* =====================================================
          CONTROLS
      ====================================================== */}

      <div className="
        max-w-[1600px]
        mx-auto
        px-4
        sm:px-10
        lg:px-16
        py-3
        md:py-8
      ">

        <div className="
          flex
          items-center
          justify-between
          gap-5
        ">


          {/* MOBILE FILTER */}

          <button
            onClick={() => setIsMobileFilterOpen(true)}
            className="
              md:hidden
              flex
              items-center
              gap-2
              border
              border-white/15
              px-4
              py-3
              text-[9px]
              uppercase
              tracking-[0.25em]
              hover:border-white/50
              transition-colors
            "
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>


          {/* DESKTOP FILTER LABEL */}

          <div className="
            hidden
            md:flex
            items-center
            gap-3
          ">
            <Sparkles className="
              w-3.5
              h-3.5
              text-crimson
            " />

            <span className="
              text-[9px]
              uppercase
              tracking-[0.35em]
              text-white/40
            ">
              Refine Collection
            </span>
          </div>


          {/* SORT */}

          <div className="
            flex
            items-center
            gap-3
            ml-auto
          ">

            <span className="
              hidden
              sm:inline
              text-[8px]
              uppercase
              tracking-[0.3em]
              text-white/25
            ">
              Sort
            </span>

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="
                bg-[#080808]
                border
                border-white/10
                text-xs
                text-white
                px-4
                py-3
                outline-none
                focus:border-crimson
                transition-colors
              "
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">New Arrivals</option>
              <option value="rating">Best Rated</option>
              <option value="popular">Most Popular</option>
            </select>

          </div>

        </div>

      </div>


      {/* =====================================================
          PRODUCTS
      ====================================================== */}

      <main className="
        max-w-[1600px]
        mx-auto
        px-6
        sm:px-10
        lg:px-16
        pb-28
      ">

        <div className="flex gap-10 items-start">


          {/* ===================================================
              DESKTOP FILTER PANEL
          ==================================================== */}

          <aside className="
            hidden
            md:block
            w-60
            flex-shrink-0
            sticky
            top-28
          ">

            <div className="
              bg-[#080808]
              border
              border-white/[0.08]
              p-6
            ">

              <div className="
                flex
                items-center
                justify-between
                pb-5
                border-b
                border-white/10
              ">

                <h3 className="
                  font-playfair
                  text-lg
                ">
                  Filters
                </h3>

                <button
                  onClick={handleResetFilters}
                  className="
                    text-[8px]
                    uppercase
                    tracking-[0.2em]
                    text-white/30
                    hover:text-crimson
                    flex
                    items-center
                    gap-1.5
                    transition-colors
                  "
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>

              </div>


              {/* BRAND */}

              <div className="py-6 border-b border-white/[0.06]">

                <h4 className="
                  text-[8px]
                  uppercase
                  tracking-[0.3em]
                  text-white/35
                  mb-4
                ">
                  Brand
                </h4>

                <input
                  type="text"
                  placeholder="Search brand"
                  value={brand}
                  onChange={(e) => {
                    setBrand(e.target.value);
                    setPage(1);
                  }}
                  className="
                    w-full
                    bg-white/[0.03]
                    border
                    border-white/10
                    px-3
                    py-3
                    text-xs
                    text-white
                    placeholder-white/20
                    outline-none
                    focus:border-crimson
                    transition-colors
                  "
                />

              </div>


              {/* PRICE */}

              <div className="py-6 border-b border-white/[0.06]">

                <h4 className="
                  text-[8px]
                  uppercase
                  tracking-[0.3em]
                  text-white/35
                  mb-4
                ">
                  Price Range
                </h4>

                <div className="flex items-center gap-2">

                  <input
                    type="number"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => {
                      setMinPrice(e.target.value);
                      setPage(1);
                    }}
                    className="
                      w-full
                      bg-white/[0.03]
                      border
                      border-white/10
                      px-3
                      py-3
                      text-xs
                      text-white
                      outline-none
                      focus:border-crimson
                    "
                  />

                  <span className="text-white/20">
                    —
                  </span>

                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => {
                      setMaxPrice(e.target.value);
                      setPage(1);
                    }}
                    className="
                      w-full
                      bg-white/[0.03]
                      border
                      border-white/10
                      px-3
                      py-3
                      text-xs
                      text-white
                      outline-none
                      focus:border-crimson
                    "
                  />

                </div>

              </div>


              {/* RATING */}

              <div className="py-6 border-b border-white/[0.06]">

                <h4 className="
                  text-[8px]
                  uppercase
                  tracking-[0.3em]
                  text-white/35
                  mb-4
                ">
                  Minimum Rating
                </h4>

                <div className="space-y-3">

                  {[4.5, 4, 3].map((star) => (

                    <label
                      key={star}
                      className="
                        flex
                        items-center
                        gap-3
                        text-xs
                        text-white/45
                        hover:text-white
                        cursor-pointer
                      "
                    >

                      <input
                        type="radio"
                        name="desktop-rating"
                        checked={parseFloat(rating) === star}
                        onChange={() => {
                          setRating(star.toString());
                          setPage(1);
                        }}
                        className="accent-crimson"
                      />

                      <span>
                        {star}+ Stars
                      </span>

                    </label>

                  ))}

                </div>

              </div>


              {/* STOCK */}

              <div className="pt-6">

                <label className="
                  flex
                  items-center
                  gap-3
                  text-xs
                  text-white/45
                  hover:text-white
                  cursor-pointer
                ">

                  <input
                    type="checkbox"
                    checked={inStock}
                    onChange={(e) => {
                      setInStock(e.target.checked);
                      setPage(1);
                    }}
                    className="accent-crimson"
                  />

                  <span>
                    In Stock Only
                  </span>

                </label>

              </div>

            </div>

          </aside>


          {/* ===================================================
              PRODUCT GRID
          ==================================================== */}

          <div className="flex-1 min-w-0">

            {loading ? (

              <div className="
                grid
                grid-cols-2
                lg:grid-cols-3
                gap-x-4
                sm:gap-x-6
                gap-y-10
              ">

                {[...Array(6)].map((_, index) => (

                  <div key={index}>

                    <div className="
                      aspect-[4/5]
                      bg-white/[0.04]
                      animate-pulse
                    " />

                    <div className="
                      mt-4
                      h-3
                      bg-white/[0.04]
                      animate-pulse
                      w-2/3
                    " />

                    <div className="
                      mt-3
                      h-3
                      bg-white/[0.04]
                      animate-pulse
                      w-1/3
                    " />

                  </div>

                ))}

              </div>

            ) : category === 'perfumes' ? (

              <div className="
                min-h-[500px]
                flex
                items-center
                justify-center
                text-center
                border
                border-white/[0.07]
                bg-[#080808]
                px-8
                py-16
                relative
                overflow-hidden
              ">
                <div className="relative z-10 max-w-lg mx-auto">
                  <span className="inline-block px-4 py-1.5 text-[9px] uppercase tracking-[0.4em] bg-crimson/10 border border-crimson/30 text-crimson mb-6 font-semibold">
                    Coming Soon • 2026 Collection
                  </span>

                  <h3 className="font-playfair text-4xl md:text-5xl text-white mb-4">
                    Haute Parfumerie
                    <br />
                    <span className="italic text-white/40">In Development</span>
                  </h3>

                  <p className="text-sm text-white/50 leading-relaxed mb-8">
                    Crown & Cuff is curating an extraordinary olfactory collection. Rare essences, bespoke flacons, and captivating signatures are currently being formulated.
                  </p>

                  <div className="inline-flex items-center gap-3 border border-white/10 px-6 py-3 text-[10px] uppercase tracking-widest text-white/60">
                    <span className="w-2 h-2 rounded-full bg-crimson animate-pulse" />
                    Exclusive Launch Announcements Soon
                  </div>
                </div>
              </div>

            ) : products.length === 0 ? (

              <div className="
                min-h-[450px]
                flex
                items-center
                justify-center
                text-center
                border
                border-white/[0.07]
                bg-[#080808]
                px-8
              ">

                <div>

                  <p className="
                    text-crimson
                    text-[8px]
                    uppercase
                    tracking-[0.4em]
                    mb-5
                  ">
                    Nothing found
                  </p>

                  <h3 className="
                    font-playfair
                    text-3xl
                    md:text-4xl
                  ">
                    No items match
                    <br />
                    <span className="italic text-white/30">
                      your selection.
                    </span>
                  </h3>

                  <p className="
                    text-xs
                    text-white/35
                    max-w-sm
                    mx-auto
                    mt-5
                    leading-6
                  ">
                    Try changing your filters or reset the
                    collection to discover everything available.
                  </p>

                  <button
                    onClick={handleResetFilters}
                    className="
                      mt-8
                      bg-crimson
                      hover:bg-white
                      hover:text-black
                      text-white
                      px-7
                      py-3.5
                      text-[9px]
                      uppercase
                      tracking-[0.3em]
                      font-semibold
                      transition-colors
                      duration-500
                    "
                  >
                    Reset Filters
                  </button>

                </div>

              </div>

            ) : (

              <>

                {/* RESULT COUNT */}

                <div className="
                  flex
                  items-center
                  justify-between
                  mb-7
                ">

                  <p className="
                    text-[8px]
                    uppercase
                    tracking-[0.3em]
                    text-white/25
                  ">
                    Showing {products.length} of {totalCount}
                  </p>

                  <p className="
                    hidden
                    sm:block
                    text-[8px]
                    uppercase
                    tracking-[0.3em]
                    text-white/20
                  ">
                    Page {page} / {totalPages}
                  </p>

                </div>


                {/* PRODUCT GRID */}

                <div className="
                  grid
                  grid-cols-2
                  lg:grid-cols-3
                  gap-x-4
                  sm:gap-x-6
                  gap-y-12
                ">

                  {products.map((product) => (

                    <div
                      key={product._id}
                      className="
                        group
                        relative
                      "
                    >

                      <ProductCard
                        product={product}
                        onQuickView={(p) => setSelectedProduct(p)}
                      />

                    </div>

                  ))}

                </div>


                {/* PAGINATION */}

                {totalPages > 1 && (

                  <div className="
                    flex
                    items-center
                    justify-center
                    gap-2
                    mt-20
                    pt-8
                    border-t
                    border-white/[0.07]
                  ">

                    <button
                      onClick={() =>
                        setPage(Math.max(1, page - 1))
                      }
                      disabled={page === 1}
                      className="
                        w-10
                        h-10
                        border
                        border-white/10
                        flex
                        items-center
                        justify-center
                        text-white/40
                        hover:text-white
                        hover:border-white/40
                        disabled:opacity-20
                        transition-colors
                      "
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>


                    {[...Array(totalPages)].map((_, index) => {

                      const pageNum = index + 1;
                      const isActive = pageNum === page;

                      return (

                        <button
                          key={pageNum}
                          onClick={() => setPage(pageNum)}
                          className={`
                            w-10
                            h-10
                            border
                            text-[10px]
                            font-semibold
                            flex
                            items-center
                            justify-center
                            transition-all
                            ${isActive
                              ? 'bg-crimson border-crimson text-white'
                              : 'border-white/10 text-white/40 hover:border-white/40 hover:text-white'
                            }
                          `}
                        >
                          {pageNum}
                        </button>

                      );

                    })}


                    <button
                      onClick={() =>
                        setPage(Math.min(totalPages, page + 1))
                      }
                      disabled={page === totalPages}
                      className="
                        w-10
                        h-10
                        border
                        border-white/10
                        flex
                        items-center
                        justify-center
                        text-white/40
                        hover:text-white
                        hover:border-white/40
                        disabled:opacity-20
                        transition-colors
                      "
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>

                  </div>

                )}

              </>

            )}

          </div>

        </div>

      </main>


      {/* =====================================================
          MOBILE FILTER DRAWER
      ====================================================== */}

      {isMobileFilterOpen && (

        <div className="
          fixed
          inset-0
          z-50
          bg-black/95
          md:hidden
          overflow-y-auto
        ">

          <div className="min-h-full p-6">

            <div className="
              flex
              items-center
              justify-between
              pb-6
              border-b
              border-white/10
            ">

              <div>

                <p className="
                  text-crimson
                  text-[8px]
                  uppercase
                  tracking-[0.4em]
                  mb-2
                ">
                  Refine
                </p>

                <h3 className="
                  font-playfair
                  text-2xl
                ">
                  Filters
                </h3>

              </div>


              <div className="flex items-center gap-5">

                <button
                  onClick={handleResetFilters}
                  className="
                    text-[8px]
                    uppercase
                    tracking-[0.25em]
                    text-white/35
                    hover:text-crimson
                  "
                >
                  Reset
                </button>

                <button
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="text-white/40 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>

              </div>

            </div>


            <div className="space-y-10 py-8">

              {/* BRAND */}

              <div>

                <h4 className="
                  text-[8px]
                  uppercase
                  tracking-[0.3em]
                  text-white/35
                  mb-4
                ">
                  Brand
                </h4>

                <input
                  type="text"
                  placeholder="Search brand"
                  value={brand}
                  onChange={(e) => {
                    setBrand(e.target.value);
                    setPage(1);
                  }}
                  className="
                    w-full
                    bg-white/[0.03]
                    border
                    border-white/10
                    px-4
                    py-4
                    text-sm
                    text-white
                    outline-none
                    focus:border-crimson
                  "
                />

              </div>


              {/* PRICE */}

              <div>

                <h4 className="
                  text-[8px]
                  uppercase
                  tracking-[0.3em]
                  text-white/35
                  mb-4
                ">
                  Price Range
                </h4>

                <div className="flex items-center gap-3">

                  <input
                    type="number"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => {
                      setMinPrice(e.target.value);
                      setPage(1);
                    }}
                    className="
                      w-full
                      bg-white/[0.03]
                      border
                      border-white/10
                      px-4
                      py-4
                      text-sm
                      text-white
                      outline-none
                      focus:border-crimson
                    "
                  />

                  <span className="text-white/20">
                    —
                  </span>

                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => {
                      setMaxPrice(e.target.value);
                      setPage(1);
                    }}
                    className="
                      w-full
                      bg-white/[0.03]
                      border
                      border-white/10
                      px-4
                      py-4
                      text-sm
                      text-white
                      outline-none
                      focus:border-crimson
                    "
                  />

                </div>

              </div>


              {/* RATING */}

              <div>

                <h4 className="
                  text-[8px]
                  uppercase
                  tracking-[0.3em]
                  text-white/35
                  mb-4
                ">
                  Minimum Rating
                </h4>

                <div className="space-y-4">

                  {[4.5, 4, 3].map((star) => (

                    <label
                      key={star}
                      className="
                        flex
                        items-center
                        gap-3
                        text-sm
                        text-white/50
                      "
                    >

                      <input
                        type="radio"
                        name="mobile-rating"
                        checked={parseFloat(rating) === star}
                        onChange={() => {
                          setRating(star.toString());
                          setPage(1);
                        }}
                        className="scale-125 accent-crimson"
                      />

                      {star}+ Stars

                    </label>

                  ))}

                </div>

              </div>


              {/* STOCK */}

              <label className="
                flex
                items-center
                gap-3
                text-sm
                text-white/50
              ">

                <input
                  type="checkbox"
                  checked={inStock}
                  onChange={(e) => {
                    setInStock(e.target.checked);
                    setPage(1);
                  }}
                  className="scale-125 accent-crimson"
                />

                In Stock Only

              </label>

            </div>


            <button
              onClick={() => setIsMobileFilterOpen(false)}
              className="
                w-full
                bg-crimson
                hover:bg-white
                hover:text-black
                text-white
                py-4
                text-[9px]
                uppercase
                tracking-[0.3em]
                font-semibold
                transition-colors
              "
            >
              Apply Filters
            </button>

          </div>

        </div>

      )}


      {/* QUICK VIEW */}

      {selectedProduct && (
        <QuickViewModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}

    </div>
  );
};

export default CategoryPage;