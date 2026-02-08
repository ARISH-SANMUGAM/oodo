'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

type Variant = {
    attribute: string;
    value: string;
    extraPrice: number;
};

export default function NewProductPage() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<'general' | 'variants'>('general');
    const [variants, setVariants] = useState<Variant[]>([]);

    const { register, handleSubmit } = useForm();

    const addVariant = () => {
        setVariants([...variants, { attribute: '', value: '', extraPrice: 0 }]);
    };

    const removeVariant = (index: number) => {
        const newVariants = [...variants];
        newVariants.splice(index, 1);
        setVariants(newVariants);
    };

    const updateVariant = (index: number, field: keyof Variant, value: any) => {
        const newVariants = [...variants];
        newVariants[index] = { ...newVariants[index], [field]: value };
        setVariants(newVariants);
    };

    const onSubmit = (data: any) => {
        console.log({ ...data, variants });
        // TODO: Submit to API
        router.push('/dashboard/products');
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center space-x-4">
                <Link href="/dashboard/products" className="text-gray-500 hover:text-gray-700">
                    <ArrowLeft className="h-6 w-6" />
                </Link>
                <h1 className="text-2xl font-bold text-gray-900 font-handwriting">New Product</h1>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="bg-white shadow rounded-lg overflow-hidden border border-gray-100">
                    <div className="border-b border-gray-200">
                        <nav className="-mb-px flex">
                            <button
                                type="button"
                                onClick={() => setActiveTab('general')}
                                className={cn(
                                    activeTab === 'general'
                                        ? 'border-primary text-primary'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
                                    'w-1/2 py-4 px-1 text-center border-b-2 font-medium text-sm'
                                )}
                            >
                                General Information
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('variants')}
                                className={cn(
                                    activeTab === 'variants'
                                        ? 'border-primary text-primary'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
                                    'w-1/2 py-4 px-1 text-center border-b-2 font-medium text-sm'
                                )}
                            >
                                Variants
                            </button>
                        </nav>
                    </div>

                    <div className="p-6">
                        {activeTab === 'general' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="col-span-2">
                                    <label className="block text-sm font-medium text-gray-700">Product Name</label>
                                    <input
                                        type="text"
                                        {...register('name')}
                                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm py-2 px-3 border"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Product Type</label>
                                    <select
                                        {...register('type')}
                                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm py-2 px-3 border"
                                    >
                                        <option value="service">Service</option>
                                        <option value="goods">goods</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Sales Price</label>
                                    <div className="mt-1 relative rounded-md shadow-sm">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <span className="text-gray-500 sm:text-sm">$</span>
                                        </div>
                                        <input
                                            type="number"
                                            step="0.01"
                                            {...register('salesPrice')}
                                            className="focus:ring-primary focus:border-primary block w-full pl-7 sm:text-sm border-gray-300 rounded-md py-2 border"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Cost Price</label>
                                    <div className="mt-1 relative rounded-md shadow-sm">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <span className="text-gray-500 sm:text-sm">$</span>
                                        </div>
                                        <input
                                            type="number"
                                            step="0.01"
                                            {...register('costPrice')}
                                            className="focus:ring-primary focus:border-primary block w-full pl-7 sm:text-sm border-gray-300 rounded-md py-2 border"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'variants' && (
                            <div className="space-y-4">
                                <div className="flex justify-end">
                                    <button
                                        type="button"
                                        onClick={addVariant}
                                        className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                                    >
                                        <Plus className="h-4 w-4 mr-2" />
                                        Add Variant
                                    </button>
                                </div>

                                {variants.length === 0 ? (
                                    <div className="text-center py-10 text-gray-500">
                                        No variants added. Click "Add Variant" to create one.
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {variants.map((variant, index) => (
                                            <div key={index} className="flex gap-4 items-end bg-gray-50 p-4 rounded-md">
                                                <div className="flex-1">
                                                    <label className="block text-xs font-medium text-gray-500">Attribute</label>
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. Color"
                                                        value={variant.attribute}
                                                        onChange={(e) => updateVariant(index, 'attribute', e.target.value)}
                                                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm py-1 px-2 border"
                                                    />
                                                </div>
                                                <div className="flex-1">
                                                    <label className="block text-xs font-medium text-gray-500">Value</label>
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. Red"
                                                        value={variant.value}
                                                        onChange={(e) => updateVariant(index, 'value', e.target.value)}
                                                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm py-1 px-2 border"
                                                    />
                                                </div>
                                                <div className="w-32">
                                                    <label className="block text-xs font-medium text-gray-500">Extra Price</label>
                                                    <input
                                                        type="number"
                                                        placeholder="0.00"
                                                        value={variant.extraPrice}
                                                        onChange={(e) => updateVariant(index, 'extraPrice', parseFloat(e.target.value))}
                                                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm py-1 px-2 border"
                                                    />
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeVariant(index)}
                                                    className="p-2 text-gray-400 hover:text-red-600"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end">
                        <Link
                            href="/dashboard/products"
                            className="mr-3 inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                        >
                            Save Product
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}
