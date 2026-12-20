import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import {
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowLeft,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

const Cart = () => {
  const { cartItems, updateQuantity, removeFromCart, totals } = useCart();
  const navigate = useNavigate();

  // EMPTY CART
  if (cartItems.length === 0) {
    return (
      <div className="min-h-[70vh] bg-black text-white flex items-center justify-center px-6 relative overflow-hidden">

        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="text-[30vw] font-bold tracking-[-0.1em] text-white/[0.025]">
            BAG
          </span>
        </div>

        <div className="relative text-center max-w-lg">

          <div className="w-20 h-20 mx-auto mb-8 rounded-full border border-white/10 flex items-center justify-center">
            <ShoppingBag className="w-7 h-7 text-white/30" />
          </div>

          <p className="text-crimson text-[9px] uppercase tracking-[0.5em] mb-5">
            Crown $ Cuff
          </p>

          <h1 className="font-playfair text-4xl md:text-6xl leading-none">
            Your bag is
            <br />
            <span className="italic text-white/30">
              waiting.
            </span>
          </h1>

          <p className="text-sm leading-7 text-white/40 mt-6 max-w-sm mx-auto">
            Your shopping bag is currently empty.
            Discover something worth wearing.
          </p>

          <Link
            to="/shop"
            className="
              group
              inline-flex
              items-center
              gap-4
              mt-9
              bg-crimson
              text-white
              px-8
              py-4
              text-[10px]
              uppercase
              tracking-[0.3em]
              font-semibold
              hover:bg-white
              hover:text-black
              transition-colors
              duration-500
            "
          >
            Explore Collection

            <ArrowRight className="w-4 h-4 transition-transform duration-500 group-hover:translate-x-2" />
          </Link>

        </div>
      </div>
    );
  }

  return (
    <div className="bg-black text-white min-h-screen overflow-hidden">

      {/* PAGE INTRO */}

      <section className="
        relative
        pt-32
        pb-16
        md:pt-40
        md:pb-20
        border-b
        border-white/[0.07]
        overflow-hidden
      ">

        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="
            text-[25vw]
            font-bold
            tracking-[-0.1em]
            text-white/[0.025]
          ">
            BAG
          </span>
        </div>

        <div className="
          relative
          max-w-[1600px]
          mx-auto
          px-6
          sm:px-10
          lg:px-16
        ">

          <p className="
            text-crimson
            text-[9px]
            uppercase
            tracking-[0.5em]
            mb-5
          ">
            Crown $ Cuff
          </p>

          <div className="
            flex
            flex-col
            md:flex-row
            md:items-end
            md:justify-between
            gap-8
          ">

            <h1 className="
              font-playfair
              text-5xl
              sm:text-6xl
              md:text-8xl
              leading-[0.85]
              tracking-[-0.05em]
            ">
              Shopping
              <br />
              <span className="italic text-white/30">
                Bag.
              </span>
            </h1>

            <div className="md:text-right">

              <p className="
                text-[9px]
                uppercase
                tracking-[0.35em]
                text-white/30
              ">
                {cartItems.length}{' '}
                {cartItems.length === 1 ? 'Item' : 'Items'}
              </p>

              <p className="mt-2 text-sm text-white/50">
                Ready for checkout
              </p>

            </div>

          </div>

        </div>
      </section>


      {/* CART CONTENT */}

      <main className="
        max-w-[1600px]
        mx-auto
        px-6
        sm:px-10
        lg:px-16
        py-16
        md:py-20
      ">

        <div className="
          grid
          grid-cols-1
          lg:grid-cols-[1fr_420px]
          gap-12
          lg:gap-20
          items-start
        ">

          {/* CART ITEMS */}

          <div>

            <div className="
              flex
              items-center
              justify-between
              border-b
              border-white/10
              pb-5
            ">
              <p className="
                text-[9px]
                uppercase
                tracking-[0.35em]
                text-white/35
              ">
                Your Selection
              </p>

              <p className="
                text-[9px]
                uppercase
                tracking-[0.25em]
                text-white/25
              ">
                Price
              </p>
            </div>


            {cartItems.map((item) => {

              const product = item.product;

              if (!product) return null;

              const displayPrice =
                product.discountPrice || product.price;

              const lineTotal =
                displayPrice * item.quantity;

              return (
                <div
                  key={item._id || product._id}
                  className="
                    group
                    relative
                    py-7
                    border-b
                    border-white/[0.07]
                  "
                >

                  <div className="flex gap-5 sm:gap-7">

                    {/* IMAGE */}

                    <Link
                      to={`/products/${product.slug}`}
                      className="
                        relative
                        w-28
                        h-32
                        sm:w-36
                        sm:h-40
                        flex-shrink-0
                        overflow-hidden
                        bg-[#0b0b0b]
                      "
                    >
                      <img
                        src={product.images?.[0]}
                        alt={product.name}
                        className="
                          w-full
                          h-full
                          object-cover
                          transition-transform
                          duration-700
                          group-hover:scale-110
                        "
                      />
                    </Link>


                    {/* PRODUCT INFO */}

                    <div className="
                      flex-1
                      min-w-0
                      flex
                      flex-col
                      justify-between
                    ">

                      <div>

                        <p className="
                          text-[8px]
                          uppercase
                          tracking-[0.3em]
                          text-crimson
                          mb-2
                        ">
                          {product.brand}
                        </p>

                        <Link
                          to={`/products/${product.slug}`}
                        >
                          <h2 className="
                            font-playfair
                            text-lg
                            sm:text-xl
                            leading-tight
                            text-white
                            hover:text-crimson
                            transition-colors
                          ">
                            {product.name}
                          </h2>
                        </Link>

                      </div>


                      <div className="
                        flex
                        flex-wrap
                        items-end
                        justify-between
                        gap-5
                        mt-6
                      ">

                        {/* QUANTITY */}

                        <div>

                          <p className="
                            text-[8px]
                            uppercase
                            tracking-[0.25em]
                            text-white/25
                            mb-2
                          ">
                            Quantity
                          </p>

                          <div className="
                            flex
                            items-center
                            border
                            border-white/10
                            w-fit
                          ">

                            <button
                              onClick={() =>
                                updateQuantity(
                                  product._id,
                                  item.quantity - 1
                                )
                              }
                              className="
                                w-8
                                h-8
                                flex
                                items-center
                                justify-center
                                text-white/40
                                hover:text-white
                                hover:bg-white/5
                                transition-colors
                              "
                            >
                              <Minus className="w-3 h-3" />
                            </button>

                            <span className="
                              w-9
                              h-8
                              flex
                              items-center
                              justify-center
                              border-x
                              border-white/10
                              text-xs
                            ">
                              {item.quantity}
                            </span>

                            <button
                              onClick={() =>
                                updateQuantity(
                                  product._id,
                                  item.quantity + 1
                                )
                              }
                              className="
                                w-8
                                h-8
                                flex
                                items-center
                                justify-center
                                text-white/40
                                hover:text-white
                                hover:bg-white/5
                                transition-colors
                              "
                            >
                              <Plus className="w-3 h-3" />
                            </button>

                          </div>

                        </div>


                        {/* PRICE */}

                        <div className="text-right">

                          <p className="
                            text-[8px]
                            uppercase
                            tracking-[0.25em]
                            text-white/25
                            mb-2
                          ">
                            Total
                          </p>

                          <p className="text-base sm:text-lg font-semibold">
                            ₹{lineTotal.toLocaleString('en-IN')}
                          </p>

                        </div>

                      </div>

                    </div>


                    {/* REMOVE */}

                    <button
                      onClick={() =>
                        removeFromCart(product._id)
                      }
                      title="Remove item"
                      aria-label={`Remove ${product.name}`}
                      className="
                        absolute
                        top-7
                        right-0
                        text-white/20
                        hover:text-red-500
                        transition-colors
                      "
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                  </div>

                </div>
              );
            })}


            {/* CONTINUE SHOPPING */}

            <Link
              to="/shop"
              className="
                group
                inline-flex
                items-center
                gap-3
                mt-9
                text-[9px]
                uppercase
                tracking-[0.3em]
                text-white/40
                hover:text-white
                transition-colors
              "
            >
              <ArrowLeft className="
                w-4
                h-4
                transition-transform
                duration-500
                group-hover:-translate-x-2
              " />

              Continue Shopping
            </Link>

          </div>


          {/* ORDER SUMMARY */}

          <aside className="lg:sticky lg:top-28">

            <div className="
              relative
              bg-[#080808]
              border
              border-white/[0.08]
              p-7
              sm:p-9
            ">

              <p className="
                text-crimson
                text-[8px]
                uppercase
                tracking-[0.4em]
                mb-3
              ">
                Summary
              </p>

              <h2 className="
                font-playfair
                text-2xl
                md:text-3xl
              ">
                Order Details
              </h2>


              <div className="
                h-px
                bg-white/10
                my-7
              " />


              <div className="space-y-4 text-sm">

                <div className="flex justify-between">
                  <span className="text-white/40">
                    Subtotal
                  </span>

                  <span>
                    ₹{totals.subtotal.toLocaleString('en-IN')}
                  </span>
                </div>


                {totals.discount > 0 && (
                  <div className="
                    flex
                    justify-between
                    text-emerald-500
                  ">
                    <span>Discount</span>

                    <span>
                      -₹{totals.discount.toLocaleString('en-IN')}
                    </span>
                  </div>
                )}


                <div className="flex justify-between">
                  <span className="text-white/40">
                    Shipping
                  </span>

                  <span>
                    {totals.shipping === 0
                      ? 'Free'
                      : `₹${totals.shipping.toLocaleString('en-IN')}`}
                  </span>
                </div>


                <div className="flex justify-between">
                  <span className="text-white/40">
                    Estimated Tax
                  </span>

                  <span>
                    ₹{totals.tax.toLocaleString('en-IN')}
                  </span>
                </div>

              </div>


              {/* TOTAL */}

              <div className="
                flex
                items-center
                justify-between
                border-t
                border-white/10
                mt-7
                pt-6
              ">

                <span className="
                  text-[9px]
                  uppercase
                  tracking-[0.3em]
                  text-white/40
                ">
                  Total
                </span>

                <span className="
                  font-playfair
                  text-3xl
                  text-crimson
                ">
                  ₹{totals.total.toLocaleString('en-IN')}
                </span>

              </div>


              {/* FREE SHIPPING */}

              {totals.shipping === 0 && totals.subtotal > 0 && (
                <div className="
                  flex
                  items-center
                  gap-3
                  mt-6
                  p-3
                  border
                  border-emerald-500/20
                  bg-emerald-500/[0.03]
                ">

                  <ShieldCheck className="
                    w-4
                    h-4
                    text-emerald-500
                  " />

                  <p className="
                    text-[9px]
                    uppercase
                    tracking-[0.15em]
                    text-emerald-500
                  ">
                    Complimentary shipping
                  </p>

                </div>
              )}


              {/* CHECKOUT */}

              <button
                onClick={() => navigate('/checkout')}
                className="
                  group
                  w-full
                  mt-7
                  bg-crimson
                  hover:bg-white
                  hover:text-black
                  text-white
                  py-4
                  flex
                  items-center
                  justify-center
                  gap-3
                  text-[10px]
                  uppercase
                  tracking-[0.3em]
                  font-semibold
                  transition-colors
                  duration-500
                "
              >
                Proceed to Checkout

                <ArrowRight className="
                  w-4
                  h-4
                  transition-transform
                  duration-500
                  group-hover:translate-x-2
                " />
              </button>


              <Link
                to="/shop"
                className="
                  block
                  text-center
                  mt-5
                  text-[9px]
                  uppercase
                  tracking-[0.25em]
                  text-white/30
                  hover:text-white
                  transition-colors
                "
              >
                Continue Shopping
              </Link>


              {/* SECURITY */}

              <div className="
                flex
                items-center
                justify-center
                gap-2
                mt-8
                pt-6
                border-t
                border-white/[0.06]
              ">

                <ShieldCheck className="w-3.5 h-3.5 text-white/20" />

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

          </aside>

        </div>

      </main>

    </div>
  );
};

export default Cart;