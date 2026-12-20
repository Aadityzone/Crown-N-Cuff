import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import {
  Truck,
  Package,
  Calendar,
  Search,
  RefreshCw,
  Printer,
  Download,
  AlertCircle,
  ExternalLink,
  MapPin
} from 'lucide-react';

const STATUS_BADGES = {
  created: { label: 'Shipment Created', bg: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  pickup_pending: { label: 'Pickup Pending', bg: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' },
  picked_up: { label: 'Picked Up', bg: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  in_transit: { label: 'In Transit', bg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' },
  out_for_delivery: { label: 'Out for Delivery', bg: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  delivered: { label: 'Delivered', bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  failed: { label: 'Delivery / Creation Failed', bg: 'bg-red-500/10 text-red-400 border-red-500/20' },
  rto_initiated: { label: 'RTO Initiated', bg: 'bg-orange-500/10 text-orange-400 border-orange-500/20' },
  returned: { label: 'Returned', bg: 'bg-rose-500/10 text-rose-400 border-rose-500/20' },
  cancelled: { label: 'Cancelled', bg: 'bg-zinc-700/30 text-zinc-400 border-zinc-700' }
};

const AdminShipping = () => {
  const [shipments, setShipments] = useState([]);
  const [eligibleOrders, setEligibleOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Modals
  const [trackingModal, setTrackingModal] = useState(null);
  const [pickupModal, setPickupModal] = useState(null);
  const [pickupDate, setPickupDate] = useState('');
  const [pickupTime, setPickupTime] = useState('14:00:00');

  const fetchAll = async () => {
    try {
      setLoading(true);
      setError('');
      const params = {
        page,
        limit: 15,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        paymentType: paymentFilter !== 'all' ? paymentFilter : undefined,
        search: search.trim() || undefined,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined
      };

      const [shipRes, eligibleRes] = await Promise.all([
        api.get('/api/shipping/admin/shipments', { params }),
        api.get('/api/shipping/admin/eligible-orders')
      ]);

      setShipments(shipRes.data.shipments || []);
      setTotalPages(shipRes.data.pages || 1);
      setTotalCount(shipRes.data.total || 0);
      setEligibleOrders(eligibleRes.data.orders || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load Delhivery shipments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, [statusFilter, paymentFilter, dateFrom, dateTo, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchAll();
  };

  const handleCreateShipment = async (orderId) => {
    try {
      setActionLoading(`create_${orderId}`);
      await api.post(`/api/shipping/create/${orderId}`);
      await fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create Delhivery shipment');
    } finally {
      setActionLoading(null);
    }
  };

  const handleSchedulePickup = async (orderId) => {
    try {
      setActionLoading(`pickup_${orderId}`);
      await api.post(`/api/shipping/schedule-pickup/${orderId}`, {
        pickupDate: pickupDate || undefined,
        pickupTime: pickupTime || undefined
      });
      setPickupModal(null);
      await fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to schedule pickup');
    } finally {
      setActionLoading(null);
    }
  };

  const handleTrackShipment = async (orderId) => {
    try {
      setActionLoading(`track_${orderId}`);
      const { data } = await api.get(`/api/shipping/track/${orderId}`);
      setTrackingModal(data);
      await fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to retrieve live tracking from Delhivery');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRetryShipment = async (orderId) => {
    if (!window.confirm('Reconcile and retry Delhivery shipment creation for this order?')) return;
    try {
      setActionLoading(`retry_${orderId}`);
      await api.post(`/api/shipping/retry/${orderId}`);
      await fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to retry shipment creation');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancelShipment = async (orderId) => {
    const reason = window.prompt('Enter cancellation reason for Delhivery:', 'Customer cancelled order');
    if (!reason) return;
    try {
      setActionLoading(`cancel_${orderId}`);
      await api.post(`/api/shipping/cancel/${orderId}`, { reason });
      await fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel shipment');
    } finally {
      setActionLoading(null);
    }
  };

  const handleLabelAction = async (orderId, awb, mode = 'print') => {
    try {
      setActionLoading(`${mode}_${orderId}`);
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
      setActionLoading(null);
    }
  };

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
              className="px-5 py-2.5 bg-zinc-800 text-gray-300 rounded-lg text-sm font-medium hover:bg-zinc-700 hover:text-white transition-colors"
            >
              Orders
            </Link>
            <Link
              to="/admin/shipping"
              className="px-5 py-2.5 bg-crimson text-white rounded-lg text-sm font-medium transition-colors"
            >
              Shipping &amp; Logistics
            </Link>
            <Link
              to="/admin/customers"
              className="px-5 py-2.5 bg-zinc-800 text-gray-300 rounded-lg text-sm font-medium hover:bg-zinc-700 hover:text-white transition-colors"
            >
              Customers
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
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3">
              <span className="p-2 bg-crimson/10 border border-crimson/30 rounded-lg text-crimson">
                <Truck className="w-5 h-5" />
              </span>
              <h1 className="text-3xl font-bold">Delhivery Shipping Management</h1>
            </div>
            <p className="text-gray-400 mt-2 text-sm">
              Automated B2C dispatch, AWB tracking, packing slips, pickup scheduling, and live courier status ({totalCount} total shipments).
            </p>
          </div>

          <button
            onClick={fetchAll}
            className="px-4 py-2.5 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-white rounded-lg text-sm flex items-center gap-2 transition"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>

        {/* ORDERS AWAITING SHIPMENT CREATION */}
        {eligibleOrders.length > 0 && (
          <div className="bg-zinc-900/70 border border-amber-500/30 rounded-2xl p-5 mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-amber-400">
                  Orders Ready for Shipment Creation ({eligibleOrders.length})
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  Paid or COD orders without a Delhivery AWB yet.
                </p>
              </div>
            </div>
            <div className="space-y-3">
              {eligibleOrders.map((ord) => {
                const ordNum = `CC-${ord._id.slice(-8).toUpperCase()}`;
                return (
                  <div
                    key={ord._id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-black/40 border border-zinc-800 rounded-xl p-3.5"
                  >
                    <div className="text-xs space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-white">#{ordNum}</span>
                        <span className="text-gray-400">• {ord.user?.name || ord.shippingAddress?.fullName}</span>
                        <span className="px-2 py-0.5 bg-zinc-800 rounded uppercase text-[10px]">
                          {ord.paymentMethod === 'cod' ? `COD ₹${ord.total}` : 'Prepaid'}
                        </span>
                      </div>
                      <p className="text-gray-500">
                        {(ord.items || []).map(i => `${i.quantity}x ${i.name}`).join(', ')} — {ord.shippingAddress?.city}, {ord.shippingAddress?.postalCode}
                      </p>
                    </div>
                    <button
                      onClick={() => handleCreateShipment(ord._id)}
                      disabled={actionLoading === `create_${ord._id}`}
                      className="px-4 py-2 bg-crimson hover:bg-crimson/90 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shrink-0 disabled:opacity-50"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      {actionLoading === `create_${ord._id}` ? 'Creating...' : 'Create Shipment'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* FILTERS & SEARCH */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-5 mb-8">
          <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-4 relative">
              <label className="block text-[10px] uppercase tracking-widest text-gray-500 mb-1.5">Order ID or AWB</label>
              <div className="relative">
                <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Order ID (e.g. CC-12AB) or AWB..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-black/50 border border-zinc-800 rounded-xl text-sm focus:border-crimson focus:outline-none"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-[10px] uppercase tracking-widest text-gray-500 mb-1.5">Shipment Status</label>
              <select
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                className="w-full px-3 py-2 bg-black/50 border border-zinc-800 rounded-xl text-sm focus:border-crimson focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="created">Shipment Created</option>
                <option value="pickup_pending">Pickup Pending</option>
                <option value="picked_up">Picked Up</option>
                <option value="in_transit">In Transit</option>
                <option value="out_for_delivery">Out for Delivery</option>
                <option value="delivered">Delivered</option>
                <option value="failed">Failed</option>
                <option value="rto_initiated">RTO Initiated</option>
                <option value="returned">Returned</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-[10px] uppercase tracking-widest text-gray-500 mb-1.5">Payment Type</label>
              <select
                value={paymentFilter}
                onChange={(e) => { setPaymentFilter(e.target.value); setPage(1); }}
                className="w-full px-3 py-2 bg-black/50 border border-zinc-800 rounded-xl text-sm focus:border-crimson focus:outline-none"
              >
                <option value="all">All Payments</option>
                <option value="prepaid">Prepaid</option>
                <option value="cod">COD</option>
              </select>
            </div>

            <div className="md:col-span-3 grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-gray-500 mb-1.5">From Date</label>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
                  className="w-full px-2.5 py-2 bg-black/50 border border-zinc-800 rounded-xl text-xs focus:border-crimson focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-gray-500 mb-1.5">To Date</label>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
                  className="w-full px-2.5 py-2 bg-black/50 border border-zinc-800 rounded-xl text-xs focus:border-crimson focus:outline-none"
                />
              </div>
            </div>

            <div className="md:col-span-1">
              <button
                type="submit"
                className="w-full px-3 py-2 bg-crimson text-white rounded-xl text-sm font-semibold hover:bg-crimson/90 transition"
              >
                Go
              </button>
            </div>
          </form>
        </div>

        {/* ERROR */}
        {error && (
          <div className="bg-red-900/20 border border-red-500/30 text-red-300 rounded-xl p-4 mb-6 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* SHIPMENT LIST */}
        {loading ? (
          <div className="py-24 text-center">
            <div className="w-10 h-10 border-2 border-crimson border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-400 text-sm">Loading shipments...</p>
          </div>
        ) : shipments.length === 0 ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-12 text-center">
            <Package className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold">No Shipments Found</h3>
            <p className="text-gray-500 text-sm mt-1">
              Shipments created via Delhivery One will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {shipments.map((shipment) => {
              const statusCfg = STATUS_BADGES[shipment.status] || STATUS_BADGES.created;
              const order = shipment.order || {};
              const user = order.user || {};
              const items = order.items || [];
              const orderNumber = order._id ? `CC-${order._id.slice(-8).toUpperCase()}` : 'N/A';

              return (
                <div
                  key={shipment._id}
                  className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 hover:border-zinc-700 transition"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 pb-4 border-b border-zinc-800">
                    {/* METADATA GRID */}
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="text-xs uppercase tracking-widest text-white font-bold">
                          Order #{orderNumber}
                        </span>
                        <span className="font-mono text-xs font-semibold text-white bg-black/50 px-2.5 py-1 rounded border border-zinc-800">
                          AWB: {shipment.awb || 'Not Generated'}
                        </span>
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                          Provider: {shipment.provider || 'Delhivery'}
                        </span>
                        <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${statusCfg.bg}`}>
                          {statusCfg.label}
                        </span>
                        <span className="text-xs uppercase tracking-wider text-gray-300 bg-zinc-800 px-2 py-0.5 rounded">
                          {shipment.paymentType === 'cod' ? `COD (₹${shipment.codAmount})` : 'Prepaid'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 text-xs">
                        <div>
                          <span className="text-gray-500 block">Customer</span>
                          <strong className="text-white">{user.name || order.shippingAddress?.fullName || 'Valued Customer'}</strong>
                          <span className="block text-gray-500">{order.shippingAddress?.city}, {order.shippingAddress?.postalCode}</span>
                        </div>
                        <div>
                          <span className="text-gray-500 block">Products</span>
                          <span className="text-gray-200">{items.map(i => `${i.quantity}× ${i.name}`).join(', ') || 'Luxury Piece'}</span>
                        </div>
                        <div>
                          <span className="text-gray-500 block">Pickup Status</span>
                          <strong className={shipment.pickupStatus === 'confirmed' ? 'text-emerald-400 capitalize' : shipment.pickupStatus === 'failed' ? 'text-red-400 capitalize' : 'text-yellow-400 capitalize'}>
                            {shipment.pickupStatus || 'pending'}
                          </strong>
                          {shipment.pickupToken && <span className="block text-gray-500 font-mono text-[10px]">{shipment.pickupToken}</span>}
                        </div>
                        <div>
                          <span className="text-gray-500 block">Delivery Status</span>
                          <strong className="text-white capitalize">{(order.orderStatus || shipment.delhiveryStatus || 'pending').replace(/_/g, ' ')}</strong>
                          {shipment.estimatedDeliveryDate && (
                            <span className="block text-gray-500 text-[10px]">
                              ETA: {new Date(shipment.estimatedDeliveryDate).toLocaleDateString('en-IN')}
                            </span>
                          )}
                        </div>
                      </div>

                      {shipment.lastError && (
                        <div className="mt-2 p-2.5 bg-red-950/30 border border-red-500/20 rounded-lg text-xs text-red-300">
                          Last Error (Retries: {shipment.retryCount || 0}): {shipment.lastError}
                        </div>
                      )}
                    </div>

                    {/* ADMIN ACTIONS */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {!shipment.awb && shipment.status !== 'cancelled' && (
                        <button
                          onClick={() => handleCreateShipment(order._id)}
                          disabled={actionLoading === `create_${order._id}`}
                          className="px-3.5 py-2 bg-crimson hover:bg-crimson/90 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          Create Shipment
                        </button>
                      )}

                      {shipment.awb && (
                        <>
                          <button
                            onClick={() => handleLabelAction(order._id, shipment.awb, 'download')}
                            disabled={actionLoading === `download_${order._id}`}
                            className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50"
                            title="Download Label"
                          >
                            <Download className="w-3.5 h-3.5 text-zinc-400" />
                            Download
                          </button>

                          <button
                            onClick={() => handleLabelAction(order._id, shipment.awb, 'print')}
                            disabled={actionLoading === `print_${order._id}`}
                            className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50"
                            title="Print Label"
                          >
                            <Printer className="w-3.5 h-3.5 text-zinc-400" />
                            Print
                          </button>

                          <button
                            onClick={() => handleTrackShipment(order._id)}
                            disabled={actionLoading === `track_${order._id}`}
                            className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50"
                          >
                            <Truck className="w-3.5 h-3.5 text-cyan-400" />
                            {actionLoading === `track_${order._id}` ? 'Tracking...' : 'Track'}
                          </button>
                        </>
                      )}

                      {shipment.awb && shipment.pickupStatus !== 'confirmed' && !['delivered', 'cancelled'].includes(shipment.status) && (
                        <button
                          onClick={() => setPickupModal({ orderId: order._id, awb: shipment.awb })}
                          className="px-3 py-2 bg-crimson hover:bg-crimson/90 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          Schedule Pickup
                        </button>
                      )}

                      {shipment.status === 'failed' && (
                        <button
                          onClick={() => handleRetryShipment(order._id)}
                          disabled={actionLoading === `retry_${order._id}`}
                          className="px-3.5 py-2 bg-yellow-600 hover:bg-yellow-500 text-black rounded-xl text-xs font-bold flex items-center gap-1.5 transition disabled:opacity-50"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          Retry Shipment
                        </button>
                      )}

                      {shipment.awb && !['delivered', 'returned', 'cancelled'].includes(shipment.status) && (
                        <button
                          onClick={() => handleCancelShipment(order._id)}
                          disabled={actionLoading === `cancel_${order._id}`}
                          className="px-3 py-2 bg-zinc-800 hover:bg-red-950/40 text-gray-400 hover:text-red-400 rounded-xl text-xs transition disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>

                  {/* BOTTOM ROW */}
                  <div className="pt-3 flex flex-wrap items-center justify-between text-xs text-gray-500 gap-4">
                    <div className="flex items-center gap-4 flex-wrap">
                      <span>Parcel: <strong>{shipment.weight}g</strong> ({shipment.dimensions?.length}×{shipment.dimensions?.width}×{shipment.dimensions?.height}cm)</span>
                      <span>Created: {new Date(shipment.createdAt).toLocaleString('en-IN')}</span>
                    </div>
                    <div>
                      <span>Hub: {shipment.pickupLocation}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* PAGINATION */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-8">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-sm disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-sm text-gray-400">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}

        {/* SCHEDULE PICKUP MODAL */}
        {pickupModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-6 text-white shadow-2xl">
              <h3 className="text-xl font-bold mb-1">Schedule Courier Pickup</h3>
              <p className="text-sm text-gray-400 mb-6">
                Request a Delhivery executive to collect parcel for AWB <strong>{pickupModal.awb}</strong>.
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
                  disabled={actionLoading === `pickup_${pickupModal.orderId}`}
                  className="px-5 py-2.5 bg-crimson hover:bg-crimson/90 text-white rounded-xl text-sm font-semibold transition flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  {actionLoading === `pickup_${pickupModal.orderId}` ? 'Confirming...' : 'Confirm Pickup'}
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

export default AdminShipping;
