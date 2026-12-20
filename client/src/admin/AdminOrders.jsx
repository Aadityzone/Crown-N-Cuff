import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { openOrderInvoice } from '../utils/printInvoice';
import {
  Truck,
  Printer,
  Download,
  Calendar,
  ExternalLink,
  RefreshCw,
  Package,
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending', color: 'text-yellow-400', dot: 'bg-yellow-400' },
  { value: 'confirmed', label: 'Confirmed', color: 'text-blue-400', dot: 'bg-blue-400' },
  { value: 'processing', label: 'Processing', color: 'text-purple-400', dot: 'bg-purple-400' },
  { value: 'shipped', label: 'Shipped', color: 'text-cyan-400', dot: 'bg-cyan-400' },
  { value: 'out_for_delivery', label: 'Out for Delivery', color: 'text-orange-400', dot: 'bg-orange-400' },
  { value: 'delivered', label: 'Delivered', color: 'text-green-400', dot: 'bg-green-400' },
  { value: 'cancelled', label: 'Cancelled', color: 'text-red-400', dot: 'bg-red-400' }
];

const getStatusInfo = (status) => {
  return STATUS_OPTIONS.find((item) => item.value === status) || STATUS_OPTIONS[0];
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingOrder, setUpdatingOrder] = useState(null);
  const [shippingActionLoading, setShippingActionLoading] = useState(null);

  // Modals
  const [trackingModal, setTrackingModal] = useState(null);
  const [pickupModal, setPickupModal] = useState(null);
  const [pickupDate, setPickupDate] = useState('');
  const [pickupTime, setPickupTime] = useState('14:00:00');

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError('');
      const { data } = await api.get('/api/admin/orders');
      setOrders(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (id, orderStatus) => {
    try {
      setUpdatingOrder(id);
      await api.put(`/api/admin/orders/${id}`, { orderStatus });
      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order._id === id
            ? {
                ...order,
                orderStatus,
                ...(orderStatus === 'delivered' ? { paymentStatus: 'paid' } : {})
              }
            : order
        )
      );
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update order');
    } finally {
      setUpdatingOrder(null);
    }
  };

  // Shipping actions
  const handleCreateShipment = async (orderId) => {
    try {
      setShippingActionLoading(`create_${orderId}`);
      await api.post(`/api/shipping/create/${orderId}`);
      await fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create Delhivery shipment');
    } finally {
      setShippingActionLoading(null);
    }
  };

  const handleTrackShipment = async (orderId) => {
    try {
      setShippingActionLoading(`track_${orderId}`);
      const { data } = await api.get(`/api/shipping/track/${orderId}`);
      setTrackingModal(data);
      await fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to retrieve live tracking');
    } finally {
      setShippingActionLoading(null);
    }
  };

  const handleSchedulePickup = async (orderId) => {
    try {
      setShippingActionLoading(`pickup_${orderId}`);
      await api.post(`/api/shipping/schedule-pickup/${orderId}`, {
        pickupDate: pickupDate || undefined,
        pickupTime: pickupTime || undefined
      });
      setPickupModal(null);
      await fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to schedule pickup');
    } finally {
      setShippingActionLoading(null);
    }
  };

  const handleLabelAction = async (orderId, awb, mode = 'print') => {
    try {
      setShippingActionLoading(`${mode}_${orderId}`);
      const response = await api.get(`/api/shipping/label/${orderId}${mode === 'download' ? '?download=1' : ''}`, {
        responseType: 'blob'
      });
      const contentType = response.headers['content-type'] || 'text/html';
      const blob = new Blob([response.data], { type: contentType });
      const blobUrl = URL.createObjectURL(blob);

      if (mode === 'download') {
        const ext = contentType.includes('pdf') ? 'pdf' : contentType.includes('json') ? 'json' : 'html';
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = `delhivery-label-${awb || orderId}.${ext}`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
      } else {
        const printWin = window.open(blobUrl, '_blank');
        if (printWin) {
          printWin.onload = () => {
            try {
              printWin.focus();
              printWin.print();
            } catch (e) {}
          };
        }
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to load shipping label');
    } finally {
      setShippingActionLoading(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return 'Unknown date';
    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-crimson border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-7xl mx-auto">

        {/* ADMIN NAVIGATION */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 mb-8">
          <div className="flex flex-wrap gap-2">
            <Link
              to="/admin"
              className="px-5 py-2.5 bg-zinc-800 text-gray-300 rounded-lg text-sm font-medium hover:bg-zinc-700 hover:text-white transition-colors"
            >
              Dashboard
            </Link>
            <Link
              to="/admin/products"
              className="px-5 py-2.5 bg-zinc-800 text-gray-300 rounded-lg text-sm font-medium hover:bg-zinc-700 hover:text-white transition-colors"
            >
              Products
            </Link>
            <Link
              to="/admin/orders"
              className="px-5 py-2.5 bg-crimson text-white rounded-lg text-sm font-medium transition-colors"
            >
              Orders
            </Link>
            <Link
              to="/admin/shipping"
              className="px-5 py-2.5 bg-zinc-800 text-gray-300 rounded-lg text-sm font-medium hover:bg-zinc-700 hover:text-white transition-colors flex items-center gap-1.5"
            >
              <Truck className="w-4 h-4 text-crimson" />
              Shipping & Logistics
            </Link>
            <Link
              to="/admin/customers"
              className="px-5 py-2.5 bg-zinc-800 text-gray-300 rounded-lg text-sm font-medium hover:bg-zinc-700 hover:text-white transition-colors"
            >
              Customers
            </Link>
            <Link
              to="/admin/coupons"
              className="px-5 py-2.5 bg-zinc-800 text-gray-300 rounded-lg text-sm font-medium hover:bg-zinc-700 hover:text-white transition-colors"
            >
              Coupons
            </Link>
            <Link
              to="/"
              className="px-5 py-2.5 bg-zinc-800 text-gray-400 rounded-lg text-sm font-medium hover:bg-zinc-700 hover:text-white transition-colors ml-auto"
            >
              Back to Store
            </Link>
          </div>
        </div>

        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-crimson text-xs uppercase tracking-[0.3em] mb-2 font-semibold">
              Administration
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold">Orders & Fulfillment</h1>
            <p className="text-gray-500 mt-2 text-sm">
              Manage client orders, Delhivery shipping manifests, and delivery progress
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/admin/shipping"
              className="px-4 py-2.5 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-white rounded-lg text-sm font-medium flex items-center gap-2 transition"
            >
              <Truck className="w-4 h-4 text-crimson" />
              Delhivery Hub
            </Link>
            <button
              onClick={fetchOrders}
              className="px-5 py-2.5 bg-white text-black rounded-lg hover:bg-gray-200 transition font-medium text-sm"
            >
              Refresh
            </button>
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="bg-red-900/20 border border-red-500/30 text-red-300 rounded-xl p-4 mb-6">
            {error}
          </div>
        )}

        {/* ORDER LIST */}
        {orders.length === 0 ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-12 text-center">
            <div className="text-4xl mb-4">📦</div>
            <h2 className="text-lg font-semibold">No orders yet</h2>
            <p className="text-gray-500 text-sm mt-2">Customer orders will appear here.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const statusInfo = getStatusInfo(order.orderStatus);
              const shipment = order.shipment || {};
              const hasAwb = Boolean(shipment.awb || order.shippingDetails?.awb);
              const awbNumber = shipment.awb || order.shippingDetails?.awb;

              return (
                <div
                  key={order._id}
                  className="bg-zinc-900/80 border border-zinc-800 rounded-2xl overflow-hidden hover:border-zinc-700 transition"
                >
                  {/* TOP SECTION */}
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">

                      {/* CUSTOMER */}
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-widest text-gray-500 font-semibold">
                          Customer
                        </p>
                        <h2 className="font-semibold text-lg mt-1">
                          {order.user?.name || order.shippingAddress?.fullName || 'Unknown Customer'}
                        </h2>
                        <p className="text-gray-500 text-sm truncate">
                          {order.user?.email || order.guestEmail || ''}
                          {order.isGuestOrder ? ' (Guest)' : ''}
                        </p>
                        <p className="text-gray-600 text-xs mt-2">
                          Placed: {formatDate(order.createdAt)}
                        </p>
                      </div>

                      {/* ORDER TOTAL */}
                      <div>
                        <p className="text-[10px] uppercase tracking-widest text-gray-500 font-semibold">
                          Order Total
                        </p>
                        <p className="text-2xl font-bold mt-1 text-white">
                          ₹{Number(order.total || 0).toLocaleString('en-IN')}
                        </p>
                      </div>

                      {/* PAYMENT */}
                      <div>
                        <p className="text-[10px] uppercase tracking-widest text-gray-500 mb-2 font-semibold">
                          Payment
                        </p>
                        <span
                          className={`inline-flex px-3 py-1.5 rounded-full text-xs font-semibold ${
                            order.paymentStatus === 'paid'
                              ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                              : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                          }`}
                        >
                          {order.paymentStatus?.toUpperCase() || 'PENDING'} ({String(order.paymentMethod || 'online').toUpperCase()})
                        </span>
                        <button
                          type="button"
                          onClick={() => openOrderInvoice(order)}
                          className="ml-2 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-gray-200 transition"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          Invoice
                        </button>
                      </div>

                      {/* STATUS SELECT */}
                      <div className="lg:min-w-[210px]">
                        <p className="text-[10px] uppercase tracking-widest text-gray-500 mb-2 font-semibold">
                          Order Status
                        </p>
                        <div className="relative">
                          <select
                            value={order.orderStatus || 'pending'}
                            disabled={updatingOrder === order._id}
                            onChange={(e) => updateStatus(order._id, e.target.value)}
                            className={`w-full appearance-none bg-black border border-zinc-700 rounded-xl px-4 py-3 pr-10 text-sm font-medium ${statusInfo.color} outline-none focus:border-crimson transition disabled:opacity-50`}
                          >
                            {STATUS_OPTIONS.map((status) => (
                              <option
                                key={status.value}
                                value={status.value}
                                className="bg-zinc-900 text-white"
                              >
                                {status.label}
                              </option>
                            ))}
                          </select>
                          <div
                            className={`absolute right-4 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full pointer-events-none ${statusInfo.dot}`}
                          />
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* DELHIVERY SHIPPING BAR */}
                  <div className="px-5 sm:px-6 py-4 bg-zinc-950/60 border-t border-zinc-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="p-1.5 bg-crimson/10 border border-crimson/30 rounded-lg text-crimson">
                        <Truck className="w-4 h-4" />
                      </span>
                      <div>
                        <span className="text-[11px] uppercase tracking-widest text-gray-400 font-semibold block">
                          Delhivery Express Shipping
                        </span>
                        {hasAwb ? (
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="font-mono text-xs font-bold text-white bg-black px-2 py-0.5 rounded border border-zinc-800">
                              AWB: {awbNumber}
                            </span>
                            <span className="text-xs text-gray-400">
                              Status: <strong className="text-emerald-400 capitalize">{shipment.status || 'Manifested'}</strong>
                            </span>
                            {shipment.pickupStatus && (
                              <span className="text-[11px] text-gray-500">
                                • Pickup: <strong className={shipment.pickupStatus === 'confirmed' ? 'text-emerald-400' : 'text-yellow-400'}>{shipment.pickupStatus}</strong>
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-yellow-400">
                            No shipment manifested yet
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Shipping Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2">
                      {!hasAwb ? (
                        <button
                          onClick={() => handleCreateShipment(order._id)}
                          disabled={shippingActionLoading === `create_${order._id}`}
                          className="px-4 py-2 bg-crimson hover:bg-crimson/90 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          {shippingActionLoading === `create_${order._id}` ? 'Creating...' : 'Create Delhivery Shipment'}
                        </button>
                      ) : (
                        <>
                          <button
                            onClick={() => handleLabelAction(order._id, awbNumber, 'download')}
                            disabled={shippingActionLoading === `download_${order._id}`}
                            className="px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50"
                          >
                            <Download className="w-3.5 h-3.5 text-zinc-400" />
                            Download Label
                          </button>

                          <button
                            onClick={() => handleLabelAction(order._id, awbNumber, 'print')}
                            disabled={shippingActionLoading === `print_${order._id}`}
                            className="px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50"
                          >
                            <Printer className="w-3.5 h-3.5 text-zinc-400" />
                            Print Label
                          </button>

                          <button
                            onClick={() => handleTrackShipment(order._id)}
                            disabled={shippingActionLoading === `track_${order._id}`}
                            className="px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50"
                          >
                            <Truck className="w-3.5 h-3.5 text-cyan-400" />
                            {shippingActionLoading === `track_${order._id}` ? 'Tracking...' : 'Track'}
                          </button>

                          {shipment.pickupStatus !== 'confirmed' && (
                            <button
                              onClick={() => setPickupModal({ orderId: order._id, awb: awbNumber })}
                              className="px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
                            >
                              <Calendar className="w-3.5 h-3.5 text-amber-400" />
                              Schedule Pickup
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  {/* STATUS PROGRESS */}
                  <div className="px-5 sm:px-6 py-5 border-t border-zinc-800 bg-black/20">
                    <p className="text-[10px] uppercase tracking-widest text-gray-500 mb-4 font-semibold">
                      Delivery Progress
                    </p>
                    <div className="flex items-center gap-1 overflow-x-auto pb-2">
                      {STATUS_OPTIONS.slice(0, 6).map((status, index) => {
                        const currentIndex = STATUS_OPTIONS.findIndex(
                          (item) => item.value === order.orderStatus
                        );
                        const completed = currentIndex >= index;

                        return (
                          <React.Fragment key={status.value}>
                            <div className="flex flex-col items-center min-w-[70px]">
                              <div
                                className={`w-3 h-3 rounded-full ${
                                  completed ? status.dot : 'bg-zinc-700'
                                }`}
                              />
                              <span
                                className={`text-[9px] mt-2 text-center ${
                                  completed ? 'text-white/80 font-medium' : 'text-gray-600'
                                }`}
                              >
                                {status.label}
                              </span>
                            </div>
                            {index < 5 && (
                              <div
                                className={`h-px min-w-[25px] flex-1 ${
                                  currentIndex > index ? 'bg-zinc-500' : 'bg-zinc-800'
                                }`}
                              />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>

                  {/* ITEMS */}
                  {order.items?.length > 0 && (
                    <div className="px-5 sm:px-6 py-4 border-t border-zinc-800">
                      <div className="space-y-2">
                        {order.items.map((item, index) => (
                          <div
                            key={item._id || index}
                            className="flex items-center justify-between gap-4 bg-black/30 rounded-xl p-3 text-xs"
                          >
                            <span className="font-medium text-white truncate">{item.name}</span>
                            <span className="text-gray-400 shrink-0">
                              ₹{Number(item.price || 0).toLocaleString('en-IN')} × {item.quantity}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* SCHEDULE PICKUP MODAL */}
        {pickupModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-6 text-white shadow-2xl">
              <h3 className="text-xl font-bold mb-1">Schedule Courier Pickup</h3>
              <p className="text-sm text-gray-400 mb-6">
                Request Delhivery executive pickup for AWB <strong>{pickupModal.awb}</strong>.
              </p>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2 font-medium">
                    Pickup Date
                  </label>
                  <input
                    type="date"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full px-4 py-2.5 bg-black border border-zinc-800 rounded-xl text-sm focus:border-crimson focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2 font-medium">
                    Pickup Time Slot
                  </label>
                  <select
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    className="w-full px-4 py-2.5 bg-black border border-zinc-800 rounded-xl text-sm focus:border-crimson focus:outline-none"
                  >
                    <option value="10:00:00">Morning (10:00 AM - 01:00 PM)</option>
                    <option value="14:00:00">Afternoon (02:00 PM - 05:00 PM)</option>
                    <option value="18:00:00">Evening (06:00 PM - 08:00 PM)</option>
                  </select>
                </div>
              </div>
              <div className="mt-8 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setPickupModal(null)}
                  className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-gray-300 rounded-xl text-sm transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleSchedulePickup(pickupModal.orderId)}
                  disabled={shippingActionLoading === `pickup_${pickupModal.orderId}`}
                  className="px-5 py-2.5 bg-crimson hover:bg-crimson/90 text-white rounded-xl text-sm font-semibold transition"
                >
                  {shippingActionLoading === `pickup_${pickupModal.orderId}` ? 'Scheduling...' : 'Confirm Pickup'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* LIVE TRACKING TIMELINE MODAL */}
        {trackingModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-2xl w-full p-6 text-white max-h-[85vh] flex flex-col shadow-2xl">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-5">
                <div>
                  <div className="flex items-center gap-2.5">
                    <Truck className="w-5 h-5 text-crimson" />
                    <h3 className="text-xl font-bold">Delhivery Live Tracking</h3>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    AWB: <strong className="text-white font-mono">{trackingModal.awb}</strong> • {trackingModal.statusDescription}
                  </p>
                </div>
                <button
                  onClick={() => setTrackingModal(null)}
                  className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-gray-400 hover:text-white"
                >
                  ✕
                </button>
              </div>
              <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                {(trackingModal.trackingEvents || []).map((event, idx) => (
                  <div key={idx} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 rounded-full bg-crimson ring-4 ring-crimson/20" />
                      {idx < (trackingModal.trackingEvents.length - 1) && (
                        <div className="w-0.5 h-full bg-zinc-800 my-1" />
                      )}
                    </div>
                    <div className="pb-4">
                      <p className="text-sm font-semibold text-white">{event.status}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{event.description}</p>
                      <div className="flex items-center gap-3 text-[11px] text-gray-500 mt-1.5">
                        {event.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-gray-600" />
                            {event.location}
                          </span>
                        )}
                        <span>
                          {new Date(event.timestamp).toLocaleString('en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'short'
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-zinc-800 pt-4 mt-4 flex items-center justify-between">
                <a
                  href={trackingModal.trackingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-crimson hover:underline flex items-center gap-1"
                >
                  Open on Delhivery.com <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  onClick={() => setTrackingModal(null)}
                  className="px-5 py-2 bg-white text-black font-semibold text-xs rounded-xl hover:bg-gray-200"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminOrders;
