'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    User,
    Mail,
    Phone,
    MapPin,
    Briefcase,
    Camera,
    Save,
    Loader2,
    Award
} from 'lucide-react';

interface UserProfile {
    user_id: number;
    full_name: string;
    email: string;
    phone: string;
    bio: string;
    avatar_url: string;
    is_verified: boolean;
    created_at: string;
}

interface UserStats {
    total_enrollments: number;
    completed_courses: number;
    in_progress_courses: number;
    total_lessons_completed: number;
    learning_hours: number;
    total_spent: number;
}

export default function ProfilePage() {
    const router = useRouter();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [stats, setStats] = useState<UserStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        full_name: '',
        phone: '',
        bio: '',
        avatar_url: ''
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/login');
            return;
        }

        try {
            const [profileRes, statsRes] = await Promise.all([
                fetch('http://localhost:8000/api/v1/profile', {
                    headers: { 'Authorization': `Bearer ${token}` }
                }),
                fetch('http://localhost:8000/api/v1/profile/stats', {
                    headers: { 'Authorization': `Bearer ${token}` }
                })
            ]);

            if (profileRes.ok && statsRes.ok) {
                const profileData = await profileRes.json();
                const statsData = await statsRes.json();

                setProfile(profileData);
                setStats(statsData);
                setFormData({
                    full_name: profileData.full_name || '',
                    phone: profileData.phone || '',
                    bio: profileData.bio || '',
                    avatar_url: profileData.avatar_url || ''
                });
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        const token = localStorage.getItem('token');

        try {
            const response = await fetch('http://localhost:8000/api/v1/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                alert('Profile updated successfully!');
                fetchProfile(); // Refresh
            } else {
                alert('Failed to update profile');
            }
        } catch (error) {
            console.error('Error updating profile:', error);
            alert('Error updating profile');
        } finally {
            setSaving(false);
        }
    };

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
            <div className="bg-slate-900/50 backdrop-blur-sm border-b border-purple-500/20">
                <div className="max-w-7xl mx-auto px-6 py-8">
                    <h1 className="text-3xl font-bold text-white">My Profile</h1>
                    <p className="text-purple-300 mt-2">Manage your account and view your learning stats</p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Stats & Avatar */}
                    <div className="space-y-8">
                        {/* Profile Card */}
                        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-purple-500/20 p-8 text-center relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-purple-600 to-pink-600 opacity-20"></div>

                            <div className="relative z-10">
                                <div className="w-32 h-32 rounded-full border-4 border-slate-800 mx-auto mb-4 bg-slate-700 overflow-hidden relative group">
                                    {formData.avatar_url ? (
                                        <img src={formData.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-purple-500/20 text-purple-300 text-4xl font-bold">
                                            {profile?.full_name?.charAt(0) || 'U'}
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                                        <Camera className="w-8 h-8 text-white" />
                                    </div>
                                </div>

                                <h2 className="text-2xl font-bold text-white mb-1">{profile?.full_name}</h2>
                                <p className="text-purple-300 text-sm mb-4">{profile?.email}</p>

                                {profile?.is_verified && (
                                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-semibold">
                                        <Award className="w-3 h-3" />
                                        Verified Student
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Learning Stats */}
                        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-purple-500/20 p-6">
                            <h3 className="text-lg font-bold text-white mb-6">Learning Activity</h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900/50 border border-purple-500/10">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                                            <Briefcase className="w-5 h-5" />
                                        </div>
                                        <span className="text-purple-200">Enrolled Courses</span>
                                    </div>
                                    <span className="text-xl font-bold text-white">{stats?.total_enrollments}</span>
                                </div>
                                <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900/50 border border-purple-500/10">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 rounded-lg bg-green-500/20 text-green-400">
                                            <Award className="w-5 h-5" />
                                        </div>
                                        <span className="text-purple-200">Completed</span>
                                    </div>
                                    <span className="text-xl font-bold text-white">{stats?.completed_courses}</span>
                                </div>
                                <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900/50 border border-purple-500/10">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 rounded-lg bg-yellow-500/20 text-yellow-400">
                                            <Award className="w-5 h-5" />
                                        </div>
                                        <span className="text-purple-200">Learning Hours</span>
                                    </div>
                                    <span className="text-xl font-bold text-white">{Math.round(stats?.learning_hours || 0)}h</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Edit Profile Form */}
                    <div className="lg:col-span-2">
                        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-purple-500/20 p-8 h-full">
                            <h2 className="text-2xl font-bold text-white mb-8">Edit Profile</h2>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-purple-200">Full Name</label>
                                        <div className="relative">
                                            <User className="absolute left-4 top-3.5 w-5 h-5 text-gray-500" />
                                            <input
                                                type="text"
                                                name="full_name"
                                                value={formData.full_name}
                                                onChange={handleChange}
                                                className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-900/50 border border-gray-700 focus:border-purple-500/50 focus:outline-none transition-colors text-white"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-purple-200">Phone Number</label>
                                        <div className="relative">
                                            <Phone className="absolute left-4 top-3.5 w-5 h-5 text-gray-500" />
                                            <input
                                                type="tel"
                                                name="phone"
                                                value={formData.phone}
                                                onChange={handleChange}
                                                className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-900/50 border border-gray-700 focus:border-purple-500/50 focus:outline-none transition-colors text-white"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2 md:col-span-2">
                                        <label className="text-sm font-medium text-purple-200">Email Address (Read-only)</label>
                                        <div className="relative">
                                            <Mail className="absolute left-4 top-3.5 w-5 h-5 text-gray-500" />
                                            <input
                                                type="email"
                                                value={profile?.email}
                                                disabled
                                                className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-900/30 border border-gray-800 text-gray-400 cursor-not-allowed"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2 md:col-span-2">
                                        <label className="text-sm font-medium text-purple-200">Bio</label>
                                        <textarea
                                            name="bio"
                                            value={formData.bio}
                                            onChange={handleChange}
                                            rows={4}
                                            className="w-full p-4 rounded-xl bg-slate-900/50 border border-gray-700 focus:border-purple-500/50 focus:outline-none transition-colors text-white resize-none"
                                            placeholder="Tell us about yourself..."
                                        />
                                    </div>

                                    <div className="space-y-2 md:col-span-2">
                                        <label className="text-sm font-medium text-purple-200">Avatar URL</label>
                                        <input
                                            type="text"
                                            name="avatar_url"
                                            value={formData.avatar_url}
                                            onChange={handleChange}
                                            className="w-full p-4 rounded-xl bg-slate-900/50 border border-gray-700 focus:border-purple-500/50 focus:outline-none transition-colors text-white"
                                            placeholder="https://example.com/my-photo.jpg"
                                        />
                                    </div>
                                </div>

                                <div className="pt-6 border-t border-purple-500/20 flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="px-8 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold hover:shadow-lg hover:shadow-purple-500/30 transition-all flex items-center gap-2 disabled:opacity-50"
                                    >
                                        {saving ? (
                                            <>
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                <Save className="w-5 h-5" />
                                                Save Changes
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
