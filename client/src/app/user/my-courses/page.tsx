'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    BookOpen,
    Clock,
    Award,
    PlayCircle,
    CheckCircle,
    Calendar,
    Download
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

interface Enrollment {
    enrollment_id: number;
    progress_percentage: number;
    completed_lessons: number;
    total_lessons: number;
    last_accessed_at: string;
    valid_until?: string;
    product: {
        product_id: number;
        name: string;
        instructor_name: string;
        thumbnail_url: string;
        category: string;
    };
}

export default function MyCoursesPage() {
    const router = useRouter();
    const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'in-progress' | 'completed'>('all');

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userStr = localStorage.getItem('user');

        if (!token || !userStr) {
            router.push('/login');
            return;
        }

        const user = JSON.parse(userStr);
        fetchEnrollments(user.id || user.user_id, token);
    }, []);

    const fetchEnrollments = async (userId: number, token: string) => {
        try {
            const response = await fetch(`http://localhost:8000/api/v1/enrollments/user/${userId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const data = await response.json();
                setEnrollments(data.enrollments);
            }
        } catch (error) {
            console.error('Error fetching enrollments:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredEnrollments = enrollments.filter(enrollment => {
        if (filter === 'completed') return enrollment.progress_percentage === 100;
        if (filter === 'in-progress') return enrollment.progress_percentage < 100;
        return true;
    });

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
                        <nav className="hidden md:flex items-center gap-6">
                            <Link href="/user/courses" className="text-purple-200 hover:text-white transition-colors font-medium">
                                Browse Catalog
                            </Link>
                            <Link href="/user/dashboard" className="text-purple-200 hover:text-white transition-colors font-medium">
                                Dashboard
                            </Link>
                        </nav>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-6 py-12">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-white mb-2">My Courses</h1>
                        <p className="text-purple-300">Track your progress and continue learning</p>
                    </div>

                    <div className="flex gap-2 bg-slate-800/50 p-1 rounded-xl border border-purple-500/20 backdrop-blur-sm">
                        {['all', 'in-progress', 'completed'].map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f as any)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === f
                                    ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/50'
                                    : 'text-purple-300 hover:text-white hover:bg-white/5'
                                    }`}
                            >
                                {f === 'all' ? 'All Courses' : f === 'in-progress' ? 'In Progress' : 'Completed'}
                            </button>
                        ))}
                    </div>
                </div>

                {filteredEnrollments.length === 0 ? (
                    <div className="text-center py-20 bg-slate-800/30 rounded-3xl border border-purple-500/20 backdrop-blur-sm">
                        <BookOpen className="w-16 h-16 text-purple-400 mx-auto mb-4 opacity-50" />
                        <h2 className="text-2xl font-bold text-white mb-2">
                            {filter === 'all'
                                ? "You haven't enrolled in any courses yet"
                                : `No ${filter.replace('-', ' ')} courses found`}
                        </h2>
                        <p className="text-purple-300 mb-8 max-w-md mx-auto">
                            Start your learning journey today with our expert-led courses.
                        </p>
                        <Link
                            href="/user/courses"
                            className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold transition-all hover:scale-105"
                        >
                            Browse Catalog
                            <PlayCircle className="w-5 h-5" />
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredEnrollments.map((enrollment) => (
                            <div
                                key={enrollment.enrollment_id}
                                className="group flex flex-col h-full bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-purple-500/20 overflow-hidden hover:border-purple-500/40 transition-all duration-300 hover:scale-[1.02]"
                            >
                                {/* Thumbnail */}
                                <div className="aspect-video relative overflow-hidden bg-slate-900">
                                    {enrollment.product.thumbnail_url ? (
                                        <img
                                            src={enrollment.product.thumbnail_url}
                                            alt={enrollment.product.name}
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <BookOpen className="w-12 h-12 text-purple-400" />
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                                    <div className="absolute bottom-4 left-4 right-4">
                                        <div className="h-1.5 bg-gray-700/50 rounded-full overflow-hidden backdrop-blur-sm">
                                            <div
                                                className={`h-full rounded-full transition-all duration-1000 ${enrollment.progress_percentage === 100
                                                    ? 'bg-green-500'
                                                    : 'bg-gradient-to-r from-purple-500 to-pink-500'
                                                    }`}
                                                style={{ width: `${enrollment.progress_percentage}%` }}
                                            />
                                        </div>
                                        <div className="flex justify-between mt-2 text-xs font-medium text-white/90">
                                            <span>{Math.round(enrollment.progress_percentage)}% Complete</span>
                                            <span>{enrollment.completed_lessons} / {enrollment.total_lessons} Lessons</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="p-5 flex-1 flex flex-col justify-between">
                                    <div>
                                        <span className="text-xs font-bold uppercase tracking-wider text-purple-400 mb-2 block">
                                            {enrollment.product.category}
                                        </span>
                                        <h3 className="font-bold text-white text-lg mb-2 line-clamp-2 group-hover:text-purple-300 transition-colors">
                                            {enrollment.product.name}
                                        </h3>
                                        <p className="text-sm text-purple-300 mb-4">{enrollment.product.instructor_name}</p>
                                    </div>

                                    <div className="space-y-4 pt-4 border-t border-purple-500/10">
                                        <div className="flex items-center justify-between text-xs text-purple-300 pb-3">
                                            <div className="flex flex-col gap-1.5">
                                                <div className="flex items-center gap-1.5">
                                                    <Calendar className="w-3.5 h-3.5" />
                                                    <span>Enrolled: {new Date(enrollment.last_accessed_at).toLocaleDateString()}</span>
                                                </div>
                                                {enrollment.valid_until && (
                                                    <div className="flex items-center gap-1.5 text-pink-300">
                                                        <Clock className="w-3.5 h-3.5" />
                                                        <span>Valid until: {new Date(enrollment.valid_until).toLocaleDateString()}</span>
                                                    </div>
                                                )}
                                            </div>
                                            {enrollment.progress_percentage === 100 && (
                                                <div className="flex items-center gap-1.5 text-green-400 self-start">
                                                    <Award className="w-3.5 h-3.5" />
                                                    <span>Certified</span>
                                                </div>
                                            )}
                                        </div>

                                        {enrollment.progress_percentage === 100 ? (
                                            <button className="w-full py-2.5 rounded-xl bg-green-500/10 hover:bg-green-500/20 text-green-400 font-semibold transition-colors flex items-center justify-center gap-2 border border-green-500/20">
                                                <Download className="w-4 h-4" />
                                                Download Certificate
                                            </button>
                                        ) : (
                                            <Link
                                                href={`/user/courses/${enrollment.product.product_id}`}
                                                className="block w-full py-2.5 rounded-xl bg-white text-purple-900 font-bold text-center hover:bg-purple-50 transition-colors shadow-lg shadow-purple-900/20"
                                            >
                                                Continue Learning
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
