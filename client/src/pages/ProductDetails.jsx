import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import api from '../services/api';
import { applyPageSeo, buildProductJsonLd } from '../utils/seo';
import {
  Star,
  Heart,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Truck,
  RefreshCw,
  Plus,
  Minus,
  X,
  ZoomIn,
  Check,
  Package,
  Sparkles
} from 'lucide-react';

const ProductDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const { user } = useAuth();
  const { addToCart } = useCart();

  const {
    isInWishlist,
    addToWishlist,
    removeFromWishlist
  } = useWishlist();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  const [activeImage, setActiveImage] = useState('');
  const [imageIndex, setImageIndex] = useState(0);

  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [cartSuccess, setCartSuccess] = useState(false);

  const [zoomOpen, setZoomOpen] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [reviewError, setReviewError] = useState('');

  const [activeInfo, setActiveInfo] = useState('description');


  /* =====================================================
     FETCH PRODUCT
  ====================================================== */

  const fetchProductDetails = async () => {
    try {
      setLoading(true);
   
      const { data } = await api.get(
        `/api/products/${slug}`
      );

      setProduct(data);

      if (
        data.images &&
        data.images.length > 0
      ) {
        setActiveImage(data.images[0]);
        setImageIndex(0);
      }

    } catch (err) {
      console.error(
        'Error fetching product details:',
        err
      );
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchProductDetails();
  }, [slug]);

  useEffect(() => {
    if (!product) return;
    const effectivePrice = Number(product.discountPrice || product.price || 0);
    const pricePart = effectivePrice > 0 ? ` — ₹${effectivePrice.toLocaleString('en-IN')}` : '';
    const desc = (product.description || `${product.name} available at Crown & Cuff.`).slice(0, 155);
    const rawImg = product.images?.[0] || '/crown-cuff-logo.png';
    const ogImage = rawImg.startsWith('http')
      ? rawImg
      : `https://crown-n-cuff.onrender.com${rawImg.startsWith('/') ? '' : '/'}${rawImg}`;

    applyPageSeo({
      title: `${product.name}${pricePart} | Crown & Cuff`,
      description: desc,
      canonicalPath: `/products/${product.slug}`,
      ogType: 'product',
      ogImage,
      robots: 'index, follow',
      jsonLd: buildProductJsonLd(product)
    });
  }, [product]);


  /* =====================================================
     LOADING
  ====================================================== */

  if (loading) {
    return (
      <main className="min-h-screen bg-black flex items-center justify-center">

        <div className="text-center">

          <div className="w-10 h-10 border border-white/10 border-t-crimson rounded-full animate-spin mx-auto" />

          <p className="text-[10px] uppercase tracking-[0.3em] text-white/30 mt-6">
            Loading Piece
          </p>

        </div>

      </main>
    );
  }


  /* =====================================================
     NOT FOUND
  ====================================================== */

  if (!product) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center px-6">

        <div className="text-center">

          <p className="text-crimson text-xs uppercase tracking-widest mb-5">
            Crown & Cuff
          </p>

          <h1 className="font-playfair text-5xl">
            Piece not found.
          </h1>

          <p className="text-sm text-white/30 mt-5">
            This product may have been removed or is no longer available.
          </p>

          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="mt-8 inline-flex items-center gap-3 bg-crimson px-7 py-4 text-xs uppercase tracking-widest font-semibold hover:bg-white hover:text-black transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Collection
          </button>

        </div>

      </main>
    );
  }


  /* =====================================================
     PRODUCT DATA
  ====================================================== */

  const images =
    product.images?.length
      ? product.images
      : [];

  const favorited =
    isInWishlist(product._id);

  const hasPrice =
    product.price !== null &&
    product.price !== undefined &&
    product.price !== '' &&
    Number(product.price) > 0;

  const originalPrice =
    hasPrice ? Number(product.price) : 0;

  const salePrice =
    hasPrice
      ? Number(
        product.discountPrice ||
        product.price ||
        0
      )
      : 0;

  const discountPercent =
    hasPrice && product.discountPrice
      ? Math.round(
        ((originalPrice - salePrice) /
          originalPrice) *
        100
      )
      : 0;

  const stock =
    Number(product.stock || 0);

  const ratingValue =
    Number(product.rating || 0);

  const reviewsCount =
    Number(product.reviewsCount || 0);


  /* =====================================================
     IMAGE CONTROLS
  ====================================================== */

  const selectImage = (index) => {
    if (!images[index]) return;

    setImageIndex(index);
    setActiveImage(images[index]);
  };


  const previousImage = () => {
    if (!images.length) return;

    const nextIndex =
      imageIndex === 0
        ? images.length - 1
        : imageIndex - 1;

    selectImage(nextIndex);
  };


  const nextImage = () => {
    if (!images.length) return;

    const nextIndex =
      imageIndex === images.length - 1
        ? 0
        : imageIndex + 1;

    selectImage(nextIndex);
  };


  /* =====================================================
     WISHLIST
  ====================================================== */

  const handleWishlist = () => {
    if (favorited) {
      removeFromWishlist(product._id);
    } else {
      addToWishlist(product);
    }
  };


  /* =====================================================
     QUANTITY
  ====================================================== */

  const increaseQuantity = () => {
    setQuantity(
      Math.min(stock, quantity + 1)
    );
  };


  const decreaseQuantity = () => {
    setQuantity(
      Math.max(1, quantity - 1)
    );
  };


  /* =====================================================
     CART
  ====================================================== */

  const handleAddToCart = async (
    buyNow = false
  ) => {
    if (stock <= 0) return;

    try {
      setAddingToCart(true);
      setCartSuccess(false);

      await addToCart(
        product,
        quantity
      );

      if (buyNow) {
        navigate('/cart');
        return;
      }

      setCartSuccess(true);

      setTimeout(() => {
        setCartSuccess(false);
      }, 1800);

    } catch (err) {
      console.error(
        'Add to cart error:',
        err
      );
    } finally {
      setAddingToCart(false);
    }
  };


  /* =====================================================
     REVIEWS
  ====================================================== */

  const handleReviewSubmit = async (e) => {
    e.preventDefault();

    setReviewError('');
    setReviewSuccess('');

    if (!comment.trim()) {
      setReviewError(
        'Please write a review before submitting.'
      );
      return;
    }

    try {
      await api.post(
        `/api/products/${product._id}/reviews`,
        {
          rating,
          comment
        }
      );

      setReviewSuccess(
        'Thank you. Your review has been submitted.'
      );

      setComment('');
      setRating(5);

      fetchProductDetails();

    } catch (err) {
      setReviewError(
        err.response?.data?.message ||
        'Failed to submit review.'
      );
    }
  };


  /* =====================================================
     SPECS
  ====================================================== */

  const specs =
    product.specifications || {};

  const specsEntries =
    Object.entries(
      specs instanceof Map
        ? Object.fromEntries(specs)
        : specs
    );


  return (
    <main className="min-h-screen bg-black text-white">


      {/* =====================================================
          TOP PRODUCT SECTION
      ====================================================== */}

      <section className="relative overflow-hidden border-b border-white/10">

        {/* Background word */}

        <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">

          <span className="text-[18vw] font-bold tracking-tight text-white/[0.025] whitespace-nowrap select-none">
            {product.category || 'COLLECTION'}
          </span>

        </div>


        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-10 md:py-16">

          {/* Breadcrumb */}

          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-white/25 mb-10">

            <Link
              to="/"
              className="hover:text-white transition-colors"
            >
              Home
            </Link>

            <span>/</span>

            <Link
              to="/shop"
              className="hover:text-white transition-colors"
            >
              Collection
            </Link>

            <span>/</span>

            <span className="text-white/50 truncate">
              {product.name}
            </span>

          </div>


          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-20 items-start">


            {/* =================================================
                GALLERY
            ================================================== */}

            <div>

              <div className="relative group">

                <div className="aspect-square bg-[#080808] border border-white/10 overflow-hidden">

                  {activeImage ? (
                    <img
                      src={activeImage}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/10">
                      No Image
                    </div>
                  )}

                </div>


                {/* ZOOM */}

                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  className="absolute bottom-5 right-5 w-11 h-11 bg-black/80 border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:border-white transition-colors"
                  aria-label="Zoom image"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>


                {/* PREVIOUS */}

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={previousImage}
                      className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/70 border border-white/10 flex items-center justify-center text-white/50 hover:text-white transition-colors opacity-0 group-hover:opacity-100"
                      aria-label="Previous image"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={nextImage}
                      className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/70 border border-white/10 flex items-center justify-center text-white/50 hover:text-white transition-colors opacity-0 group-hover:opacity-100"
                      aria-label="Next image"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </>
                )}

              </div>


              {/* THUMBNAILS */}

              {images.length > 1 && (

                <div className="grid grid-cols-5 gap-3 mt-4">

                  {images.slice(0, 5).map(
                    (image, index) => (

                      <button
                        type="button"
                        key={image + index}
                        onClick={() =>
                          selectImage(index)
                        }
                        className={`
                          aspect-square
                          bg-[#080808]
                          border
                          overflow-hidden
                          transition-colors
                          ${index === imageIndex
                            ? 'border-crimson'
                            : 'border-white/10 hover:border-white/30'
                          }
                        `}
                      >

                        <img
                          src={image}
                          alt={`${product.name} ${index + 1}`}
                          className="w-full h-full object-cover"
                        />

                      </button>

                    )
                  )}

                </div>

              )}


              {/* IMAGE COUNT */}

              {images.length > 0 && (

                <div className="flex justify-between items-center mt-4">

                  <p className="text-[9px] uppercase tracking-widest text-white/20">
                    Image {imageIndex + 1} / {images.length}
                  </p>

                  <p className="text-[9px] uppercase tracking-widest text-white/20">
                    Click image to enlarge
                  </p>

                </div>

              )}

            </div>


            {/* =================================================
                PRODUCT INFORMATION
            ================================================== */}

            <div className="lg:pt-4">


              {/* BRAND */}

              <p className="text-crimson text-xs uppercase tracking-[0.25em] mb-4">
                {product.brand || 'Crown & Cuff'}
              </p>


              {/* NAME */}

              <h1 className="font-playfair text-4xl md:text-5xl xl:text-6xl leading-tight">
                {product.name}
              </h1>


              {/* RATING */}

              <div className="flex items-center gap-3 mt-6">

                <div className="flex items-center gap-1 text-yellow-500">

                  {[1, 2, 3, 4, 5].map(
                    (star) => (

                      <Star
                        key={star}
                        className={`
                          w-3.5
                          h-3.5
                          ${star <= Math.round(ratingValue)
                            ? 'fill-current'
                            : 'text-white/10'
                          }
                        `}
                      />

                    )
                  )}

                </div>

                <span className="text-xs">
                  {ratingValue.toFixed(1)}
                </span>

                <span className="text-xs text-white/30">
                  {reviewsCount} reviews
                </span>

              </div>


              {/* PRICE */}

              <div className="border-y border-white/10 py-7 mt-8">

                <div className="flex items-end gap-4 flex-wrap">

                  {hasPrice ? (
                    <>
                      <span className="font-playfair text-4xl md:text-5xl text-crimson">
                        ₹{salePrice.toLocaleString('en-IN')}
                      </span>

                      {product.discountPrice && (
                        <span className="text-lg text-white/25 line-through mb-1">
                          ₹{originalPrice.toLocaleString('en-IN')}
                        </span>
                      )}

                      {discountPercent > 0 && (
                        <span className="text-[9px] uppercase tracking-widest border border-crimson/30 text-crimson px-3 py-1 mb-2">
                          {discountPercent}% Off
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="font-playfair text-3xl md:text-4xl text-crimson">
                      Price Coming Soon
                    </span>
                  )}

                </div>

                <p className="text-[10px] uppercase tracking-widest text-white/20 mt-3">
                  {hasPrice ? 'Inclusive of applicable taxes' : 'Pricing to be announced soon'}
                </p>

              </div>


              {/* DESCRIPTION */}

              <p className="text-sm text-white/40 leading-7 mt-7">
                {product.description}
              </p>


              {/* STOCK */}

              <div className="mt-7 flex items-center justify-between border border-white/10 bg-[#080808] px-5 py-4">

                <div className="flex items-center gap-3">

                  <Package className="w-4 h-4 text-crimson" />

                  <div>

                    <p className="text-[9px] uppercase tracking-widest text-white/30">
                      Availability
                    </p>

                    <p
                      className={`text-xs mt-1 ${stock > 0
                          ? 'text-emerald-500'
                          : 'text-red-500'
                        }`}
                    >
                      {stock > 0
                        ? `${stock} pieces available`
                        : 'Currently sold out'}
                    </p>

                  </div>

                </div>

                {stock > 0 && stock <= 5 && (

                  <span className="text-[9px] uppercase tracking-widest text-yellow-500">
                    Limited stock
                  </span>

                )}

              </div>


              {/* PURCHASE AREA */}

              {stock > 0 && hasPrice ? (

                <div className="mt-8">


                  {/* QUANTITY */}

                  <div className="flex items-center justify-between mb-4">

                    <span className="text-[10px] uppercase tracking-widest text-white/30">
                      Quantity
                    </span>

                    <div className="flex items-center border border-white/10">

                      <button
                        type="button"
                        onClick={decreaseQuantity}
                        className="w-10 h-10 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/5"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>

                      <span className="w-12 text-center text-sm border-x border-white/10">
                        {quantity}
                      </span>

                      <button
                        type="button"
                        onClick={increaseQuantity}
                        className="w-10 h-10 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>

                    </div>

                  </div>


                  {/* BUTTONS */}

                  <div className="grid grid-cols-[1fr_auto] gap-3">

                    <button
                      type="button"
                      onClick={() =>
                        handleAddToCart(false)
                      }
                      disabled={addingToCart}
                      className={`
                        group
                        py-5
                        flex
                        items-center
                        justify-center
                        gap-3
                        text-xs
                        uppercase
                        tracking-widest
                        font-semibold
                        transition-colors
                        ${cartSuccess
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white text-black hover:bg-crimson hover:text-white'
                        }
                      `}
                    >

                      {cartSuccess ? (
                        <>
                          <Check className="w-4 h-4" />
                          Added to Cart
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-4 h-4" />
                          {addingToCart
                            ? 'Adding...'
                            : 'Add to Cart'}
                        </>
                      )}

                    </button>


                    <button
                      type="button"
                      onClick={handleWishlist}
                      className={`
                        w-16
                        border
                        flex
                        items-center
                        justify-center
                        transition-colors
                        ${favorited
                          ? 'bg-crimson border-crimson text-white'
                          : 'border-white/10 text-white/40 hover:text-white hover:border-white'
                        }
                      `}
                      aria-label="Add to wishlist"
                    >

                      <Heart
                        className={`w-5 h-5 ${favorited
                            ? 'fill-current'
                            : ''
                          }`}
                      />

                    </button>

                  </div>


                  {/* BUY NOW */}

                  <button
                    type="button"
                    onClick={() =>
                      handleAddToCart(true)
                    }
                    className="w-full mt-3 bg-crimson text-white py-5 text-xs uppercase tracking-widest font-semibold hover:bg-white hover:text-black transition-colors flex items-center justify-center gap-3"
                  >

                    Buy It Now

                    <ArrowRight className="w-4 h-4" />

                  </button>

                </div>

              ) : !hasPrice ? (

                <div className="mt-8 p-6 bg-white/[0.02] border border-white/10 rounded-sm">
                  <p className="text-crimson font-medium text-xs tracking-widest uppercase mb-1">
                    Price Announced Soon
                  </p>
                  <p className="text-white/40 text-xs">
                    This exclusive piece is being catalogued. Purchasing will be unlocked as soon as official pricing is released.
                  </p>
                </div>

              ) : null}


              {/* TRUST FEATURES */}

              <div className="grid grid-cols-3 border-t border-white/10 mt-8 pt-7">

                <div className="text-center px-2">

                  <ShieldCheck className="w-5 h-5 mx-auto text-crimson" />

                  <p className="text-[8px] uppercase tracking-widest text-white/30 mt-3">
                    Authentic
                  </p>

                </div>


                <div className="text-center px-2 border-x border-white/10">

                  <Truck className="w-5 h-5 mx-auto text-crimson" />

                  <p className="text-[8px] uppercase tracking-widest text-white/30 mt-3">
                    Fast Delivery
                  </p>

                </div>


                <div className="text-center px-2">

                  <RefreshCw className="w-5 h-5 mx-auto text-crimson" />

                  <p className="text-[8px] uppercase tracking-widest text-white/30 mt-3">
                    Easy Returns
                  </p>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          PRODUCT INFORMATION TABS
      ====================================================== */}

      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-7 md:py-20">

        <div className="border border-white/10 bg-[#080808]">


          {/* TABS */}

          <div className="flex overflow-x-auto border-b border-white/10">

            {[
              ['description', 'Description'],
              ['specifications', 'Specifications'],
              ['reviews', `Reviews (${reviewsCount})`]
            ].map(([id, label]) => (

              <button
                type="button"
                key={id}
                onClick={() =>
                  setActiveInfo(id)
                }
                className={`
                  px-7
                  py-5
                  text-[10px]
                  uppercase
                  tracking-widest
                  whitespace-nowrap
                  border-b-2
                  transition-colors
                  ${activeInfo === id
                    ? 'text-white border-crimson'
                    : 'text-white/30 border-transparent hover:text-white'
                  }
                `}
              >
                {label}
              </button>

            ))}

          </div>


          {/* DESCRIPTION */}

          {activeInfo === 'description' && (

            <div className="p-7 md:p-12 max-w-4xl">

              <p className="text-crimson text-xs uppercase tracking-widest mb-5">
                The Details
              </p>

              <h2 className="font-playfair text-3xl md:text-4xl mb-7">
                Designed to stand apart.
              </h2>

              <p className="text-sm text-white/40 leading-8">
                {product.description}
              </p>

            </div>

          )}


          {/* SPECIFICATIONS */}

          {activeInfo === 'specifications' && (

            <div className="p-7 md:p-12">

              <p className="text-crimson text-xs uppercase tracking-widest mb-5">
                Product Details
              </p>

              {specsEntries.length === 0 ? (

                <p className="text-sm text-white/30">
                  No detailed specifications are currently available.
                </p>

              ) : (

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16">

                  {specsEntries.map(
                    ([key, value]) => (

                      <div
                        key={key}
                        className="flex justify-between gap-8 py-5 border-b border-white/10"
                      >

                        <span className="text-xs uppercase tracking-widest text-white/30">
                          {key}
                        </span>

                        <span className="text-sm text-white/70 text-right">
                          {String(value)}
                        </span>

                      </div>

                    )
                  )}

                </div>

              )}

            </div>

          )}


          {/* REVIEWS */}

          {activeInfo === 'reviews' && (

            <div className="p-7 md:p-12">

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">


                {/* REVIEW LIST */}

                <div className="lg:col-span-2">

                  <p className="text-crimson text-xs uppercase tracking-widest mb-7">
                    Customer Experiences
                  </p>

                  {(!product.reviewsList ||
                    product.reviewsList.length === 0) ? (

                    <div className="py-12 border-y border-white/10">

                      <Sparkles className="w-7 h-7 text-white/10 mb-5" />

                      <p className="font-playfair text-2xl">
                        Be the first to review this piece.
                      </p>

                      <p className="text-sm text-white/30 mt-3">
                        Share your experience with the Crown & Cuff community.
                      </p>

                    </div>

                  ) : (

                    <div className="space-y-8">

                      {product.reviewsList.map(
                        (review) => (

                          <article
                            key={review._id}
                            className="border-b border-white/10 pb-8"
                          >

                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">

                              <div>

                                <p className="text-sm font-semibold">
                                  {review.userName}
                                </p>

                                <div className="flex gap-1 mt-2 text-yellow-500">

                                  {[1, 2, 3, 4, 5].map(
                                    (star) => (

                                      <Star
                                        key={star}
                                        className={`
                                          w-3.5
                                          h-3.5
                                          ${star <= review.rating
                                            ? 'fill-current'
                                            : 'text-white/10'
                                          }
                                        `}
                                      />

                                    )
                                  )}

                                </div>

                              </div>

                              <p className="text-[10px] uppercase tracking-widest text-white/20">
                                {new Date(
                                  review.createdAt
                                ).toLocaleDateString('en-IN')}
                              </p>

                            </div>

                            <p className="text-sm text-white/40 leading-7 mt-5">
                              {review.comment}
                            </p>

                          </article>

                        )
                      )}

                    </div>

                  )}

                </div>


                {/* WRITE REVIEW */}

                <div>

                  <div className="border border-white/10 bg-black p-6">

                    <p className="text-crimson text-xs uppercase tracking-widest mb-3">
                      Your Experience
                    </p>

                    <h3 className="font-playfair text-2xl">
                      Write a Review
                    </h3>


                    {user ? (

                      <form
                        onSubmit={handleReviewSubmit}
                        className="space-y-6 mt-7"
                      >

                        {reviewSuccess && (

                          <div className="border border-emerald-900 bg-emerald-950/20 p-4 text-xs text-emerald-500">
                            {reviewSuccess}
                          </div>

                        )}

                        {reviewError && (

                          <div className="border border-red-900 bg-red-950/20 p-4 text-xs text-red-500">
                            {reviewError}
                          </div>

                        )}


                        {/* RATING */}

                        <div>

                          <p className="text-[10px] uppercase tracking-widest text-white/30 mb-4">
                            Rating
                          </p>

                          <div className="flex gap-1">

                            {[1, 2, 3, 4, 5].map(
                              (star) => (

                                <button
                                  type="button"
                                  key={star}
                                  onClick={() =>
                                    setRating(star)
                                  }
                                  className="p-1 hover:scale-110 transition-transform"
                                >

                                  <Star
                                    className={`
                                      w-5
                                      h-5
                                      ${star <= rating
                                        ? 'text-yellow-500 fill-current'
                                        : 'text-white/15'
                                      }
                                    `}
                                  />

                                </button>

                              )
                            )}

                          </div>

                        </div>


                        {/* COMMENT */}

                        <div>

                          <label className="block text-[10px] uppercase tracking-widest text-white/30 mb-3">
                            Your Review
                          </label>

                          <textarea
                            value={comment}
                            onChange={(e) =>
                              setComment(
                                e.target.value
                              )
                            }
                            rows={6}
                            placeholder="Tell us about your experience..."
                            className="w-full bg-[#080808] border border-white/10 px-4 py-4 text-sm text-white placeholder-white/20 outline-none resize-none focus:border-crimson transition-colors"
                            required
                          />

                        </div>


                        <button
                          type="submit"
                          className="w-full bg-crimson text-white py-4 text-xs uppercase tracking-widest font-semibold hover:bg-white hover:text-black transition-colors"
                        >
                          Submit Review
                        </button>

                      </form>

                    ) : (

                      <div className="mt-7">

                        <p className="text-sm text-white/30 leading-6">
                          Sign in to share your experience with this product.
                        </p>

                        <button
                          type="button"
                          onClick={() =>
                            navigate('/login')
                          }
                          className="mt-6 inline-flex items-center gap-3 border border-white/20 px-6 py-4 text-xs uppercase tracking-widest hover:border-white transition-colors"
                        >
                          Sign In
                          <ArrowRight className="w-4 h-4" />
                        </button>

                      </div>

                    )}

                  </div>

                </div>

              </div>

            </div>

          )}

        </div>

      </section>


      {/* =====================================================
          BOTTOM BRAND STRIP
      ====================================================== */}

      <section className="border-t border-white/10">

        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-8 md:py-16">

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

            <div>

              <ShieldCheck className="w-5 h-5 text-crimson mb-5" />

              <p className="text-xs uppercase tracking-widest">
                Authentic Pieces
              </p>

              <p className="text-xs text-white/25 leading-6 mt-2">
                Every piece is carefully selected for the Crown & Cuff collection.
              </p>

            </div>


            <div>

              <Truck className="w-5 h-5 text-crimson mb-5" />

              <p className="text-xs uppercase tracking-widest">
                Delivery
              </p>

              <p className="text-xs text-white/25 leading-6 mt-2">
                Reliable delivery with order tracking available after dispatch.
              </p>

            </div>


            <div>

              <RefreshCw className="w-5 h-5 text-crimson mb-5" />

              <p className="text-xs uppercase tracking-widest">
                Customer Care
              </p>

              <p className="text-xs text-white/25 leading-6 mt-2">
                Our concierge team is here whenever you need assistance.
              </p>

            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          IMAGE LIGHTBOX
      ====================================================== */}

      {zoomOpen && (

        <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-5">

          <button
            type="button"
            onClick={() =>
              setZoomOpen(false)
            }
            className="absolute top-6 right-6 w-12 h-12 border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:border-white transition-colors"
            aria-label="Close image"
          >
            <X className="w-5 h-5" />
          </button>


          <button
            type="button"
            onClick={previousImage}
            className="absolute left-5 md:left-10 w-12 h-12 border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:border-white transition-colors"
            aria-label="Previous image"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>


          <img
            src={activeImage}
            alt={product.name}
            className="max-w-[90vw] max-h-[85vh] object-contain"
          />


          <button
            type="button"
            onClick={nextImage}
            className="absolute right-5 md:right-10 w-12 h-12 border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:border-white transition-colors"
            aria-label="Next image"
          >
            <ArrowRight className="w-5 h-5" />
          </button>


          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[9px] uppercase tracking-widest text-white/30">
            {imageIndex + 1} / {images.length}
          </div>

        </div>

      )}

    </main>
  );
};

export default ProductDetails;