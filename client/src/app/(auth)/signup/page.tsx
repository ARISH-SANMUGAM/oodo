'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, User, Loader2, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function SignupPage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const router = useRouter();

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await fetch('http://localhost:8000/api/v1/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password }),
            });

            const data = await response.json();

            if (response.ok) {
                setSuccess(true);
                setTimeout(() => router.push('/login'), 2000);
            } else {
                setError(data.detail || 'Registration failed. Try again.');
            }
        } catch (err) {
            setError('Registry synchronization failed. Verify connection.');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 font-sans">
                <div className="bg-white border border-slate-200 rounded-[3rem] p-12 max-w-md w-full shadow-2xl shadow-slate-200 animate-in zoom-in duration-500 text-center">
                    <div className="w-24 h-24 bg-indigo-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 border border-indigo-100">
                        <CheckCircle2 className="w-12 h-12 text-indigo-500" />
                    </div>
                    <h2 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Access Granted.</h2>
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Redirecting to Secure Gateway</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 font-sans p-6 selection:bg-indigo-100 selection:text-indigo-900">
            <div className="w-full max-w-[440px] animate-in fade-in zoom-in-95 duration-700">
                {/* Brand Header */}
                <div className="flex flex-col items-center mb-12 space-y-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-xl shadow-indigo-100">
                        <span className="text-2xl font-black tracking-tighter italic">O</span>
                    </div>
                    <div className="text-center">
                        <h1 className="text-2xl font-black text-slate-900 tracking-tight">FavLearn<span className="text-indigo-600">.</span></h1>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-1 italic">Registry Enrollment</p>
                    </div>
                </div>

                {/* Formal Form Card */}
                <div className="bg-white border border-slate-200 rounded-[2.5rem] p-10 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.05)]">
                    <div className="mb-10 text-center">
                        <h2 className="text-xl font-bold text-slate-800">Account Registration</h2>
                        <div className="h-0.5 w-8 bg-indigo-600 mx-auto mt-2 rounded-full" />
                    </div>

                    {error && (
                        <div className="bg-rose-50 border border-rose-100 text-rose-600 px-4 py-3 rounded-xl text-[11px] font-black uppercase tracking-tight mb-8 text-center uppercase">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSignup} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Legal Name</label>
                            <div className="relative group">
                                <User className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-indigo-600 transition-colors" />
                                <input
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="e.g., Jonathan Doe"
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-14 pr-5 text-slate-800 font-bold placeholder:text-slate-200 outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-600 focus:bg-white transition-all shadow-inner"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Identity</label>
                            <div className="relative group">
                                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-indigo-600 transition-colors" />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="e.g., admin@favlearn.com"
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-14 pr-5 text-slate-800 font-bold placeholder:text-slate-200 outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-600 focus:bg-white transition-all shadow-inner"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Security Key</label>
                            <div className="relative group">
                                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-indigo-600 transition-colors" />
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-14 pr-5 text-slate-800 font-bold placeholder:text-slate-200 outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-600 focus:bg-white transition-all shadow-inner"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-slate-900 hover:bg-black disabled:bg-slate-400 text-white font-black py-4 rounded-2xl transition-all shadow-xl shadow-slate-100 flex items-center justify-center group text-xs uppercase tracking-[0.2em]"
                        >
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    <span>Register Account</span>
                                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-10 text-center pt-8 border-t border-slate-50">
                        <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest leading-loose">
                            Existing Personnel?<br />
                            <Link href="/login" className="text-indigo-600 hover:text-indigo-800 transition-all border-b border-indigo-100 hover:border-indigo-600">Enter secure gateway</Link>
                        </p>
                    </div>
                </div>

                {/* Footer simple */}
                <div className="mt-12 text-center opacity-30 select-none">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.4em]">Secure Protocol &bull; FAVLEARN.SYS.2026</p>
                </div>
            </div>
        </div>
    );
}
