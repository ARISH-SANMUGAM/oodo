'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';

export default function NewSubscriptionPage() {
    const router = useRouter();
    const [activeSection, setActiveSection] = useState('Order Lines');
    const [subscriptionNumber, setSubscriptionNumber] = useState('');

    // Form State
    const [customer, setCustomer] = useState('');
    const [quotationTemplate, setQuotationTemplate] = useState('');
    const [expiration, setExpiration] = useState('');
    const [recurringPlan, setRecurringPlan] = useState('');

    const [paymentTerm, setPaymentTerm] = useState('');
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [tempPaymentTerm, setTempPaymentTerm] = useState({
        earlyDiscount: '',
        due: '',
        after: ''
    });

    const [salesperson, setSalesperson] = useState('Admin');
    const [startDate, setStartDate] = useState('');
    const [minDate, setMinDate] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('');
    const [paymentDone, setPaymentDone] = useState(false);

    // Auto-generate subscription number on component mount
    const [orderLines, setOrderLines] = useState<any[]>([]);
    const [showProductSearch, setShowProductSearch] = useState(false);
    const [productSearchQuery, setProductSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<any[]>([]);

    useEffect(() => {
        const storedSubscriptions = localStorage.getItem('subscriptions');
        const subscriptions = storedSubscriptions ? JSON.parse(storedSubscriptions) : [];

        // Extract the highest number
        const numbers = subscriptions.map((sub: any) => {
            const match = sub.number.match(/\d+/);
            return match ? parseInt(match[0]) : 0;
        });

        const maxNumber = Math.max(...numbers, 3); // Start from 3 since we have 3 mock items
        const nextNumber = maxNumber + 1;
        const newSubscriptionNumber = `SO${String(nextNumber).padStart(3, '0')}`;

        setSubscriptionNumber(newSubscriptionNumber);

        // Set default Start Date to today
        const today = new Date().toISOString().split('T')[0];
        setStartDate(today);
        setMinDate(today);
    }, []);

    const searchProducts = async (query: string) => {
        if (!query) {
            setSearchResults([]);
            return;
        }

        try {
            const response = await fetch(`http://localhost:8000/api/v1/products/search?q=${query}`);
            if (response.ok) {
                const data = await response.json();
                setSearchResults(data);
            }
        } catch (error) {
            console.error('Error searching products:', error);
        }
    };

    const addProductToLine = (product: any) => {
        const newLine = {
            product: product.name,
            duration: `${product.duration_hours} Hours`,
            unitPrice: product.unit_price,
            discount: `₹${product.discount}`,
            taxes: `₹${product.tax}`,
            amount: product.total_amount
        };
        setOrderLines([...orderLines, newLine]);
        setShowProductSearch(false);
        setProductSearchQuery('');
        setSearchResults([]);
    };

    const updateOrderLine = (index: number, field: string, value: any) => {
        const updatedLines = [...orderLines];
        updatedLines[index] = { ...updatedLines[index], [field]: value };
        setOrderLines(updatedLines);
    };

    const removeOrderLine = (index: number) => {
        const updatedLines = [...orderLines];
        updatedLines.splice(index, 1);
        setOrderLines(updatedLines);
    };

    const handleDelete = () => {
        // Check if any field has data
        if (!customer && !quotationTemplate && !expiration && !recurringPlan && !paymentTerm && !paymentMethod && !paymentDone) {
            return;
        }

        if (window.confirm('Are you sure you want to clear all fields?')) {
            if (window.confirm('This action cannot be undone. Confirm clear?')) {
                setCustomer('');
                setQuotationTemplate('');
                setExpiration('');
                setRecurringPlan('');
                setPaymentTerm('');
                setPaymentMethod('');
                setPaymentDone(false);
                // Resetting defaults
                setSalesperson('Admin');
                setStartDate(new Date().toISOString().split('T')[0]);
            }
        }
    };

    const handleSave = () => {
        // In a real app, this would send data to the backend
        alert('Changes saved successfully!');
    };

    const handlePrint = () => {
        window.print();
    };

    const handlePaymentTermClick = () => {
        setShowPaymentModal(true);
    };

    const handlePaymentTermSave = () => {
        const termString = `Early Discount: ${tempPaymentTerm.earlyDiscount || '-'}, Due: ${tempPaymentTerm.due || '-'}, After: ${tempPaymentTerm.after || '-'}`;
        setPaymentTerm(termString);
        setShowPaymentModal(false);
    };

    const handleConfirm = () => {
        if (!customer) {
            alert('Please enter a customer name');
            return;
        }

        const totalAmount = orderLines.reduce((sum, line) => sum + parseFloat(line.amount || 0), 0);

        const newSubscription = {
            id: Date.now(),
            number: subscriptionNumber,
            customer: customer,
            plan: recurringPlan || 'Monthly',
            status: paymentDone ? 'Active' : 'Confirmed',
            total: orderLines.length > 0 ? totalAmount : 3999,
            nextBilling: startDate || new Date().toISOString().split('T')[0],
            orderLines: orderLines
        };

        const storedSubscriptions = localStorage.getItem('subscriptions');
        const subscriptions = storedSubscriptions ? JSON.parse(storedSubscriptions) : [];
        subscriptions.push(newSubscription);
        localStorage.setItem('subscriptions', JSON.stringify(subscriptions));

        router.push('/dashboard/subscriptions');
    };

    const statusBadges = ['Quotation', 'Quotation Sent', 'Confirmed'];

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <Header />

            {/* Payment Term Modal */}
            {showPaymentModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 w-96 border border-gray-200 dark:border-gray-700">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Payment Term</h3>
                            <button
                                onClick={() => setShowPaymentModal(false)}
                                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Early Discount</label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        className="w-full px-3 py-2 border-b-2 border-blue-200 focus:border-blue-500 outline-none bg-transparent text-gray-900 dark:text-gray-100 transition-colors pr-8"
                                        value={tempPaymentTerm.earlyDiscount}
                                        onChange={(e) => setTempPaymentTerm({ ...tempPaymentTerm, earlyDiscount: e.target.value })}
                                    />
                                    <span className="absolute right-2 top-2 text-gray-500 dark:text-gray-400">%</span>
                                </div>
                            </div>

                            <div>
                                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Due Term</h4>
                                <div className="grid grid-cols-2 gap-0 border border-blue-200 dark:border-blue-800 rounded-md overflow-hidden">
                                    <div className="p-2 border-r border-b border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 text-center text-xs text-blue-700 dark:text-blue-300 font-semibold">Due</div>
                                    <div className="p-2 border-b border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 text-center text-xs text-blue-700 dark:text-blue-300 font-semibold">After</div>

                                    <div className="p-2 border-r border-blue-200 dark:border-blue-800">
                                        <input
                                            type="text"
                                            className="w-full text-center text-sm bg-transparent focus:outline-none text-gray-900 dark:text-gray-100 placeholder-gray-400"
                                            placeholder="100 percent/Fixed"
                                            value={tempPaymentTerm.due}
                                            onChange={(e) => setTempPaymentTerm({ ...tempPaymentTerm, due: e.target.value })}
                                        />
                                    </div>
                                    <div className="p-2 relative flex items-center justify-center">
                                        <input
                                            type="text"
                                            className="w-full text-center text-sm bg-transparent focus:outline-none text-gray-900 dark:text-gray-100 placeholder-gray-400 pr-8"
                                            placeholder="Days"
                                            value={tempPaymentTerm.after}
                                            onChange={(e) => setTempPaymentTerm({ ...tempPaymentTerm, after: e.target.value })}
                                        />
                                        <span className="absolute right-2 text-xs text-gray-500 dark:text-gray-400">days</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end">
                            <button
                                onClick={handlePaymentTermSave}
                                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm font-medium shadow-sm"
                            >
                                Apply
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="p-6">

                {/* Action Buttons and Status */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-3">
                        <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors">
                            New
                        </button>
                        {/* Save Button */}
                        <button
                            onClick={handleSave}
                            className="p-2 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            title="Save changes"
                        >
                            <svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                            </svg>
                        </button>
                        {/* Delete Button */}
                        <button
                            onClick={handleDelete}
                            className="p-2 border border-gray-300 dark:border-gray-600 rounded hover:bg-red-50 dark:hover:bg-red-900/20 hover:border-red-300 dark:hover:border-red-700 transition-colors"
                            title="Clear all fields"
                        >
                            <svg className="w-5 h-5 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                        {/* Print Button */}
                        <button
                            onClick={handlePrint}
                            className="p-2 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            title="Print subscription"
                        >
                            <svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                            </svg>
                        </button>
                        <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors">
                            Send
                        </button>
                        <button onClick={handleConfirm} className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors">
                            Confirm
                        </button>
                    </div>

                    <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Status:</span>
                        {statusBadges.map((status, index) => (
                            <span
                                key={status}
                                className={`px-3 py-1 text-xs font-medium rounded-full ${index === 0 ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200' :
                                    index === 1 ? 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200' :
                                        'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                                    }`}
                            >
                                {status}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Form Container */}
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm p-6">
                    {/* Form Fields */}
                    <div className="grid grid-cols-2 gap-6 mb-6">
                        {/* Left Column */}
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Subscription Number
                                </label>
                                <input
                                    type="text"
                                    value={subscriptionNumber}
                                    placeholder="Generating..."
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 font-medium"
                                    disabled
                                    readOnly
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Customer
                                </label>
                                <input
                                    type="text"
                                    value={customer}
                                    onChange={(e) => setCustomer(e.target.value)}
                                    placeholder="Start typing customer name..."
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Quotation Template
                                </label>
                                <input
                                    type="text"
                                    value={quotationTemplate}
                                    onChange={(e) => setQuotationTemplate(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                                />
                            </div>
                        </div>

                        {/* Right Column */}
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Expiration
                                </label>
                                <input
                                    type="date"
                                    value={expiration}
                                    title="Quotation expires after this date"
                                    onChange={(e) => setExpiration(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Recurring Plan
                                </label>
                                <select
                                    value={recurringPlan}
                                    onChange={(e) => setRecurringPlan(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                                >
                                    <option value="">Select Plan</option>
                                    <option value="Monthly">Monthly</option>
                                    <option value="Weekly">Weekly</option>
                                    <option value="Yearly">Yearly</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Payment Term
                                </label>
                                <input
                                    type="text"
                                    value={paymentTerm}
                                    onClick={handlePaymentTermClick}
                                    readOnly
                                    placeholder="Click to set payment terms"
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 cursor-pointer"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Section Tabs */}
                    <div className="flex space-x-2 mb-4 border-b border-gray-200 dark:border-gray-700">
                        <button
                            onClick={() => setActiveSection('Order Lines')}
                            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeSection === 'Order Lines'
                                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-300'
                                }`}
                        >
                            Order Lines
                        </button>
                        <button
                            onClick={() => setActiveSection('Other Info')}
                            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeSection === 'Other Info'
                                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-300'
                                }`}
                        >
                            Other Info
                        </button>
                    </div>

                    {/* Order Lines Table */}
                    {activeSection === 'Order Lines' && (
                        <div className="border border-gray-200 dark:border-gray-700 rounded overflow-visible">
                            <table className="w-full">
                                <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Product</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Duration</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Unit Price</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Discount</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Taxes</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Amount</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {orderLines.map((line, index) => (
                                        <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-750">
                                            <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">{line.product}</td>
                                            <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                                                <input
                                                    type="text"
                                                    value={line.duration}
                                                    onChange={(e) => updateOrderLine(index, 'duration', e.target.value)}
                                                    className="w-full bg-transparent border-none focus:ring-0 p-0 text-sm"
                                                />
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">${line.unitPrice}</td>
                                            <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{line.discount}</td>
                                            <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{line.taxes}</td>
                                            <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">${line.amount}</td>
                                            <td className="px-4 py-3 text-sm text-center">
                                                <button
                                                    onClick={() => removeOrderLine(index)}
                                                    className="text-red-500 hover:text-red-700"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                    </svg>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}

                                    {/* Product Search Row */}
                                    {showProductSearch && (
                                        <tr className="bg-blue-50 dark:bg-blue-900/10">
                                            <td colSpan={7} className="px-4 py-2 relative">
                                                <div className="relative">
                                                    <input
                                                        type="text"
                                                        autoFocus
                                                        placeholder="Search product by name or ID..."
                                                        className="w-full pl-8 pr-4 py-2 text-sm border border-blue-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                                                        value={productSearchQuery}
                                                        onChange={(e) => {
                                                            setProductSearchQuery(e.target.value);
                                                            searchProducts(e.target.value);
                                                        }}
                                                    />
                                                    <svg className="w-4 h-4 text-gray-400 absolute left-2.5 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                                    </svg>

                                                    {/* Search Results Dropdown */}
                                                    {searchResults.length > 0 && (
                                                        <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 shadow-lg rounded-md border border-gray-200 dark:border-gray-700 max-h-60 overflow-y-auto">
                                                            {searchResults.map((product: any) => (
                                                                <div
                                                                    key={product.product_id}
                                                                    className="px-4 py-2 hover:bg-blue-50 dark:hover:bg-blue-900/30 cursor-pointer flex justify-between items-center"
                                                                    onClick={() => addProductToLine(product)}
                                                                >
                                                                    <div>
                                                                        <span className="font-medium text-gray-900 dark:text-gray-100">{product.name}</span>
                                                                        <span className="ml-2 text-xs text-gray-500">#{product.product_id}</span>
                                                                    </div>
                                                                    <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">₹{product.unit_price}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    )}

                                    <tr className="hover:bg-gray-50 dark:hover:bg-gray-750">
                                        <td colSpan={7} className="px-4 py-3 text-sm text-gray-400 dark:text-gray-500 text-center">
                                            <button
                                                onClick={() => setShowProductSearch(true)}
                                                className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
                                            >
                                                + Add Line
                                            </button>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Other Info Section */}
                    {activeSection === 'Other Info' && (
                        <div className="grid grid-cols-2 gap-6 mt-6">
                            {/* Left Column */}
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Salesperson
                                    </label>
                                    <input
                                        type="text"
                                        value={salesperson}
                                        onChange={(e) => setSalesperson(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                                    />
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                        Default: Logged in user (Admin only)
                                    </p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Payment Method
                                    </label>
                                    <select
                                        value={paymentMethod}
                                        onChange={(e) => setPaymentMethod(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                                    >
                                        <option value="">Select Payment Method</option>
                                        <option value="Credit Card">Credit Card</option>
                                        <option value="Bank Transfer">Bank Transfer</option>
                                        <option value="PayPal">PayPal</option>
                                        <option value="Cash">Cash</option>
                                    </select>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                        Update after payment is complete
                                    </p>
                                </div>
                            </div>

                            {/* Right Column */}
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Start Date
                                    </label>
                                    <input
                                        type="date"
                                        value={startDate}
                                        min={minDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                                    />
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                        Default: Confirmation date (Forward selection only)
                                    </p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Payment done
                                    </label>
                                    <input
                                        type="checkbox"
                                        checked={paymentDone}
                                        onChange={(e) => setPaymentDone(e.target.checked)}
                                        className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 mt-2"
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
