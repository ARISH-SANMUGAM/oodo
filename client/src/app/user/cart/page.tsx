'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    Trash2,
    ArrowRight,
    ShoppingBag,
    ShieldCheck,
    CreditCard
} from 'lucide-react';

interface CartItem {
    cart_item_id: number;
    product_id: number;
    name: string;
    thumbnail_url: string;
    instructor_name: string;
    base_price: number;
    discount_amount: number;
    tax_amount: number;
    total_amount: number;
}

interface CartSummary {
    subtotal: number;
    discount: number;
    tax: number;
    total: number;
}

export default function CartPage() {
    const router = useRouter();
    const [items, setItems] = useState<CartItem[]>([]);
    const [summary, setSummary] = useState<CartSummary>({
        subtotal: 0,
        discount: 0,
        tax: 0,
        total: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCart();
    }, []);

    const fetchCart = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/login');
            return;
        }

        try {
            const response = await fetch('http://localhost:8000/api/v1/cart', {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const data = await response.json();
                setItems(data.items);
                setSummary(data.summary);
            }
        } catch (error) {
            console.error('Error fetching cart:', error);
        } finally {
            setLoading(false);
        }
    };

    const removeItem = async (cartItemId: number) => {
        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`http://localhost:8000/api/v1/cart/${cartItemId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                fetchCart(); // Refresh cart
            }
        } catch (error) {
            console.error('Error removing item:', error);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
            {/* Header */}
            <header className="sticky top-0 z-50 backdrop-blur-xl bg-slate-900/80 border-b border-purple-500/20">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <Link href="/user/dashboard" className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                            FavLearn
                        </Link>
                        <Link href="/user/courses" className="text-purple-200 hover:text-white transition-colors">
                            Continue Shopping
                        </Link>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-6 py-12">
                <h1 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
                    <ShoppingBag className="w-8 h-8 text-purple-400" />
                    Your Cart ({items.length})
                </h1>

                {items.length === 0 ? (
                    <div className="text-center py-20 bg-slate-800/30 rounded-3xl border border-purple-500/20 backdrop-blur-sm">
                        <ShoppingBag className="w-16 h-16 text-purple-400 mx-auto mb-4 opacity-50" />
                        <h2 className="text-2xl font-bold text-white mb-2">Your cart is empty</h2>
                        <p className="text-purple-300 mb-8">Looks like you haven't added any courses yet.</p>
                        <Link
                            href="/user/courses"
                            className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold transition-all hover:scale-105"
                        >
                            Browse Courses
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Cart Items */}
                        <div className="lg:col-span-2 space-y-6">
                            {items.map((item) => (
                                <div
                                    key={item.cart_item_id}
                                    className="flex gap-6 p-4 rounded-2xl bg-slate-800/50 border border-purple-500/20 backdrop-blur-sm hover:border-purple-500/40 transition-all"
                                >
                                    <div className="w-32 h-24 rounded-xl overflow-hidden flex-shrink-0 bg-slate-700">
                                        <img
                                            src={item.thumbnail_url || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80'}
                                            alt={item.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div className="flex-1 flex flex-col justify-between">
                                        <div>
                                            <h3 className="font-bold text-white text-lg mb-1">{item.name}</h3>
                                            <p className="text-sm text-purple-300">{item.instructor_name}</p>
                                        </div>
                                        <div className="flex items-center justify-between mt-2">
                                            <div className="flex items-baseline gap-2">
                                                <span className="text-xl font-bold text-white">₹{item.base_price.toFixed(0)}</span>
                                                {item.discount_amount > 0 && (
                                                    <span className="text-sm text-green-400">
                                                        -₹{item.discount_amount.toFixed(0)} off
                                                    </span>
                                                )}
                                            </div>
                                            <button
                                                onClick={() => removeItem(item.cart_item_id)}
                                                className="text-red-400 hover:text-red-300 text-sm font-medium flex items-center gap-1 transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Order Summary */}
                        <div className="lg:col-span-1">
                            <div className="rounded-2xl bg-slate-800/80 border border-purple-500/20 backdrop-blur-md p-6 sticky top-24">
                                <h2 className="text-xl font-bold text-white mb-6">Order Summary</h2>

                                <div className="space-y-4 mb-6">
                                    <div className="flex justify-between text-purple-200">
                                        <span>Subtotal</span>
                                        <span>₹{summary.subtotal.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-green-400">
                                        <span>Discount</span>
                                        <span>-₹{summary.discount.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-purple-200">
                                        <span>GST (18%)</span>
                                        <span>+₹{summary.tax.toFixed(2)}</span>
                                    </div>
                                    <div className="border-t border-purple-500/20 pt-4 flex justify-between text-white font-bold text-lg">
                                        <span>Total</span>
                                        <span>₹{summary.total.toFixed(2)}</span>
                                    </div>
                                </div>

                                <Link
                                    href="/user/checkout"
                                    className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold text-lg flex items-center justify-center gap-2 transition-all hover:scale-[1.02] shadow-xl shadow-purple-900/50"
                                >
                                    Proceed to Checkout
                                    <ArrowRight className="w-5 h-5" />
                                </Link>

                                <div className="mt-6 space-y-3 text-xs text-purple-300">
                                    <div className="flex items-center gap-2">
                                        <ShieldCheck className="w-4 h-4 text-green-400" />
                                        <span>Secure 256-bit SSL encrypted payment</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <CreditCard className="w-4 h-4 text-blue-400" />
                                        <span>Supports all major cards & UPI</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
