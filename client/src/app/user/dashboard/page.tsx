'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    PlayCircle,
    CheckCircle,
    Clock,
    Trophy,
    ArrowRight,
    Search,
    BookOpen,
    TrendingUp,
    Award,
    ShoppingCart,
    Heart,
    Star,
    User
} from 'lucide-react';
import Link from 'next/link';

interface Course {
    product_id: number;
    name: string;
    description: string;
    instructor_name: string;
    thumbnail_url: string;
    duration_hours: number;
    rating: number;
    student_count: number;
    base_price: number;
    mrp: number;
    category: string;
    level: string;
}

interface Enrollment {
    enrollment_id: number;
    product: Course;
    progress_percentage: number;
    completed_lessons: number;
    total_lessons: number;
    last_accessed_at: string;
}

interface UserStats {
    enrolled: number;
    completed: number;
    inProgress: number;
    hoursSpent: number;
}

export default function UserDashboardPage() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [stats, setStats] = useState<UserStats>({
        enrolled: 0,
        completed: 0,
        inProgress: 0,
        hoursSpent: 0
    });
    const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
    const [recommendedCourses, setRecommendedCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Authentication Check
        const token = localStorage.getItem('token');
        const userStr = localStorage.getItem('user');

        if (!token || !userStr) {
            router.push('/login');
            return;
        }

        try {
            const userData = JSON.parse(userStr);
            if (userData.role === 'admin') {
                router.push('/admin');
                return;
            }
            setUser(userData);
            fetchDashboardData(userData.id || userData.user_id, token);
        } catch (e) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            router.push('/login');
        }
    }, [router]);

    const fetchDashboardData = async (userId: number, token: string) => {
        try {
            // Fetch user enrollments
            const enrollmentsRes = await fetch(`http://localhost:8000/api/v1/enrollments/user/${userId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (enrollmentsRes.ok) {
                const enrollmentsData = await enrollmentsRes.json();
                setEnrollments(enrollmentsData.enrollments || []);

                // Calculate stats
                const enrolled = enrollmentsData.enrollments?.length || 0;
                const completed = enrollmentsData.enrollments?.filter((e: Enrollment) => e.progress_percentage >= 100).length || 0;
                const inProgress = enrolled - completed;
                const hoursSpent = enrollmentsData.enrollments?.reduce((sum: number, e: Enrollment) =>
                    sum + (e.product.duration_hours * e.progress_percentage / 100), 0) || 0;

                setStats({
                    enrolled,
                    completed,
                    inProgress,
                    hoursSpent: Math.round(hoursSpent)
                });
            }

            // Fetch recommended courses
            const coursesRes = await fetch('http://localhost:8000/api/v1/products/search?query=&limit=6');
            if (coursesRes.ok) {
                const coursesData = await coursesRes.json();
                setRecommendedCourses(coursesData.products || []);
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-20">
                <div className="text-center">
                    <div className="relative">
                        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600 mx-auto"></div>
                        <div className="absolute inset-0 rounded-full h-16 w-16 border-4 border-blue-600/20 mx-auto"></div>
                    </div>
                    <p className="mt-6 text-gray-600 font-medium">Loading your learning journey...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Welcome Hero */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 p-8 md:p-12">
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS1vcGFjaXR5PSIwLjA1IiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-30"></div>
                <div className="relative z-10 max-w-3xl">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm mb-4">
                        <Trophy className="w-4 h-4 text-yellow-300" />
                        <span className="text-sm font-semibold text-white">Welcome back, {user?.full_name || 'Learner'}!</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
                        Continue Your Learning Journey
                    </h1>
                    <p className="text-blue-100 text-lg mb-8 leading-relaxed">
                        {stats.inProgress > 0
                            ? `You have ${stats.inProgress} course${stats.inProgress > 1 ? 's' : ''} in progress. Keep up the momentum!`
                            : "Start learning something new today and unlock your potential."}
                    </p>
                    <div className="flex flex-wrap gap-4">
                        <Link
                            href="/user/courses"
                            className="group px-6 py-3 rounded-xl bg-white text-purple-600 hover:bg-purple-50 font-semibold transition-all flex items-center gap-2 shadow-xl shadow-purple-900/50"
                        >
                            <BookOpen className="w-5 h-5" />
                            Browse Courses
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </Link>
                        {enrollments.length > 0 && (
                            <Link
                                href="/user/my-courses"
                                className="px-6 py-3 rounded-xl bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 font-semibold transition-all border border-white/20"
                            >
                                My Courses
                            </Link>
                        )}
                    </div>
                </div>
                <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
                <div className="absolute -top-20 -left-20 w-60 h-60 bg-pink-400/20 rounded-full blur-3xl"></div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Courses Enrolled', value: stats.enrolled, icon: PlayCircle, gradient: 'from-blue-500 to-cyan-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
                    { label: 'Completed', value: stats.completed, icon: CheckCircle, gradient: 'from-green-500 to-emerald-500', bg: 'bg-green-500/10', border: 'border-green-500/20' },
                    { label: 'In Progress', value: stats.inProgress, icon: Clock, gradient: 'from-orange-500 to-amber-500', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
                    { label: 'Learning Hours', value: stats.hoursSpent, icon: Trophy, gradient: 'from-purple-500 to-pink-500', bg: 'bg-purple-500/10', border: 'border-purple-500/20' },
                ].map((stat, i) => (
                    <div key={i} className={`group relative overflow-hidden rounded-2xl ${stat.bg} border ${stat.border} p-6 backdrop-blur-sm hover:scale-105 transition-all duration-300`}>
                        <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-10 transition-opacity" style={{ backgroundImage: `linear-gradient(to bottom right, var(--tw-gradient-stops))` }}></div>
                        <div className="relative flex items-start justify-between">
                            <div>
                                <p className="text-sm text-purple-300 font-medium mb-2">{stat.label}</p>
                                <p className="text-4xl font-bold text-white">{stat.value}</p>
                            </div>
                            <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.gradient}`}>
                                <stat.icon className="w-6 h-6 text-white" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Continue Learning Section */}
            {enrollments.length > 0 && (
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                            <TrendingUp className="w-7 h-7 text-purple-400" />
                            Continue Learning
                        </h2>
                        <Link href="/user/my-courses" className="text-sm font-semibold text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-2">
                            View All
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {enrollments.slice(0, 4).map((enrollment) => (
                            <div key={enrollment.enrollment_id} className="group relative overflow-hidden rounded-2xl bg-slate-800/50 backdrop-blur-sm border border-purple-500/20 hover:border-purple-500/40 transition-all duration-300">
                                <div className="p-6">
                                    <div className="flex gap-6">
                                        <div className="relative w-32 h-32 rounded-xl overflow-hidden flex-shrink-0 bg-gradient-to-br from-purple-500/20 to-pink-500/20">
                                            {enrollment.product.thumbnail_url ? (
                                                <img src={enrollment.product.thumbnail_url} alt={enrollment.product.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                    <BookOpen className="w-12 h-12 text-purple-400" />
                                                </div>
                                            )}
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <PlayCircle className="w-10 h-10 text-white" />
                                            </div>
                                        </div>
                                        <div className="flex-1 flex flex-col justify-between">
                                            <div>
                                                <span className="text-xs font-bold uppercase tracking-wider text-purple-400 mb-1 block">
                                                    {enrollment.product.category}
                                                </span>
                                                <h3 className="font-bold text-white group-hover:text-purple-400 transition-colors line-clamp-2 mb-2">
                                                    {enrollment.product.name}
                                                </h3>
                                                <p className="text-sm text-purple-300">{enrollment.product.instructor_name}</p>
                                            </div>
                                            <div className="mt-4">
                                                <div className="flex items-center justify-between text-xs mb-2">
                                                    <span className="text-purple-300 font-medium">
                                                        {Math.round(enrollment.progress_percentage)}% Complete
                                                    </span>
                                                    <span className="text-purple-400">
                                                        {enrollment.completed_lessons}/{enrollment.total_lessons} lessons
                                                    </span>
                                                </div>
                                                <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-1000"
                                                        style={{ width: `${enrollment.progress_percentage}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Recommended Courses */}
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                        <Award className="w-7 h-7 text-purple-400" />
                        {enrollments.length > 0 ? 'Recommended for You' : 'Start Your Journey'}
                    </h2>
                    <Link href="/user/courses" className="text-sm font-semibold text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-2">
                        Explore All
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {recommendedCourses.slice(0, 6).map((course) => (
                        <Link
                            key={course.product_id}
                            href={`/user/courses/${course.product_id}`}
                            className="group relative overflow-hidden rounded-2xl bg-slate-800/50 backdrop-blur-sm border border-purple-500/20 hover:border-purple-500/40 transition-all duration-300 hover:scale-105"
                        >
                            <div className="aspect-video relative overflow-hidden bg-gradient-to-br from-purple-500/20 to-pink-500/20">
                                {course.thumbnail_url ? (
                                    <img src={course.thumbnail_url} alt={course.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <BookOpen className="w-16 h-16 text-purple-400" />
                                    </div>
                                )}
                                <div className="absolute top-3 right-3">
                                    <button className="p-2 rounded-full bg-black/50 backdrop-blur-sm hover:bg-black/70 transition-colors">
                                        <Heart className="w-4 h-4 text-white" />
                                    </button>
                                </div>
                                <div className="absolute bottom-3 left-3 flex items-center gap-2">
                                    <span className="px-3 py-1 rounded-full bg-purple-500/90 backdrop-blur-sm text-xs font-bold text-white">
                                        {course.level}
                                    </span>
                                </div>
                            </div>
                            <div className="p-5">
                                <span className="text-xs font-bold uppercase tracking-wider text-purple-400 mb-2 block">
                                    {course.category}
                                </span>
                                <h3 className="font-bold text-white group-hover:text-purple-400 transition-colors line-clamp-2 mb-3">
                                    {course.name}
                                </h3>
                                <p className="text-sm text-purple-300 mb-4">{course.instructor_name}</p>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-1 text-sm">
                                        <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                                        <span className="font-bold text-white">{course.rating || 0}</span>
                                        <span className="text-purple-400">({(course.student_count || 0).toLocaleString()})</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {(course.mrp || 0) > (course.base_price || 0) && (
                                            <span className="text-sm text-purple-400 line-through">₹{(course.mrp || 0).toFixed(0)}</span>
                                        )}
                                        <span className="text-lg font-bold text-white">₹{(course.base_price || 0).toFixed(0)}</span>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Empty State */}
            {enrollments.length === 0 && (
                <div className="text-center py-16 px-6 rounded-3xl bg-slate-800/30 backdrop-blur-sm border border-purple-500/20">
                    <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                        <BookOpen className="w-10 h-10 text-purple-400" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-3">Start Your Learning Journey</h3>
                    <p className="text-purple-300 mb-8 max-w-md mx-auto">
                        Explore our catalog of premium courses and begin mastering new skills today.
                    </p>
                    <Link
                        href="/user/courses"
                        className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-semibold transition-all shadow-xl shadow-purple-900/50"
                    >
                        <BookOpen className="w-5 h-5" />
                        Explore Courses
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            )}
        </div>
    );
}
