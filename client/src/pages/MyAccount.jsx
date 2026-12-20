import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { openOrderInvoice } from '../utils/printInvoice';
import {
  User,
  Package,
  MapPin,
  LogOut,
  ChevronRight,
  Clock,
  Eye,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Mail,
  Phone,
  CalendarDays,
  Truck,
  CheckCircle2,
  Circle,
  XCircle,
  ShoppingBag,
  Star,
  ExternalLink,
  Copy,
  Check,
  RefreshCw,
  Printer
} from 'lucide-react';

const MyAccount = () => {
  const { user, logout, updateProfile } = useAuth();

  const [searchParams] = useSearchParams();

  const [tab, setTab] = useState(
    searchParams.get('tab') || 'profile'
  );

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    phone: ''
  });

  const [profileMsg, setProfileMsg] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [reviewProduct, setReviewProduct] = useState(null);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  // Delhivery Tracking State
  const [trackingData, setTrackingData] = useState(null);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [copiedAwb, setCopiedAwb] = useState(false);

  const fetchLiveTracking = async (orderId) => {
    if (!orderId) return;
    setTrackingLoading(true);
    try {
      const { data } = await api.get(`/api/shipping/track/${orderId}`);
      setTrackingData(data);
    } catch (err) {
      console.warn('Live tracking query notice:', err.response?.data?.message || err.message);
    } finally {
      setTrackingLoading(false);
    }
  };

  useEffect(() => {
    if (selectedOrder) {
      setTrackingData(null);
      if (selectedOrder.shipment?.awb || selectedOrder.shippingDetails?.awb) {
        fetchLiveTracking(selectedOrder._id);
      }
    }
  }, [selectedOrder]);


  /* =====================================================
     LOAD USER PROFILE
  ====================================================== */

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || ''
      });
    }
  }, [user]);


  /* =====================================================
     LOAD ORDERS
  ====================================================== */

  useEffect(() => {
    if (tab === 'orders') {
      fetchOrders();
    }
  }, [tab]);


  const fetchOrders = async () => {
    setLoadingOrders(true);

    try {
      const { data } = await api.get('/api/orders');
      setOrders(data);
    } catch (err) {
      console.error('Fetch orders error:', err);
    } finally {
      setLoadingOrders(false);
    }
  };


  /* =====================================================
     UPDATE PROFILE
  ====================================================== */

  const handleProfileUpdate = async (e) => {
    e.preventDefault();

    setProfileMsg('');

    try {
      await updateProfile(profileForm);

      setProfileMsg(
        'Profile updated successfully.'
      );
    } catch (err) {
      setProfileMsg(
        err.response?.data?.message ||
        'Failed to update profile.'
      );
    }
  };

  const openReview = (item) => {
    setReviewProduct(item);
    setReviewRating(0);
    setReviewComment('');
    setReviewError('');
    setReviewSuccess('');
  };

  const closeReview = () => {
    if (reviewLoading) return;

    setReviewProduct(null);
    setReviewRating(0);
    setReviewComment('');
    setReviewError('');
    setReviewSuccess('');
  };

  const submitReview = async () => {
    if (!reviewProduct || !selectedOrder) return;

    if (!reviewRating) {
      setReviewError('Please select a rating.');
      return;
    }

    try {
      setReviewLoading(true);
      setReviewError('');
      setReviewSuccess('');

      await api.post('/api/reviews', {
        productId: reviewProduct.product,
        orderId: selectedOrder._id,
        rating: reviewRating,
        comment: reviewComment.trim(),
      });

      setReviewSuccess('Thank you. Your review has been submitted.');

      setTimeout(() => {
        closeReview();
      }, 1200);
    } catch (err) {
      setReviewError(
        err.response?.data?.message ||
        'Failed to submit review.'
      );
    } finally {
      setReviewLoading(false);
    }
  };
  /* =====================================================
     STATUS HELPERS
  ====================================================== */

  const getStatusClass = (status) => {
    const value = status?.toLowerCase();

    if (value === 'delivered') {
      return 'text-emerald-500';
    }

    if (value === 'shipped') {
      return 'text-blue-400';
    }

    if (value === 'processing') {
      return 'text-yellow-500';
    }

    if (value === 'confirmed') {
      return 'text-cyan-400';
    }

    if (value === 'cancelled') {
      return 'text-red-500';
    }

    return 'text-white/50';
  };


  const getStatusIcon = (status) => {
    const value = status?.toLowerCase();

    if (value === 'delivered') {
      return <CheckCircle2 className="w-4 h-4" />;
    }

    if (value === 'cancelled') {
      return <XCircle className="w-4 h-4" />;
    }

    if (value === 'shipped') {
      return <Truck className="w-4 h-4" />;
    }

    if (value === 'processing') {
      return <Package className="w-4 h-4" />;
    }

    return <Circle className="w-4 h-4" />;
  };


  /* =====================================================
     TABS
  ====================================================== */

  const tabs = [
    {
      id: 'profile',
      label: 'Profile',
      icon: User
    },
    {
      id: 'orders',
      label: 'My Orders',
      icon: Package
    },
    {
      id: 'addresses',
      label: 'Addresses',
      icon: MapPin
    }
  ];


  const changeTab = (newTab) => {
    setTab(newTab);
    setSelectedOrder(null);
    setProfileMsg('');
  };


  /* =====================================================
     ORDER DETAIL
  ====================================================== */

  if (!user) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center px-6">
        <div className="text-center">
          <h1 className="font-playfair text-4xl mb-4">
            Please sign in
          </h1>

          <p className="text-sm text-white/40 mb-8">
            Sign in to access your Crown $ Cuff account.
          </p>

          <Link
            to="/login"
            className="inline-flex items-center gap-3 bg-crimson px-7 py-4 text-xs uppercase tracking-widest font-semibold hover:bg-white hover:text-black transition-colors"
          >
            Sign In
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>
    );
  }


  return (
    <main className="min-h-screen bg-black text-white">


      {/* =====================================================
          HERO
      ====================================================== */}

      <section className="relative overflow-hidden border-b border-white/10">

        <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">

          <span className="text-[20vw] font-bold tracking-tight text-white/5 whitespace-nowrap select-none">
            ACCOUNT
          </span>

        </div>

        <div className="relative max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 pt-28 pb-20 md:pt-36 md:pb-24">

          <p className="text-crimson text-xs uppercase tracking-widest mb-6">
            Crown $ Cuff
          </p>

          <h1 className="font-playfair text-5xl md:text-7xl lg:text-8xl leading-none">
            My
            <span className="italic text-white/30">
              {' '}Account.
            </span>
          </h1>

          <p className="text-sm md:text-base text-white/40 leading-7 max-w-xl mt-8">
            Welcome back, {user.name || 'Crown member'}.
            Manage your profile, orders, and saved
            delivery addresses from one place.
          </p>

        </div>

      </section>


      {/* =====================================================
          ACCOUNT AREA
      ====================================================== */}

      <section className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-16 md:py-24">

        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-10 lg:gap-16">


          {/* =================================================
              SIDEBAR
          ================================================== */}

          <aside className="lg:sticky lg:top-28 lg:h-fit">

            <div className="border border-white/10 bg-[#080808] p-6">


              {/* USER */}

              <div className="pb-6 border-b border-white/10">

                <div className="w-14 h-14 border border-crimson/40 flex items-center justify-center text-crimson mb-5">
                  <User className="w-6 h-6" />
                </div>

                <p className="font-playfair text-xl">
                  {user.name || 'Crown Member'}
                </p>

                <p className="text-xs text-white/30 mt-2 break-all">
                  {user.email}
                </p>

              </div>


              {/* NAVIGATION */}

              <nav className="mt-6 space-y-2">

                {tabs.map((item) => {

                  const Icon = item.icon;

                  const active =
                    tab === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        changeTab(item.id)
                      }
                      className={`
                        w-full
                        flex
                        items-center
                        gap-3
                        px-4
                        py-4
                        text-xs
                        uppercase
                        tracking-widest
                        text-left
                        transition-colors
                        ${active
                          ? 'bg-crimson text-white'
                          : 'text-white/40 hover:text-white hover:bg-white/5'
                        }
                      `}
                    >

                      <Icon className="w-4 h-4" />

                      <span>
                        {item.label}
                      </span>

                      <ChevronRight className="w-3 h-3 ml-auto" />

                    </button>
                  );

                })}


                {/* LOGOUT */}

                <button
                  type="button"
                  onClick={logout}
                  className="w-full flex items-center gap-3 px-4 py-4 text-xs uppercase tracking-widest text-red-500/70 hover:text-red-500 hover:bg-red-500/5 transition-colors"
                >

                  <LogOut className="w-4 h-4" />

                  Sign Out

                </button>

              </nav>

            </div>


            {/* SECURITY */}

            <div className="flex items-center gap-3 mt-5 px-2">

              <ShieldCheck className="w-4 h-4 text-emerald-500/70" />

              <p className="text-[9px] uppercase tracking-widest text-white/20">
                Secure account
              </p>

            </div>

          </aside>


          {/* =================================================
              CONTENT
          ================================================== */}

          <div className="min-w-0">


            {/* =================================================
                PROFILE
            ================================================== */}

            {tab === 'profile' && (

              <div className="border border-white/10 bg-[#080808]">

                <div className="p-7 md:p-10 border-b border-white/10">

                  <p className="text-crimson text-xs uppercase tracking-widest mb-3">
                    Personal Information
                  </p>

                  <h2 className="font-playfair text-3xl md:text-4xl">
                    Profile
                  </h2>

                  <p className="text-sm text-white/30 mt-3">
                    Keep your account information up to date.
                  </p>

                </div>


                <div className="p-7 md:p-10">

                  {profileMsg && (

                    <div
                      className={`
                        px-4
                        py-4
                        mb-7
                        text-xs
                        border
                        ${profileMsg.includes('success')
                          ? 'bg-emerald-950/20 border-emerald-900 text-emerald-400'
                          : 'bg-red-950/20 border-red-900 text-red-400'
                        }
                      `}
                    >
                      {profileMsg}
                    </div>

                  )}


                  <form
                    onSubmit={handleProfileUpdate}
                    className="max-w-xl space-y-7"
                  >


                    {/* NAME */}

                    <div>

                      <label className="block text-xs uppercase tracking-widest text-white/40 mb-3">
                        Full Name
                      </label>

                      <div className="relative">

                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />

                        <input
                          type="text"
                          value={profileForm.name}
                          onChange={(e) =>
                            setProfileForm({
                              ...profileForm,
                              name: e.target.value
                            })
                          }
                          className="w-full bg-black border border-white/10 px-4 pl-11 py-4 text-sm text-white outline-none focus:border-crimson transition-colors"
                        />

                      </div>

                    </div>


                    {/* EMAIL */}

                    <div>

                      <label className="block text-xs uppercase tracking-widest text-white/40 mb-3">
                        Email Address
                      </label>

                      <div className="relative">

                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />

                        <input
                          type="email"
                          value={profileForm.email}
                          disabled
                          className="w-full bg-black border border-white/10 px-4 pl-11 py-4 text-sm text-white/30 cursor-not-allowed"
                        />

                      </div>

                      <p className="text-[10px] text-white/20 mt-2">
                        Your email address cannot be changed here.
                      </p>

                    </div>


                    {/* PHONE */}

                    <div>

                      <label className="block text-xs uppercase tracking-widest text-white/40 mb-3">
                        Phone Number
                      </label>

                      <div className="relative">

                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />

                        <input
                          type="tel"
                          value={profileForm.phone}
                          onChange={(e) =>
                            setProfileForm({
                              ...profileForm,
                              phone: e.target.value
                            })
                          }
                          placeholder="+91 XXXXX XXXXX"
                          className="w-full bg-black border border-white/10 px-4 pl-11 py-4 text-sm text-white placeholder-white/20 outline-none focus:border-crimson transition-colors"
                        />

                      </div>

                    </div>


                    {/* SAVE */}

                    <button
                      type="submit"
                      className="group inline-flex items-center gap-3 bg-crimson text-white px-8 py-4 text-xs uppercase tracking-widest font-semibold hover:bg-white hover:text-black transition-colors"
                    >

                      Save Changes

                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />

                    </button>

                  </form>

                </div>

              </div>

            )}


            {/* =================================================
                ORDERS
            ================================================== */}

            {tab === 'orders' && !selectedOrder && (

              <div className="border border-white/10 bg-[#080808]">

                <div className="p-7 md:p-10 border-b border-white/10">

                  <p className="text-crimson text-xs uppercase tracking-widest mb-3">
                    Purchase History
                  </p>

                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">

                    <div>

                      <h2 className="font-playfair text-3xl md:text-4xl">
                        My Orders
                      </h2>

                      <p className="text-sm text-white/30 mt-3">
                        View your recent Crown $ Cuff purchases.
                      </p>

                    </div>

                    <span className="text-xs uppercase tracking-widest text-white/20">
                      {orders.length} Order{orders.length !== 1 ? 's' : ''}
                    </span>

                  </div>

                </div>


                <div className="p-7 md:p-10">

                  {loadingOrders ? (

                    <div className="flex flex-col items-center justify-center py-20">

                      <div className="w-8 h-8 border-2 border-crimson border-t-transparent rounded-full animate-spin" />

                      <p className="text-xs uppercase tracking-widest text-white/30 mt-5">
                        Loading orders
                      </p>

                    </div>

                  ) : orders.length === 0 ? (

                    <div className="text-center py-20">

                      <ShoppingBag className="w-12 h-12 text-white/10 mx-auto mb-6" />

                      <h3 className="font-playfair text-2xl">
                        No orders yet
                      </h3>

                      <p className="text-sm text-white/30 mt-3">
                        Your Crown $ Cuff collection starts here.
                      </p>

                      <Link
                        to="/shop"
                        className="inline-flex items-center gap-3 mt-7 bg-crimson px-7 py-4 text-xs uppercase tracking-widest font-semibold hover:bg-white hover:text-black transition-colors"
                      >
                        Explore Collection
                        <ArrowRight className="w-4 h-4" />
                      </Link>

                    </div>

                  ) : (

                    <div className="space-y-4">

                      {orders.map((order) => (

                        <div
                          key={order._id}
                          className="border border-white/10 p-5 md:p-6 hover:border-white/20 transition-colors"
                        >

                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">


                            {/* ORDER INFO */}

                            <div>

                              <p className="text-[10px] uppercase tracking-widest text-white/30">
                                Order #{order._id?.slice(-8)}
                              </p>

                              <p className="flex items-center gap-2 text-xs text-white/40 mt-2">

                                <CalendarDays className="w-3 h-3" />

                                {new Date(
                                  order.createdAt
                                ).toLocaleDateString(
                                  'en-IN',
                                  {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric'
                                  }
                                )}

                              </p>

                            </div>


                            {/* STATUS */}

                            <div className="flex items-center gap-5">

                              <div
                                className={`flex items-center gap-2 ${getStatusClass(order.orderStatus)}`}
                              >

                                {getStatusIcon(
                                  order.orderStatus
                                )}

                                <span className="text-xs uppercase tracking-widest font-semibold">
                                  {order.orderStatus}
                                </span>

                              </div>

                              <p className="font-playfair text-xl">
                                ₹{Number(
                                  order.total || 0
                                ).toLocaleString('en-IN')}
                              </p>

                            </div>

                          </div>


                          {/* ITEMS */}

                          <div className="flex gap-2 mt-5 overflow-x-auto pb-1">

                            {order.items?.slice(0, 5).map(
                              (item, index) => (

                                <div
                                  key={index}
                                  className="w-14 h-14 flex-shrink-0 bg-[#111] border border-white/5 overflow-hidden"
                                >

                                  <img
                                    src={item.image}
                                    alt={item.name || 'Product'}
                                    className="w-full h-full object-cover"
                                  />

                                </div>

                              )
                            )}

                            {order.items?.length > 5 && (

                              <div className="w-14 h-14 flex-shrink-0 bg-[#111] border border-white/5 flex items-center justify-center text-xs text-white/30">
                                +{order.items.length - 5}
                              </div>

                            )}

                          </div>


                          {/* VIEW */}

                          <button
                            type="button"
                            onClick={() =>
                              setSelectedOrder(order)
                            }
                            className="group mt-5 flex items-center gap-2 text-[10px] uppercase tracking-widest text-crimson hover:text-white transition-colors"
                          >

                            <Eye className="w-3 h-3" />

                            View Order Details

                            <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />

                          </button>

                        </div>

                      ))}

                    </div>

                  )}

                </div>

              </div>

            )}


            {/* =================================================
                ORDER DETAILS
            ================================================== */}

            {tab === 'orders' && selectedOrder && (

              <div className="border border-white/10 bg-[#080808]">

                <div className="p-7 md:p-10 border-b border-white/10">

                  <button
                    type="button"
                    onClick={() =>
                      setSelectedOrder(null)
                    }
                    className="flex items-center gap-2 text-xs uppercase tracking-widest text-white/30 hover:text-white transition-colors mb-8"
                  >

                    <ArrowLeft className="w-4 h-4" />

                    Back to Orders

                  </button>

                  <p className="text-crimson text-xs uppercase tracking-widest mb-3">
                    Order Details
                  </p>

                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">

                    <div>

                      <h2 className="font-playfair text-3xl md:text-4xl">
                        #{selectedOrder._id?.slice(-8)}
                      </h2>

                      <p className="text-xs text-white/30 mt-3 flex items-center gap-2">

                        <Clock className="w-3 h-3" />

                        {new Date(
                          selectedOrder.createdAt
                        ).toLocaleString('en-IN')}

                      </p>

                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => openOrderInvoice(selectedOrder)}
                        className="inline-flex items-center gap-2 border border-white/20 px-4 py-2 text-[11px] uppercase tracking-widest text-white hover:border-crimson hover:text-crimson transition-colors"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Print Invoice
                      </button>
                      <div
                        className={`flex items-center gap-2 ${getStatusClass(selectedOrder.orderStatus)}`}
                      >

                        {getStatusIcon(
                          selectedOrder.orderStatus
                        )}

                        <span className="text-xs uppercase tracking-widest font-semibold">
                          {selectedOrder.orderStatus}
                        </span>

                      </div>
                    </div>

                  </div>

                </div>


                <div className="p-7 md:p-10">

                  {/* DELHIVERY COURIER TRACKING SECTION */}
                  {(selectedOrder.shipment?.awb || selectedOrder.shippingDetails?.awb || trackingData) && (
                    <div className="border border-white/10 bg-[#0c0c0c] p-6 mb-10">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5 mb-5">
                        <div className="flex items-center gap-3">
                          <span className="p-2.5 bg-crimson/10 border border-crimson/30 rounded-lg text-crimson">
                            <Truck className="w-5 h-5" />
                          </span>
                          <div>
                            <span className="text-[10px] uppercase tracking-[0.25em] text-white/40 block font-semibold">
                              Courier Partner: Delhivery Express
                            </span>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="font-mono text-sm font-bold text-white bg-black px-2.5 py-1 rounded border border-white/10">
                                AWB: {trackingData?.awb || selectedOrder.shipment?.awb || selectedOrder.shippingDetails?.awb}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  const awb = trackingData?.awb || selectedOrder.shipment?.awb || selectedOrder.shippingDetails?.awb;
                                  if (awb) {
                                    navigator.clipboard.writeText(awb);
                                    setCopiedAwb(true);
                                    setTimeout(() => setCopiedAwb(false), 2000);
                                  }
                                }}
                                className="text-xs text-white/50 hover:text-white p-1"
                                title="Copy AWB Number"
                              >
                                {copiedAwb ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => fetchLiveTracking(selectedOrder._id)}
                            disabled={trackingLoading}
                            className="px-3.5 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-xs uppercase tracking-widest text-white/80 rounded flex items-center gap-2 transition disabled:opacity-50"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${trackingLoading ? 'animate-spin' : ''}`} />
                            {trackingLoading ? 'Refreshing' : 'Refresh'}
                          </button>

                          <a
                            href={`https://www.delhivery.com/track/package/${trackingData?.awb || selectedOrder.shipment?.awb || selectedOrder.shippingDetails?.awb}`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-4 py-2 bg-crimson hover:bg-crimson/90 text-white text-xs uppercase tracking-widest font-semibold rounded flex items-center gap-1.5 transition"
                          >
                            Delhivery Portal <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>

                      {/* Status & Estimated Delivery */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-6 border-b border-white/5">
                        <div>
                          <p className="text-[10px] uppercase tracking-widest text-white/40 mb-1">
                            Order &amp; Shipment Confirmation
                          </p>
                          <p className="text-sm font-semibold text-white">
                            {selectedOrder.paymentStatus === 'paid' ? 'Order Confirmed' : 'Order Placed'} • Shipment Confirmed
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-widest text-white/40 mb-1">
                            Current Shipping Status
                          </p>
                          <p className="text-sm font-semibold text-emerald-400 capitalize">
                            {trackingData?.statusDescription || selectedOrder.shipment?.statusDescription || selectedOrder.orderStatus}
                          </p>
                        </div>
                        {(trackingData?.estimatedDeliveryDate || selectedOrder.shipment?.estimatedDeliveryDate || selectedOrder.shippingDetails?.estimatedDeliveryDate) && (
                          <div>
                            <p className="text-[10px] uppercase tracking-widest text-white/40 mb-1">
                              Estimated Delivery
                            </p>
                            <p className="text-sm font-semibold text-white">
                              {new Date(trackingData?.estimatedDeliveryDate || selectedOrder.shipment?.estimatedDeliveryDate || selectedOrder.shippingDetails?.estimatedDeliveryDate).toLocaleDateString('en-IN', {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric'
                              })}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Tracking Events Timeline */}
                      {trackingData?.trackingEvents?.length > 0 && (
                        <div className="pt-6">
                          <p className="text-[10px] uppercase tracking-widest text-white/40 mb-4 font-semibold">
                            Tracking Timeline
                          </p>
                          <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
                            {trackingData.trackingEvents.map((event, idx) => (
                              <div key={idx} className="flex gap-3 text-xs">
                                <div className="flex flex-col items-center">
                                  <div className="w-2.5 h-2.5 rounded-full bg-crimson" />
                                  {idx < trackingData.trackingEvents.length - 1 && (
                                    <div className="w-px h-full bg-white/10 my-1" />
                                  )}
                                </div>
                                <div className="pb-3 flex-1">
                                  <p className="font-semibold text-white">{event.status}</p>
                                  <p className="text-white/40 mt-0.5">{event.description}</p>
                                  <p className="text-[10px] text-white/30 mt-1">
                                    {event.location ? `${event.location} • ` : ''}
                                    {new Date(event.timestamp).toLocaleString('en-IN', {
                                      dateStyle: 'medium',
                                      timeStyle: 'short'
                                    })}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* ORDER SUMMARY */}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">

                    <div className="border border-white/10 p-5">

                      <p className="text-[10px] uppercase tracking-widest text-white/30 mb-3">
                        Shipping To
                      </p>

                      <p className="text-sm text-white">
                        {selectedOrder.shippingAddress?.fullName}
                      </p>

                      <p className="text-xs text-white/40 mt-1">
                        {selectedOrder.shippingAddress?.city}
                        {selectedOrder.shippingAddress?.state
                          ? `, ${selectedOrder.shippingAddress.state}`
                          : ''}
                      </p>

                      <p className="text-xs text-white/40">
                        {selectedOrder.shippingAddress?.postalCode}
                      </p>

                    </div>


                    <div className="border border-white/10 p-5">

                      <p className="text-[10px] uppercase tracking-widest text-white/30 mb-3">
                        Payment
                      </p>

                      <p className="text-sm text-white capitalize">
                        {selectedOrder.paymentMethod || 'Online Payment'}
                      </p>

                      <p className={`text-xs mt-2 ${selectedOrder.paymentStatus === 'paid'
                        ? 'text-emerald-500'
                        : 'text-yellow-500'
                        }`}>
                        {selectedOrder.paymentStatus}
                      </p>

                    </div>


                    <div className="border border-white/10 p-5">

                      <p className="text-[10px] uppercase tracking-widest text-white/30 mb-3">
                        Total
                      </p>

                      <p className="font-playfair text-2xl text-crimson">
                        ₹{Number(
                          selectedOrder.total || 0
                        ).toLocaleString('en-IN')}
                      </p>

                    </div>

                  </div>


                  {/* ITEMS */}

                  <div>

                    <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">

                      <p className="text-xs uppercase tracking-widest text-white/40">
                        Items
                      </p>

                      <p className="text-[10px] uppercase tracking-widest text-white/20">
                        {selectedOrder.items?.length || 0} Item
                        {selectedOrder.items?.length !== 1 ? 's' : ''}
                      </p>

                    </div>


                    <div className="space-y-4">

                      {selectedOrder.items?.map(
                        (item, index) => (

                          <div
                            key={index}
                            className="flex gap-4 border-b border-white/5 pb-4"
                          >

                            <div className="w-20 h-20 flex-shrink-0 bg-[#111] overflow-hidden">

                              <img
                                src={item.image}
                                alt={item.name || 'Product'}
                                className="w-full h-full object-cover"
                              />

                            </div>


                            <div className="flex-1 min-w-0">

                              <h3 className="font-playfair text-base truncate">
                                {item.name}
                              </h3>

                              <p className="text-xs text-white/30 mt-2">
                                Quantity: {item.quantity}
                              </p>

                              <p className="text-xs text-white/30 mt-1">
                                ₹{Number(
                                  item.price || 0
                                ).toLocaleString('en-IN')} each
                              </p>
                              {selectedOrder.orderStatus === 'delivered' && (
                                <button
                                  type="button"
                                  onClick={() => openReview(item)}
                                  className="inline-flex items-center gap-2 mt-4 text-[10px] uppercase tracking-widest text-crimson hover:text-white transition-colors"
                                >
                                  <Star className="w-3.5 h-3.5" />
                                  Review Product
                                </button>
                              )}
                            </div>


                            <div className="text-right">

                              <p className="text-sm font-semibold">
                                ₹{Number(
                                  (item.quantity || 0) *
                                  (item.price || 0)
                                ).toLocaleString('en-IN')}
                              </p>

                            </div>

                          </div>

                        )
                      )}

                    </div>

                  </div>


                  {/* TOTAL BREAKDOWN */}

                  <div className="mt-8 ml-auto max-w-sm space-y-3 border-t border-white/10 pt-6">

                    <div className="flex justify-between text-sm">

                      <span className="text-white/30">
                        Subtotal
                      </span>

                      <span>
                        ₹{Number(
                          selectedOrder.subtotal || 0
                        ).toLocaleString('en-IN')}
                      </span>

                    </div>


                    <div className="flex justify-between text-sm">

                      <span className="text-white/30">
                        Shipping
                      </span>

                      <span>
                        {Number(
                          selectedOrder.shipping || 0
                        ) === 0
                          ? 'Free'
                          : `₹${Number(
                            selectedOrder.shipping
                          ).toLocaleString('en-IN')}`}
                      </span>

                    </div>


                    <div className="flex justify-between text-sm">

                      <span className="text-white/30">
                        Tax
                      </span>

                      <span>
                        ₹{Number(
                          selectedOrder.tax || 0
                        ).toLocaleString('en-IN')}
                      </span>

                    </div>


                    <div className="flex justify-between border-t border-white/10 pt-4">

                      <span className="font-playfair text-lg">
                        Total
                      </span>

                      <span className="font-playfair text-2xl text-crimson">
                        ₹{Number(
                          selectedOrder.total || 0
                        ).toLocaleString('en-IN')}
                      </span>

                    </div>

                  </div>

                </div>

              </div>

            )}


            {/* =================================================
                ADDRESSES
            ================================================== */}

            {tab === 'addresses' && (

              <div className="border border-white/10 bg-[#080808]">

                <div className="p-7 md:p-10 border-b border-white/10">

                  <p className="text-crimson text-xs uppercase tracking-widest mb-3">
                    Delivery
                  </p>

                  <h2 className="font-playfair text-3xl md:text-4xl">
                    Saved Addresses
                  </h2>

                  <p className="text-sm text-white/30 mt-3">
                    Your saved delivery addresses appear here automatically after checkout.
                  </p>

                </div>


                <div className="p-7 md:p-10">

                  {(!user.addresses ||
                    user.addresses.length === 0) ? (

                    <div className="text-center py-20">

                      <MapPin className="w-12 h-12 text-white/10 mx-auto mb-6" />

                      <h3 className="font-playfair text-2xl">
                        No saved addresses
                      </h3>

                      <p className="text-sm text-white/30 max-w-sm mx-auto mt-3 leading-6">
                        Your delivery address will be
                        automatically saved after you place
                        your first order.
                      </p>

                      <Link
                        to="/shop"
                        className="inline-flex items-center gap-3 mt-7 bg-crimson px-7 py-4 text-xs uppercase tracking-widest font-semibold hover:bg-white hover:text-black transition-colors"
                      >
                        Start Shopping
                        <ArrowRight className="w-4 h-4" />
                      </Link>

                    </div>

                  ) : (

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                      {user.addresses.map(
                        (address, index) => (

                          <div
                            key={index}
                            className="border border-white/10 p-6 hover:border-white/20 transition-colors"
                          >

                            <div className="flex items-start justify-between gap-4">

                              <div className="w-10 h-10 border border-white/10 flex items-center justify-center text-crimson">

                                <MapPin className="w-4 h-4" />

                              </div>

                              {address.isDefault && (

                                <span className="text-[9px] uppercase tracking-widest text-crimson border border-crimson/30 px-2 py-1">
                                  Default
                                </span>

                              )}

                            </div>


                            <div className="mt-6">

                              <p className="text-sm text-white">
                                {address.street}
                              </p>

                              <p className="text-xs text-white/40 mt-2">
                                {address.city}, {address.state}
                              </p>

                              <p className="text-xs text-white/40">
                                {address.postalCode}
                              </p>

                              <p className="text-xs text-white/40">
                                {address.country}
                              </p>

                            </div>

                          </div>

                        )
                      )}

                    </div>

                  )}

                </div>

              </div>

            )}

          </div>

        </div>

      </section>
      {reviewProduct && (
        <div
          className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closeReview}
        >
          <div
            className="relative w-full max-w-xl bg-[#0b0b0b] border border-white/10 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close */}
            <button
              type="button"
              onClick={closeReview}
              className="absolute top-5 right-5 w-9 h-9 flex items-center justify-center border border-white/10 text-white/50 hover:text-white hover:border-white/30 transition"
            >
              ✕
            </button>

            <div className="p-7 md:p-9">

              {/* Header */}
              <div className="mb-7">
                <p className="text-[9px] uppercase tracking-[0.3em] text-crimson mb-2">
                  Crown & Cuff
                </p>

                <h2 className="font-playfair text-2xl md:text-3xl text-white">
                  Review Product
                </h2>

                <p className="text-xs text-white/30 mt-2">
                  Share your experience with this product.
                </p>
              </div>

              {/* Product */}
              <div className="flex gap-4 pb-6 border-b border-white/10">
                {reviewProduct.image && (
                  <img
                    src={reviewProduct.image}
                    alt={reviewProduct.name}
                    className="w-20 h-20 object-cover bg-white/5"
                  />
                )}

                <div className="flex-1">
                  <p className="text-[9px] uppercase tracking-[0.2em] text-white/30 mb-2">
                    Product
                  </p>

                  <h3 className="text-lg text-white">
                    {reviewProduct.name}
                  </h3>

                  <p className="text-xs text-white/30 mt-1">
                    Your verified purchase
                  </p>
                </div>
              </div>

              {/* Rating */}
              <div className="py-7 border-b border-white/10">
                <p className="text-[9px] uppercase tracking-[0.2em] text-white/40 mb-4">
                  Your Rating
                </p>

                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-1 transition-transform hover:scale-110"
                      aria-label={`${star} star`}
                    >
                      <Star
                        className={`w-7 h-7 transition-colors ${star <= reviewRating
                            ? 'text-yellow-500 fill-yellow-500'
                            : 'text-white/15 hover:text-yellow-500'
                          }`}
                      />
                    </button>
                  ))}

                  <span className="ml-3 text-xs text-white/40">
                    {reviewRating === 0
                      ? 'Select a rating'
                      : `${reviewRating} / 5`}
                  </span>
                </div>
              </div>

              {/* Comment */}
              <div className="py-7">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-[9px] uppercase tracking-[0.2em] text-white/40">
                    Your Review
                  </p>

                  <span className="text-[9px] text-white/20 uppercase tracking-wider">
                    Optional
                  </span>
                </div>

                <textarea
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Tell us about your experience..."
                  rows={5}
                  maxLength={1000}
                  className="w-full resize-none bg-white/[0.02] border border-white/10 px-4 py-4 text-sm text-white placeholder:text-white/20 outline-none focus:border-crimson transition-colors"
                />

                <div className="flex justify-end mt-2">
                  <span className="text-[9px] text-white/20">
                    {reviewComment.length}/1000
                  </span>
                </div>
              </div>

              {/* Error */}
              {reviewError && (
                <div className="mb-5 border border-red-500/20 bg-red-500/5 px-4 py-3 text-xs text-red-400">
                  {reviewError}
                </div>
              )}

              {/* Success */}
              {reviewSuccess && (
                <div className="mb-5 border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-xs text-emerald-400">
                  {reviewSuccess}
                </div>
              )}

              {/* Submit */}
              <button
                type="button"
                onClick={submitReview}
                disabled={reviewLoading}
                className="w-full py-4 bg-crimson text-white text-[9px] uppercase tracking-[0.25em] font-semibold hover:bg-white hover:text-black disabled:opacity-40 transition-colors"
              >
                {reviewLoading
                  ? 'Submitting...'
                  : 'Submit Review'}
              </button>

              <p className="text-center text-[9px] text-white/20 mt-4">
                Your review helps other customers make better choices.
              </p>

            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default MyAccount;