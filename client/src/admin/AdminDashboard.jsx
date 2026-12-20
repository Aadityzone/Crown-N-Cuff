import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const { data } = await api.get('/api/admin/dashboard');
                setStats(data);
            } catch (err) {
                setError(
                    err.response?.data?.message || 'Failed to load dashboard data'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="w-10 h-10 border-2 border-crimson border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-black text-white p-8">
                <div className="bg-red-900/30 border border-red-500 rounded-lg p-5">
                    {error}
                </div>
            </div>
        );
    }

    const statCards = [
        {
            title: 'Total Sales',
            value: `₹${Number(stats.totalSales || 0).toLocaleString('en-IN')}`,
        },
        {
            title: 'Total Orders',
            value: stats.totalOrders || 0,
        },
        {
            title: 'Customers',
            value: stats.totalCustomers || 0,
        },
        {
            title: 'Products',
            value: stats.totalProducts || 0,
        },
        {
            title: 'Pending Orders',
            value: stats.pendingOrders || 0,
        },
        {
            title: 'Low Stock',
            value: stats.lowStockProducts || 0,
        },
    ];

    return (
        <div className="min-h-screen bg-black text-white px-4 sm:px-6 lg:px-8 py-8">
            <div className="max-w-7xl mx-auto">

                {/* ADMIN NAVIGATION */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 mb-8">
                    <div className="flex flex-wrap gap-2">

                        <Link
                            to="/admin"
                            className="px-5 py-2.5 bg-crimson text-white rounded-lg text-sm font-medium hover:bg-crimson-light transition-colors"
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
                            className="px-5 py-2.5 bg-zinc-800 text-gray-300 rounded-lg text-sm font-medium hover:bg-zinc-700 hover:text-white transition-colors"
                        >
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
                <div className="mb-8">
                    <h1 className="text-3xl md:text-4xl font-bold">
                        Admin Dashboard
                    </h1>

                    <p className="text-gray-400 mt-2">
                        Overview of your CROWN store
                    </p>
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
                    {statCards.map((card) => (
                        <div
                            key={card.title}
                            className="bg-zinc-900 border border-zinc-800 rounded-xl p-6"
                        >
                            <p className="text-gray-400 text-sm">
                                {card.title}
                            </p>

                            <h2 className="text-3xl font-bold mt-2">
                                {card.value}
                            </h2>
                        </div>
                    ))}
                </div>

                {/* Sales */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 mb-8">
                    <h2 className="text-xl font-semibold mb-6">
                        Sales - Last 30 Days
                    </h2>

                    {stats.salesOverTime?.length === 0 ? (
                        <p className="text-gray-400">
                            No sales data available.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {stats.salesOverTime?.map((item) => (
                                <div
                                    key={item._id}
                                    className="flex items-center justify-between border-b border-zinc-800 pb-3"
                                >
                                    <span className="text-gray-400">
                                        {item._id}
                                    </span>

                                    <div className="text-right">
                                        <p className="font-semibold">
                                            ₹{Number(
                                                item.sales || 0
                                            ).toLocaleString('en-IN')}
                                        </p>

                                        <p className="text-xs text-gray-500">
                                            {item.count} orders
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Category Sales */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 mb-8">
                    <h2 className="text-xl font-semibold mb-6">
                        Sales by Category
                    </h2>

                    {stats.categorySales?.length === 0 ? (
                        <p className="text-gray-400">
                            No category sales yet.
                        </p>
                    ) : (
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {stats.categorySales?.map((category) => (
                                <div
                                    key={category._id}
                                    className="bg-black rounded-lg p-5 border border-zinc-800"
                                >
                                    <h3 className="font-semibold capitalize">
                                        {category._id}
                                    </h3>

                                    <p className="text-gray-400 mt-2">
                                        Revenue: ₹
                                        {Number(
                                            category.revenue || 0
                                        ).toLocaleString('en-IN')}
                                    </p>

                                    <p className="text-gray-500 text-sm mt-1">
                                        {category.unitsSold} units sold
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Best Sellers */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                    <h2 className="text-xl font-semibold mb-6">
                        Best Selling Products
                    </h2>

                    {stats.bestSellers?.length === 0 ? (
                        <p className="text-gray-400">
                            No products have been sold yet.
                        </p>
                    ) : (
                        <div className="space-y-4">
                            {stats.bestSellers?.map((product, index) => (
                                <div
                                    key={product._id}
                                    className="flex items-center gap-4 border-b border-zinc-800 pb-4"
                                >
                                    <span className="text-gray-500 font-bold">
                                        #{index + 1}
                                    </span>

                                    {product.image && (
                                        <img
                                            src={product.image}
                                            alt={product.name}
                                            className="w-14 h-14 object-cover rounded-lg"
                                        />
                                    )}

                                    <div className="flex-1">
                                        <h3 className="font-medium">
                                            {product.name}
                                        </h3>

                                        <p className="text-gray-500 text-sm">
                                            {product.unitsSold} units sold
                                        </p>
                                    </div>

                                    <p className="font-semibold">
                                        ₹{Number(
                                            product.revenue || 0
                                        ).toLocaleString('en-IN')}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default AdminDashboard;