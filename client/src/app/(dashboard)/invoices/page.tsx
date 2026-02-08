'use client';

import { useState } from 'react';
import { Search, Filter, CreditCard, Printer, Send } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

// Mock data
const invoices = [
    { id: 1, number: 'INV/2023/001', customer: 'Acme Corp', date: '2023-11-15', dueDate: '2023-11-30', total: 59.99, status: 'Paid' },
    { id: 2, number: 'INV/2023/002', customer: 'Globex Inc', date: '2023-11-20', dueDate: '2023-12-05', total: 29.99, status: 'Confirmed' },
    { id: 3, number: 'INV/2023/003', customer: 'Soylent Corp', date: '2023-11-22', dueDate: '2023-12-07', total: 150.00, status: 'Draft' },
];

const statusColors = {
    Draft: 'bg-gray-100 text-gray-800',
    Confirmed: 'bg-blue-100 text-blue-800',
    Paid: 'bg-green-100 text-green-800',
    Cancelled: 'bg-red-100 text-red-800',
};

export default function InvoicesPage() {
    const [searchTerm, setSearchTerm] = useState('');

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900 font-handwriting">Invoices</h1>
            </div>

            <div className="bg-white shadow rounded-lg overflow-hidden border border-gray-100">
                <div className="p-4 border-b border-gray-200 flex gap-4">
                    <div className="max-w-md relative rounded-md shadow-sm flex-1">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            className="focus:ring-primary focus:border-primary block w-full pl-10 sm:text-sm border-gray-300 rounded-md py-2 border"
                            placeholder="Search invoices..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
                        <Filter className="h-4 w-4 mr-2" />
                        Filter
                    </button>
                </div>

                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Invoice #
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Customer
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Invoice Date
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Due Date
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Total
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Status
                            </th>
                            <th scope="col" className="relative px-6 py-3">
                                <span className="sr-only">Actions</span>
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {invoices.map((inv) => (
                            <tr key={inv.id} className="hover:bg-gray-50 cursor-pointer">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-primary">
                                    {inv.number}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    {inv.customer}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {inv.date}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {inv.dueDate}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                                    ${inv.total.toFixed(2)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={cn(
                                        "px-2 inline-flex text-xs leading-5 font-semibold rounded-full",
                                        statusColors[inv.status as keyof typeof statusColors] || 'bg-gray-100 text-gray-800'
                                    )}>
                                        {inv.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <div className="flex justify-end space-x-2">
                                        {inv.status === 'Confirmed' && (
                                            <button className="text-gray-400 hover:text-green-600 transition-colors" title="Register Payment">
                                                <CreditCard className="h-4 w-4" />
                                            </button>
                                        )}
                                        <button className="text-gray-400 hover:text-primary transition-colors" title="Send by Email">
                                            <Send className="h-4 w-4" />
                                        </button>
                                        <button className="text-gray-400 hover:text-gray-600 transition-colors" title="Print">
                                            <Printer className="h-4 w-4" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
