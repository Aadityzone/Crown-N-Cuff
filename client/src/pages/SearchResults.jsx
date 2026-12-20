import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, ArrowRight, Sparkles, SlidersHorizontal } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';

const SearchResults = () => {
  const [searchParams] = useSearchParams();

  const query = searchParams.get('q') || '';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    const fetchResults = async () => {
      if (!query.trim()) {
        setProducts([]);
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const { data } = await api.get('/api/products', {
          params: {
            search: query,
            limit: 50
          }
        });

        setProducts(data.products || []);
      } catch (err) {
        console.error('Search error:', err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [query]);

  return (
    <main className="min-h-screen bg-black text-white">

      {/* =====================================================
          HERO
      ====================================================== */}

      <section className="relative overflow-hidden border-b border-white/10">

        <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
          <span className="font-playfair text-[20vw] leading-none text-white/[0.025] whitespace-nowrap select-none">
            SEARCH
          </span>
        </div>

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-24 pb-16 md:pt-32 md:pb-20">

          <p className="text-crimson text-xs uppercase tracking-[0.3em] mb-5">
            Crown $ Cuff
          </p>

          <div className="flex items-start gap-4">

            <Search className="w-7 h-7 md:w-9 md:h-9 text-white/20 mt-2 flex-shrink-0" />

            <div>

              <h1 className="font-playfair text-4xl md:text-6xl lg:text-7xl leading-none">
                Search
                <span className="italic text-white/30">
                  {' '}results.
                </span>
              </h1>

              {query && (
                <div className="mt-7">

                  <p className="text-[10px] uppercase tracking-widest text-white/30">
                    Showing results for
                  </p>

                  <p className="font-playfair text-2xl md:text-3xl mt-2">
                    "{query}"
                  </p>

                </div>
              )}

            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          RESULTS
      ====================================================== */}

      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-14 md:py-20">

        {/* RESULT HEADER */}

        {query && !loading && products.length > 0 && (

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-10">

            <div>

              <p className="text-xs text-white/40">
                <span className="text-white">
                  {products.length}
                </span>{' '}
                {products.length === 1 ? 'piece' : 'pieces'} found
              </p>

            </div>

            <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-white/25">

              <SlidersHorizontal className="w-3.5 h-3.5" />

              Curated Collection

            </div>

          </div>

        )}


        {/* =================================================
            LOADING
        ================================================== */}

        {loading && (

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-10">

            {[...Array(8)].map((_, index) => (

              <div
                key={index}
                className="group"
              >

                <div className="aspect-square bg-[#080808] border border-white/5 overflow-hidden">

                  <div className="w-full h-full bg-white/[0.03] animate-pulse" />

                </div>

                <div className="mt-5 space-y-3">

                  <div className="h-2.5 bg-white/5 animate-pulse w-1/3" />

                  <div className="h-4 bg-white/5 animate-pulse w-3/4" />

                  <div className="h-3 bg-white/5 animate-pulse w-1/3" />

                </div>

              </div>

            ))}

          </div>

        )}


        {/* =================================================
            EMPTY SEARCH
        ================================================== */}

        {!loading && !query.trim() && (

          <div className="min-h-[400px] border border-white/10 bg-[#080808] flex items-center justify-center text-center px-6">

            <div>

              <div className="w-16 h-16 border border-white/10 flex items-center justify-center mx-auto mb-7">

                <Search className="w-6 h-6 text-crimson" />

              </div>

              <p className="text-crimson text-[10px] uppercase tracking-[0.3em] mb-4">
                Explore
              </p>

              <h2 className="font-playfair text-3xl md:text-4xl">
                What are you looking for?
              </h2>

              <p className="text-sm text-white/30 max-w-md mx-auto mt-4 leading-7">
                Search our collection for watches,
                sunglasses, fragrances and more.
              </p>

              <Link
                to="/shop"
                className="inline-flex items-center gap-3 mt-8 bg-crimson px-7 py-4 text-xs uppercase tracking-widest font-semibold hover:bg-white hover:text-black transition-colors"
              >
                Explore Collection
                <ArrowRight className="w-4 h-4" />
              </Link>

            </div>

          </div>

        )}


        {/* =================================================
            NO RESULTS
        ================================================== */}

        {!loading &&
          query.trim() &&
          products.length === 0 && (

            <div className="min-h-[400px] border border-white/10 bg-[#080808] flex items-center justify-center text-center px-6">

              <div>

                <Sparkles className="w-8 h-8 text-white/10 mx-auto mb-7" />

                <p className="text-crimson text-[10px] uppercase tracking-[0.3em] mb-4">
                  Nothing Found
                </p>

                <h2 className="font-playfair text-3xl md:text-4xl">
                  No matching pieces.
                </h2>

                <p className="text-sm text-white/30 max-w-md mx-auto mt-4 leading-7">
                  We couldn't find anything matching
                  "{query}". Try another search such as
                  "chronograph", "aviator", or "oud".
                </p>

                <Link
                  to="/shop"
                  className="inline-flex items-center gap-3 mt-8 border border-white/20 px-7 py-4 text-xs uppercase tracking-widest hover:border-white transition-colors"
                >
                  View All Pieces
                  <ArrowRight className="w-4 h-4" />
                </Link>

              </div>

            </div>

          )}


        {/* =================================================
            PRODUCTS
        ================================================== */}

        {!loading && products.length > 0 && (

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-12">

            {products.map((product) => (

              <div
                key={product._id}
                className="group"
              >

                <ProductCard
                  product={product}
                  onQuickView={(selected) =>
                    setSelectedProduct(selected)
                  }
                />

              </div>

            ))}

          </div>

        )}

      </section>


      {/* =====================================================
          BOTTOM BRAND STRIP
      ====================================================== */}

      {!loading && products.length > 0 && (

        <section className="border-t border-white/10">

          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-14">

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-7">

              <div>

                <p className="text-crimson text-[10px] uppercase tracking-[0.3em] mb-3">
                  Crown $ Cuff
                </p>

                <h3 className="font-playfair text-2xl md:text-3xl">
                  Didn't find what you wanted?
                </h3>

              </div>

              <Link
                to="/shop"
                className="group inline-flex items-center gap-3 bg-white text-black px-7 py-4 text-xs uppercase tracking-widest font-semibold hover:bg-crimson hover:text-white transition-colors"
              >
                Browse Collection

                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />

              </Link>

            </div>

          </div>

        </section>

      )}


      {/* =====================================================
          QUICK VIEW
      ====================================================== */}

      {selectedProduct && (

        <QuickViewModal
          product={selectedProduct}
          onClose={() =>
            setSelectedProduct(null)
          }
        />

      )}

    </main>
  );
};

export default SearchResults;