'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function DashboardLayout({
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

    if (!authorized) return null;

    return (
        <div>
            {children}
        </div>
    );
}
