import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import api from '../services/api';
import { openOrderInvoice } from '../utils/printInvoice';

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  CreditCard,
  Truck,
  Package,
  ShieldCheck,
  Lock,
  MapPin,
  Tag,
  Banknote,
  Printer
} from 'lucide-react';

const Checkout = () => {
  const { user, checkUserSession } = useAuth();
  const { cartItems, totals, clearCart } = useCart();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);
  const [guestEmail, setGuestEmail] = useState(user?.email || '');
  const [paymentMethod, setPaymentMethod] = useState('razorpay');

  // Coupon state
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  const effectiveDiscountedSubtotal = totals.subtotal - totals.discount;
  const couponDiscount = appliedCoupon?.couponDiscount || 0;
  const netSubtotalAfterCoupon = Math.max(
    effectiveDiscountedSubtotal > 0 ? 1 : 0,
    effectiveDiscountedSubtotal - couponDiscount
  );
  const finalShipping = netSubtotalAfterCoupon > 500 || netSubtotalAfterCoupon === 0 ? 0 : 50;
  const finalTax = Math.round(netSubtotalAfterCoupon * 0.08);
  const finalTotal = netSubtotalAfterCoupon + finalShipping + finalTax;

  useEffect(() => {
    if (user?.email && !guestEmail) {
      setGuestEmail(user.email);
    }
  }, [user]);

  const defaultAddress =
    user?.addresses?.find((address) => address.isDefault) ||
    user?.addresses?.[0] ||
    {};

  const [shipping, setShipping] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: defaultAddress.street || '',
    landmark: '',
    city: defaultAddress.city || '',
    state: defaultAddress.state || '',
    postalCode: defaultAddress.postalCode || '',
    country: defaultAddress.country || 'India'
  });

  /* =========================
     LOAD RAZORPAY
  ========================= */

  useEffect(() => {
    const existingScript = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );

    if (existingScript) {
      return;
    }

    const script = document.createElement('script');

    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;

    script.onerror = () => {
      setError('Unable to load Razorpay. Please refresh the page.');
    };

    document.body.appendChild(script);
  }, []);

  /* =========================
     SHIPPING
  ========================= */

  const handleShippingChange = (event) => {
    const { name, value } = event.target;

    setShipping((previous) => ({
      ...previous,
      [name]: value
    }));

    setError('');
  };

  const VAGUE_ADDRESS_WORDS = new Set([
    'home', 'house', 'office', 'work', 'test', 'asdf', 'qwerty',
    'india', 'na', 'n/a', 'none', 'nil', 'same', 'address', 'street', 'unknown'
  ]);

  const evaluateAddress = (addr) => {
    const issues = [];
    const fullName = (addr.fullName || '').trim();
    const cleanPhone = (addr.phone || '').replace(/[^\d]/g, '').slice(-10);
    const cleanStreet = (addr.street || '').replace(/\s+/g, ' ').trim();
    const cleanLandmark = (addr.landmark || '').replace(/\s+/g, ' ').trim();
    const cleanCity = (addr.city || '').trim();
    const cleanState = (addr.state || '').trim();
    const cleanPin = (addr.postalCode || '').replace(/\s+/g, '');
    const cleanCountry = (addr.country || '').trim();

    if (fullName.length < 2 || !/[a-zA-Z]{2,}/.test(fullName)) {
      issues.push('Enter recipient full name.');
    }

    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      issues.push('Enter a valid 10-digit Indian mobile number (starting with 6–9).');
    }

    const streetWords = cleanStreet.split(' ').filter((w) => w.length >= 2);
    const hasSpecificNumberOrBuilding =
      /\d/.test(cleanStreet) ||
      /\b(flat|house|plot|room|shop|floor|tower|wing|block|sector|apt|apartment|bldg|building|road|rd|lane|marg|nagar|colony|enclave|street|st|phase|society|residency|villa)\b/i.test(cleanStreet);

    if (
      !cleanStreet ||
      VAGUE_ADDRESS_WORDS.has(cleanStreet.toLowerCase()) ||
      /(.)\1{4,}/.test(cleanStreet) ||
      cleanStreet.length < 15 ||
      streetWords.length < 3
    ) {
      issues.push(
        'Your street address is too vague. Include House/Flat No., Floor, Building/Apartment & Area (min 15 chars, 3+ words).'
      );
    } else if (!hasSpecificNumberOrBuilding && cleanLandmark.length < 5) {
      issues.push(
        'Address lacks a house/building number or landmark. Add a Flat/House No. or a specific Nearby Landmark so the courier can easily locate you.'
      );
    }

    if (cleanCity.length < 2 || !/[a-zA-Z]{2,}/.test(cleanCity)) {
      issues.push('Enter a valid city name.');
    }

    if (cleanState.length < 2 || !/[a-zA-Z]{2,}/.test(cleanState)) {
      issues.push('Enter a valid state name.');
    }

    if (!/^[1-9]\d{5}$/.test(cleanPin)) {
      issues.push('Enter a valid 6-digit Indian PIN code.');
    }

    if (cleanCountry.length < 2) {
      issues.push('Enter country.');
    }

    if (issues.length > 0) {
      return { level: 'weak', label: 'Vague or Incomplete Location', issues };
    }

    if (cleanLandmark.length < 4) {
      return {
        level: 'good',
        label: 'Good Address — Adding a landmark makes delivery even faster',
        issues: []
      };
    }

    return { level: 'strong', label: 'Strong — Exact & Easy to Locate', issues: [] };
  };

  const getFormattedShippingAddress = () => {
    const cleanStreet = shipping.street.replace(/\s+/g, ' ').trim();
    const cleanLandmark = shipping.landmark.replace(/\s+/g, ' ').trim();
    const combinedStreet = cleanLandmark
      ? (/^(near|opp|opposite|behind|beside|next to)\b/i.test(cleanLandmark)
          ? `${cleanStreet}, ${cleanLandmark}`
          : `${cleanStreet}, Near ${cleanLandmark}`)
      : cleanStreet;

    return {
      fullName: shipping.fullName.trim(),
      phone: shipping.phone.replace(/[^\d]/g, '').slice(-10),
      street: combinedStreet,
      city: shipping.city.trim(),
      state: shipping.state.trim(),
      postalCode: shipping.postalCode.replace(/\s+/g, ''),
      country: shipping.country.trim()
    };
  };

  const validateShipping = () => {
    const cleanEmail = (user?.email || guestEmail || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address so we can send your order receipt & tracking updates.');
      return false;
    }

    const evaluation = evaluateAddress(shipping);
    if (evaluation.issues.length > 0) {
      setError(
        `Please enter an exact, easy-to-locate address: ${evaluation.issues[0]}`
      );
      return false;
    }

    setError('');
    return true;
  };

  const handleApplyCoupon = async (e) => {
    if (e) e.preventDefault();
    setCouponError('');
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponError('Enter a promo code.');
      return;
    }

    try {
      setCouponLoading(true);
      const { data } = await api.post('/api/coupons/validate', {
        code,
        items: cartItems.map((item) => ({
          product: item.product._id,
          quantity: item.quantity
        }))
      });
      setAppliedCoupon(data);
      setCouponInput(data.code);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err.response?.data?.message || 'Invalid coupon code.');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponError('');
  };

  /* =========================
     ORDER ITEMS
  ========================= */

  const getOrderItems = () => {
    return cartItems.map((item) => ({
      product: item.product._id,
      name: item.product.name,
      image: item.product.images?.[0] || '',
      quantity: item.quantity,
      price:
        item.product.discountPrice ||
        item.product.price
    }));
  };

  /* =========================
     CREATE RAZORPAY ORDER
  ========================= */

  const createRazorpayOrder = async () => {
    const response = await api.post(
      '/api/orders/create-payment',
      {
        items: cartItems.map((item) => ({
          product: item.product._id,
          quantity: item.quantity
        })),
        shippingAddress: getFormattedShippingAddress(),
        guestEmail: (user?.email || guestEmail || '').trim().toLowerCase(),
        couponCode: appliedCoupon?.code || '',
        amount: finalTotal,
        currency: 'INR'
      }
    );

    return response.data;
  };

  /* =========================
     VERIFY PAYMENT
  ========================= */

  const verifyRazorpayPayment = async (payment) => {
    const response = await api.post(
      '/api/orders/verify-payment',
      {
        razorpay_order_id:
          payment.razorpay_order_id,

        razorpay_payment_id:
          payment.razorpay_payment_id,

        razorpay_signature:
          payment.razorpay_signature
      }
    );

    return response.data;
  };

  /* =========================
     CREATE DATABASE ORDER
  ========================= */

  const createDatabaseOrder = async (payment = null, method = 'razorpay') => {
    const isCod = method === 'cod';
    const response = await api.post(
      '/api/orders',
      {
        items: getOrderItems(),

        shippingAddress: getFormattedShippingAddress(),

        guestEmail: (user?.email || guestEmail || '').trim().toLowerCase(),

        couponCode: appliedCoupon?.code || '',

        subtotal: effectiveDiscountedSubtotal,

        discount: totals.discount,

        shipping: finalShipping,

        tax: finalTax,

        total: finalTotal,

        paymentMethod: isCod ? 'cod' : 'razorpay',

        ...(isCod
          ? {}
          : {
              razorpayOrderId: payment.razorpay_order_id,
              razorpayPaymentId: payment.razorpay_payment_id,
              razorpaySignature: payment.razorpay_signature
            })
      }
    );

    return response.data;
  };

  /* =========================
     PAYMENT
  ========================= */

  const handlePlaceOrder = async () => {
    if (submitting) {
      return;
    }

    if (!cartItems.length) {
      setError('Your cart is empty.');
      return;
    }

    setSubmitting(true);
    setError('');

    if (paymentMethod === 'cod') {
      try {
        const createdOrder = await createDatabaseOrder(null, 'cod');
        setPlacedOrder(createdOrder);
        setOrderId(createdOrder._id);
        if (user) {
          await checkUserSession();
        }
        await clearCart();
        setOrderPlaced(true);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          err.message ||
          'Unable to place Cash on Delivery order.'
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    try {
      if (!window.Razorpay) {
        throw new Error(
          'Razorpay is still loading. Please wait a moment.'
        );
      }

      const razorpayOrder =
        await createRazorpayOrder();

      const razorpayKey =
        razorpayOrder.key_id ||
        import.meta.env.VITE_RAZORPAY_KEY_ID;

      if (!razorpayKey) {
        throw new Error('Razorpay key is not configured.');
      }

      const options = {
        key: razorpayKey,

        amount:
          razorpayOrder.amount,

        currency:
          razorpayOrder.currency,

        name: 'Crown $ Cuff',

        description:
          'Crown $ Cuff Order',

        order_id:
          razorpayOrder.order_id,

        prefill: {
          name:
            shipping.fullName ||
            user?.name ||
            '',

          email:
            user?.email ||
            guestEmail ||
            '',

          contact:
            shipping.phone ||
            user?.phone ||
            ''
        },

        theme: {
          color: '#DC143C'
        },

        handler: async (payment) => {
          try {
            setSubmitting(true);
            setError('');

            await verifyRazorpayPayment(
              payment
            );

            const createdOrder =
              await createDatabaseOrder(
                payment,
                'razorpay'
              );

            setPlacedOrder(createdOrder);
            setOrderId(
              createdOrder._id
            );

            if (user) {
              await checkUserSession();
            }

            await clearCart();

            setOrderPlaced(true);
          } catch (err) {
            console.error(
              'Order processing error:',
              err
            );

            setError(
              err.response?.data?.message ||
              err.message ||
              'Payment succeeded but we could not complete your order.'
            );
          } finally {
            setSubmitting(false);
          }
        },

        modal: {
          ondismiss: () => {
            setSubmitting(false);
            setError(
              'Payment was cancelled.'
            );
          }
        }
      };

      const razorpay =
        new window.Razorpay(options);

      razorpay.on(
        'payment.failed',
        (response) => {
          console.error(
            'Payment failed:',
            response.error
          );

          setSubmitting(false);

          setError(
            response.error?.description ||
            'Payment failed. Please try again.'
          );
        }
      );

      razorpay.open();
    } catch (err) {
      console.error(
        'Razorpay error:',
        err
      );

      setError(
        err.response?.data?.message ||
        err.message ||
        'Unable to start payment.'
      );

      setSubmitting(false);
    }
  };

  /* =========================
     EMPTY CART
  ========================= */

  if (
    cartItems.length === 0 &&
    !orderPlaced
  ) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center px-6">

        <div className="text-center max-w-md">

          <Package className="w-16 h-16 mx-auto mb-6 text-white/20" />

          <p className="text-crimson text-xs uppercase tracking-widest mb-4">
            Crown $ Cuff
          </p>

          <h1 className="font-playfair text-4xl mb-4">
            Your Cart Is Empty
          </h1>

          <p className="text-white/40 text-sm leading-6">
            Discover something exceptional
            from our collection.
          </p>

          <button
            onClick={() => navigate('/shop')}
            className="mt-8 bg-crimson text-white px-8 py-4 text-xs uppercase tracking-widest hover:bg-white hover:text-black transition-colors"
          >
            Explore Collection
          </button>

        </div>

      </div>
    );
  }

  /* =========================
     SUCCESS
  ========================= */

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center px-6">

        <div className="text-center max-w-xl">

          <CheckCircle className="w-20 h-20 mx-auto mb-7 text-green-500" />

          <p className="text-green-500 text-xs uppercase tracking-widest mb-5">
            {placedOrder?.paymentMethod === 'cod' ? 'Order Confirmed (Cash on Delivery)' : 'Payment Confirmed'}
          </p>

          <h1 className="font-playfair text-5xl md:text-7xl leading-tight">
            Thank You
          </h1>

          <p className="text-white/40 mt-6 leading-7">
            Your order has been successfully
            placed and is now being prepared.
            {!user && ' A confirmation receipt has been sent to your email.'}
          </p>

          <div className="border border-white/10 mt-7 p-4 inline-flex gap-3">

            <span className="text-xs text-white/30 uppercase tracking-wider">
              Order ID
            </span>

            <span className="text-xs text-crimson">
              {orderId}
            </span>

          </div>

          <div className="flex flex-wrap gap-4 justify-center mt-10">

            {placedOrder && (
              <button
                onClick={() => openOrderInvoice(placedOrder)}
                className="border border-crimson text-crimson px-7 py-4 text-xs uppercase tracking-widest hover:bg-crimson hover:text-white transition-colors inline-flex items-center gap-2"
              >
                <Printer className="w-4 h-4" />
                Print Invoice
              </button>
            )}

            <button
              onClick={() =>
                navigate(
                  user ? '/my-account?tab=orders' : '/track-order'
                )
              }
              className="bg-white text-black px-7 py-4 text-xs uppercase tracking-widest hover:bg-crimson hover:text-white transition-colors"
            >
              {user ? 'View Orders' : 'Track Order'}
            </button>

            <button
              onClick={() =>
                navigate('/shop')
              }
              className="border border-white/10 px-7 py-4 text-xs uppercase tracking-widest hover:border-white transition-colors"
            >
              Continue Shopping
            </button>

          </div>

        </div>

      </div>
    );
  }

  /* =========================
     STEP DATA
  ========================= */

  const steps = [
    {
      number: 1,
      name: 'Shipping',
      icon: Truck
    },
    {
      number: 2,
      name: 'Review',
      icon: Package
    },
    {
      number: 3,
      name: 'Payment',
      icon: CreditCard
    }
  ];

  return (
    <div className="min-h-screen bg-black text-white">

      {/* =========================
          PAGE HEADER
      ========================= */}

      <div className="border-b border-white/10">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 md:py-20">

          <button
            onClick={() =>
              navigate('/cart')
            }
            className="flex items-center gap-2 text-xs uppercase tracking-widest text-white/40 hover:text-white transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Cart
          </button>

          <p className="text-crimson text-xs uppercase tracking-widest mb-5">
            Crown $ Cuff
          </p>

          <h1 className="font-playfair text-5xl md:text-7xl">
            Secure Checkout
          </h1>

        </div>

      </div>


      {/* =========================
          STEP INDICATOR
      ========================= */}

      <div className="max-w-3xl mx-auto px-6 py-10">

        <div className="flex items-center justify-center">

          {steps.map((item, index) => {

            const Icon = item.icon;

            const active =
              step === item.number;

            const completed =
              step > item.number;

            return (
              <React.Fragment
                key={item.number}
              >

                <div className="flex flex-col items-center">

                  <div
                    className={`
                      w-12
                      h-12
                      rounded-full
                      border
                      flex
                      items-center
                      justify-center
                      ${active
                        ? 'border-crimson text-crimson'
                        : completed
                          ? 'border-green-500 text-green-500'
                          : 'border-white/10 text-white/30'
                      }
                    `}
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  <span
                    className={`
                      mt-3
                      text-xs
                      uppercase
                      tracking-wider
                      ${active
                        ? 'text-crimson'
                        : completed
                          ? 'text-green-500'
                          : 'text-white/30'
                      }
                    `}
                  >
                    {item.name}
                  </span>

                </div>

                {index <
                  steps.length - 1 && (
                    <div
                      className={`
                      h-px
                      w-16
                      sm:w-24
                      mx-3
                      mb-7
                      ${step >
                          item.number
                          ? 'bg-crimson'
                          : 'bg-white/10'
                        }
                    `}
                    />
                  )}

              </React.Fragment>
            );
          })}

        </div>

      </div>


      {/* =========================
          ERROR
      ========================= */}

      {error && (
        <div className="max-w-5xl mx-auto px-6 mb-8">

          <div className="border border-red-800 bg-red-950/30 text-red-400 p-4 text-sm">
            {error}
          </div>

        </div>
      )}


      {/* =========================
          STEP 1
      ========================= */}

      {step === 1 && (
        <main className="max-w-6xl mx-auto px-4 sm:px-6 pb-10 md:pb-24">

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            <div className="lg:col-span-2 bg-[#0a0a0a] border border-white/10 p-7 md:p-10">

              <p className="text-crimson text-xs uppercase tracking-widest mb-3">
                Step 01
              </p>

              <h2 className="font-playfair text-3xl md:text-4xl mb-4">
                Shipping Details
              </h2>

              {!user && (
                <div className="mb-7 border border-white/10 bg-black p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-crimson font-semibold">
                      Guest Checkout Enabled
                    </p>
                    <p className="text-xs text-white/45 mt-1">
                      Checkout directly below, or sign in to save addresses &amp; view order history in one click.
                    </p>
                  </div>
                  <Link
                    to="/login"
                    state={{ from: { pathname: '/checkout' } }}
                    className="text-xs uppercase tracking-widest border border-white/20 px-4 py-2 text-white hover:border-crimson hover:text-crimson transition-colors whitespace-nowrap text-center"
                  >
                    Sign In
                  </Link>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                <div className="md:col-span-2">
                  <label className="block text-xs uppercase tracking-wider text-white/40 mb-2">
                    Email Address (For Receipt &amp; Order Tracking)
                  </label>
                  <input
                    type="email"
                    value={user?.email || guestEmail}
                    disabled={Boolean(user?.email)}
                    onChange={(e) => {
                      setGuestEmail(e.target.value);
                      setError('');
                    }}
                    placeholder="you@example.com"
                    className="w-full bg-black border border-white/10 px-4 py-4 text-sm text-white placeholder-white/25 outline-none focus:border-crimson transition-colors disabled:opacity-60"
                  />
                </div>

                {[
                  ['fullName', 'Full Name', 'e.g. Aarav Sharma'],
                  ['phone', 'Mobile Number (For Courier Call)', '10-digit mobile (e.g. 9820012345)'],
                  ['street', 'Exact House / Flat No., Building & Street', 'e.g. Flat 402, Sea Green Apartments, Worli Sea Face'],
                  ['landmark', 'Nearby Landmark (Recommended)', 'e.g. Opposite HDFC Bank / Near Metro Gate 2'],
                  ['city', 'City', 'e.g. Mumbai'],
                  ['state', 'State', 'e.g. Maharashtra'],
                  ['postalCode', '6-Digit PIN Code', 'e.g. 400018'],
                  ['country', 'Country', 'India']
                ].map(
                  ([name, label, placeholder]) => (
                    <div
                      key={name}
                      className={
                        name === 'street' || name === 'landmark'
                          ? 'md:col-span-2'
                          : ''
                      }
                    >

                      <label className="block text-xs uppercase tracking-wider text-white/40 mb-2">
                        {label}
                      </label>

                      <input
                        type="text"
                        name={name}
                        value={
                          shipping[name]
                        }
                        onChange={
                          handleShippingChange
                        }
                        placeholder={placeholder}
                        className="w-full bg-black border border-white/10 px-4 py-4 text-sm text-white placeholder-white/25 outline-none focus:border-crimson transition-colors"
                      />

                    </div>
                  )
                )}

              </div>

              {(() => {
                const status = evaluateAddress(shipping);
                const borderStyle =
                  status.level === 'strong'
                    ? 'border-green-800/60 bg-green-950/20 text-green-400'
                    : status.level === 'good'
                      ? 'border-amber-700/50 bg-amber-950/20 text-amber-300'
                      : 'border-white/10 bg-black text-white/60';
                return (
                  <div className={`mt-6 border p-4 text-xs leading-5 ${borderStyle}`}>
                    <p className="uppercase tracking-wider font-semibold mb-1">
                      Location Check: {status.label}
                    </p>
                    {status.issues.length > 0 ? (
                      <ul className="list-disc pl-4 space-y-1 text-white/55">
                        {status.issues.map((issue) => (
                          <li key={issue}>{issue}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-white/60">
                        Complete address verified for accurate Delhivery doorstep delivery.
                      </p>
                    )}
                  </div>
                );
              })()}

              <button
                onClick={() => {
                  if (
                    validateShipping()
                  ) {
                    setStep(2);
                  }
                }}
                className="w-full mt-8 bg-crimson py-4 text-xs uppercase tracking-widest font-semibold hover:bg-white hover:text-black transition-colors flex items-center justify-center gap-2"
              >
                Continue to Review
                <ArrowRight className="w-4 h-4" />
              </button>

            </div>


            <div className="space-y-5">

              <div className="bg-[#0a0a0a] border border-white/10 p-7">

                <MapPin className="w-6 h-6 text-crimson mb-5" />

                <h3 className="font-playfair text-xl mb-3">
                  Delivery
                </h3>

                <p className="text-sm text-white/40 leading-6">
                  Your order will be carefully
                  packaged and delivered to
                  your selected address.
                </p>

              </div>

              <div className="bg-[#0a0a0a] border border-white/10 p-7">

                <ShieldCheck className="w-6 h-6 text-green-500 mb-5" />

                <h3 className="font-playfair text-xl mb-3">
                  Secure Checkout
                </h3>

                <p className="text-sm text-white/40 leading-6">
                  Your checkout information
                  is securely handled.
                </p>

              </div>

            </div>

          </div>

        </main>
      )}


      {/* =========================
          STEP 2
      ========================= */}

      {step === 2 && (
        <main className="max-w-6xl mx-auto px-4 sm:px-6 pb-10 md:pb-24">

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            <div className="lg:col-span-2 bg-[#0a0a0a] border border-white/10 p-7 md:p-10">

              <p className="text-crimson text-xs uppercase tracking-widest mb-3">
                Step 02
              </p>

              <h2 className="font-playfair text-3xl md:text-4xl mb-8">
                Review Your Order
              </h2>

              <div className="space-y-5">

                {cartItems.map(
                  (item) => {

                    const product =
                      item.product;

                    const price =
                      product.discountPrice ||
                      product.price;

                    return (
                      <div
                        key={
                          item._id ||
                          product._id
                        }
                        className="flex gap-5 border-b border-white/10 pb-5"
                      >

                        <div className="w-24 h-24 bg-[#151515] flex-shrink-0 overflow-hidden">

                          <img
                            src={
                              product
                                .images?.[0]
                            }
                            alt={
                              product.name
                            }
                            className="w-full h-full object-cover"
                          />

                        </div>

                        <div className="flex-1">

                          <p className="text-xs text-crimson uppercase tracking-wider">
                            {product.brand}
                          </p>

                          <h3 className="font-playfair text-lg mt-2">
                            {product.name}
                          </h3>

                          <p className="text-xs text-white/40 mt-2">
                            Quantity: {item.quantity}
                          </p>

                        </div>

                        <p className="text-sm font-semibold">
                          ₹
                          {(
                            price *
                            item.quantity
                          ).toLocaleString(
                            'en-IN'
                          )}
                        </p>

                      </div>
                    );
                  }
                )}

              </div>

            </div>


            <div className="bg-[#0a0a0a] border border-white/10 p-7 h-fit">

              <p className="text-xs uppercase tracking-widest text-white/40 mb-6">
                Order Summary
              </p>

              <div className="space-y-4 text-sm">

                <div className="flex justify-between">
                  <span className="text-white/40">
                    Subtotal
                  </span>

                  <span>
                    ₹
                    {totals.subtotal.toLocaleString(
                      'en-IN'
                    )}
                  </span>
                </div>

                {totals.discount > 0 && (
                  <div className="flex justify-between text-green-500">

                    <span>
                      Product Savings
                    </span>

                    <span>
                      -₹
                      {totals.discount.toLocaleString(
                        'en-IN'
                      )}
                    </span>

                  </div>
                )}

                {couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Coupon ({appliedCoupon?.code})</span>
                    <span>-₹{couponDiscount.toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span className="text-white/40">
                    Shipping
                  </span>

                  <span>
                    {finalShipping === 0
                      ? 'Free'
                      : `₹${finalShipping.toLocaleString('en-IN')}`}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-white/40">
                    Tax (GST)
                  </span>

                  <span>
                    ₹{finalTax.toLocaleString('en-IN')}
                  </span>
                </div>

              </div>

              {/* COUPON BOX */}
              <div className="border-t border-white/10 mt-6 pt-5">
                <p className="text-[11px] uppercase tracking-wider text-white/40 mb-2 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-crimson" />
                  Promo / Coupon Code
                </p>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between bg-emerald-950/30 border border-emerald-800 px-3 py-2 text-xs">
                    <span className="text-emerald-400 font-semibold">
                      {appliedCoupon.code} applied (-₹{couponDiscount.toLocaleString('en-IN')})
                    </span>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="text-white/60 hover:text-white underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Enter code (e.g. CROWN10)"
                      className="flex-1 bg-black border border-white/10 px-3 py-2 text-xs text-white placeholder-white/25 outline-none focus:border-crimson uppercase"
                    />
                    <button
                      type="submit"
                      disabled={couponLoading}
                      className="bg-white/10 hover:bg-crimson text-white px-4 py-2 text-[11px] uppercase tracking-wider transition-colors"
                    >
                      {couponLoading ? '...' : 'Apply'}
                    </button>
                  </form>
                )}
                {couponError && (
                  <p className="text-[11px] text-red-400 mt-1.5">{couponError}</p>
                )}
              </div>

              <div className="border-t border-white/10 mt-6 pt-6 flex justify-between">

                <span className="uppercase tracking-wider text-xs text-white/40">
                  Total
                </span>

                <span className="font-playfair text-3xl text-crimson">
                  ₹{finalTotal.toLocaleString('en-IN')}
                </span>

              </div>

              <div className="border border-white/10 mt-7 p-4 flex gap-3">

                <MapPin className="w-5 h-5 text-crimson flex-shrink-0" />

                <div>

                  <p className="text-xs uppercase tracking-wider text-white/30 mb-2">
                    Delivering To
                  </p>

                  <p className="text-sm">
                    {shipping.fullName}
                  </p>

                  <p className="text-xs text-white/40 mt-1 leading-5">
                    {getFormattedShippingAddress().street},
                    {' '}
                    {shipping.city},
                    {' '}
                    {shipping.state}
                    {' '}
                    {shipping.postalCode}
                  </p>

                </div>

              </div>

              <button
                onClick={() =>
                  setStep(3)
                }
                className="w-full mt-6 bg-crimson py-4 text-xs uppercase tracking-widest font-semibold hover:bg-white hover:text-black transition-colors flex items-center justify-center gap-2"
              >
                Continue to Payment
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() =>
                  setStep(1)
                }
                className="w-full mt-4 text-xs uppercase tracking-wider text-white/40 hover:text-white"
              >
                Edit Shipping
              </button>

            </div>

          </div>

        </main>
      )}


      {/* =========================
          STEP 3
      ========================= */}

      {step === 3 && (
        <main className="max-w-6xl mx-auto px-4 sm:px-6 pb-10 md:pb-24">

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            <div className="lg:col-span-2 bg-[#0a0a0a] border border-white/10 p-7 md:p-10">

              <p className="text-crimson text-xs uppercase tracking-widest mb-3">
                Step 03
              </p>

              <h2 className="font-playfair text-3xl md:text-4xl mb-6">
                Choose Payment Method
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('razorpay')}
                  className={`border p-5 text-left transition-colors ${
                    paymentMethod === 'razorpay'
                      ? 'border-crimson bg-crimson/10'
                      : 'border-white/10 bg-black hover:border-white/30'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <CreditCard className="w-5 h-5 text-crimson" />
                    <span className="text-[10px] uppercase tracking-widest text-white/50">Instant</span>
                  </div>
                  <p className="font-playfair text-lg text-white">Pay Online</p>
                  <p className="text-xs text-white/40 mt-1">UPI, Cards, NetBanking via Razorpay</p>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`border p-5 text-left transition-colors ${
                    paymentMethod === 'cod'
                      ? 'border-crimson bg-crimson/10'
                      : 'border-white/10 bg-black hover:border-white/30'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <Banknote className="w-5 h-5 text-crimson" />
                    <span className="text-[10px] uppercase tracking-widest text-white/50">Delhivery COD</span>
                  </div>
                  <p className="font-playfair text-lg text-white">Cash on Delivery</p>
                  <p className="text-xs text-white/40 mt-1">Pay cash or UPI when your order arrives</p>
                </button>
              </div>

              <div className="border border-white/10 bg-black p-8 text-center">

                <div className="w-16 h-16 mx-auto rounded-full border border-crimson flex items-center justify-center mb-5">

                  {paymentMethod === 'cod' ? (
                    <Banknote className="w-6 h-6 text-crimson" />
                  ) : (
                    <CreditCard className="w-6 h-6 text-crimson" />
                  )}

                </div>

                <h3 className="font-playfair text-2xl">
                  {paymentMethod === 'cod'
                    ? 'Cash on Delivery (COD)'
                    : 'Razorpay Secure Checkout'}
                </h3>

                <p className="text-sm text-white/40 max-w-md mx-auto mt-4 leading-6">
                  {paymentMethod === 'cod'
                    ? 'Confirm your order now and pay ₹' + finalTotal.toLocaleString('en-IN') + ' to the Delhivery courier at doorstep delivery.'
                    : "Click the button below to open Razorpay's secure payment window."}
                </p>

              </div>

              <button
                onClick={
                  handlePlaceOrder
                }
                disabled={submitting}
                className="w-full mt-7 bg-crimson py-5 text-xs uppercase tracking-widest font-semibold hover:bg-white hover:text-black disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >

                {submitting
                  ? (paymentMethod === 'cod' ? 'Confirming Order...' : 'Opening Secure Checkout...')
                  : (paymentMethod === 'cod' ? 'Confirm Cash on Delivery Order' : 'Pay Securely with Razorpay')}

                {!submitting && (
                  <ArrowRight className="w-4 h-4" />
                )}

              </button>

              <button
                onClick={() =>
                  setStep(2)
                }
                disabled={submitting}
                className="w-full mt-5 text-xs uppercase tracking-wider text-white/40 hover:text-white disabled:opacity-30"
              >
                ← Back to Review
              </button>

              <div className="flex items-center justify-center gap-2 mt-8">

                <Lock className="w-4 h-4 text-white/30" />

                <span className="text-xs text-white/30 uppercase tracking-wider">
                  Secured by Razorpay
                </span>

              </div>

            </div>


            {/* =========================
                FINAL TOTAL
            ========================= */}

            <div className="bg-[#0a0a0a] border border-white/10 p-7 h-fit lg:sticky lg:top-28">

              <p className="text-xs uppercase tracking-widest text-white/40 mb-5">
                Final Amount
              </p>

              <p className="font-playfair text-4xl text-crimson">
                ₹
                {finalTotal.toLocaleString(
                  'en-IN'
                )}
              </p>

              <div className="h-px bg-white/10 my-7" />

              <div className="space-y-4 text-sm">

                <div className="flex justify-between">

                  <span className="text-white/40">
                    Items
                  </span>

                  <span>
                    {cartItems.reduce(
                      (sum, item) =>
                        sum +
                        item.quantity,
                      0
                    )}
                  </span>

                </div>

                {couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Coupon ({appliedCoupon?.code})</span>
                    <span>-₹{couponDiscount.toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div className="flex justify-between">

                  <span className="text-white/40">
                    Shipping
                  </span>

                  <span>
                    {finalShipping === 0
                      ? 'Free'
                      : `₹${finalShipping.toLocaleString('en-IN')}`}
                  </span>

                </div>

                <div className="flex justify-between">
                  <span className="text-white/40">Tax (GST)</span>
                  <span>₹{finalTax.toLocaleString('en-IN')}</span>
                </div>

              </div>

              <div className="mt-7 border border-green-900 bg-green-950/20 p-4 flex gap-3">

                <ShieldCheck className="w-5 h-5 text-green-500 flex-shrink-0" />

                <p className="text-xs text-green-500 leading-5">
                  Secure payment processing
                  with Razorpay.
                </p>

              </div>

            </div>

          </div>

        </main>
      )}

    </div>
  );
};

export default Checkout;