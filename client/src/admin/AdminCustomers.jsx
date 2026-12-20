import React, { useEffect, useState } from 'react';
import api from '../services/api';

const AdminCustomers = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchCustomers = async () => {
        try {
            setLoading(true);

            const { data } = await api.get('/api/admin/customers');

            setCustomers(data);
        } catch (err) {
            setError(
                err.response?.data?.message || 'Failed to load customers'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCustomers();
    }, []);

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

                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold">
                            Customers
                        </h1>

                        <p className="text-gray-400 mt-1">
                            View your store customers
                        </p>
                    </div>

                    <button
                        onClick={fetchCustomers}
                        className="px-4 py-2 bg-white text-black rounded-lg hover:bg-gray-200"
                    >
                        Refresh
                    </button>
                </div>

                {error && (
                    <div className="bg-red-900/30 border border-red-500 rounded-lg p-4 mb-6">
                        {error}
                    </div>
                )}

                <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">

                    {customers.length === 0 ? (
                        <div className="p-8 text-center text-gray-400">
                            No customers found.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-black">
                                    <tr className="text-left text-gray-400 text-sm">
                                        <th className="p-4">Customer</th>
                                        <th className="p-4">Phone</th>
                                        <th className="p-4">Orders</th>
                                        <th className="p-4">Total Spent</th>
                                        <th className="p-4">Joined</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {customers.map((customer) => (
                                        <tr
                                            key={customer._id}
                                            className="border-t border-zinc-800"
                                        >
                                            <td className="p-4">
                                                <p className="font-medium">
                                                    {customer.name}
                                                </p>

                                                <p className="text-sm text-gray-500">
                                                    {customer.email}
                                                </p>
                                            </td>

                                            <td className="p-4 text-gray-400">
                                                {customer.phone || 'N/A'}
                                            </td>

                                            <td className="p-4">
                                                {customer.orderCount}
                                            </td>

                                            <td className="p-4 font-semibold">
                                                ₹
                                                {Number(
                                                    customer.totalSpent || 0
                                                ).toLocaleString('en-IN')}
                                            </td>

                                            <td className="p-4 text-gray-400">
                                                {customer.createdAt
                                                    ? new Date(
                                                        customer.createdAt
                                                    ).toLocaleDateString('en-IN')
                                                    : 'N/A'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                </div>

            </div>
        </div>
    );
};

export default AdminCustomers;