'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Plus, Trash2, Printer, Search, Download, Filter, MoreHorizontal, ArrowUpDown } from 'lucide-react';

interface Product {
    product_id: number;
    name: string;
    category: string;
    original_price: number;
    unit_price: number;
    tax: number;
    total_amount: number;
}

function AdminDashboardContent() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const viewParam = searchParams.get('view') || 'subscriptions';
    const activeView = viewParam as 'subscriptions' | 'products';

    const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // Debounced search
    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (activeView === 'products') {
                fetchProducts(searchTerm);
            }
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm, activeView]);

    useEffect(() => {
        setSelectedRows(new Set());
    }, [activeView]);

    const fetchProducts = async (query: string = '') => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:8000/api/v1/products/search?query=${query}`);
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
        { number: 'SO001', customer: 'Customer 1', nextInvoice: 'Feb 14, 2026', recurring: '$140.00', plan: 'Monthly', status: 'Active' },
        { number: 'SO002', customer: 'Customer 2', nextInvoice: 'Feb 18, 2026', recurring: '$116.00', plan: 'Monthly', status: 'Churned' },
        { number: 'SO003', customer: 'Customer 3', nextInvoice: 'Feb 10, 2026', recurring: '$230.00', plan: 'Yearly', status: 'Quotation' },
    ];

    const toggleRowSelection = (id: string) => {
        const newSelected = new Set(selectedRows);
        if (newSelected.has(id)) {
            newSelected.delete(id);
        } else {
            newSelected.add(id);
        }
        setSelectedRows(newSelected);
    };

    const toggleSelectAll = () => {
        const currentItemsCount = activeView === 'subscriptions' ? subscriptions.length : products.length;
        if (selectedRows.size > 0 && selectedRows.size === currentItemsCount) {
            setSelectedRows(new Set());
        } else {
            const allIds = activeView === 'subscriptions'
                ? subscriptions.map(s => s.number)
                : products.map(p => p.product_id.toString());
            setSelectedRows(new Set(allIds));
        }
    };

    const currentDataLength = activeView === 'subscriptions' ? subscriptions.length : products.length;
    const isAllSelected = selectedRows.size > 0 && selectedRows.size === currentDataLength;

    return (
        <div className="flex flex-col space-y-8 p-8 max-w-[1600px] mx-auto min-h-screen bg-slate-50/50">
            {/* Action Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
                <div className="flex items-center space-x-3">
                    <button
                        onClick={() => {
                            if (activeView === 'products') {
                                router.push('/admin/products/new');
                            } else {
                                router.push('/admin/subscriptions/new');
                            }
                        }}
                        className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-semibold shadow-md shadow-indigo-100 transition-all active:scale-95 group"
                    >
                        <Plus className="w-5 h-5 transition-transform group-hover:rotate-90" />
                        <span>New {activeView === 'products' ? 'Product' : 'Subscription'}</span>
                    </button>

                    <div className="h-8 w-[1px] bg-slate-200 mx-2" />

                    <div className="flex items-center space-x-2">
                        <button
                            disabled={selectedRows.size === 0}
                            className={`p-2.5 rounded-xl border transition-all ${selectedRows.size === 0
                                ? 'border-slate-100 text-slate-300 bg-slate-50'
                                : 'border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-red-600 active:scale-95 shadow-sm'
                                }`}
                            title="Delete selected"
                        >
                            <Trash2 className="w-5 h-5" />
                        </button>
                        <button
                            disabled={selectedRows.size === 0}
                            className={`p-2.5 rounded-xl border transition-all ${selectedRows.size === 0
                                ? 'border-slate-100 text-slate-300 bg-slate-50'
                                : 'border-slate-200 text-slate-600 hover:bg-slate-50 active:scale-95 shadow-sm'
                                }`}
                            title="Print selected"
                        >
                            <Printer className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                <div className="flex items-center space-x-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search anywhere..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 pr-4 py-2.5 w-full md:w-64 lg:w-80 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all text-sm"
                        />
                    </div>
                    <button className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 active:scale-95 transition-all shadow-sm">
                        <Filter className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Content Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/80 border-b border-slate-200">
                                <th className="px-6 py-4 w-12">
                                    <input
                                        type="checkbox"
                                        className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                                        checked={isAllSelected}
                                        onChange={toggleSelectAll}
                                    />
                                </th>
                                {activeView === 'subscriptions' ? (
                                    <>
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Number</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Customer</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Next Invoice</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Recurring</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Plan</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                                    </>
                                ) : (
                                    <>
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">ID</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Product Name</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Base Price</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Tax (18%)</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Total</th>
                                    </>
                                )}
                                <th className="px-6 py-4 w-10"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {activeView === 'subscriptions' ? (
                                subscriptions.map((sub) => (
                                    <tr key={sub.number} className="group hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <input
                                                type="checkbox"
                                                className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                                                checked={selectedRows.has(sub.number)}
                                                onChange={() => toggleRowSelection(sub.number)}
                                            />
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="font-semibold text-indigo-600 cursor-pointer hover:underline">{sub.number}</span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-700 font-medium">{sub.customer}</td>
                                        <td className="px-6 py-4 text-slate-500 text-sm whitespace-nowrap">{sub.nextInvoice}</td>
                                        <td className="px-6 py-4 text-right text-slate-900 font-semibold">{sub.recurring}</td>
                                        <td className="px-6 py-4">
                                            <span className="text-slate-500 text-sm bg-slate-100 px-2.5 py-1 rounded-md">{sub.plan}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ring-1 ring-inset ${sub.status === 'Active' ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' :
                                                sub.status === 'Churned' ? 'bg-rose-50 text-rose-700 ring-rose-600/20' :
                                                    'bg-amber-50 text-amber-700 ring-amber-600/20'
                                                }`}>
                                                {sub.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg group-hover:bg-white transition-all">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                loading ? (
                                    <tr>
                                        <td colSpan={7} className="py-24 text-center">
                                            <div className="flex flex-col items-center justify-center space-y-4">
                                                <div className="h-10 w-10 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin" />
                                                <span className="text-slate-500 font-medium">Securing product data...</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    products.map((product) => (
                                        <tr key={product.product_id} className="group hover:bg-slate-50/50 transition-colors cursor-default">
                                            <td className="px-6 py-4">
                                                <input
                                                    type="checkbox"
                                                    className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                                                    checked={selectedRows.has(product.product_id.toString())}
                                                    onChange={() => toggleRowSelection(product.product_id.toString())}
                                                />
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-slate-400 font-mono text-xs">#{product.product_id}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="font-semibold text-slate-800">{product.name}</span>
                                            </td>
                                            <td className="px-6 py-4 text-right text-slate-600">${product.unit_price.toFixed(2)}</td>
                                            <td className="px-6 py-4 text-right text-slate-500 text-xs">${product.tax.toFixed(2)}</td>
                                            <td className="px-6 py-4 text-right font-bold text-slate-900">${product.total_amount.toFixed(2)}</td>
                                            <td className="px-6 py-4 text-right">
                                                <button className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg group-hover:bg-white transition-all">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Placeholder */}
                <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between text-sm text-slate-500 font-medium">
                    <span>Showing 1 to {currentDataLength} of {currentDataLength} entries</span>
                    <div className="flex space-x-2">
                        <button className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-50 transition-all font-bold">Previous</button>
                        <button className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-50 transition-all font-bold">Next</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function AdminDashboardPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="flex flex-col items-center space-y-4">
                    <div className="h-12 w-12 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin" />
                    <span className="text-slate-500 font-semibold tracking-wide">Initializing Dashboard...</span>
                </div>
            </div>
        }>
            <ViewService />
        </Suspense>
    );
}

function ViewService() {
    const searchParams = useSearchParams();
    const view = searchParams.get('view') || 'subscriptions';
    return <AdminDashboardContent key={view} />;
}
