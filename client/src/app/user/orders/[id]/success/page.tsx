'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { CheckCircle, ArrowRight, Download, FileText } from 'lucide-react';
import Link from 'next/link';

export default function OrderSuccessPage() {
    const params = useParams();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [order, setOrder] = useState<any>(null);

    useEffect(() => {
        if (params?.id) {
            fetchOrder();
        }
    }, [params?.id]);

    const fetchOrder = async () => {
        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`http://localhost:8000/api/v1/orders/${params?.id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setOrder(data);
            }
        } catch (error) {
            console.error('Error fetching order:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return null;

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
            <div className="max-w-md w-full bg-slate-800/50 backdrop-blur-xl rounded-3xl border border-purple-500/20 p-8 text-center animate-scaleIn">
                <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle className="w-10 h-10 text-green-400" />
                </div>

                <h1 className="text-3xl font-bold text-white mb-2">Payment Successful!</h1>
                <p className="text-purple-200 mb-8">
                    Thank you for your purchase. Your order has been confirmed.
                </p>

                <div className="bg-slate-900/50 rounded-2xl p-6 mb-8 text-left space-y-3 border border-purple-500/10">
                    <div className="flex justify-between text-sm">
                        <span className="text-purple-300">Order Number</span>
                        <span className="text-white font-mono">{order?.order_number}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-purple-300">Transaction ID</span>
                        <span className="text-white font-mono text-xs truncate max-w-[150px]">{order?.transaction_id}</span>
                    </div>
                    <div className="flex justify-between text-sm pt-3 border-t border-purple-500/20">
                        <span className="text-purple-300">Amount Paid</span>
                        <span className="text-green-400 font-bold">₹{order?.total_amount.toFixed(2)}</span>
                    </div>
                </div>

                <div className="space-y-3">
                    <Link
                        href="/user/my-courses"
                        className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold hover:shadow-lg hover:shadow-purple-500/30 transition-all flex items-center justify-center gap-2"
                    >
                        Start Learning
                        <ArrowRight className="w-5 h-5" />
                    </Link>

                    <Link
                        href="/user/orders"
                        className="w-full py-3.5 rounded-xl bg-slate-700/50 text-purple-200 font-semibold hover:bg-slate-700 hover:text-white transition-all flex items-center justify-center gap-2"
                    >
                        <FileText className="w-5 h-5" />
                        View Order History
                    </Link>

                    {order?.invoice_id && (
                        <button
                            onClick={() => {
                                const token = localStorage.getItem('token');
                                fetch(`http://localhost:8000/api/v1/invoices/${order.invoice_id}/download`, {
                                    headers: { 'Authorization': `Bearer ${token}` }
                                })
                                    .then(res => res.blob())
                                    .then(blob => {
                                        const url = window.URL.createObjectURL(blob);
                                        const a = document.createElement('a');
                                        a.href = url;
                                        a.download = `Invoice_${order.order_number}.html`;
                                        document.body.appendChild(a);
                                        a.click();
                                        document.body.removeChild(a);
                                        window.URL.revokeObjectURL(url);
                                    });
                            }}
                            className="w-full py-3.5 rounded-xl bg-purple-600/20 text-purple-300 font-semibold border border-purple-500/30 hover:bg-purple-600/30 hover:text-white transition-all flex items-center justify-center gap-2"
                        >
                            <Download className="w-5 h-5" />
                            Download Bill / Invoice
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
