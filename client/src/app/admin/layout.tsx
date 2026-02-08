'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const [authorized, setAuthorized] = useState(false);
    const router = useRouter();

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            router.push('/login');
            return;
        }

        try {
            const user = JSON.parse(storedUser);
            if (user.role !== 'admin') {
                router.push('/user/dashboard');
                return;
            }
            setAuthorized(true);
        } catch (e) {
            router.push('/login');
        }
    }, [router]);

    if (!authorized) return (
        <div className="min-h-screen bg-white flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-gray-900 font-sans">
            <Suspense fallback={<div className="h-16 border-b bg-white"></div>}>
                <Header />
            </Suspense>
            <main>
                <Suspense fallback={
                    <div className="p-8 flex items-center justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                }>
                    {children}
                </Suspense>
            </main>
        </div>
    );
}
