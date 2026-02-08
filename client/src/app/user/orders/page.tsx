'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    ShoppingBag,
    FileText,
    Download,
    Eye,
    CheckCircle,
    XCircle,
    Calendar,
    DollarSign,
    ExternalLink,
    ArrowRight,
    Clock
} from 'lucide-react';
import Link from 'next/link';

interface Invoice {
    invoice_id: number;
    invoice_number: string;
    subtotal: number;
    tax_amount: number;
    total_amount: number;
    invoice_date: string;
    status: string;
    order_number: string;
    payment_method: string;
}

export default function InvoicesPage() {
    const router = useRouter();
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchInvoices();
    }, []);

    const fetchInvoices = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/login');
            return;
        }

        try {
            const response = await fetch('http://localhost:8000/api/v1/invoices', {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const data = await response.json();
                setInvoices(data.invoices || []);
            }
        } catch (error) {
            console.error('Error fetching invoices:', error);
        } finally {
            setLoading(false);
        }
    };

    const downloadInvoice = async (invoiceId: number, number: string) => {
        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`http://localhost:8000/api/v1/invoices/${invoiceId}/download`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `Invoice_${number}.html`;
                document.body.appendChild(a);
                a.click();
                a.remove();
            }
        } catch (error) {
            console.error('Error downloading invoice:', error);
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
                        <nav className="flex items-center gap-6">
                            <Link href="/user/dashboard" className="text-purple-200 hover:text-white transition-colors">
                                Dashboard
                            </Link>
                        </nav>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-6 py-12">
                <h1 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
                    <FileText className="w-8 h-8 text-purple-400" />
                    Order History & Invoices
                </h1>

                {invoices.length === 0 ? (
                    <div className="text-center py-20 bg-slate-800/30 rounded-3xl border border-purple-500/20 backdrop-blur-sm">
                        <ShoppingBag className="w-16 h-16 text-purple-400 mx-auto mb-4 opacity-50" />
                        <h2 className="text-2xl font-bold text-white mb-2">No orders found</h2>
                        <p className="text-purple-300 mb-8 max-w-md mx-auto">
                            Looks like you haven't made any purchases yet.
                        </p>
                        <Link
                            href="/user/courses"
                            className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold transition-all hover:scale-105"
                        >
                            Browse Courses
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                    </div>
                ) : (
                    <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-purple-500/20 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-900/50 border-b border-purple-500/20">
                                    <tr>
                                        <th className="p-6 text-sm font-semibold text-purple-300">Invoice #</th>
                                        <th className="p-6 text-sm font-semibold text-purple-300">Order Date</th>
                                        <th className="p-6 text-sm font-semibold text-purple-300">Amount</th>
                                        <th className="p-6 text-sm font-semibold text-purple-300">Status</th>
                                        <th className="p-6 text-sm font-semibold text-purple-300 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-purple-500/10">
                                    {invoices.map((invoice) => (
                                        <tr key={invoice.invoice_id} className="hover:bg-slate-800/50 transition-colors">
                                            <td className="p-6">
                                                <div className="flex flex-col">
                                                    <span className="font-mono text-white font-medium">{invoice.invoice_number}</span>
                                                    <span className="text-xs text-purple-400 mt-1">{invoice.order_number}</span>
                                                </div>
                                            </td>
                                            <td className="p-6">
                                                <div className="flex items-center gap-2 text-purple-200">
                                                    <Calendar className="w-4 h-4 text-purple-400" />
                                                    {new Date(invoice.invoice_date).toLocaleDateString(undefined, {
                                                        year: 'numeric',
                                                        month: 'long',
                                                        day: 'numeric'
                                                    })}
                                                </div>
                                            </td>
                                            <td className="p-6">
                                                <div className="flex items-center gap-1 text-white font-bold">
                                                    <DollarSign className="w-4 h-4 text-green-400" />
                                                    ₹{invoice.total_amount.toFixed(2)}
                                                </div>
                                            </td>
                                            <td className="p-6">
                                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${invoice.status === 'PAID'
                                                    ? 'bg-green-500/20 text-green-400'
                                                    : 'bg-yellow-500/20 text-yellow-400'
                                                    }`}>
                                                    {invoice.status === 'PAID' ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                                                    {invoice.status}
                                                </span>
                                            </td>
                                            <td className="p-6 text-right">
                                                <button
                                                    onClick={() => downloadInvoice(invoice.invoice_id, invoice.invoice_number)}
                                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-700/50 hover:bg-slate-700 text-purple-300 hover:text-white transition-all text-sm font-medium border border-purple-500/20 hover:border-purple-500/40"
                                                >
                                                    <Download className="w-4 h-4" />
                                                    Download Invoice
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
