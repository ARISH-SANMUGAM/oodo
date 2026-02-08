'use client';

import { useState, useEffect } from 'react';
import { Plus, Search, Filter } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

// Mock data
const initialSubscriptions = [
    { id: 1, number: 'SO001', customer: 'Acme Corp', plan: 'Premium Plan', status: 'Active', total: 59.99, nextBilling: '2023-12-01' },
    { id: 2, number: 'SO002', customer: 'Globex Inc', plan: 'Basic Plan', status: 'Draft', total: 29.99, nextBilling: '-' },
    { id: 3, number: 'SO003', customer: 'Soylent Corp', plan: 'Consulting', status: 'Expired', total: 150.00, nextBilling: '-' },
];

const statusColors = {
    Draft: 'bg-gray-100 text-gray-800',
    Quotation: 'bg-blue-100 text-blue-800',
    'Quotation Sent': 'bg-blue-100 text-blue-800',
    Confirmed: 'bg-indigo-100 text-indigo-800',
    Active: 'bg-green-100 text-green-800',
    Expired: 'bg-red-100 text-red-800',
    Closed: 'bg-gray-100 text-gray-800',
};

export default function SubscriptionsPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [subscriptions, setSubscriptions] = useState(initialSubscriptions);

    useEffect(() => {
        const storedSubscriptions = localStorage.getItem('subscriptions');
        if (storedSubscriptions) {
            setSubscriptions(JSON.parse(storedSubscriptions));
        } else {
            localStorage.setItem('subscriptions', JSON.stringify(initialSubscriptions));
        }
    }, []);

    const filteredSubscriptions = subscriptions.filter(sub =>
        sub.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sub.number.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900 font-handwriting">Subscriptions</h1>
                <Link
                    href="/dashboard/subscriptions/new"
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                    <Plus className="h-4 w-4 mr-2" />
                    New
                </Link>
            </div>

            <div className="bg-white shadow rounded-lg overflow-hidden border border-gray-100 dark:bg-gray-800 dark:border-gray-700">
                <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex gap-4">
                    <div className="max-w-md relative rounded-md shadow-sm flex-1">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md py-2 border dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            placeholder="Search subscriptions..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600">
                        <Filter className="h-4 w-4 mr-2" />
                        Filter
                    </button>
                </div>

                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                Subscription #
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                Customer
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                Plan
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                Total
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                Next Billing
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                Status
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200 dark:bg-gray-800 dark:divide-gray-700">
                        {filteredSubscriptions.map((sub) => (
                            <tr key={sub.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600 dark:text-blue-400">
                                    <Link href={`/dashboard/subscriptions/${sub.id}`}>{sub.number}</Link>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                    {sub.customer}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                    {sub.plan}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100 font-medium">
                                    ${typeof sub.total === 'number' ? sub.total.toFixed(2) : sub.total}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                    {sub.nextBilling}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={cn(
                                        "px-2 inline-flex text-xs leading-5 font-semibold rounded-full",
                                        statusColors[sub.status as keyof typeof statusColors] || 'bg-gray-100 text-gray-800'
                                    )}>
                                        {sub.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
