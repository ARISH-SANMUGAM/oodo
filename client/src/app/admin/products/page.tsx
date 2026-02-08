'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Search, MoreHorizontal, Package, ArrowUpDown, Filter, Printer, Download } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

interface Product {
    product_id: number;
    name: string;
    category: string;
    unit_price: number;
    tax: number;
    total_amount: number;
}

export default function ProductsPage() {
    const router = useRouter();
    const [searchTerm, setSearchTerm] = useState('');
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const response = await fetch('http://localhost:8000/api/v1/products/search?query=');
            if (response.ok) {
                const data = await response.json();
                setProducts(data.products || []);
            }
        } catch (error) {
            console.error("Fetch failed:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col space-y-8 p-8 max-w-[1600px] mx-auto min-h-screen bg-slate-50/50">
            {/* Header Action Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
                <div className="flex items-center space-x-4">
                    <div className="h-10 w-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
                        <Package className="w-5 h-5" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Product Catalog</h1>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Master Inventory Sync</p>
                    </div>
                </div>

                <div className="flex items-center space-x-3">
                    <button
                        onClick={() => router.push('/admin/products/new')}
                        className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-indigo-100 transition-all active:scale-95 group"
                    >
                        <Plus className="w-5 h-5 transition-transform group-hover:rotate-90" />
                        <span>Induct New Product</span>
                    </button>
                    <div className="h-8 w-px bg-slate-100 mx-2" />
                    <button className="p-2.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all">
                        <Printer className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Content Card */}
            <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/30">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Universal search catalog..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all font-medium text-sm"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">
                                <th className="px-8 py-4">ID</th>
                                <th className="px-8 py-4">Identification</th>
                                <th className="px-8 py-4">Categorization</th>
                                <th className="px-8 py-4 text-right pr-12">Valuation</th>
                                <th className="px-8 py-4 text-right pr-12">Tax (18%)</th>
                                <th className="px-8 py-4 text-right pr-12">Composite Total</th>
                                <th className="px-8 py-4"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="py-24 text-center">
                                        <div className="h-12 w-12 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4" />
                                        <span className="text-slate-400 font-bold uppercase tracking-widest text-xs">Synchronizing Catalog...</span>
                                    </td>
                                </tr>
                            ) : (
                                products.map((product) => (
                                    <tr key={product.product_id} className="group hover:bg-slate-50/80 transition-all cursor-default">
                                        <td className="px-8 py-5">
                                            <span className="font-mono text-xs text-slate-400 font-bold">#{product.product_id}</span>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex flex-col">
                                                <span className="font-black text-slate-800 tracking-tight">{product.name}</span>
                                                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-tighter">Sync Record</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-100">
                                                {product.category || 'Standard'}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5 text-right pr-12 font-bold text-slate-600">
                                            ${product.unit_price.toFixed(2)}
                                        </td>
                                        <td className="px-8 py-5 text-right pr-12 font-medium text-slate-400 text-xs italic">
                                            ${product.tax.toFixed(2)}
                                        </td>
                                        <td className="px-8 py-5 text-right pr-12">
                                            <span className="text-lg font-black text-slate-900 tracking-tighter">
                                                ${product.total_amount.toFixed(2)}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5 text-center">
                                            <button className="p-2 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all opacity-0 group-hover:opacity-100">
                                                <MoreHorizontal className="w-5 h-5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
