import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { openOrderInvoice } from '../utils/printInvoice';
import { Search, Package, Truck, Printer, ExternalLink, ArrowRight } from 'lucide-react';

const TrackOrder = () => {
  const { user } = useAuth();
  const [orderId, setOrderId] = useState('');
  const [contact, setContact] = useState(user?.email || '');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTrack = async (e) => {
    e.preventDefault();
    setError('');
    setOrder(null);

    if (!orderId.trim() || !contact.trim()) {
      setError('Enter both your Order ID and Email or Phone number.');
      return;
    }

    try {
      setLoading(true);
      const { data } = await api.post('/api/orders/track-guest', {
        orderId: orderId.trim(),
        contact: contact.trim()
      });
      setOrder(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to find matching order.');
    } finally {
      setLoading(false);
    }
  };

  const awb = order?.shipment?.awb || order?.shippingDetails?.awb;

  return (
    <main className="min-h-screen bg-black text-white px-6 py-20">
      <div className="max-w-3xl mx-auto">
        <p className="text-crimson text-xs uppercase tracking-widest mb-3">Order Lookup</p>
        <h1 className="font-playfair text-4xl md:text-6xl mb-4">Track Your Order</h1>
        <p className="text-sm text-white/45 mb-8 leading-6">
          Check your order status, Delhivery tracking AWB, and print your tax invoice using your Order ID and the email or phone number used at checkout.
          {user && (
            <>
              {' '}Or view all orders directly in{' '}
              <Link to="/my-account?tab=orders" className="text-crimson underline hover:text-white">
                My Account
              </Link>.
            </>
          )}
        </p>

        <form onSubmit={handleTrack} className="bg-[#0a0a0a] border border-white/10 p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs uppercase tracking-wider text-white/40 mb-2">
              Order ID (Full or Last 8 Chars)
            </label>
            <input
              type="text"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="e.g. A1B2C3D4"
              className="w-full bg-black border border-white/10 px-4 py-3.5 text-sm text-white placeholder-white/25 outline-none focus:border-crimson"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-white/40 mb-2">
              Checkout Email or Mobile
            </label>
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="you@example.com or 98XXXXXXXX"
              className="w-full bg-black border border-white/10 px-4 py-3.5 text-sm text-white placeholder-white/25 outline-none focus:border-crimson"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-crimson text-white py-4 text-xs uppercase tracking-widest font-semibold hover:bg-white hover:text-black disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
            >
              <Search className="w-4 h-4" />
              {loading ? 'Searching Order...' : 'Find Order'}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        </form>

        {error && (
          <div className="mt-6 border border-red-900 bg-red-950/30 p-4 text-xs text-red-400">
            {error}
          </div>
        )}

        {order && (
          <div className="mt-8 bg-[#0a0a0a] border border-white/10 p-6 md:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <p className="text-xs uppercase tracking-widest text-crimson">
                  Order #{String(order._id).slice(-8).toUpperCase()}
                </p>
                <p className="text-xs text-white/40 mt-1">
                  Placed on {new Date(order.createdAt).toLocaleString('en-IN')}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-3 py-1 border border-white/15 text-xs uppercase tracking-wider text-white">
                  {order.orderStatus}
                </span>
                <button
                  type="button"
                  onClick={() => openOrderInvoice(order)}
                  className="inline-flex items-center gap-2 border border-crimson text-crimson px-4 py-1.5 text-xs uppercase tracking-wider hover:bg-crimson hover:text-white transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Invoice
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div className="border border-white/10 p-4">
                <p className="text-[10px] uppercase tracking-wider text-white/40 mb-1">Payment</p>
                <p className="uppercase">{order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentMethod}</p>
                <p className="text-xs text-white/45 mt-1 capitalize">{order.paymentStatus}</p>
              </div>
              <div className="border border-white/10 p-4">
                <p className="text-[10px] uppercase tracking-wider text-white/40 mb-1">Total</p>
                <p className="font-playfair text-2xl text-crimson">₹{Number(order.total || 0).toLocaleString('en-IN')}</p>
              </div>
              <div className="border border-white/10 p-4">
                <p className="text-[10px] uppercase tracking-wider text-white/40 mb-1">Shipping</p>
                <p className="text-xs text-white/75">{order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.postalCode}</p>
              </div>
            </div>

            <div className="border border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Truck className="w-5 h-5 text-crimson" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-white/40">Delhivery Express</p>
                  <p className="text-sm font-medium mt-0.5">
                    {awb ? `AWB: ${awb}` : 'Preparing shipment / awaiting AWB'}
                  </p>
                </div>
              </div>
              {awb && (
                <a
                  href={`https://www.delhivery.com/track-v2/package/${encodeURIComponent(awb)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-crimson hover:text-white"
                >
                  Track on Delhivery <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            <div className="space-y-3">
              <p className="text-xs uppercase tracking-widest text-white/40 flex items-center gap-2">
                <Package className="w-4 h-4 text-crimson" /> Items Ordered
              </p>
              {order.items?.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between border-b border-white/5 pb-3 text-sm">
                  <span>{item.quantity}x {item.name}</span>
                  <span>₹{(Number(item.price || 0) * Number(item.quantity || 1)).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

export default TrackOrder;
