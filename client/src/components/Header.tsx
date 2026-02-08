'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LogOut, LayoutDashboard, Package, BarChart3, Users, Calculator, Tag, FileText, Repeat, Settings, ChevronDown, Layers } from 'lucide-react';

export default function Header() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [mounted, setMounted] = useState(false);
    const [isContribOpen, setIsContribOpen] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const mainNavItems = [
        { name: 'Subscriptions', href: '/admin?view=subscriptions', icon: LayoutDashboard },
        { name: 'Products', href: '/admin?view=products', icon: Package },
        { name: 'Reporting', href: '/admin', icon: BarChart3 },
        { name: 'Users', href: '/admin', icon: Users },
    ];

    const contributionItems = [
        { name: 'Taxes', href: '/admin/taxes', icon: Calculator },
        { name: 'Discounts', href: '/admin/discounts', icon: Tag },
        { name: 'Quotations', href: '/admin/quotation_templates', icon: FileText },
        { name: 'Plans', href: '/admin/recurring_plans', icon: Repeat },
        { name: 'Attributes', href: '/admin/attributes', icon: Settings },
    ];

    const currentView = searchParams.get('view');
    const isContribActive = contributionItems.some(item => pathname === item.href);

    if (!mounted) return <div className="h-16 border-b bg-white"></div>;

    return (
        <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
            <div className="container flex h-16 items-center px-4 md:px-8">
                {/* Company Logo */}
                <div className="mr-8 flex items-center space-x-2">
                    <Link href="/admin" className="flex items-center space-x-2 group">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200 transition-transform group-hover:scale-105">
                            <span className="text-xl font-black tracking-tighter">O</span>
                        </div>
                        <span className="hidden text-xl font-bold tracking-tight text-slate-900 md:inline-block">
                            FavLearn<span className="text-indigo-600 font-extrabold">.</span>
                        </span>
                    </Link>
                </div>

                {/* Main Navigation */}
                <nav className="mx-8 flex items-center space-x-1">
                    {mainNavItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href || (currentView && item.href.includes(`view=${currentView}`));

                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={`flex items-center space-x-2 px-4 py-2 text-sm font-semibold transition-all rounded-xl ${isActive
                                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100'
                                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                    }`}
                            >
                                <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                                <span className="whitespace-nowrap">{item.name}</span>
                            </Link>
                        );
                    })}

                    {/* Contributions Dropdown */}
                    <div className="relative ml-2">
                        <button
                            onClick={() => setIsContribOpen(!isContribOpen)}
                            className={`flex items-center space-x-2 px-4 py-2 text-sm font-semibold transition-all rounded-xl border-2 ${isContribActive || isContribOpen
                                ? 'bg-white border-indigo-600 text-indigo-700 shadow-sm'
                                : 'bg-white border-slate-100 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                                }`}
                        >
                            <Layers className={`h-4 w-4 ${isContribActive || isContribOpen ? 'text-indigo-600' : 'text-slate-400'}`} />
                            <span className="whitespace-nowrap">Contributions</span>
                            <ChevronDown className={`h-3 w-3 transition-transform duration-200 ${isContribOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {isContribOpen && (
                            <>
                                <div
                                    className="fixed inset-0 z-40 bg-slate-900/5 backdrop-blur-[2px]"
                                    onClick={() => setIsContribOpen(false)}
                                />
                                <div
                                    className="absolute top-full left-0 w-64 mt-3 bg-white border border-slate-200 rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200"
                                >
                                    <div className="p-2 bg-slate-50/50 border-b border-slate-100">
                                        <p className="px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">Settings & Tools</p>
                                    </div>
                                    <div className="p-2 space-y-1">
                                        {contributionItems.map((item) => {
                                            const Icon = item.icon;
                                            const isActive = pathname === item.href;
                                            return (
                                                <Link
                                                    key={item.name}
                                                    href={item.href}
                                                    onClick={() => setIsContribOpen(false)}
                                                    className={`flex items-center space-x-3 px-3 py-2.5 text-sm font-bold transition-all rounded-xl ${isActive
                                                        ? 'bg-indigo-50 text-indigo-700'
                                                        : 'text-slate-600 hover:bg-slate-50 hover:text-indigo-600'
                                                        }`}
                                                >
                                                    <div className={`p-2 rounded-lg border ${isActive ? 'bg-white border-indigo-200 text-indigo-600 shadow-sm' : 'bg-white border-slate-100 text-slate-400'}`}>
                                                        <Icon className="h-4 w-4" />
                                                    </div>
                                                    <span>{item.name}</span>
                                                </Link>
                                            );
                                        })}
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </nav>

                {/* Right Side Actions */}
                <div className="ml-auto flex items-center space-x-4">
                    <button
                        onClick={() => {
                            localStorage.removeItem('token');
                            localStorage.removeItem('user');
                            window.location.href = '/login';
                        }}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600 transition-all shadow-sm"
                        title="Logout"
                    >
                        <LogOut className="h-5 w-5" />
                    </button>

                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-white font-bold text-sm shadow-md">
                        JD
                    </div>
                </div>
            </div>
        </header>
    );
}
