'use client';

import { useRouter } from 'next/navigation';
import { Save, ArrowLeft, Plus, CheckCircle2, X } from 'lucide-react';
import { useState } from 'react';

export default function QuotationTemplatesPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [showToast, setShowToast] = useState(false);

    const handleSave = () => {
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            setShowToast(true);
            setTimeout(() => setShowToast(false), 3000);
        }, 800);
    };

    return (
        <div className="min-h-screen bg-slate-50/50 p-6 font-sans text-slate-900 relative">
            <div className="max-w-4xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => router.back()}
                            className="p-2 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition-all text-slate-500"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                        <div>
                            <h1 className="text-xl font-semibold text-slate-900">Quotation Templates</h1>
                            <p className="text-sm text-slate-500">Standardize proposals and validity terms.</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50">
                            Revert
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={loading}
                            className="px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
                            <span>Save Changes</span>
                        </button>
                    </div>
                </div>

                {/* Main Content */}
                <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-slate-100">
                        <h2 className="text-base font-medium text-slate-900">Template Details</h2>
                    </div>
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Template Name</label>
                            <input
                                type="text"
                                placeholder="Standard Annual Proposal"
                                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Validity Days</label>
                            <input
                                type="number"
                                placeholder="30"
                                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Default Payment Terms</label>
                            <select className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all">
                                <option>Immediate Payment</option>
                                <option>15 Days</option>
                                <option>30 Days</option>
                            </select>
                        </div>

                        <div className="col-span-2 pt-4 border-t border-slate-100">
                            <h3 className="text-sm font-medium text-slate-900 mb-4">Line Items</h3>
                            <div className="bg-slate-50 border border-slate-200 rounded-lg overflow-hidden">
                                <div className="p-3 border-b border-slate-200 flex justify-between text-xs font-semibold uppercase text-slate-500 bg-slate-50">
                                    <span>Product</span>
                                    <span>Quantity</span>
                                </div>
                                <div className="bg-white divide-y divide-slate-100">
                                    <div className="p-3 flex items-center justify-between text-sm">
                                        <span className="text-slate-900 font-medium">Enterprise Suite Core</span>
                                        <span className="text-slate-500">1 Unit</span>
                                    </div>
                                    <div className="p-3 flex items-center justify-between text-sm">
                                        <span className="text-slate-900 font-medium">Standard SLA</span>
                                        <span className="text-slate-500">1 Unit</span>
                                    </div>
                                </div>
                                <button className="w-full py-2 text-center text-sm text-indigo-600 font-medium hover:bg-slate-100 transition-colors border-t border-slate-200">
                                    + Add Line
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Toast Notification */}
            {showToast && (
                <div className="fixed bottom-6 right-6 bg-slate-900 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-4 animate-in slide-in-from-bottom-5 fade-in duration-300 z-50">
                    <div className="bg-emerald-500/20 p-2 rounded-full">
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div>
                        <h4 className="font-semibold text-sm">Template Updated</h4>
                        <p className="text-xs text-slate-400">Validity and terms have been saved.</p>
                    </div>
                    <button onClick={() => setShowToast(false)} className="ml-2 text-slate-500 hover:text-white transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}
        </div>
    );
}
