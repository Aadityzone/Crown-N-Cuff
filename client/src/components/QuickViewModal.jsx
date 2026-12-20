import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import {
  X,
  Star,
  ShoppingBag,
  Plus,
  Minus,
  ArrowUpRight,
  ShieldCheck,
  Check
} from 'lucide-react';

const QuickViewModal = ({ product, onClose }) => {
  const { addToCart } = useCart();

  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  /* =====================================================
     ESCAPE KEY + BODY LOCK
  ====================================================== */

  useEffect(() => {
    if (!product) return;

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener(
        'keydown',
        handleEscape
      );

      document.body.style.overflow =
        previousOverflow;
    };
  }, [product, onClose]);


  if (!product) {
    return null;
  }


  /* =====================================================
     PRODUCT VALUES
  ====================================================== */

  const stock =
    Number(product.stock || 0);

  const price =
    Number(product.price || 0);

  const discountPrice =
    Number(product.discountPrice || 0);

  const hasDiscount =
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

  const discountPercent =
    hasDiscount && price > 0
      ? Math.round(
        ((price - discountPrice) /
          price) *
        100
      )
      : 0;


  /* =====================================================
     ADD TO CART
  ====================================================== */

  const handleAddToCart = async () => {
    if (
      stock <= 0 ||
      adding
    ) {
      return;
    }

    setAdding(true);

    try {
      await addToCart(
        product,
        qty
      );

      setAdded(true);

      setTimeout(() => {
        setAdded(false);
        onClose();
      }, 900);

    } catch (err) {
      console.error(
        'Quick view cart error:',
        err
      );
      setAdding(false);
    }
  };


  /* =====================================================
     QUANTITY
  ====================================================== */

  const decreaseQty = () => {
    setQty((current) =>
      Math.max(1, current - 1)
    );
  };

  const increaseQty = () => {
    setQty((current) =>
      Math.min(stock, current + 1)
    );
  };


  return (
    <div
      className="
        fixed
        inset-0
        z-[100]
        bg-black/90
        backdrop-blur-md
        overflow-y-auto
        p-4
        sm:p-6
        md:p-10
        flex
        items-center
        justify-center
      "
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >

      {/* =================================================
          MODAL
      ================================================== */}

      <div
        className="
          relative
          w-full
          max-w-6xl
          bg-[#080808]
          border
          border-white/10
          shadow-2xl
          overflow-hidden
        "
      >

        {/* =================================================
            TOP BAR
        ================================================== */}

        <div className="
          h-16
          border-b
          border-white/10
          px-5
          sm:px-7
          flex
          items-center
          justify-between
        ">

          <div className="flex items-center gap-3">

            <span className="
              w-2
              h-2
              bg-crimson
              rounded-full
            " />

            <span className="
              text-[8px]
              uppercase
              tracking-[0.3em]
              text-white/30
            ">
              Quick View
            </span>

          </div>


          <button
            type="button"
            onClick={onClose}
            className="
              w-9
              h-9
              border
              border-white/10
              flex
              items-center
              justify-center
              text-white/40
              hover:text-white
              hover:border-white/30
              transition-colors
            "
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

        </div>


        {/* =================================================
            CONTENT
        ================================================== */}

        <div className="
          grid
          grid-cols-1
          lg:grid-cols-2
        ">


          {/* =================================================
              IMAGE
          ================================================== */}

          <div className="
            relative
            aspect-square
            lg:aspect-auto
            lg:min-h-[620px]
            bg-[#050505]
            overflow-hidden
          ">

            {product.images?.[0] ? (

              <img
                src={product.images[0]}
                alt={product.name}
                className="
                  w-full
                  h-full
                  object-cover
                  transition-transform
                  duration-1000
                  hover:scale-[1.03]
                "
              />

            ) : (

              <div className="
                w-full
                h-full
                flex
                items-center
                justify-center
                text-white/10
              ">
                No Image
              </div>

            )}


            {/* IMAGE GRADIENT */}

            <div className="
              absolute
              inset-0
              bg-gradient-to-t
              from-black/50
              via-transparent
              to-transparent
              pointer-events-none
            " />


            {/* DISCOUNT */}

            {hasDiscount && (

              <div className="
                absolute
                top-6
                left-6
                bg-crimson
                px-4
                py-2.5
                text-[8px]
                uppercase
                tracking-[0.2em]
                font-semibold
              ">
                Save {discountPercent}%
              </div>

            )}


            {/* BRAND */}

            <div className="
              absolute
              bottom-6
              left-6
            ">

              <p className="
                text-[8px]
                uppercase
                tracking-[0.3em]
                text-white/50
              ">
                {product.brand ||
                  'Crown $ Cuff'}
              </p>

            </div>

          </div>


          {/* =================================================
              DETAILS
          ================================================== */}

          <div className="
            p-6
            sm:p-8
            md:p-10
            lg:p-12
            flex
            flex-col
          ">


            {/* BRAND */}

            <p className="
              text-[9px]
              uppercase
              tracking-[0.3em]
              text-crimson
              mb-4
            ">
              {product.brand ||
                'Crown $ Cuff'}
            </p>


            {/* TITLE */}

            <h2 className="
              font-playfair
              text-3xl
              sm:text-4xl
              md:text-5xl
              leading-tight
              text-white
            ">
              {product.name}
            </h2>


            {/* RATING */}

            <div className="
              flex
              items-center
              gap-3
              mt-5
            ">

              <div className="flex gap-0.5">

                {[1, 2, 3, 4, 5].map(
                  (star) => (

                    <Star
                      key={star}
                      className={`
                        w-3.5
                        h-3.5
                        ${star <=
                          Math.round(rating)
                          ? 'text-yellow-500 fill-current'
                          : 'text-white/10'
                        }
                      `}
                    />

                  )
                )}

              </div>

              <span className="
                text-xs
                text-white/60
              ">
                {rating.toFixed(1)}
              </span>

              <span className="
                text-xs
                text-white/25
              ">
                {reviewsCount} reviews
              </span>

            </div>


            {/* PRICE */}

            <div className="
              mt-8
              py-6
              border-y
              border-white/10
            ">

              <div className="
                flex
                items-baseline
                gap-4
              ">

                <span className="
                  font-playfair
                  text-3xl
                  text-crimson
                ">
                  ₹{displayPrice.toLocaleString(
                    'en-IN'
                  )}
                </span>

                {hasDiscount && (

                  <span className="
                    text-sm
                    text-white/25
                    line-through
                  ">
                    ₹{price.toLocaleString(
                      'en-IN'
                    )}
                  </span>

                )}

              </div>

            </div>


            {/* DESCRIPTION */}

            <p className="
              text-sm
              text-white/40
              leading-7
              mt-7
              line-clamp-4
            ">
              {product.description ||
                'A carefully selected piece from the Crown $ Cuff collection, crafted for those who appreciate distinctive design and refined detail.'}
            </p>


            {/* PRODUCT DETAILS */}

            <div className="
              mt-7
              grid
              grid-cols-2
              gap-4
            ">

              <div className="
                border
                border-white/10
                p-4
              ">

                <p className="
                  text-[8px]
                  uppercase
                  tracking-[0.2em]
                  text-white/25
                  mb-2
                ">
                  Category
                </p>

                <p className="
                  text-xs
                  text-white/70
                  capitalize
                ">
                  {product.category ||
                    'Luxury'}
                </p>

              </div>


              <div className="
                border
                border-white/10
                p-4
              ">

                <p className="
                  text-[8px]
                  uppercase
                  tracking-[0.2em]
                  text-white/25
                  mb-2
                ">
                  Availability
                </p>

                <p className={`
                  text-xs
                  ${stock > 0
                    ? 'text-emerald-500'
                    : 'text-red-500'
                  }
                `}>

                  {stock > 0
                    ? stock <= 5
                      ? `Only ${stock} left`
                      : 'In Stock'
                    : 'Sold Out'}

                </p>

              </div>

            </div>


            {/* SKU */}

            {product.sku && (

              <p className="
                mt-5
                text-[8px]
                uppercase
                tracking-[0.2em]
                text-white/20
              ">
                SKU — {product.sku}
              </p>

            )}


            {/* =================================================
                ACTIONS
            ================================================== */}

            <div className="
              mt-auto
              pt-8
            ">


              {/* QUANTITY */}

              {stock > 0 && (

                <div className="
                  flex
                  items-center
                  justify-between
                  mb-5
                ">

                  <span className="
                    text-[9px]
                    uppercase
                    tracking-[0.2em]
                    text-white/30
                  ">
                    Quantity
                  </span>


                  <div className="
                    flex
                    items-center
                    border
                    border-white/10
                  ">

                    <button
                      type="button"
                      onClick={decreaseQty}
                      disabled={qty <= 1}
                      className="
                        w-10
                        h-10
                        flex
                        items-center
                        justify-center
                        text-white/40
                        hover:text-white
                        disabled:opacity-20
                        transition-colors
                      "
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>


                    <span className="
                      w-10
                      h-10
                      flex
                      items-center
                      justify-center
                      text-xs
                      border-x
                      border-white/10
                    ">
                      {qty}
                    </span>


                    <button
                      type="button"
                      onClick={increaseQty}
                      disabled={
                        qty >= stock
                      }
                      className="
                        w-10
                        h-10
                        flex
                        items-center
                        justify-center
                        text-white/40
                        hover:text-white
                        disabled:opacity-20
                        transition-colors
                      "
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>

                  </div>

                </div>

              )}


              {/* BUTTONS */}

              <div className="
                grid
                grid-cols-1
                sm:grid-cols-2
                gap-3
              ">

                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={
                    stock <= 0 ||
                    adding
                  }
                  className={`
                    py-4
                    flex
                    items-center
                    justify-center
                    gap-2
                    text-[9px]
                    uppercase
                    tracking-[0.2em]
                    font-semibold
                    transition-colors
                    ${added
                      ? 'bg-emerald-600 text-white'
                      : 'bg-crimson text-white hover:bg-white hover:text-black'
                    }
                    disabled:bg-white/5
                    disabled:text-white/20
                  `}
                >

                  {added ? (
                    <>
                      <Check className="w-4 h-4" />
                      Added
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      {adding
                        ? 'Adding...'
                        : stock > 0
                          ? 'Add to Bag'
                          : 'Sold Out'}
                    </>
                  )}

                </button>


                <Link
                  to={`/products/${product.slug}`}
                  onClick={onClose}
                  className="
                    py-4
                    border
                    border-white/15
                    flex
                    items-center
                    justify-center
                    gap-2
                    text-[9px]
                    uppercase
                    tracking-[0.2em]
                    font-semibold
                    text-white/70
                    hover:text-white
                    hover:border-white/40
                    transition-colors
                  "
                >

                  View Details

                  <ArrowUpRight className="w-3.5 h-3.5" />

                </Link>

              </div>


              {/* SECURITY */}

              <div className="
                flex
                items-center
                justify-center
                gap-2
                mt-5
              ">

                <ShieldCheck className="
                  w-3.5
                  h-3.5
                  text-emerald-500/60
                " />

                <span className="
                  text-[8px]
                  uppercase
                  tracking-[0.2em]
                  text-white/20
                ">
                  Secure checkout
                </span>

              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default QuickViewModal;