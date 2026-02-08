'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
    CreditCard,
    Package,
    BarChart3,
    Users,
    Settings,
    User,
    LogOut,
    Menu,
    X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface NavigationItem {
    name: string;
    href: string;
    icon: React.ElementType;
}

const navigation: NavigationItem[] = [
    { name: 'Subscriptions', href: '/dashboard/subscriptions', icon: CreditCard },
    { name: 'Products', href: '/dashboard/products', icon: Package },
    { name: 'Reporting', href: '/dashboard/reporting', icon: BarChart3 },
    { name: 'Invoices/Customers', href: '/dashboard/invoices', icon: Users },
    { name: 'Configuration', href: '/dashboard/configuration', icon: Settings },
    { name: 'My Profile', href: '/dashboard/profile', icon: User },
];

export default function Sidebar() {
    const pathname = usePathname();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <>
            <div className="md:hidden flex items-center justify-between p-4 bg-white border-b">
                <span className="font-bold text-xl text-primary font-handwriting">ERP System</span>
                <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                    {mobileMenuOpen ? <X /> : <Menu />}
                </button>
            </div>

            <div className={cn(
                "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r transform transition-transform duration-200 ease-in-out md:translate-x-0 md:static md:inset-auto md:flex md:flex-col",
                mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                <div className="flex items-center justify-center h-16 border-b">
                    <h1 className="text-2xl font-bold text-primary font-handwriting">ERP System</h1>
                </div>

                <div className="flex-1 flex flex-col overflow-y-auto pt-5 pb-4">
                    <nav className="mt-5 flex-1 px-2 space-y-1">
                        {navigation.map((item) => {
                            const isActive = pathname.startsWith(item.href);
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={cn(
                                        isActive
                                            ? 'bg-primary/10 text-primary'
                                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                                        'group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors'
                                    )}
                                >
                                    <item.icon
                                        className={cn(
                                            isActive ? 'text-primary' : 'text-gray-400 group-hover:text-gray-500',
                                            'mr-3 flex-shrink-0 h-6 w-6'
                                        )}
                                        aria-hidden="true"
                                    />
                                    {item.name}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                <div className="flex-shrink-0 flex border-t p-4">
                    <button
                        onClick={() => {
                            localStorage.removeItem('token');
                            window.location.href = '/login';
                        }}
                        className="flex-shrink-0 w-full group block"
                    >
                        <div className="flex items-center">
                            <div>
                                <LogOut className="inline-block h-9 w-9 rounded-full text-gray-400 p-1 border border-gray-200" />
                            </div>
                            <div className="ml-3">
                                <p className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                                    Logout
                                </p>
                            </div>
                        </div>
                    </button>
                </div>
            </div>
        </>
    );
}
