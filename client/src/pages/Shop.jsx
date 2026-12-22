import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  SlidersHorizontal,
  X,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Sparkles,
  Package,
  Search
} from 'lucide-react';

import api from '../services/api';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({
    total: 0,
    pages: 1,
    currentPage: 1
  });

  const [loading, setLoading] = useState(true);
  const [mobileFilters, setMobileFilters] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    brand: searchParams.get('brand') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    minRating: searchParams.get('minRating') || '',
    inStock: searchParams.get('inStock') || '',
    sort: searchParams.get('sort') || 'featured',
    page: Number(searchParams.get('page')) || 1
  });

  /* =====================================================
     FETCH FILTER OPTIONS
  ====================================================== */

  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const { data } = await api.get('/api/products', {
          params: {
            limit: 100,
            page: 1
          }
        });

        const allProducts = data.products || [];

        const categorySet = new Set();
        const brandSet = new Set();

        allProducts.forEach((product) => {
          if (product.category) {
            categorySet.add(product.category);
          }

          if (product.brand) {
            brandSet.add(product.brand);
          }
        });

        setCategories([...categorySet].sort());
        setBrands([...brandSet].sort());
      } catch (err) {
        console.error('Filter loading error:', err);
      }
    };

    fetchFilters();
  }, []);

  /* =====================================================
     FETCH PRODUCTS
  ====================================================== */

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);

      try {
        const params = {
          page: filters.page,
          limit: 12,
          sort: filters.sort
        };

        if (filters.search.trim()) {
          params.search = filters.search.trim();
        }

        if (filters.category) {
          params.category = filters.category;
        }

        if (filters.brand) {
          params.brand = filters.brand;
        }

        if (filters.minPrice) {
          params.minPrice = filters.minPrice;
        }

        if (filters.maxPrice) {
          params.maxPrice = filters.maxPrice;
        }

        if (filters.minRating) {
          params.minRating = filters.minRating;
        }

        if (filters.inStock) {
          params.inStock = filters.inStock;
        }

        const { data } = await api.get(
          '/api/products',
          { params }
        );

        setProducts(data.products || []);

        setMeta({
          total: data.total || 0,
          pages: data.pages || 1,
          currentPage:
            data.currentPage ||
            filters.page
        });
      } catch (err) {
        console.error(
          'Products loading error:',
          err
        );

        setProducts([]);

        setMeta({
          total: 0,
          pages: 1,
          currentPage: 1
        });
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [
    filters.search,
    filters.category,
    filters.brand,
    filters.minPrice,
    filters.maxPrice,
    filters.minRating,
    filters.inStock,
    filters.sort,
    filters.page
  ]);

  /* =====================================================
     UPDATE URL
  ====================================================== */

  useEffect(() => {
    const params = {};

    Object.entries(filters).forEach(
      ([key, value]) => {
        if (
          value !== '' &&
          value !== null &&
          value !== undefined &&
          value !== 'featured' &&
          !(key === 'page' && value === 1)
        ) {
          params[key] = value;
        }
      }
    );

    setSearchParams(params, {
      replace: true
    });
  }, [filters, setSearchParams]);

  /* =====================================================
     FILTER UPDATE
  ====================================================== */

  const updateFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: 1
    }));
  };

  /* =====================================================
     RESET
  ====================================================== */

  const resetFilters = () => {
    setFilters({
      search: '',
      category: '',
      brand: '',
      minPrice: '',
      maxPrice: '',
      minRating: '',
      inStock: '',
      sort: 'featured',
      page: 1
    });
  };

  /* =====================================================
     PAGINATION
  ====================================================== */

  const changePage = (page) => {
    if (
      page < 1 ||
      page > meta.pages ||
      page === filters.page
    ) {
      return;
    }

    setFilters((prev) => ({
      ...prev,
      page
    }));

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  /* =====================================================
     ACTIVE FILTER COUNT
  ====================================================== */

  const activeFilterCount = [
    filters.category,
    filters.brand,
    filters.minPrice,
    filters.maxPrice,
    filters.minRating,
    filters.inStock
  ].filter(Boolean).length;

  /* =====================================================
     PAGE NUMBERS
  ====================================================== */

  const pageNumbers = [];

  const startPage = Math.max(
    1,
    filters.page - 2
  );

  const endPage = Math.min(
    meta.pages,
    filters.page + 2
  );

  for (
    let page = startPage;
    page <= endPage;
    page++
  ) {
    pageNumbers.push(page);
  }

  /* =====================================================
     FILTER PANEL
  ====================================================== */

  const FilterPanel = ({ mobile = false }) => (
    <div
      className={`
        ${mobile
          ? 'fixed inset-0 z-[90] bg-black overflow-y-auto'
          : 'bg-[#080808] border border-white/10'
        }
      `}
    >

      {mobile && (
        <div className="sticky top-0 z-10 bg-black/95 backdrop-blur-xl border-b border-white/10 px-6 py-5 flex items-center justify-between">

          <div>
            <p className="text-crimson text-[9px] uppercase tracking-[0.3em]">
              Refine
            </p>

            <h2 className="font-playfair text-2xl mt-1">
              Filters
            </h2>
          </div>

          <button
            type="button"
            onClick={() =>
              setMobileFilters(false)
            }
            className="w-10 h-10 border border-white/10 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>

        </div>
      )}

      <div className="p-6">

        {!mobile && (
          <div className="flex items-center justify-between mb-7">

            <div>
              <p className="text-crimson text-[9px] uppercase tracking-[0.3em]">
                Refine
              </p>

              <h3 className="font-playfair text-xl mt-1">
                Collection
              </h3>
            </div>

            {activeFilterCount > 0 && (
              <span className="text-[9px] text-crimson border border-crimson/30 px-2 py-1">
                {activeFilterCount}
              </span>
            )}

          </div>
        )}

        {/* CATEGORY */}

        <div className="border-t border-white/10 pt-5">

          <p className="text-[9px] uppercase tracking-[0.2em] text-white/30 mb-4">
            Category
          </p>

          <div className="space-y-2">

            <button
              type="button"
              onClick={() =>
                updateFilter('category', '')
              }
              className={`w-full text-left text-xs py-2 transition-colors ${!filters.category
                  ? 'text-crimson'
                  : 'text-white/40 hover:text-white'
                }`}
            >
              All Categories
            </button>

            {categories.map((category) => (
              <button
                type="button"
                key={category}
                onClick={() =>
                  updateFilter(
                    'category',
                    category
                  )
                }
                className={`w-full text-left text-xs py-2 transition-colors ${filters.category === category
                    ? 'text-crimson'
                    : 'text-white/40 hover:text-white'
                  }`}
              >
                {category}
              </button>
            ))}

          </div>

        </div>

        {/* BRAND */}

        <div className="border-t border-white/10 pt-5 mt-5">

          <p className="text-[9px] uppercase tracking-[0.2em] text-white/30 mb-4">
            Brand
          </p>

          <div className="space-y-2 max-h-52 overflow-y-auto">

            <button
              type="button"
              onClick={() =>
                updateFilter('brand', '')
              }
              className={`w-full text-left text-xs py-2 ${!filters.brand
                  ? 'text-crimson'
                  : 'text-white/40 hover:text-white'
                }`}
            >
              All Brands
            </button>

            {brands.map((brand) => (
              <button
                type="button"
                key={brand}
                onClick={() =>
                  updateFilter(
                    'brand',
                    brand
                  )
                }
                className={`w-full text-left text-xs py-2 ${filters.brand === brand
                    ? 'text-crimson'
                    : 'text-white/40 hover:text-white'
                  }`}
              >
                {brand}
              </button>
            ))}

          </div>

        </div>

        {/* PRICE */}

        <div className="border-t border-white/10 pt-5 mt-5">

          <p className="text-[9px] uppercase tracking-[0.2em] text-white/30 mb-4">
            Price Range
          </p>

          <div className="grid grid-cols-2 gap-3">

            <input
              type="number"
              min="0"
              value={filters.minPrice}
              onChange={(e) =>
                updateFilter(
                  'minPrice',
                  e.target.value
                )
              }
              placeholder="Min ₹"
              className="w-full bg-black border border-white/10 px-3 py-3 text-xs text-white placeholder-white/20 outline-none focus:border-crimson"
            />

            <input
              type="number"
              min="0"
              value={filters.maxPrice}
              onChange={(e) =>
                updateFilter(
                  'maxPrice',
                  e.target.value
                )
              }
              placeholder="Max ₹"
              className="w-full bg-black border border-white/10 px-3 py-3 text-xs text-white placeholder-white/20 outline-none focus:border-crimson"
            />

          </div>

          <div className="flex flex-wrap gap-2 mt-4">

            {[
              ['Under ₹1,000', '', '1000'],
              ['₹1,000–₹2,000', '1000', '2000'],
              ['₹2,000–₹3,000', '2000', '3000'],
              ['₹3,000+', '3000', '']
            ].map(
              ([label, min, max]) => (
                <button
                  type="button"
                  key={label}
                  onClick={() => {
                    setFilters((prev) => ({
                      ...prev,
                      minPrice: min,
                      maxPrice: max,
                      page: 1
                    }));
                  }}
                  className="border border-white/10 px-3 py-2 text-[9px] text-white/40 hover:text-white hover:border-white/30 transition-colors"
                >
                  {label}
                </button>
              )
            )}

          </div>

        </div>

        {/* RATING */}

        <div className="border-t border-white/10 pt-5 mt-5">

          <p className="text-[9px] uppercase tracking-[0.2em] text-white/30 mb-4">
            Minimum Rating
          </p>

          <div className="space-y-2">

            {['4', '3', '2', '1'].map(
              (rating) => (

                <button
                  type="button"
                  key={rating}
                  onClick={() =>
                    updateFilter(
                      'minRating',
                      filters.minRating === rating
                        ? ''
                        : rating
                    )
                  }
                  className={`flex items-center gap-3 text-xs py-2 ${filters.minRating === rating
                      ? 'text-yellow-500'
                      : 'text-white/40 hover:text-white'
                    }`}
                >

                  <span className="text-yellow-500">
                    ★
                  </span>

                  {rating} & above

                </button>

              )
            )}

          </div>

        </div>

        {/* STOCK */}

        <div className="border-t border-white/10 pt-5 mt-5">

          <label className="flex items-center gap-3 cursor-pointer">

            <input
              type="checkbox"
              checked={filters.inStock === 'true'}
              onChange={(e) =>
                updateFilter(
                  'inStock',
                  e.target.checked
                    ? 'true'
                    : ''
                )
              }
              className="accent-red-600"
            />

            <span className="text-xs text-white/50">
              In-stock pieces only
            </span>

          </label>

        </div>

        {/* RESET */}

        {activeFilterCount > 0 && (

          <button
            type="button"
            onClick={resetFilters}
            className="w-full mt-7 border border-white/10 py-4 text-[9px] uppercase tracking-[0.2em] text-white/40 hover:text-white hover:border-white/30 transition-colors flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Filters
          </button>

        )}

        {mobile && (

          <button
            type="button"
            onClick={() =>
              setMobileFilters(false)
            }
            className="w-full mt-3 bg-crimson py-4 text-[9px] uppercase tracking-[0.2em] font-semibold"
          >
            View Collection
          </button>

        )}

      </div>

    </div>
  );

  return (
    <main className="min-h-screen bg-black text-white">

      {/* =====================================================
          HERO
      ====================================================== */}

      <section className="relative overflow-hidden border-b border-white/10">

        <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">

          <span className="font-playfair text-[22vw] leading-none text-white/[0.025] whitespace-nowrap select-none">
            COLLECTION
          </span>

        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-8 pb-6 md:pt-32 md:pb-20">

          <p className="text-crimson text-[9px] md:text-[10px] uppercase tracking-[0.35em] mb-2 md:mb-5">
            Crown $ Cuff
          </p>

          <h1 className="font-playfair text-4xl md:text-7xl lg:text-8xl leading-none">
            The
            <span className="italic text-white/30">
              {' '}Collection.
            </span>
          </h1>

          <div className="mt-3 md:mt-8 flex flex-col md:flex-row md:items-end justify-between gap-3 md:gap-7">

            <p className="max-w-xl text-xs md:text-sm text-white/40 md:text-white/30 leading-5 md:leading-7">
              A carefully curated collection of watches,
              sunglasses, fragrances and statement pieces
              designed for those who refuse ordinary.
            </p>

            <div className="hidden md:flex items-center gap-3 text-white/20">

              <Sparkles className="w-4 h-4 text-crimson" />

              <span className="text-[9px] uppercase tracking-[0.25em]">
                Curated Luxury
              </span>

            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          COLLECTION AREA
      ====================================================== */}

      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-4 md:py-16">

        {/* TOOLBAR */}

        <div className="flex flex-row md:items-center justify-between gap-3 md:gap-5 border-y border-white/10 py-3 mb-5 md:py-5 md:mb-10">

          <div className="flex items-center gap-4">

            <button
              type="button"
              onClick={() =>
                setMobileFilters(true)
              }
              className="lg:hidden flex items-center gap-2 border border-white/10 px-4 py-3 text-[9px] uppercase tracking-widest text-white/50"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />

              Filters

              {activeFilterCount > 0 && (
                <span className="text-crimson">
                  ({activeFilterCount})
                </span>
              )}
            </button>

            <p className="text-xs text-white/30">

              <span className="text-white">
                {meta.total}
              </span>{' '}
              pieces

            </p>

          </div>


          {/* SORT */}

          <div className="relative flex items-center gap-3">

            <span className="text-[9px] uppercase tracking-widest text-white/25">
              Sort
            </span>

            <div className="relative">

              <select
                value={filters.sort}
                onChange={(e) =>
                  updateFilter(
                    'sort',
                    e.target.value
                  )
                }
                className="appearance-none bg-[#080808] border border-white/10 text-xs text-white/60 pl-4 pr-10 py-3 outline-none focus:border-white/30 cursor-pointer"
              >

                <option value="featured">
                  Featured
                </option>

                <option value="newest">
                  Newest
                </option>

                <option value="price-low">
                  Price: Low to High
                </option>

                <option value="price-high">
                  Price: High to Low
                </option>

                <option value="rating">
                  Highest Rated
                </option>

              </select>

              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-white/30 pointer-events-none" />

            </div>

          </div>

        </div>


        {/* GRID */}

        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-10">


          {/* DESKTOP FILTER */}

          <aside className="hidden lg:block">

            <button
              type="button"
              onClick={() =>
                setFiltersOpen(!filtersOpen)
              }
              className="w-full flex items-center justify-between mb-4"
            >

              <span className="text-[10px] uppercase tracking-[0.25em] text-white/40">
                Filters
              </span>

              <ChevronDown
                className={`w-4 h-4 text-white/30 transition-transform ${filtersOpen
                    ? 'rotate-180'
                    : ''
                  }`}
              />

            </button>

            {filtersOpen && (
              <FilterPanel />
            )}

          </aside>


          {/* PRODUCTS */}

          <div>

            {loading ? (

              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 sm:gap-x-6 gap-y-12">

                {Array.from({
                  length: 12
                }).map((_, index) => (

                  <div
                    key={index}
                    className="animate-pulse"
                  >

                    <div className="aspect-square bg-white/[0.035] border border-white/5" />

                    <div className="space-y-3 mt-5">

                      <div className="h-2 bg-white/5 w-1/3" />

                      <div className="h-3 bg-white/5 w-3/4" />

                      <div className="h-3 bg-white/5 w-1/3" />

                    </div>

                  </div>

                ))}

              </div>

            ) : products.length === 0 ? (

              <div className="min-h-[500px] border border-white/10 bg-[#080808] flex items-center justify-center text-center px-6">

                <div>

                  <div className="w-16 h-16 border border-white/10 flex items-center justify-center mx-auto mb-7">

                    <Search className="w-6 h-6 text-crimson" />

                  </div>

                  <p className="text-crimson text-[9px] uppercase tracking-[0.3em] mb-4">
                    Collection
                  </p>

                  <h2 className="font-playfair text-3xl md:text-4xl">
                    Nothing found.
                  </h2>

                  <p className="text-sm text-white/30 max-w-md mx-auto mt-4 leading-7">
                    Try adjusting your filters or
                    explore the complete Crown $ Cuff
                    collection.
                  </p>

                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-8 inline-flex items-center gap-3 bg-crimson px-7 py-4 text-[10px] uppercase tracking-widest font-semibold hover:bg-white hover:text-black transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Filters
                  </button>

                </div>

              </div>

            ) : (

              <>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 sm:gap-x-6 gap-y-12">

                  {products.map((product) => (

                    <ProductCard
                      key={product._id}
                      product={product}
                      onQuickView={(selected) =>
                        setSelectedProduct(selected)
                      }
                    />

                  ))}

                </div>


                {/* PAGINATION */}

                {meta.pages > 1 && (

                  <div className="flex flex-col sm:flex-row items-center justify-between gap-6 border-t border-white/10 mt-16 pt-7">

                    <p className="text-[9px] uppercase tracking-widest text-white/20">
                      Page {filters.page} of {meta.pages}
                    </p>

                    <div className="flex items-center gap-2">

                      <button
                        type="button"
                        disabled={
                          filters.page === 1
                        }
                        onClick={() =>
                          changePage(
                            filters.page - 1
                          )
                        }
                        className="w-10 h-10 border border-white/10 flex items-center justify-center text-white/30 hover:text-white hover:border-white/30 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>


                      {pageNumbers.map(
                        (page) => (

                          <button
                            type="button"
                            key={page}
                            onClick={() =>
                              changePage(page)
                            }
                            className={`
                              w-10
                              h-10
                              text-xs
                              border
                              transition-colors
                              ${filters.page === page
                                ? 'bg-crimson border-crimson text-white'
                                : 'border-white/10 text-white/30 hover:text-white hover:border-white/30'
                              }
                            `}
                          >
                            {page}
                          </button>

                        )
                      )}


                      <button
                        type="button"
                        disabled={
                          filters.page ===
                          meta.pages
                        }
                        onClick={() =>
                          changePage(
                            filters.page + 1
                          )
                        }
                        className="w-10 h-10 border border-white/10 flex items-center justify-center text-white/30 hover:text-white hover:border-white/30 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>

                    </div>

                  </div>

                )}

              </>

            )}

          </div>

        </div>

      </section>


      {/* =====================================================
          BRAND STATEMENT
      ====================================================== */}

      <section className="border-t border-white/10 overflow-hidden">

        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-20 md:py-28">

          <div className="max-w-3xl">

            <p className="text-crimson text-[9px] uppercase tracking-[0.35em] mb-6">
              Crown $ Cuff
            </p>

            <h2 className="font-playfair text-4xl md:text-6xl leading-tight">
              Luxury isn't about
              <span className="italic text-white/30">
                {' '}being seen.
              </span>
              <br />
              It's about being remembered.
            </h2>

          </div>

        </div>

      </section>


      {/* =====================================================
          MOBILE FILTER
      ====================================================== */}

      {mobileFilters && (
        <FilterPanel mobile />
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

export default Shop;