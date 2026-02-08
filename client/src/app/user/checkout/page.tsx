'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    CheckCircle,
    ShoppingBag,
    CreditCard,
    ShieldCheck,
    Truck,
    User,
    Mail,
    Phone,
    MapPin,
    Briefcase,
    Calendar,
    ArrowRight,
    Loader2
} from 'lucide-react';
import Link from 'next/link';

interface CartSummary {
    subtotal: number;
    discount: number;
    tax: number;
    total: number;
}

interface CartItem {
    cart_item_id: number;
    product_id: number;
    name: string;
    total_amount: number;
}

export default function CheckoutPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [summary, setSummary] = useState<CartSummary | null>(null);
    const [cartItems, setCartItems] = useState<CartItem[]>([]);

    // Form State
    const [billingInfo, setBillingInfo] = useState({
        full_name: '',
        company_name: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        state: '',
        pin_code: '',
        country: 'India',
        gstin: ''
    });

    const [subscriptionPlan, setSubscriptionPlan] = useState({
        duration_type: 'year',
        duration_months: 12
    });

    const [paymentMethod, setPaymentMethod] = useState('card');
    const [multiplier, setMultiplier] = useState(1);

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
                if (data.items.length === 0) {
                    router.push('/user/cart');
                    return;
                }
                setCartItems(data.items);
                setSummary(data.summary);

                // Pre-fill email if user data exists
                const userStr = localStorage.getItem('user');
                if (userStr) {
                    const user = JSON.parse(userStr);
                    setBillingInfo(prev => ({
                        ...prev,
                        full_name: user.full_name || '',
                        email: user.email || '',
                        phone: user.phone || ''
                    }));
                }
            }
        } catch (error) {
            console.error('Error fetching cart:', error);
        }
    };

    const handleBillingChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setBillingInfo({ ...billingInfo, [e.target.name]: e.target.value });
    };

    const handlePlanChange = (type: string) => {
        const durationMap: Record<string, number> = {
            'week': 0.25,
            'month': 1,
            'half_year': 6,
            'year': 12
        };
        const multiplierMap: Record<string, number> = {
            'week': 0.10,
            'month': 0.25,
            'half_year': 0.60,
            'year': 1.00
        };

        setSubscriptionPlan({
            duration_type: type,
            duration_months: durationMap[type] || 12
        });
        setMultiplier(multiplierMap[type] || 1.0);
    };

    const handleSubmit = async () => {
        setLoading(true);
        const token = localStorage.getItem('token');

        try {
            const response = await fetch('http://localhost:8000/api/v1/orders/checkout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    billing_info: billingInfo,
                    payment_method: paymentMethod,
                    subscription_plan: subscriptionPlan,
                    cart_item_ids: cartItems.map(item => item.cart_item_id)
                })
            });

            if (response.ok) {
                const data = await response.json();
                router.push(`/user/orders/${data.order_id}/success`);
            } else {
                const error = await response.json();
                alert(error.detail || 'Checkout failed');
            }
        } catch (error) {
            console.error('Checkout error:', error);
            alert('Checkout failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (!summary) return null;

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
            {/* Header */}
            <header className="sticky top-0 z-50 backdrop-blur-xl bg-slate-900/80 border-b border-purple-500/20">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <Link href="/user/dashboard" className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                            FavLearn
                        </Link>
                        <div className="flex items-center gap-4 text-sm font-medium">
                            <div className={`flex items-center gap-2 ${step >= 1 ? 'text-purple-400' : 'text-gray-500'}`}>
                                <div className="w-6 h-6 rounded-full border-2 border-current flex items-center justify-center text-xs">1</div>
                                Billing
                            </div>
                            <div className="w-8 h-px bg-gray-700"></div>
                            <div className={`flex items-center gap-2 ${step >= 2 ? 'text-purple-400' : 'text-gray-500'}`}>
                                <div className="w-6 h-6 rounded-full border-2 border-current flex items-center justify-center text-xs">2</div>
                                Payment
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-6 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Form Area */}
                    <div className="lg:col-span-2">
                        {step === 1 ? (
                            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-purple-500/20 p-8 space-y-6 animate-fadeIn">
                                <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                                    <User className="w-6 h-6 text-purple-400" />
                                    Billing Information
                                </h2>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-purple-200">Full Name</label>
                                        <div className="relative">
                                            <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                                            <input
                                                type="text"
                                                name="full_name"
                                                value={billingInfo.full_name}
                                                onChange={handleBillingChange}
                                                className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-900/50 border border-gray-700 focus:border-purple-500/50 focus:outline-none transition-colors"
                                                placeholder="John Doe"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-purple-200">Company Name (Optional)</label>
                                        <div className="relative">
                                            <Briefcase className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                                            <input
                                                type="text"
                                                name="company_name"
                                                value={billingInfo.company_name}
                                                onChange={handleBillingChange}
                                                className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-900/50 border border-gray-700 focus:border-purple-500/50 focus:outline-none transition-colors"
                                                placeholder="Acme Corp"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-purple-200">Email Address</label>
                                        <div className="relative">
                                            <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                                            <input
                                                type="email"
                                                name="email"
                                                value={billingInfo.email}
                                                onChange={handleBillingChange}
                                                className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-900/50 border border-gray-700 focus:border-purple-500/50 focus:outline-none transition-colors"
                                                placeholder="john@example.com"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-purple-200">Phone Number</label>
                                        <div className="relative">
                                            <Phone className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                                            <input
                                                type="tel"
                                                name="phone"
                                                value={billingInfo.phone}
                                                onChange={handleBillingChange}
                                                className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-900/50 border border-gray-700 focus:border-purple-500/50 focus:outline-none transition-colors"
                                                placeholder="+91 98765 43210"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2 md:col-span-2">
                                        <label className="text-sm font-medium text-purple-200">Address</label>
                                        <div className="relative">
                                            <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                                            <textarea
                                                name="address"
                                                value={billingInfo.address}
                                                onChange={handleBillingChange}
                                                rows={3}
                                                className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-900/50 border border-gray-700 focus:border-purple-500/50 focus:outline-none transition-colors resize-none"
                                                placeholder="Street address, Apartment, etc."
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-purple-200">City</label>
                                        <input
                                            type="text"
                                            name="city"
                                            value={billingInfo.city}
                                            onChange={handleBillingChange}
                                            className="w-full px-4 py-3 rounded-xl bg-slate-900/50 border border-gray-700 focus:border-purple-500/50 focus:outline-none transition-colors"
                                            placeholder="City"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-purple-200">State</label>
                                        <input
                                            type="text"
                                            name="state"
                                            value={billingInfo.state}
                                            onChange={handleBillingChange}
                                            className="w-full px-4 py-3 rounded-xl bg-slate-900/50 border border-gray-700 focus:border-purple-500/50 focus:outline-none transition-colors"
                                            placeholder="State"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-purple-200">PIN Code</label>
                                        <input
                                            type="text"
                                            name="pin_code"
                                            value={billingInfo.pin_code}
                                            onChange={handleBillingChange}
                                            className="w-full px-4 py-3 rounded-xl bg-slate-900/50 border border-gray-700 focus:border-purple-500/50 focus:outline-none transition-colors"
                                            placeholder="123456"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-purple-200">GSTIN (Optional)</label>
                                        <input
                                            type="text"
                                            name="gstin"
                                            value={billingInfo.gstin}
                                            onChange={handleBillingChange}
                                            className="w-full px-4 py-3 rounded-xl bg-slate-900/50 border border-gray-700 focus:border-purple-500/50 focus:outline-none transition-colors"
                                            placeholder="22AAAAA0000A1Z5"
                                        />
                                    </div>
                                </div>

                                <div className="pt-6 flex justify-end">
                                    <button
                                        onClick={() => setStep(2)}
                                        className="px-8 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold hover:shadow-lg hover:shadow-purple-500/30 transition-all flex items-center gap-2"
                                    >
                                        Continue to Payment
                                        <ArrowRight className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-6 animate-fadeIn">
                                {/* Plan Selection */}
                                <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-purple-500/20 p-8">
                                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                                        <Calendar className="w-6 h-6 text-purple-400" />
                                        Select Validity Plan
                                    </h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {[
                                            { id: 'week', label: '1 Week Access', desc: 'Starting trial', multiplier: 0.10 },
                                            { id: 'month', label: '1 Month Access', desc: 'Short-term learning', multiplier: 0.25 },
                                            { id: 'half_year', label: '6 Months Access', desc: 'In-depth mastery', multiplier: 0.60 },
                                            { id: 'year', label: '1 Year Access', desc: 'Best value', multiplier: 1.00 },
                                        ].map((plan) => {
                                            // Calculate this plan's total cost based on ORIGINAL cart total
                                            // We need original base total without plan multiplier.
                                            // Assuming fetchCart returns "year" (1.0) price by default as per DB
                                            const originalTotal = cartItems.reduce((sum, item) => sum + item.total_amount, 0);
                                            const planPrice = originalTotal * plan.multiplier;

                                            return (
                                                <button
                                                    key={plan.id}
                                                    onClick={() => handlePlanChange(plan.id)}
                                                    className={`p-4 rounded-xl border-2 text-left transition-all ${subscriptionPlan.duration_type === plan.id
                                                        ? 'border-purple-500 bg-purple-500/10'
                                                        : 'border-slate-700 bg-slate-900/50 hover:border-slate-600'
                                                        }`}
                                                >
                                                    <div className="flex justify-between items-start mb-1">
                                                        <div className="font-bold text-white">{plan.label}</div>
                                                        <div className="text-purple-400 font-bold">₹{planPrice.toFixed(0)}</div>
                                                    </div>
                                                    <div className="text-sm text-gray-400">{plan.desc}</div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Payment Method */}
                                <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-purple-500/20 p-8">
                                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                                        <CreditCard className="w-6 h-6 text-purple-400" />
                                        Payment Method
                                    </h2>
                                    <div className="space-y-3">
                                        {['card', 'upi', 'netbanking'].map((method) => (
                                            <button
                                                key={method}
                                                onClick={() => setPaymentMethod(method)}
                                                className={`w-full p-4 rounded-xl border-2 text-left flex items-center gap-4 transition-all ${paymentMethod === method
                                                    ? 'border-purple-500 bg-purple-500/10'
                                                    : 'border-slate-700 bg-slate-900/50 hover:border-slate-600'
                                                    }`}
                                            >
                                                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${paymentMethod === method ? 'border-purple-500' : 'border-gray-500'
                                                    }`}>
                                                    {paymentMethod === method && <div className="w-3 h-3 rounded-full bg-purple-500" />}
                                                </div>
                                                <span className="font-medium text-white capitalize">
                                                    {method === 'card' ? 'Credit / Debit Card' : method.toUpperCase()}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex justify-between items-center pt-4">
                                    <button
                                        onClick={() => setStep(1)}
                                        className="text-purple-300 hover:text-white px-4 py-2"
                                    >
                                        Back to Billing
                                    </button>
                                    <button
                                        onClick={handleSubmit}
                                        disabled={loading}
                                        className="px-8 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold hover:shadow-lg hover:shadow-purple-500/30 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {loading ? (
                                            <>
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                                Processing...
                                            </>
                                        ) : (
                                            <>
                                                Pay ₹{(summary.total * multiplier).toFixed(2)}
                                                <ShieldCheck className="w-5 h-5" />
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Order Summary Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="rounded-2xl bg-slate-800/80 border border-purple-500/20 backdrop-blur-md p-6 sticky top-24">
                            <h2 className="text-xl font-bold text-white mb-6">Order Summary</h2>

                            <div className="space-y-4 mb-6 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                                {cartItems.map((item) => (
                                    <div key={item.cart_item_id} className="flex justify-between text-sm">
                                        <span className="text-purple-200 line-clamp-2 pr-4">{item.name}</span>
                                        <span className="text-white font-medium whitespace-nowrap">₹{(item.total_amount * multiplier).toFixed(0)}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="space-y-3 pt-4 border-t border-purple-500/20">
                                <div className="flex justify-between text-purple-200">
                                    <span>Subtotal</span>
                                    <span>₹{(summary.subtotal * multiplier).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-green-400">
                                    <span>Discount</span>
                                    <span>-₹{(summary.discount * multiplier).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-purple-200">
                                    <span>GST (18%)</span>
                                    <span>+₹{(summary.tax * multiplier).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-white font-bold text-lg pt-2 border-t border-purple-500/20">
                                    <span>Total Amount</span>
                                    <span>₹{(summary.total * multiplier).toFixed(2)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
