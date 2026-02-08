'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';

interface Product {
    product_id: number;
    name: string;
    description: string;
    product_type: string;
    base_price: number;
    tax_amount: number;
    discount_amount: number;
    total_amount: number;
    is_active: boolean;
}

export default function DashboardPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const viewParam = searchParams.get('view');
    const [activeView, setActiveView] = useState<'subscriptions' | 'products' | 'attributes' | 'recurring_plans' | 'quotation_templates' | 'payment_terms' | 'discounts' | 'taxes'>('subscriptions');
    const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());

    // Data States
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Authentication Check
        const token = localStorage.getItem('token');
        const userStr = localStorage.getItem('user');

        if (!token || !userStr) {
            router.push('/login');
            return;
        }

        try {
            const user = JSON.parse(userStr);
            if (user.role !== 'admin') {
                router.push('/user/dashboard');
                return;
            }
        } catch (e) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            router.push('/login');
        }
    }, [router]);

    useEffect(() => {
        if (viewParam) {
            setActiveView(viewParam as any);
            if (viewParam === 'products') {
                fetchProducts();
            }
        } else {
            setActiveView('subscriptions');
        }
        // Clear selections when view changes
        setSelectedRows(new Set());
    }, [viewParam]);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const response = await fetch('http://localhost:8000/api/v1/products/search?query=');
            if (response.ok) {
                const data = await response.json();
                setProducts(data.products || []);
            }
        } catch (error) {
            console.error("Failed to fetch products:", error);
        } finally {
            setLoading(false);
        }
    };

    const subscriptions = [
        { number: 'SO001', customer: 'Customer 1', nextInvoice: 'Feb 14', recurring: '$140', plan: 'Monthly', status: 'In progress' },
        { number: 'SO002', customer: 'Customer 2', nextInvoice: 'Feb 18', recurring: '$116', plan: 'Monthly', status: 'Churned' },
        { number: 'SO003', customer: 'Customer 3', nextInvoice: 'Feb 10', recurring: '$230', plan: 'Yearly', status: 'Quotation Sent' },
    ];

    // Handle row selection
    const toggleRowSelection = (id: string) => {
        const newSelected = new Set(selectedRows);
        if (newSelected.has(id)) {
            newSelected.delete(id);
        } else {
            newSelected.add(id);
        }
        setSelectedRows(newSelected);
    };

    // Handle select all
    const toggleSelectAll = () => {
        if (selectedRows.size > 0 && selectedRows.size === (activeView === 'subscriptions' ? subscriptions.length : products.length)) {
            setSelectedRows(new Set());
        } else {
            const allIds = activeView === 'subscriptions'
                ? subscriptions.map(s => s.number)
                : products.map(p => p.product_id.toString());
            setSelectedRows(new Set(allIds));
        }
    };

    // Delete selected items
    const handleDelete = () => {
        if (selectedRows.size === 0) return;

        const confirmed = window.confirm(`Are you sure you want to delete ${selectedRows.size} item(s)?`);
        if (confirmed) {
            alert(`Deleted ${selectedRows.size} item(s)`);
            setSelectedRows(new Set());
        }
    };

    // Export to Excel
    const exportToExcel = () => {
        if (selectedRows.size === 0) return;

        const data = activeView === 'subscriptions'
            ? subscriptions.filter(s => selectedRows.has(s.number))
            : products.filter(p => selectedRows.has(p.product_id.toString()));

        let csvContent = '';

        if (activeView === 'subscriptions') {
            csvContent = 'Number,Customer,Next Invoice,Recurring,Plan,Status\n';
            data.forEach((item: any) => {
                csvContent += `${item.number},${item.customer},${item.nextInvoice},${item.recurring},${item.plan},${item.status}\n`;
            });
        } else {
            csvContent = 'Product ID,Product Name,Cost Price,Tax Amount,Total Amount\n';
            data.forEach((item: any) => {
                csvContent += `${item.product_id},${item.name},${item.base_price},${item.tax_amount},${item.total_amount}\n`;
            });
        }

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${activeView}_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    };

    // Print selected items
    const handlePrint = () => {
        if (selectedRows.size === 0) return;

        const data = activeView === 'subscriptions'
            ? subscriptions.filter(s => selectedRows.has(s.number))
            : products.filter(p => selectedRows.has(p.product_id.toString()));

        // Create print window with selected data
        const printWindow = window.open('', '_blank');
        if (!printWindow) return;

        let tableHTML = '';

        if (activeView === 'subscriptions') {
            tableHTML = `
                <table border="1" cellpadding="8" cellspacing="0" style="border-collapse: collapse; width: 100%;">
                    <thead>
                        <tr style="background-color: #f3f4f6;">
                            <th>Number</th>
                            <th>Customer</th>
                            <th>Next Invoice</th>
                            <th>Recurring</th>
                            <th>Plan</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.map((item: any) => `
                            <tr>
                                <td>${item.number}</td>
                                <td>${item.customer}</td>
                                <td>${item.nextInvoice}</td>
                                <td>${item.recurring}</td>
                                <td>${item.plan}</td>
                                <td>${item.status}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        } else {
            tableHTML = `
                <table border="1" cellpadding="8" cellspacing="0" style="border-collapse: collapse; width: 100%;">
                    <thead>
                        <tr style="background-color: #f3f4f6;">
                            <th>Product ID</th>
                            <th>Product Name</th>
                            <th>Cost Price</th>
                            <th>Tax Amount</th>
                            <th>Total Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.map((item: any) => `
                            <tr>
                                <td>${item.product_id}</td>
                                <td>${item.name}</td>
                                <td>${item.base_price.toFixed(2)}</td>
                                <td>${item.tax_amount.toFixed(2)}</td>
                                <td>${item.total_amount.toFixed(2)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        }

        printWindow.document.write(`
            <html>
                <head>
                    <title>Print ${activeView === 'subscriptions' ? 'Subscriptions' : 'Products'}</title>
                    <style>
                        body { font-family: Arial, sans-serif; padding: 20px; }
                        h1 { margin-bottom: 20px; }
                        table { margin-top: 20px; }
                        @media print {
                            button { display: none; }
                        }
                    </style>
                </head>
                <body>
                    <h1>${activeView === 'subscriptions' ? 'Subscriptions' : 'Products'} Report</h1>
                    <p>Generated on: ${new Date().toLocaleString()}</p>
                    <p>Total Items: ${data.length}</p>
                    ${tableHTML}
                    <script>
                        window.onload = function() {
                            window.print();
                        }
                    </script>
                </body>
            </html>
        `);
        printWindow.document.close();
    };

    const currentDataLength = activeView === 'subscriptions' ? subscriptions.length : products.length;
    const isAllSelected = selectedRows.size > 0 && selectedRows.size === currentDataLength;

    return (
        <Suspense fallback={<div className="min-h-screen bg-white flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>}>
            <div className="min-h-screen bg-white dark:bg-gray-900">
                <Header />

                <div className="p-6">
                    {/* Page Title */}
                    <div className="mb-6">
                        <h1 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 capitalize">
                            {activeView.replace('_', ' ')}
                        </h1>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {activeView === 'subscriptions'
                                ? 'View and manage your subscriptions'
                                : activeView === 'products'
                                    ? 'View and manage your products'
                                    : `Manage ${activeView.replace('_', ' ')} settings`}
                        </p>
                    </div>

                    {/* Controls */}
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center space-x-3">
                            {/* Action Buttons */}
                            <button
                                onClick={() => router.push(activeView === 'subscriptions' ? '/subscriptions/new' : '/products/new')}
                                className="px-6 py-2 border-2 border-primary text-primary rounded-xl font-handwriting text-lg bg-white hover:bg-primary/5 transition-all shadow-sm active:scale-95"
                            >
                                New
                            </button>
                            {/* Delete Button */}
                            <button
                                onClick={handleDelete}
                                disabled={selectedRows.size === 0}
                                className={`p-2 border-2 rounded-lg transition-all ${selectedRows.size === 0
                                    ? 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-40'
                                    : 'border-primary bg-white text-primary hover:bg-primary/5 active:scale-95'
                                    } shadow-sm`}
                                title={selectedRows.size === 0 ? 'Select items to delete' : `Delete ${selectedRows.size} selected item(s)`}
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                            </button>
                            {/* Print Button */}
                            <button
                                onClick={handlePrint}
                                disabled={selectedRows.size === 0}
                                className={`p-2 border-2 rounded-lg transition-all ${selectedRows.size === 0
                                    ? 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-40'
                                    : 'border-primary bg-white text-primary hover:bg-primary/5 active:scale-95'
                                    } shadow-sm`}
                                title={selectedRows.size === 0 ? 'Select items to print' : `Print ${selectedRows.size} selected item(s)`}
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                </svg>
                            </button>
                            {/* Export to Excel Button */}
                            <button
                                onClick={exportToExcel}
                                disabled={selectedRows.size === 0}
                                className={`px-4 py-2 border rounded transition-colors ${selectedRows.size === 0
                                    ? 'border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed opacity-50'
                                    : 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                                    }`}
                                title={selectedRows.size === 0 ? 'Select items to export' : `Export ${selectedRows.size} item(s) to CSV/Excel`}
                            >
                                <div className="flex items-center space-x-2">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    <span className="text-sm font-medium">Export</span>
                                </div>
                            </button>
                            {selectedRows.size > 0 && (
                                <span className="text-sm text-gray-600 dark:text-gray-400">
                                    {selectedRows.size} selected
                                </span>
                            )}
                        </div>

                        <div className="flex-1 max-w-md ml-6">
                            <input
                                type="text"
                                placeholder={`Search ${activeView}...`}
                                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                            />
                        </div>
                    </div>

                    {/* Subscriptions Table */}
                    {activeView === 'subscriptions' && (
                        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden shadow-sm">
                            <table className="w-full">
                                <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                                    <tr>
                                        <th className="px-6 py-3 text-left">
                                            <input
                                                type="checkbox"
                                                className="rounded cursor-pointer"
                                                checked={isAllSelected}
                                                onChange={toggleSelectAll}
                                            />
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Number</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Customer</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Next Invoice</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Recurring</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Plan</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {subscriptions.map((sub) => (
                                        <tr key={sub.number} className="hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                                            <td className="px-6 py-4">
                                                <input
                                                    type="checkbox"
                                                    className="rounded cursor-pointer"
                                                    checked={selectedRows.has(sub.number)}
                                                    onChange={() => toggleRowSelection(sub.number)}
                                                />
                                            </td>
                                            <td className="px-6 py-4 text-sm font-medium text-primary dark:text-primary">{sub.number}</td>
                                            <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">{sub.customer}</td>
                                            <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{sub.nextInvoice}</td>
                                            <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">{sub.recurring}</td>
                                            <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{sub.plan}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 text-xs font-medium rounded-full ${sub.status === 'In progress' ? 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200' :
                                                    sub.status === 'Churned' ? 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200' :
                                                        'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
                                                    }`}>
                                                    {sub.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Products Table */}
                    {activeView === 'products' && (
                        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden shadow-sm">
                            {loading ? (
                                <div className="p-8 text-center text-gray-500">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                                    <p className="mt-2 text-sm">Loading courses...</p>
                                </div>
                            ) : products.length === 0 ? (
                                <div className="p-8 text-center text-gray-500">
                                    <p>No products found.</p>
                                </div>
                            ) : (
                                <table className="w-full">
                                    <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                                        <tr>
                                            <th className="px-6 py-3 text-left">
                                                <input
                                                    type="checkbox"
                                                    className="rounded cursor-pointer"
                                                    checked={isAllSelected}
                                                    onChange={toggleSelectAll}
                                                />
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Product ID</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Product Name</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Cost Price</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Tax Amount (18%)</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Total Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                        {products.map((product) => (
                                            <tr key={product.product_id} className="hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                                                <td className="px-6 py-4">
                                                    <input
                                                        type="checkbox"
                                                        className="rounded cursor-pointer"
                                                        checked={selectedRows.has(product.product_id.toString())}
                                                        onChange={() => toggleRowSelection(product.product_id.toString())}
                                                    />
                                                </td>
                                                <td className="px-6 py-4 text-sm font-medium text-gray-500 dark:text-gray-400">
                                                    #{product.product_id}
                                                </td>
                                                <td className="px-6 py-4 text-sm font-medium text-primary dark:text-primary">
                                                    {product.name}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">
                                                    ${product.base_price.toFixed(2)}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">
                                                    ${product.tax_amount.toFixed(2)}
                                                </td>
                                                <td className="px-6 py-4 text-sm font-bold text-gray-900 dark:text-gray-100">
                                                    ${product.total_amount.toFixed(2)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    )}

                    {/* Attribute Page View */}
                    {activeView === 'attributes' && (
                        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm overflow-hidden">
                            <div className="p-8">
                                <h2 className="text-4xl font-handwriting font-bold text-primary mb-2 inline-block relative">
                                    Attribute Name
                                    <div className="absolute -bottom-2 left-0 w-full h-1 bg-primary rounded-full"></div>
                                    <div className="absolute -bottom-4 left-6 w-3/4 h-0.5 bg-primary/60 rounded-full"></div>
                                </h2>
                            </div>

                            <div className="p-8">
                                <div className="mb-6">
                                    <span className="inline-block px-4 py-2 border-2 border-primary text-primary rounded-lg font-handwriting text-lg bg-white shadow-sm mb-2">
                                        Attribute Values
                                    </span>
                                    <div className="border-2 border-primary rounded-2xl overflow-hidden mt-2 bg-white">
                                        <table className="w-full border-collapse">
                                            <thead>
                                                <tr className="border-b-2 border-primary border-dashed font-handwriting text-xl">
                                                    <th className="px-6 py-5 text-center text-primary border-r-2 border-primary border-dashed w-1/2">Value</th>
                                                    <th className="px-6 py-5 text-center text-primary">Default Extra Price</th>
                                                </tr>
                                            </thead>
                                            <tbody className="font-handwriting text-lg">
                                                {[
                                                    { value: 'Standard', price: '20 R.s' },
                                                    { value: 'Enterprise', price: '50 R.s' },
                                                    { value: 'Community', price: '0 R.s' },
                                                ].map((attr, idx) => (
                                                    <tr key={idx} className="border-b-2 border-primary border-dashed last:border-0">
                                                        <td className="px-6 py-4 text-center text-gray-800 border-r-2 border-primary border-dashed">{attr.value}</td>
                                                        <td className="px-6 py-4 text-center text-gray-800">{attr.price}</td>
                                                    </tr>
                                                ))}
                                                {/* Empty rows as per sketch style */}
                                                {[...Array(5)].map((_, i) => (
                                                    <tr key={`empty-${i}`} className="h-16 border-b-2 border-primary border-dashed last:border-b-0">
                                                        <td className="border-r-2 border-primary border-dashed"></td>
                                                        <td></td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                    <div className="mt-8 text-center">
                                        <p className="text-primary font-handwriting text-3xl opacity-80">Attribute Page</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Placeholder for other config views */}
                    {['recurring_plans', 'quotation_templates', 'payment_terms', 'discounts', 'taxes'].includes(activeView) && (
                        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-20 text-center shadow-sm">
                            <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
                                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2 capitalize">{activeView.replace('_', ' ')} Page</h2>
                            <p className="text-gray-500 dark:text-gray-400">Configuration content for {activeView.replace('_', ' ')} will be displayed here.</p>
                        </div>
                    )}
                </div>
            </div>
        </Suspense>
    );
}
