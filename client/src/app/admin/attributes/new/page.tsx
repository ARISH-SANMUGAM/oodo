'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Plus, Trash2, Save, Type, Eye, Layers } from 'lucide-react';
import Link from 'next/link';

interface AttributeValue {
    value: string;
    extraPrice: string;
}

export default function NewAttributePage() {
    const router = useRouter();
    const [name, setName] = useState('');
    const [displayType, setDisplayType] = useState('Radio');
    const [values, setValues] = useState<AttributeValue[]>([
        { value: '', extraPrice: '0.00' }
    ]);

    const addValueRow = () => {
        setValues([...values, { value: '', extraPrice: '0.00' }]);
    };

    const removeValueRow = (index: number) => {
        if (values.length === 1) return;
        setValues(values.filter((_, i) => i !== index));
    };

    const updateValue = (index: number, field: keyof AttributeValue, newVal: string) => {
        const nextValues = [...values];
        nextValues[index] = { ...nextValues[index], [field]: newVal };
        setValues(nextValues);
    };

    const handleSave = () => {
        if (!name) {
            alert('Please enter an Attribute Name!');
            return;
        }
        console.log({ name, displayType, values });
        alert('Attribute created successfully!');
        router.push('/admin/attributes');
    };

    return (
        <div className="flex flex-col space-y-10 p-10 max-w-[1200px] mx-auto min-h-screen">
            {/* Header Navigation */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-200">
                <div className="flex items-center space-x-4">
                    <button
                        onClick={() => router.push('/admin/attributes')}
                        className="p-3 border border-slate-200 bg-white rounded-2xl text-slate-400 hover:text-indigo-600 hover:border-indigo-200 transition-all active:scale-95 shadow-sm"
                    >
                        <ArrowLeft className="w-6 h-6" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Create New Attribute</h1>
                        <p className="text-slate-500 font-medium">Define a new property for product customization.</p>
                    </div>
                </div>

                <button
                    onClick={handleSave}
                    className="flex items-center space-x-3 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-2xl font-bold transition-all active:scale-95 shadow-lg shadow-indigo-100"
                >
                    <Save className="w-6 h-6" />
                    <span>Deploy Attribute</span>
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Core Settings Card */}
                <div className="lg:col-span-2 space-y-10">
                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 space-y-10">
                        <div className="space-y-3">
                            <div className="flex items-center space-x-2 text-indigo-500">
                                <Type className="w-5 h-5" />
                                <label className="text-sm font-black uppercase tracking-widest leading-none">Internal Label</label>
                            </div>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g., Prime Color, XL Sizing"
                                className="w-full text-4xl font-black text-slate-800 border-none focus:outline-none placeholder:text-slate-100 bg-transparent"
                            />
                            <div className="h-1.5 w-32 bg-indigo-600 rounded-full" />
                        </div>

                        <div className="space-y-6">
                            <div className="flex items-center space-x-2 text-indigo-500">
                                <Eye className="w-5 h-5" />
                                <label className="text-sm font-black uppercase tracking-widest leading-none">Client Display Mode</label>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                {['Radio', 'Select', 'Color', 'Pills'].map((type) => (
                                    <button
                                        key={type}
                                        onClick={() => setDisplayType(type)}
                                        className={`px-6 py-3 border-2 rounded-2xl text-sm font-bold transition-all ${displayType === type
                                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-100'
                                            : 'bg-slate-50 text-slate-500 border-transparent hover:border-slate-200'
                                            }`}
                                    >
                                        {type}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Values Definition Card */}
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
                            <div className="flex items-center space-x-3">
                                <Layers className="w-5 h-5 text-indigo-500" />
                                <h2 className="text-lg font-bold text-slate-800">Attribute Variations</h2>
                            </div>
                            <button
                                onClick={addValueRow}
                                className="flex items-center space-x-2 bg-white border border-slate-200 text-slate-600 px-4 py-2 rounded-xl text-xs font-bold hover:bg-slate-50 transition-all shadow-sm"
                            >
                                <Plus className="w-4 h-4" />
                                <span>Add Variation</span>
                            </button>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/50">
                                        <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest w-2/3">Variation Label</th>
                                        <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest w-1/3 text-right">Incremental Cost (USD)</th>
                                        <th className="w-16"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {values.map((row, index) => (
                                        <tr key={index} className="group hover:bg-slate-50/30 transition-all">
                                            <td className="px-8 py-5">
                                                <input
                                                    type="text"
                                                    value={row.value}
                                                    onChange={(e) => updateValue(index, 'value', e.target.value)}
                                                    placeholder="e.g. Midnight Black"
                                                    className="w-full bg-transparent border-none focus:outline-none text-slate-700 font-bold placeholder:text-slate-200"
                                                />
                                            </td>
                                            <td className="px-8 py-5 text-right font-mono font-bold text-slate-900 underline decoration-slate-200 underline-offset-4">
                                                <div className="flex items-center justify-end space-x-1">
                                                    <span>+</span>
                                                    <input
                                                        type="text"
                                                        value={row.extraPrice}
                                                        onChange={(e) => updateValue(index, 'extraPrice', e.target.value)}
                                                        className="w-24 bg-transparent border-none focus:outline-none text-right"
                                                    />
                                                </div>
                                            </td>
                                            <td className="px-4 text-center">
                                                <button
                                                    onClick={() => removeValueRow(index)}
                                                    className="p-2 text-slate-200 hover:text-rose-500 transition-all opacity-0 group-hover:opacity-100 rounded-lg hover:bg-rose-50"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Audit & Help Sidebar */}
                <div className="space-y-6">
                    <div className="bg-slate-900 p-8 rounded-[2.5rem] shadow-2xl space-y-6 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full -mr-16 -mt-16 blur-3xl" />
                        <div className="relative z-10 space-y-4 text-white">
                            <div className="flex items-center space-x-3 text-indigo-400 border-b border-white/10 pb-4">
                                <Plus className="w-5 h-5" />
                                <span className="text-[10px] font-black uppercase tracking-widest">Configuration Logic</span>
                            </div>
                            <p className="text-sm font-medium text-slate-400 leading-relaxed">Defining variations creates unique SKUs for each combination. Ensure extra pricing reflects the increased production or licensing cost.</p>
                            <div className="pt-2">
                                <span className="text-xs font-bold bg-white/10 text-white/50 px-2 py-1 rounded">Compliance Check: OK</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-indigo-50 p-6 rounded-3xl border border-indigo-100 flex items-center space-x-4">
                        <div className="h-10 w-10 shrink-0 bg-white rounded-full flex items-center justify-center text-indigo-600 shadow-sm">
                            <Layers className="w-5 h-5" />
                        </div>
                        <span className="text-xs font-black text-indigo-900 uppercase tracking-widest italic">Sync with Inventory Manager</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
