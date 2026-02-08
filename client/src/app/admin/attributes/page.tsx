'use client';

import { useRouter } from 'next/navigation';
import { Save, ArrowLeft, Plus, CheckCircle2, X } from 'lucide-react';
import { useState } from 'react';

export default function AttributesPage() {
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
                            <h1 className="text-xl font-semibold text-slate-900">Attributes</h1>
                            <p className="text-sm text-slate-500">Define product variations and characteristics.</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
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
                        <h2 className="text-base font-medium text-slate-900">Attribute Definition</h2>
                    </div>
                    <div className="p-6 space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Attribute Name</label>
                            <input
                                type="text"
                                placeholder="e.g. Color, Size, Material"
                                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-3">Attribute Values</label>
                            <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                                        <tr>
                                            <th className="px-4 py-3 w-1/2">Value</th>
                                            <th className="px-4 py-3 w-1/2">Extra Price</th>
                                            <th className="px-4 py-3 w-10"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {[1, 2, 3].map((i) => (
                                            <tr key={i} className="hover:bg-slate-50/50">
                                                <td className="px-4 py-2">
                                                    <input
                                                        type="text"
                                                        placeholder="Value Name"
                                                        className="w-full px-2 py-1.5 bg-transparent border border-transparent hover:border-slate-200 rounded focus:border-indigo-500 focus:outline-none transition-all"
                                                    />
                                                </td>
                                                <td className="px-4 py-2">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-slate-400">$</span>
                                                        <input
                                                            type="number"
                                                            placeholder="0.00"
                                                            className="w-full px-2 py-1.5 bg-transparent border border-transparent hover:border-slate-200 rounded focus:border-indigo-500 focus:outline-none transition-all"
                                                        />
                                                    </div>
                                                </td>
                                                <td className="px-4 py-2 text-center">
                                                    <button className="text-slate-400 hover:text-red-500 transition-colors">×</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                <div className="p-3 bg-slate-50 border-t border-slate-200">
                                    <button className="text-sm text-indigo-600 font-medium hover:text-indigo-700 flex items-center gap-2 px-2 py-1 rounded hover:bg-indigo-50 transition-all">
                                        <Plus className="w-4 h-4" />
                                        Add Value
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-slate-100">
                            <label className="flex items-start gap-3 p-3 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer w-full">
                                <input type="checkbox" className="mt-1 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500/20" />
                                <div>
                                    <span className="block text-sm font-medium text-slate-900">Instant Creation</span>
                                    <span className="block text-xs text-slate-500">Allow users to create new values on the fly while editing products.</span>
                                </div>
                            </label>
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
                        <h4 className="font-semibold text-sm">Definition Saved</h4>
                        <p className="text-xs text-slate-400">Attribute changes have been synced.</p>
                    </div>
                    <button onClick={() => setShowToast(false)} className="ml-2 text-slate-500 hover:text-white transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}
        </div>
    );
}
