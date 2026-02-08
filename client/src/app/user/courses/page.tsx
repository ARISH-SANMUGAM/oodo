'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    Search,
    Filter,
    Star,
    Clock,
    Users,
    BookOpen,
    TrendingUp,
    Award,
    ChevronDown,
    ShoppingCart,
    Heart,
    Play
} from 'lucide-react';

interface Course {
    product_id: number;
    name: string;
    description: string;
    category: string;
    level: string;
    instructor_name: string;
    duration_hours: number;
    student_count: number;
    rating: number;
    review_count: number;
    thumbnail_url: string;
    base_price: number;
    mrp: number;
    discount_amount: number;
    total_amount: number;
    is_featured: boolean;
}

export default function CoursesPage() {
    const router = useRouter();
    const [courses, setCourses] = useState<Course[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('');
    const [selectedLevel, setSelectedLevel] = useState<string>('');
    const [sortBy, setSortBy] = useState('newest');
    const [showFilters, setShowFilters] = useState(false);

    useEffect(() => {
        fetchCourses();
        fetchCategories();
    }, [searchQuery, selectedCategory, selectedLevel, sortBy]);

    const fetchCourses = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (searchQuery) params.append('query', searchQuery);
            if (selectedCategory) params.append('category', selectedCategory);
            if (selectedLevel) params.append('level', selectedLevel);
            params.append('sort_by', sortBy);
            params.append('limit', '50');

            const response = await fetch(`http://localhost:8000/api/v1/courses/search?${params}`);
            if (response.ok) {
                const data = await response.json();
                setCourses(data.products || []);
            }
        } catch (error) {
            console.error('Error fetching courses:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await fetch('http://localhost:8000/api/v1/courses/categories');
            if (response.ok) {
                const data = await response.json();
                setCategories(data.categories.map((c: any) => c.name));
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const addToCart = async (courseId: number) => {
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
                alert('Course added to cart!');
            } else {
                const error = await response.json();
                alert(error.detail || 'Failed to add to cart');
            }
        } catch (error) {
            console.error('Error adding to cart:', error);
            alert('Failed to add to cart');
        }
    };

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
                            <Link href="/user/courses" className="text-white font-medium">
                                Explore
                            </Link>
                            <Link href="/user/my-courses" className="text-purple-200 hover:text-white transition-colors font-medium">
                                My Learning
                            </Link>
                            <Link href="/user/cart" className="relative p-2 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 transition-colors">
                                <ShoppingCart className="w-5 h-5 text-purple-300" />
                            </Link>
                        </nav>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-6 py-12">
                {/* Hero Section */}
                <div className="text-center mb-12">
                    <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
                        Discover Your Next
                        <span className="block bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                            Learning Adventure
                        </span>
                    </h1>
                    <p className="text-xl text-purple-200 max-w-2xl mx-auto">
                        Master new skills with our premium courses taught by industry experts
                    </p>
                </div>

                {/* Search and Filters */}
                <div className="mb-8 space-y-4">
                    {/* Search Bar */}
                    <div className="relative max-w-2xl mx-auto">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-400" />
                        <input
                            type="text"
                            placeholder="Search for courses..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-800/50 backdrop-blur-sm border border-purple-500/20 text-white placeholder-purple-300/50 focus:outline-none focus:border-purple-500/50 transition-colors"
                        />
                    </div>

                    {/* Filter Bar */}
                    <div className="flex flex-wrap items-center gap-4">
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800/50 backdrop-blur-sm border border-purple-500/20 text-purple-200 hover:border-purple-500/40 transition-colors"
                        >
                            <Filter className="w-4 h-4" />
                            Filters
                            <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                        </button>

                        {/* Quick Filters */}
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="px-4 py-2 rounded-xl bg-slate-800/50 backdrop-blur-sm border border-purple-500/20 text-purple-200 focus:outline-none focus:border-purple-500/50"
                        >
                            <option value="">All Categories</option>
                            {categories.map((cat) => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>

                        <select
                            value={selectedLevel}
                            onChange={(e) => setSelectedLevel(e.target.value)}
                            className="px-4 py-2 rounded-xl bg-slate-800/50 backdrop-blur-sm border border-purple-500/20 text-purple-200 focus:outline-none focus:border-purple-500/50"
                        >
                            <option value="">All Levels</option>
                            <option value="Beginner">Beginner</option>
                            <option value="Intermediate">Intermediate</option>
                            <option value="Advanced">Advanced</option>
                        </select>

                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="px-4 py-2 rounded-xl bg-slate-800/50 backdrop-blur-sm border border-purple-500/20 text-purple-200 focus:outline-none focus:border-purple-500/50"
                        >
                            <option value="newest">Newest</option>
                            <option value="popular">Most Popular</option>
                            <option value="rating">Highest Rated</option>
                            <option value="price_low">Price: Low to High</option>
                            <option value="price_high">Price: High to Low</option>
                        </select>

                        {(selectedCategory || selectedLevel || searchQuery) && (
                            <button
                                onClick={() => {
                                    setSelectedCategory('');
                                    setSelectedLevel('');
                                    setSearchQuery('');
                                }}
                                className="px-4 py-2 rounded-xl bg-purple-500/10 text-purple-300 hover:bg-purple-500/20 transition-colors"
                            >
                                Clear Filters
                            </button>
                        )}
                    </div>
                </div>

                {/* Results Count */}
                <div className="mb-6 text-purple-300">
                    {loading ? 'Loading...' : `${courses.length} courses found`}
                </div>

                {/* Course Grid */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="rounded-2xl bg-slate-800/30 backdrop-blur-sm border border-purple-500/20 p-6 animate-pulse">
                                <div className="aspect-video bg-slate-700/50 rounded-xl mb-4"></div>
                                <div className="h-4 bg-slate-700/50 rounded mb-2"></div>
                                <div className="h-4 bg-slate-700/50 rounded w-2/3"></div>
                            </div>
                        ))}
                    </div>
                ) : courses.length === 0 ? (
                    <div className="text-center py-20">
                        <BookOpen className="w-16 h-16 text-purple-400 mx-auto mb-4" />
                        <h3 className="text-2xl font-bold text-white mb-2">No courses found</h3>
                        <p className="text-purple-300">Try adjusting your filters or search query</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {courses.map((course) => (
                            <div
                                key={course.product_id}
                                className="group relative overflow-hidden rounded-2xl bg-slate-800/50 backdrop-blur-sm border border-purple-500/20 hover:border-purple-500/40 transition-all duration-300 hover:scale-105"
                            >
                                {/* Course Image */}
                                <Link href={`/user/courses/${course.product_id}`}>
                                    <div className="aspect-video relative overflow-hidden bg-gradient-to-br from-purple-500/20 to-pink-500/20">
                                        {course.thumbnail_url ? (
                                            <img
                                                src={course.thumbnail_url}
                                                alt={course.name}
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <BookOpen className="w-16 h-16 text-purple-400" />
                                            </div>
                                        )}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <Play className="w-12 h-12 text-white" />
                                        </div>
                                        {course.is_featured && (
                                            <div className="absolute top-3 left-3">
                                                <span className="px-3 py-1 rounded-full bg-yellow-500 text-xs font-bold text-black flex items-center gap-1">
                                                    <Award className="w-3 h-3" />
                                                    Featured
                                                </span>
                                            </div>
                                        )}
                                        <div className="absolute top-3 right-3">
                                            <button className="p-2 rounded-full bg-black/50 backdrop-blur-sm hover:bg-black/70 transition-colors">
                                                <Heart className="w-4 h-4 text-white" />
                                            </button>
                                        </div>
                                        <div className="absolute bottom-3 left-3">
                                            <span className="px-3 py-1 rounded-full bg-purple-500/90 backdrop-blur-sm text-xs font-bold text-white">
                                                {course.level}
                                            </span>
                                        </div>
                                    </div>
                                </Link>

                                {/* Course Info */}
                                <div className="p-5">
                                    <span className="text-xs font-bold uppercase tracking-wider text-purple-400 mb-2 block">
                                        {course.category}
                                    </span>
                                    <Link href={`/user/courses/${course.product_id}`}>
                                        <h3 className="font-bold text-white group-hover:text-purple-400 transition-colors line-clamp-2 mb-3 text-lg">
                                            {course.name}
                                        </h3>
                                    </Link>
                                    <p className="text-sm text-purple-300 mb-4">{course.instructor_name}</p>

                                    {/* Stats */}
                                    <div className="flex items-center gap-4 mb-4 text-sm text-purple-300">
                                        <div className="flex items-center gap-1">
                                            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                                            <span className="font-bold text-white">{course.rating}</span>
                                            <span className="text-xs">({course.review_count})</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Users className="w-4 h-4" />
                                            <span>{course.student_count.toLocaleString()}</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Clock className="w-4 h-4" />
                                            <span>{course.duration_hours}h</span>
                                        </div>
                                    </div>

                                    {/* Price and CTA */}
                                    <div className="flex items-center justify-between pt-4 border-t border-purple-500/20">
                                        <div>
                                            {course.mrp > course.base_price && (
                                                <span className="text-sm text-purple-400 line-through block">
                                                    ₹{course.mrp.toFixed(0)}
                                                </span>
                                            )}
                                            <span className="text-2xl font-bold text-white">
                                                ₹{course.base_price.toFixed(0)}
                                            </span>
                                        </div>
                                        <button
                                            onClick={() => addToCart(course.product_id)}
                                            className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-semibold transition-all flex items-center gap-2"
                                        >
                                            <ShoppingCart className="w-4 h-4" />
                                            Add
                                        </button>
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
