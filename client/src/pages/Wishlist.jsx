import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import {
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight,
  ArrowLeft,
  Check,
  Sparkles,
  ShieldCheck
} from 'lucide-react';

const Wishlist = () => {
  const {
    wishlist,
    removeFromWishlist,
    loading
  } = useWishlist();

  const { addToCart } = useCart();

  const [movingId, setMovingId] = useState(null);
  const [movedId, setMovedId] = useState(null);


  /* =====================================================
     MOVE TO CART
  ====================================================== */

  const handleMoveToCart = async (product) => {
    try {
      setMovingId(product._id);

      await addToCart(product, 1);
      await removeFromWishlist(product._id);

      setMovedId(product._id);

      setTimeout(() => {
        setMovedId(null);
      }, 1800);

    } catch (err) {
      console.error(
        'Move to cart error:',
        err
      );
    } finally {
      setMovingId(null);
    }
  };


  /* =====================================================
     LOADING
  ====================================================== */

  if (loading) {
    return (
      <main className="min-h-screen bg-black flex items-center justify-center">

        <div className="text-center">

          <div className="w-10 h-10 border-2 border-white/10 border-t-crimson rounded-full animate-spin mx-auto" />

          <p className="text-[9px] uppercase tracking-[0.3em] text-white/30 mt-6">
            Loading Wishlist
          </p>

        </div>

      </main>
    );
  }


  /* =====================================================
     EMPTY WISHLIST
  ====================================================== */

  if (!wishlist || wishlist.length === 0) {
    return (
      <main className="min-h-screen bg-black text-white">


        {/* HERO */}

        <section className="relative overflow-hidden border-b border-white/10">

          <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">

            <span className="font-playfair text-[22vw] leading-none text-white/[0.025] whitespace-nowrap select-none">
              DESIRE
            </span>

          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-8 pb-6 md:pt-32 md:pb-20">

            <p className="text-crimson text-[10px] uppercase tracking-[0.35em] mb-5">
              Crown $ Cuff
            </p>

            <h1 className="font-playfair text-5xl md:text-7xl lg:text-8xl leading-none">
              Your
              <span className="italic text-white/30">
                {' '}Wishlist.
              </span>
            </h1>

          </div>

        </section>


        {/* EMPTY */}

        <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-8 md:py-20">

          <div className="min-h-[450px] border border-white/10 bg-[#080808] flex items-center justify-center text-center px-6">

            <div>

              <div className="w-20 h-20 border border-white/10 flex items-center justify-center mx-auto mb-8">

                <Heart className="w-7 h-7 text-crimson" />

              </div>

              <p className="text-crimson text-[9px] uppercase tracking-[0.35em] mb-4">
                Nothing Saved
              </p>

              <h2 className="font-playfair text-3xl md:text-5xl">
                Your wishlist is empty.
              </h2>

              <p className="text-sm text-white/30 max-w-md mx-auto mt-5 leading-7">
                Discover pieces that speak to you and save
                them here for later.
              </p>

              <Link
                to="/shop"
                className="inline-flex items-center gap-3 mt-9 bg-crimson px-8 py-4 text-[10px] uppercase tracking-[0.2em] font-semibold hover:bg-white hover:text-black transition-colors"
              >
                Explore Collection
                <ArrowRight className="w-4 h-4" />
              </Link>

            </div>

          </div>

        </section>

      </main>
    );
  }


  /* =====================================================
     WISHLIST
  ====================================================== */

  return (
    <main className="min-h-screen bg-black text-white">


      {/* =================================================
          HERO
      ================================================== */}

      <section className="relative overflow-hidden border-b border-white/10">

        <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">

          <span className="font-playfair text-[22vw] leading-none text-white/[0.025] whitespace-nowrap select-none">
            DESIRE
          </span>

        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-8 pb-6 md:pt-32 md:pb-20">

          <div className="flex items-start gap-5">

            <Heart className="w-7 h-7 md:w-9 md:h-9 text-crimson mt-2 flex-shrink-0" />

            <div>

              <p className="text-crimson text-[10px] uppercase tracking-[0.35em] mb-5">
                Crown $ Cuff
              </p>

              <h1 className="font-playfair text-5xl md:text-7xl lg:text-8xl leading-none">
                Your
                <span className="italic text-white/30">
                  {' '}Wishlist.
                </span>
              </h1>

              <p className="text-sm text-white/30 max-w-xl mt-7 leading-7">
                The pieces you've chosen to keep close.
                Your personal selection of Crown $ Cuff.
              </p>

            </div>

          </div>

        </div>

      </section>


      {/* =================================================
          COLLECTION
      ================================================== */}

      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-14 md:py-20">


        {/* HEADER */}

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 border-b border-white/10 pb-7 mb-10">

          <div>

            <p className="text-[9px] uppercase tracking-[0.3em] text-white/25">
              Saved Collection
            </p>

            <h2 className="font-playfair text-3xl mt-2">
              {wishlist.length}{' '}
              {wishlist.length === 1
                ? 'Piece'
                : 'Pieces'}
            </h2>

          </div>

          <Link
            to="/shop"
            className="group inline-flex items-center gap-2 text-[9px] uppercase tracking-widest text-white/40 hover:text-white transition-colors"
          >
            Continue Exploring

            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />

          </Link>

        </div>


        {/* GRID */}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-12">

          {wishlist.map((item) => {

            const product =
              item.product || item;

            const displayPrice =
              Number(
                product.discountPrice ||
                product.price ||
                0
              );

            const originalPrice =
              Number(
                product.price || 0
              );

            const hasDiscount =
              product.discountPrice &&
              Number(product.discountPrice) <
              originalPrice;

            const isMoving =
              movingId === product._id;

            const isMoved =
              movedId === product._id;


            return (
              <article
                key={product._id}
                className="group"
              >


                {/* PRODUCT IMAGE */}

                <div className="relative aspect-square bg-[#080808] border border-white/10 overflow-hidden">

                  <Link
                    to={`/products/${product.slug}`}
                    className="block w-full h-full"
                  >

                    {product.images?.[0] ? (

                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                      />

                    ) : (

                      <div className="w-full h-full flex items-center justify-center text-white/10">
                        No Image
                      </div>

                    )}

                  </Link>


                  {/* TOP LABEL */}

                  <div className="absolute top-4 left-4">

                    <span className="bg-black/80 backdrop-blur-sm border border-white/10 px-3 py-1.5 text-[8px] uppercase tracking-[0.2em] text-white/50">
                      Saved
                    </span>

                  </div>


                  {/* REMOVE */}

                  <button
                    type="button"
                    onClick={() =>
                      removeFromWishlist(
                        product._id
                      )
                    }
                    className="absolute top-4 right-4 w-10 h-10 bg-black/80 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white/40 hover:text-red-500 hover:border-red-500/50 transition-colors"
                    aria-label="Remove from wishlist"
                  >

                    <Trash2 className="w-3.5 h-3.5" />

                  </button>


                  {/* IMAGE OVERLAY */}

                  <Link
                    to={`/products/${product.slug}`}
                    className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-500 bg-black/80 backdrop-blur-sm border-t border-white/10 py-4 text-center text-[9px] uppercase tracking-[0.25em] text-white"
                  >
                    View Piece
                  </Link>

                </div>


                {/* INFO */}

                <div className="pt-5">

                  <p className="text-[9px] uppercase tracking-[0.2em] text-white/25 mb-2">
                    {product.brand ||
                      'Crown $ Cuff'}
                  </p>

                  <Link
                    to={`/products/${product.slug}`}
                  >

                    <h3 className="font-playfair text-lg leading-tight text-white hover:text-crimson transition-colors">
                      {product.name}
                    </h3>

                  </Link>


                  {/* PRICE */}

                  <div className="flex items-center gap-3 mt-3">

                    <span className="text-sm font-semibold text-white">
                      ₹{displayPrice.toLocaleString(
                        'en-IN'
                      )}
                    </span>

                    {hasDiscount && (

                      <span className="text-xs text-white/25 line-through">
                        ₹{originalPrice.toLocaleString(
                          'en-IN'
                        )}
                      </span>

                    )}

                  </div>


                  {/* MOVE TO CART */}

                  <button
                    type="button"
                    onClick={() =>
                      handleMoveToCart(
                        product
                      )
                    }
                    disabled={isMoving}
                    className={`
                      w-full
                      mt-5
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
                      ${isMoved
                        ? 'bg-emerald-600 text-white'
                        : 'bg-crimson text-white hover:bg-white hover:text-black'
                      }
                    `}
                  >

                    {isMoved ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Added to Cart
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-3.5 h-3.5" />

                        {isMoving
                          ? 'Adding...'
                          : 'Move to Cart'}
                      </>
                    )}

                  </button>

                </div>

              </article>
            );
          })}

        </div>

      </section>


      {/* =================================================
          TRUST STRIP
      ================================================== */}

      <section className="border-t border-white/10">

        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-14">

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

            <div>

              <Heart className="w-5 h-5 text-crimson mb-5" />

              <p className="text-xs uppercase tracking-widest">
                Your Selection
              </p>

              <p className="text-xs text-white/25 leading-6 mt-2">
                Keep your favourite pieces saved while
                you explore the collection.
              </p>

            </div>


            <div>

              <ShoppingBag className="w-5 h-5 text-crimson mb-5" />

              <p className="text-xs uppercase tracking-widest">
                One Click Away
              </p>

              <p className="text-xs text-white/25 leading-6 mt-2">
                Move any saved piece directly into your
                shopping bag whenever you're ready.
              </p>

            </div>


            <div>

              <ShieldCheck className="w-5 h-5 text-crimson mb-5" />

              <p className="text-xs uppercase tracking-widest">
                Crown Standard
              </p>

              <p className="text-xs text-white/25 leading-6 mt-2">
                Every piece in the collection is selected
                with the Crown $ Cuff standard in mind.
              </p>

            </div>

          </div>

        </div>

      </section>


      {/* =================================================
          BOTTOM CTA
      ================================================== */}

      <section className="border-t border-white/10">

        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-8 md:py-20">

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">

            <div>

              <p className="text-crimson text-[9px] uppercase tracking-[0.3em] mb-4">
                Keep Looking
              </p>

              <h2 className="font-playfair text-3xl md:text-4xl">
                There's always another piece.
              </h2>

            </div>

            <Link
              to="/shop"
              className="group inline-flex items-center justify-center gap-3 bg-white text-black px-8 py-4 text-[10px] uppercase tracking-[0.2em] font-semibold hover:bg-crimson hover:text-white transition-colors"
            >

              Explore Collection

              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />

            </Link>

          </div>

        </div>

      </section>

    </main>
  );
};

export default Wishlist;