import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Tag, Plus, Trash2, CheckCircle, XCircle } from 'lucide-react';

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    code: '',
    description: '',
    discountType: 'percent',
    discountValue: '10',
    minOrderAmount: '0',
    maxDiscountAmount: '',
    usageLimit: '',
    expiresAt: ''
  });

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/api/coupons');
      setCoupons(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load coupons');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      setSubmitting(true);
      await api.post('/api/coupons', {
        code: form.code.trim().toUpperCase(),
        description: form.description.trim(),
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        minOrderAmount: Number(form.minOrderAmount) || 0,
        maxDiscountAmount: form.maxDiscountAmount ? Number(form.maxDiscountAmount) : null,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
        expiresAt: form.expiresAt || null
      });
      setForm({
        code: '',
        description: '',
        discountType: 'percent',
        discountValue: '10',
        minOrderAmount: '0',
        maxDiscountAmount: '',
        usageLimit: '',
        expiresAt: ''
      });
      await fetchCoupons();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create coupon');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleActive = async (coupon) => {
    try {
      await api.put(`/api/coupons/${coupon._id}`, { isActive: !coupon.isActive });
      setCoupons((prev) =>
        prev.map((c) => (c._id === coupon._id ? { ...c, isActive: !c.isActive } : c))
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update coupon');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon permanently?')) return;
    try {
      await api.delete(`/api/coupons/${id}`);
      setCoupons((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete coupon');
    }
  };

  return (
    <div className="min-h-screen bg-black text-white px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 mb-8 flex flex-wrap gap-2">
          <Link to="/admin" className="px-5 py-2.5 bg-zinc-800 text-gray-300 rounded-lg text-sm font-medium hover:bg-zinc-700 hover:text-white">
            Dashboard
          </Link>
          <Link to="/admin/products" className="px-5 py-2.5 bg-zinc-800 text-gray-300 rounded-lg text-sm font-medium hover:bg-zinc-700 hover:text-white">
            Products
          </Link>
          <Link to="/admin/orders" className="px-5 py-2.5 bg-zinc-800 text-gray-300 rounded-lg text-sm font-medium hover:bg-zinc-700 hover:text-white">
            Orders
          </Link>
          <Link to="/admin/shipping" className="px-5 py-2.5 bg-zinc-800 text-gray-300 rounded-lg text-sm font-medium hover:bg-zinc-700 hover:text-white">
            Shipping
          </Link>
          <Link to="/admin/customers" className="px-5 py-2.5 bg-zinc-800 text-gray-300 rounded-lg text-sm font-medium hover:bg-zinc-700 hover:text-white">
            Customers
          </Link>
          <Link to="/admin/coupons" className="px-5 py-2.5 bg-crimson text-white rounded-lg text-sm font-medium">
            Coupons
          </Link>
        </div>

        <div className="flex items-center gap-3 mb-6">
          <Tag className="w-6 h-6 text-crimson" />
          <h1 className="font-playfair text-3xl">Discount &amp; Promo Coupons</h1>
        </div>

        {error && (
          <div className="mb-6 bg-red-950/30 border border-red-800 text-red-400 p-4 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleCreate} className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1.5">Coupon Code *</label>
            <input
              type="text"
              required
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              placeholder="e.g. CROWN10"
              className="w-full bg-black border border-zinc-700 rounded-lg px-3 py-2.5 text-sm uppercase"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1.5">Discount Type</label>
            <select
              value={form.discountType}
              onChange={(e) => setForm({ ...form, discountType: e.target.value })}
              className="w-full bg-black border border-zinc-700 rounded-lg px-3 py-2.5 text-sm"
            >
              <option value="percent">Percentage (%)</option>
              <option value="fixed">Flat Amount (₹)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1.5">
              Value ({form.discountType === 'percent' ? '%' : '₹'}) *
            </label>
            <input
              type="number"
              required
              min="1"
              max={form.discountType === 'percent' ? '90' : undefined}
              value={form.discountValue}
              onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
              className="w-full bg-black border border-zinc-700 rounded-lg px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1.5">Min Order Amount (₹)</label>
            <input
              type="number"
              min="0"
              value={form.minOrderAmount}
              onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
              className="w-full bg-black border border-zinc-700 rounded-lg px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1.5">Max Discount Cap (₹, optional)</label>
            <input
              type="number"
              min="1"
              value={form.maxDiscountAmount}
              onChange={(e) => setForm({ ...form, maxDiscountAmount: e.target.value })}
              placeholder="No cap"
              className="w-full bg-black border border-zinc-700 rounded-lg px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1.5">Usage Limit (optional)</label>
            <input
              type="number"
              min="1"
              value={form.usageLimit}
              onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
              placeholder="Unlimited"
              className="w-full bg-black border border-zinc-700 rounded-lg px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1.5">Expiry Date (optional)</label>
            <input
              type="date"
              value={form.expiresAt}
              onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
              className="w-full bg-black border border-zinc-700 rounded-lg px-3 py-2.5 text-sm"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-crimson hover:bg-red-700 text-white py-2.5 px-4 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              {submitting ? 'Creating...' : 'Create Coupon'}
            </button>
          </div>
        </form>

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-x-auto">
          {loading ? (
            <div className="p-10 text-center text-gray-400">Loading coupons...</div>
          ) : coupons.length === 0 ? (
            <div className="p-10 text-center text-gray-400">No coupons created yet. Add one above (e.g. CROWN10).</div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-800 text-xs uppercase text-gray-400">
                <tr>
                  <th className="p-4">Code</th>
                  <th className="p-4">Discount</th>
                  <th className="p-4">Min Order</th>
                  <th className="p-4">Uses</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {coupons.map((c) => (
                  <tr key={c._id}>
                    <td className="p-4 font-semibold tracking-wider text-crimson">{c.code}</td>
                    <td className="p-4">
                      {c.discountType === 'percent' ? `${c.discountValue}%` : `₹${c.discountValue}`}
                      {c.maxDiscountAmount ? ` (up to ₹${c.maxDiscountAmount})` : ''}
                    </td>
                    <td className="p-4">₹{Number(c.minOrderAmount || 0).toLocaleString('en-IN')}</td>
                    <td className="p-4">
                      {c.usedCount || 0}
                      {c.usageLimit ? ` / ${c.usageLimit}` : ''}
                    </td>
                    <td className="p-4">
                      <button
                        type="button"
                        onClick={() => toggleActive(c)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs ${
                          c.isActive ? 'bg-emerald-950/40 text-emerald-400' : 'bg-zinc-800 text-gray-400'
                        }`}
                      >
                        {c.isActive ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                        {c.isActive ? 'Active' : 'Paused'}
                      </button>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(c._id)}
                        className="text-red-400 hover:text-red-300 p-1.5"
                        aria-label="Delete coupon"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminCoupons;
