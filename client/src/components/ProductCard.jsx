import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import {
  Heart,
  ShoppingBag,
  Eye,
  Star,
  ArrowUpRight,
  Check
} from 'lucide-react';

const ProductCard = ({ product, onQuickView }) => {
  const { addToCart } = useCart();

  const {
    isInWishlist,
    addToWishlist,
    removeFromWishlist
  } = useWishlist();

  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const favorited =
    isInWishlist(product._id);

  const stock =
    Number(product.stock || 0);

  const hasPrice =
    product.price !== null &&
    product.price !== undefined &&
    product.price !== '' &&
    Number(product.price) > 0;

  const price =
    hasPrice ? Number(product.price) : 0;

  const discountPrice =
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice !== ''
      ? Number(product.discountPrice)
      : 0;

  const hasDiscount =
    hasPrice &&
    discountPrice > 0 &&
    discountPrice < price;

  const displayPrice =
    hasDiscount
      ? discountPrice
      : price;

  const rating =
    Number(product.rating || 0);

  const reviewsCount =
    Number(product.reviewsCount || 0);


  /* =====================================================
     DISCOUNT
  ====================================================== */

  const discountPercent =
    hasDiscount && price > 0
      ? Math.round(
        ((price - discountPrice) /
          price) *
        100
      )
      : 0;


  /* =====================================================
     WISHLIST
  ====================================================== */

  const handleWishlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (favorited) {
      removeFromWishlist(product._id);
    } else {
      addToWishlist(product);
    }
  };


  /* =====================================================
     ADD TO CART
  ====================================================== */

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!hasPrice || stock <= 0 || adding) {
      return;
    }

    setAdding(true);

    try {
      await addToCart(product, 1);

      setAdded(true);

      setTimeout(() => {
        setAdded(false);
      }, 1400);

    } catch (err) {
      console.error(
        'Add to cart error:',
        err
      );
    } finally {
      setAdding(false);
    }
  };


  return (
    <article className="group relative">


      {/* =================================================
          IMAGE
      ================================================== */}

      <div className="relative aspect-[4/5] bg-[#080808] border border-white/10 overflow-hidden">


        {/* PRODUCT IMAGE */}

        <Link
          to={`/products/${product.slug}`}
          className="block w-full h-full"
        >

          {product.images?.[0] ? (

            <img
              src={product.images[0]}
              alt={product.name}
              loading="lazy"
              className="
                w-full
                h-full
                object-cover
                transition-transform
                duration-1000
                ease-out
                group-hover:scale-[1.07]
              "
            />

          ) : (

            <div className="w-full h-full flex items-center justify-center text-white/10">
              No Image
            </div>

          )}

        </Link>


        {/* =================================================
            IMAGE DARKEN ON HOVER
        ================================================== */}

        <div className="
          absolute
          inset-0
          bg-black/0
          group-hover:bg-black/20
          transition-colors
          duration-500
          pointer-events-none
        " />


        {/* =================================================
            TOP LEFT BADGE
        ================================================== */}

        <div className="absolute top-4 left-4 flex flex-col gap-2">

          {hasDiscount && (

            <span className="
              bg-crimson
              text-white
              text-[8px]
              uppercase
              tracking-[0.2em]
              font-semibold
              px-3
              py-2
            ">
              -{discountPercent}%
            </span>

          )}

          {product.isNew && (

            <span className="
              bg-black/80
              backdrop-blur-md
              border
              border-white/10
              text-white/70
              text-[8px]
              uppercase
              tracking-[0.2em]
              px-3
              py-2
            ">
              New
            </span>

          )}

        </div>


        {/* =================================================
            WISHLIST
        ================================================== */}

        <button
          type="button"
          onClick={handleWishlistClick}
          aria-label={
            favorited
              ? 'Remove from wishlist'
              : 'Add to wishlist'
          }
          className={`
            absolute
            top-4
            right-4
            w-10
            h-10
            flex
            items-center
            justify-center
            backdrop-blur-md
            border
            transition-all
            duration-300
            ${favorited
              ? 'bg-crimson border-crimson text-white'
              : 'bg-black/60 border-white/10 text-white/50 hover:text-white hover:border-white/30'
            }
          `}
        >

          <Heart
            className={`
              w-4
              h-4
              transition-transform
              ${favorited
                ? 'fill-current scale-110'
                : 'group-hover:scale-110'
              }
            `}
          />

        </button>


        {/* =================================================
            OUT OF STOCK
        ================================================== */}

        {stock <= 0 && (

          <div className="
            absolute
            inset-0
            bg-black/65
            flex
            items-center
            justify-center
          ">

            <span className="
              border
              border-white/20
              bg-black/70
              backdrop-blur-md
              px-5
              py-3
              text-[9px]
              uppercase
              tracking-[0.25em]
              font-semibold
            ">
              Sold Out
            </span>

          </div>

        )}


        {/* =================================================
            HOVER ACTIONS
        ================================================== */}

        <div className="
          absolute
          inset-x-0
          bottom-0
          p-4
          flex
          gap-2
          translate-y-full
          group-hover:translate-y-0
          transition-transform
          duration-500
          ease-out
        ">


          {/* QUICK VIEW */}

          {onQuickView && (

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onQuickView(product);
              }}
              className="
                flex-1
                bg-white
                text-black
                py-3
                flex
                items-center
                justify-center
                gap-2
                text-[8px]
                uppercase
                tracking-[0.2em]
                font-semibold
                hover:bg-crimson
                hover:text-white
                transition-colors
              "
            >

              <Eye className="w-3.5 h-3.5" />

              Quick View

            </button>

          )}


          {/* CART */}

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={stock <= 0 || adding}
            className={`
              ${onQuickView
                ? 'w-12'
                : 'flex-1'
              }
              flex
              items-center
              justify-center
              bg-crimson
              text-white
              disabled:opacity-40
              transition-colors
              hover:bg-white
              hover:text-black
            `}
            aria-label="Add to cart"
          >

            {added ? (
              <Check className="w-4 h-4" />
            ) : (
              <ShoppingBag className="w-4 h-4" />
            )}

          </button>

        </div>


        {/* =================================================
            PRODUCT NUMBER
        ================================================== */}

        <span className="
          absolute
          bottom-4
          left-4
          text-[8px]
          uppercase
          tracking-[0.25em]
          text-white/20
          pointer-events-none
          group-hover:opacity-0
          transition-opacity
        ">
          C&C
        </span>

      </div>


      {/* =================================================
          INFORMATION
      ================================================== */}

      <div className="pt-5">


        {/* BRAND */}

        <p className="
          text-[8px]
          uppercase
          tracking-[0.25em]
          text-white/30
          mb-2
        ">
          {product.brand || 'Crown $ Cuff'}
        </p>


        {/* NAME */}

        <div className="flex items-start justify-between gap-3">

          <Link
            to={`/products/${product.slug}`}
            className="min-w-0"
          >

            <h3 className="
              font-playfair
              text-base
              md:text-lg
              leading-tight
              text-white
              line-clamp-2
              group-hover:text-crimson
              transition-colors
              duration-300
            ">
              {product.name}
            </h3>

          </Link>


          <ArrowUpRight className="
            w-4
            h-4
            flex-shrink-0
            text-white/15
            group-hover:text-crimson
            group-hover:translate-x-0.5
            group-hover:-translate-y-0.5
            transition-all
          " />

        </div>


        {/* =================================================
            RATING
        ================================================== */}

        <div className="flex items-center gap-2 mt-3">

          <div className="flex items-center gap-0.5">

            {[1, 2, 3, 4, 5].map(
              (star) => (

                <Star
                  key={star}
                  className={`
                    w-3
                    h-3
                    ${star <= Math.round(rating)
                      ? 'text-yellow-500 fill-current'
                      : 'text-white/10'
                    }
                  `}
                />

              )
            )}

          </div>

          <span className="text-[10px] text-white/40">
            {rating.toFixed(1)}
          </span>

          <span className="text-[10px] text-white/20">
            ({reviewsCount})
          </span>

        </div>


        {/* =================================================
            PRICE
        ================================================== */}

        <div className="flex items-baseline gap-3 mt-4">

          {hasPrice ? (
            <>
              <span className="
                font-semibold
                text-sm
                text-white
              ">
                ₹{displayPrice.toLocaleString('en-IN')}
              </span>

              {hasDiscount && (
                <span className="
                  text-[11px]
                  text-white/25
                  line-through
                ">
                  ₹{price.toLocaleString('en-IN')}
                </span>
              )}
            </>
          ) : (
            <span className="
              text-[11px]
              font-semibold
              tracking-wider
              uppercase
              text-crimson
            ">
              Price Coming Soon
            </span>
          )}

        </div>


        {/* =================================================
            BOTTOM LINE
        ================================================== */}

        <div className="
          flex
          items-center
          justify-between
          mt-5
          pt-4
          border-t
          border-white/5
        ">

          <span className={`
            text-[8px]
            uppercase
            tracking-[0.2em]
            ${stock > 0
              ? stock <= 5
                ? 'text-yellow-500'
                : 'text-emerald-500'
              : 'text-red-500'
            }
          `}>

            {stock > 0
              ? stock <= 5
                ? 'Limited Stock'
                : 'In Stock'
              : 'Sold Out'}

          </span>


          <button
            type="button"
            onClick={handleAddToCart}
            disabled={
              !hasPrice ||
              stock <= 0 ||
              adding
            }
            className="
              text-[8px]
              uppercase
              tracking-[0.2em]
              text-white/40
              hover:text-crimson
              disabled:opacity-20
              transition-colors
            "
          >

            {!hasPrice
              ? 'Price Soon'
              : added
                ? 'Added'
                : adding
                  ? 'Adding...'
                  : stock <= 0
                    ? 'Unavailable'
                    : 'Add to Bag'}

          </button>

        </div>

      </div>

    </article>
  );
};

export default ProductCard;