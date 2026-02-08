'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import {
    Play,
    Clock,
    Users,
    Star,
    Award,
    CheckCircle,
    ChevronDown,
    ChevronUp,
    ShoppingCart,
    Heart,
    Share2,
    BookOpen,
    FileText,
    Download,
    Globe
} from 'lucide-react';

interface Lesson {
    lesson_id: number;
    title: string;
    description: string;
    video_url: string;
    duration_minutes: number;
    order_index: number;
    is_preview: boolean;
}

interface Module {
    module_id: number;
    title: string;
    description: string;
    order_index: number;
    duration_minutes: number;
    lessons: Lesson[];
}

interface CourseDetail {
    product_id: number;
    name: string;
    description: string;
    long_description: string;
    category: string;
    level: string;
    instructor_name: string;
    instructor_bio: string;
    instructor_avatar: string;
    duration_hours: number;
    student_count: number;
    rating: number;
    review_count: number;
    thumbnail_url: string;
    preview_video_url: string;
    base_price: number;
    mrp: number;
    discount_amount: number;
    tax_amount: number;
    total_amount: number;
    is_featured: boolean;
    modules: Module[];
}

export default function CourseDetailPage() {
    const router = useRouter();
    const params = useParams();
    const courseId = params?.id;

    const [course, setCourse] = useState<CourseDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [expandedModules, setExpandedModules] = useState<Set<number>>(new Set([1]));
    const [activeTab, setActiveTab] = useState<'overview' | 'curriculum' | 'instructor'>('overview');

    useEffect(() => {
        if (courseId) {
            fetchCourseDetail();
        }
    }, [courseId]);

    const fetchCourseDetail = async () => {
        try {
            const response = await fetch(`http://localhost:8000/api/v1/courses/${courseId}`);
            if (response.ok) {
                const data = await response.json();
                setCourse(data);
            }
        } catch (error) {
            console.error('Error fetching course:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleModule = (moduleId: number) => {
        const newExpanded = new Set(expandedModules);
        if (newExpanded.has(moduleId)) {
            newExpanded.delete(moduleId);
        } else {
            newExpanded.add(moduleId);
        }
        setExpandedModules(newExpanded);
    };

    const addToCart = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/login');
            return;
        }

        try {
            const response = await fetch('http://localhost:8000/api/v1/cart/add', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ product_id: courseId })
            });

            if (response.ok) {
                router.push('/user/cart');
            } else {
                const error = await response.json();
                alert(error.detail || 'Failed to add to cart');
            }
        } catch (error) {
            console.error('Error adding to cart:', error);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-purple-500 mx-auto"></div>
                    <p className="mt-6 text-purple-200 font-medium">Loading course...</p>
                </div>
            </div>
        );
    }

    if (!course) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-white mb-4">Course not found</h2>
                    <Link href="/user/courses" className="text-purple-400 hover:text-purple-300">
                        Back to courses
                    </Link>
                </div>
            </div>
        );
    }

    const totalLessons = course.modules.reduce((sum, mod) => sum + mod.lessons.length, 0);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
            {/* Header */}
            <header className="sticky top-0 z-50 backdrop-blur-xl bg-slate-900/80 border-b border-purple-500/20">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <Link href="/user/dashboard" className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                            FavLearn
                        </Link>
                        <Link href="/user/courses" className="text-purple-200 hover:text-white transition-colors">
                            ← Back to Courses
                        </Link>
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <div className="bg-gradient-to-r from-purple-900/50 to-pink-900/50 border-b border-purple-500/20">
                <div className="max-w-7xl mx-auto px-6 py-12">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Course Info */}
                        <div className="lg:col-span-2">
                            <div className="flex items-center gap-3 mb-4">
                                <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-sm font-semibold">
                                    {course.category}
                                </span>
                                <span className="px-3 py-1 rounded-full bg-pink-500/20 text-pink-300 text-sm font-semibold">
                                    {course.level}
                                </span>
                                {course.is_featured && (
                                    <span className="px-3 py-1 rounded-full bg-yellow-500/20 text-yellow-300 text-sm font-semibold flex items-center gap-1">
                                        <Award className="w-3 h-3" />
                                        Featured
                                    </span>
                                )}
                            </div>

                            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
                                {course.name}
                            </h1>

                            <p className="text-xl text-purple-200 mb-6">
                                {course.description}
                            </p>

                            {/* Stats */}
                            <div className="flex flex-wrap items-center gap-6 mb-6">
                                <div className="flex items-center gap-2">
                                    <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                                    <span className="text-white font-bold">{course.rating}</span>
                                    <span className="text-purple-300">({course.review_count} reviews)</span>
                                </div>
                                <div className="flex items-center gap-2 text-purple-300">
                                    <Users className="w-5 h-5" />
                                    <span>{course.student_count.toLocaleString()} students</span>
                                </div>
                                <div className="flex items-center gap-2 text-purple-300">
                                    <Clock className="w-5 h-5" />
                                    <span>{course.duration_hours} hours</span>
                                </div>
                                <div className="flex items-center gap-2 text-purple-300">
                                    <BookOpen className="w-5 h-5" />
                                    <span>{totalLessons} lessons</span>
                                </div>
                            </div>

                            {/* Instructor */}
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-lg">
                                    {course.instructor_name?.charAt(0) || 'I'}
                                </div>
                                <div>
                                    <p className="text-sm text-purple-300">Instructor</p>
                                    <p className="text-white font-semibold">{course.instructor_name}</p>
                                </div>
                            </div>
                        </div>

                        {/* Sticky Purchase Card */}
                        <div className="lg:col-span-1">
                            <div className="sticky top-24 rounded-2xl bg-slate-800/50 backdrop-blur-sm border border-purple-500/20 p-6 space-y-6">
                                {/* Preview Video */}
                                <div className="aspect-video rounded-xl overflow-hidden bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                                    <Play className="w-16 h-16 text-white" />
                                </div>

                                {/* Price */}
                                <div>
                                    <div className="flex items-baseline gap-3 mb-2">
                                        <span className="text-4xl font-bold text-white">
                                            ₹{course.base_price.toFixed(0)}
                                        </span>
                                        {course.mrp > course.base_price && (
                                            <span className="text-xl text-purple-400 line-through">
                                                ₹{course.mrp.toFixed(0)}
                                            </span>
                                        )}
                                    </div>
                                    {course.discount_amount > 0 && (
                                        <p className="text-green-400 text-sm font-semibold">
                                            Save ₹{course.discount_amount.toFixed(0)} ({Math.round((course.discount_amount / course.mrp) * 100)}% off)
                                        </p>
                                    )}
                                    <p className="text-purple-300 text-sm mt-2">
                                        + ₹{course.tax_amount.toFixed(2)} GST (18%)
                                    </p>
                                </div>

                                {/* CTA Buttons */}
                                <div className="space-y-3">
                                    <button
                                        onClick={addToCart}
                                        className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-lg transition-all shadow-xl shadow-purple-900/50"
                                    >
                                        Add to Cart
                                    </button>
                                    <button className="w-full py-3 rounded-xl bg-slate-700/50 hover:bg-slate-700 text-white font-semibold transition-all flex items-center justify-center gap-2">
                                        <Heart className="w-5 h-5" />
                                        Add to Wishlist
                                    </button>
                                </div>

                                {/* What's Included */}
                                <div className="pt-6 border-t border-purple-500/20 space-y-3">
                                    <h4 className="font-semibold text-white mb-3">This course includes:</h4>
                                    <div className="space-y-2 text-sm text-purple-300">
                                        <div className="flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-green-400" />
                                            <span>{course.duration_hours} hours on-demand video</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-green-400" />
                                            <span>{totalLessons} lessons</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-green-400" />
                                            <span>Lifetime access</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-green-400" />
                                            <span>Certificate of completion</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-green-400" />
                                            <span>Access on mobile and desktop</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Tabs */}
            <div className="max-w-7xl mx-auto px-6 py-12">
                <div className="lg:pr-96">
                    {/* Tab Navigation */}
                    <div className="flex gap-6 mb-8 border-b border-purple-500/20">
                        {[
                            { id: 'overview', label: 'Overview' },
                            { id: 'curriculum', label: 'Curriculum' },
                            { id: 'instructor', label: 'Instructor' }
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                className={`pb-4 px-2 font-semibold transition-colors relative ${activeTab === tab.id
                                        ? 'text-white'
                                        : 'text-purple-400 hover:text-purple-300'
                                    }`}
                            >
                                {tab.label}
                                {activeTab === tab.id && (
                                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500"></div>
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Tab Content */}
                    {activeTab === 'overview' && (
                        <div className="space-y-6">
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-4">About this course</h2>
                                <p className="text-purple-200 leading-relaxed whitespace-pre-line">
                                    {course.long_description || course.description}
                                </p>
                            </div>

                            <div>
                                <h3 className="text-xl font-bold text-white mb-4">What you'll learn</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {course.modules.slice(0, 6).map((module, idx) => (
                                        <div key={idx} className="flex items-start gap-3">
                                            <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                                            <span className="text-purple-200">{module.title}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'curriculum' && (
                        <div className="space-y-4">
                            <h2 className="text-2xl font-bold text-white mb-6">Course Curriculum</h2>
                            {course.modules.map((module) => (
                                <div
                                    key={module.module_id}
                                    className="rounded-xl bg-slate-800/30 backdrop-blur-sm border border-purple-500/20 overflow-hidden"
                                >
                                    <button
                                        onClick={() => toggleModule(module.module_id)}
                                        className="w-full p-5 flex items-center justify-between hover:bg-slate-800/50 transition-colors"
                                    >
                                        <div className="flex items-center gap-4 text-left">
                                            <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-300 font-bold">
                                                {module.order_index}
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-white mb-1">{module.title}</h3>
                                                <p className="text-sm text-purple-300">
                                                    {module.lessons.length} lessons • {module.duration_minutes} min
                                                </p>
                                            </div>
                                        </div>
                                        {expandedModules.has(module.module_id) ? (
                                            <ChevronUp className="w-5 h-5 text-purple-400" />
                                        ) : (
                                            <ChevronDown className="w-5 h-5 text-purple-400" />
                                        )}
                                    </button>

                                    {expandedModules.has(module.module_id) && (
                                        <div className="border-t border-purple-500/20">
                                            {module.lessons.map((lesson) => (
                                                <div
                                                    key={lesson.lesson_id}
                                                    className="p-4 flex items-center justify-between hover:bg-slate-800/30 transition-colors border-b border-purple-500/10 last:border-0"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <Play className="w-4 h-4 text-purple-400" />
                                                        <span className="text-purple-200">{lesson.title}</span>
                                                        {lesson.is_preview && (
                                                            <span className="px-2 py-0.5 rounded bg-green-500/20 text-green-400 text-xs font-semibold">
                                                                Preview
                                                            </span>
                                                        )}
                                                    </div>
                                                    <span className="text-sm text-purple-400">
                                                        {lesson.duration_minutes} min
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'instructor' && (
                        <div className="space-y-6">
                            <div className="flex items-start gap-6">
                                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-3xl flex-shrink-0">
                                    {course.instructor_name?.charAt(0) || 'I'}
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold text-white mb-2">{course.instructor_name}</h2>
                                    <p className="text-purple-200 leading-relaxed">
                                        {course.instructor_bio || 'Expert instructor with years of experience in the field.'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
