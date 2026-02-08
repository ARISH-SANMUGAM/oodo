'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Package, DollarSign, Type, Info, CheckCircle2 } from 'lucide-react';

export default function NewProductPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        list_price: '',
        type: 'service'
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await fetch('http://localhost:8000/api/v1/products/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: formData.name,
                    list_price: parseFloat(formData.list_price),
                    type: formData.type
                }),
            });

            if (response.ok) {
                router.push('/admin?view=products');
            } else {
                alert('Fabrication error: Failed to sync product.');
            }
        } catch (error) {
            console.error("Submission failed:", error);
            alert('Connection lost or server is down.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col space-y-10 p-10 max-w-[1000px] mx-auto min-h-screen bg-slate-50/50">
            {/* Header Navigation */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-200">
                <div className="flex items-center space-x-4">
                    <button
                        onClick={() => router.push('/admin?view=products')}
                        className="p-3 border border-slate-200 bg-white rounded-2xl text-slate-400 hover:text-indigo-600 hover:border-indigo-200 transition-all active:scale-95 shadow-sm"
                    >
                        <ArrowLeft className="w-6 h-6" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight text-nowrap">Catalog Induction</h1>
                        <p className="text-slate-500 font-medium">Inject a new product entity into the ecosystem.</p>
                    </div>
                </div>

                <div className="flex items-center space-x-3">
                    <button
                        form="product-form"
                        type="submit"
                        disabled={loading}
                        className="flex items-center space-x-3 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-2xl font-bold transition-all active:scale-95 shadow-lg shadow-indigo-100 disabled:opacity-50"
                    >
                        {loading ? (
                            <div className="h-5 w-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                        ) : (
                            <Save className="w-6 h-6" />
                        )}
                        <span>Confirm Induction</span>
                    </button>
                </div>
            </div>

            <form id="product-form" onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Main Identity Card */}
                <div className="lg:col-span-2 space-y-10">
                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 space-y-10">
                        <div className="space-y-4">
                            <div className="flex items-center space-x-2 text-indigo-500">
                                <Package className="w-5 h-5" />
                                <label className="text-sm font-black uppercase tracking-widest leading-none">Market Identifier (Name)</label>
                            </div>
                            <input
                                required
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="e.g., Enterprise Cloud Core V4"
                                className="w-full text-4xl font-black text-slate-800 border-none focus:outline-none placeholder:text-slate-100 bg-transparent"
                            />
                            <div className="h-1.5 w-32 bg-indigo-600 rounded-full" />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <div className="space-y-4">
                                <div className="flex items-center space-x-2 text-indigo-500">
                                    <DollarSign className="w-4 h-4" />
                                    <label className="text-sm font-black uppercase tracking-widest leading-none">Sales Valuation</label>
                                </div>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                                    <input
                                        required
                                        type="number"
                                        step="0.01"
                                        value={formData.list_price}
                                        onChange={(e) => setFormData({ ...formData, list_price: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-8 pr-4 py-4 text-2xl font-black text-slate-800 focus:ring-2 focus:ring-indigo-500/10 focus:outline-none transition-all placeholder:text-slate-200"
                                        placeholder="0.00"
                                    />
                                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-300 uppercase">USD</span>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center space-x-2 text-indigo-500">
                                    <Type className="w-4 h-4" />
                                    <label className="text-sm font-black uppercase tracking-widest leading-none">Entity Classification</label>
                                </div>
                                <div className="relative">
                                    <select
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                        className="w-full appearance-none bg-slate-50 border border-slate-100 rounded-2xl px-4 py-4 text-xl font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500/10 focus:outline-none cursor-pointer transition-all"
                                    >
                                        <option value="service" className="font-bold">Service Component</option>
                                        <option value="consu" className="font-bold">Consumable Good</option>
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                        <Info className="w-4 h-4" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-indigo-50 border border-indigo-100 p-8 rounded-[2.5rem] flex items-start space-x-6">
                        <div className="h-12 w-12 shrink-0 bg-white rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm">
                            <CheckCircle2 className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-indigo-900 font-black text-lg mb-2">Automated Lifecycle Guard</h3>
                            <p className="text-indigo-700 font-semibold leading-relaxed">By default, this product is inducted as 'Active' and 'Salable'. The backend will automatically assign standard Unit of Measures (UoM) and category mappings.</p>
                        </div>
                    </div>
                </div>

                {/* Meta Sidebar */}
                <div className="space-y-6">
                    <div className="bg-slate-900 p-8 rounded-[3rem] shadow-2xl space-y-6 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full -mr-16 -mt-16 blur-3xl opacity-50" />
                        <div className="relative z-10 space-y-4">
                            <div className="flex items-center space-x-3 text-indigo-400 border-b border-white/10 pb-4">
                                <Info className="w-5 h-5" />
                                <span className="text-[10px] font-black uppercase tracking-widest italic">Sync Intelligence</span>
                            </div>
                            <p className="text-sm font-medium text-slate-400 leading-relaxed text-balance">Once confirmed, this entity becomes immediate inventory for the Subscription Designer and Quotation Builder modules.</p>
                            <div className="pt-2">
                                <span className="text-xs font-bold bg-indigo-600/20 text-indigo-300 px-3 py-1 rounded-full border border-indigo-500/30">Real-Time Ready</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-3xl border border-slate-200 flex flex-col items-center justify-center text-center space-y-3 opacity-60 grayscale hover:grayscale-0 transition-all cursor-help group">
                        <div className="h-12 w-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-amber-500 group-hover:bg-amber-50 transition-all">
                            <Info className="w-6 h-6" />
                        </div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">Need bulk import?</span>
                    </div>
                </div>
            </form>
        </div>
    );
}
