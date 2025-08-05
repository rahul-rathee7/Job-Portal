import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../../utils/api.js';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card.jsx';
import { Button } from '../ui/button.jsx';
import { Badge } from '../ui/badge.jsx';
import { 
    Users, 
    Building2, 
    Briefcase, 
    FileText, 
    TrendingUp, 
    AlertCircle,
    CheckCircle,
    Clock,
    Eye,
    Settings,
    UserCheck,
    UserX
} from 'lucide-react';

const AdminDashboard = () => {
    const { user } = useSelector(store => store.auth);
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Check if user is admin
        if (!user || user.role !== 'admin') {
            navigate('/');
            return;
        }

        fetchDashboardStats();
    }, [user, navigate]);

    const fetchDashboardStats = async () => {
        try {
            setLoading(true);
            const response = await adminAPI.getDashboardStats();
            setStats(response.stats);
            setError(null);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 p-6">
                <div className="max-w-7xl mx-auto">
                    <div className="animate-pulse">
                        <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {[...Array(4)].map((_, i) => (
                                <div key={i} className="h-32 bg-gray-200 rounded"></div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 p-6">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center">
                        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                        <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Dashboard</h2>
                        <p className="text-gray-600 mb-4">{error}</p>
                        <Button onClick={fetchDashboardStats}>Try Again</Button>
                    </div>
                </div>
            </div>
        );
    }

    const statCards = [
        {
            title: 'Total Users',
            value: stats?.totalUsers || 0,
            icon: Users,
            color: 'bg-blue-500',
            description: 'Registered users'
        },
        {
            title: 'Students',
            value: stats?.totalStudents || 0,
            icon: UserCheck,
            color: 'bg-green-500',
            description: 'Student accounts'
        },
        {
            title: 'Recruiters',
            value: stats?.totalRecruiters || 0,
            icon: Building2,
            color: 'bg-purple-500',
            description: 'Recruiter accounts'
        },
        {
            title: 'Companies',
            value: stats?.totalCompanies || 0,
            icon: Building2,
            color: 'bg-orange-500',
            description: 'Registered companies'
        },
        {
            title: 'Total Jobs',
            value: stats?.totalJobs || 0,
            icon: Briefcase,
            color: 'bg-indigo-500',
            description: 'Posted jobs'
        },
        {
            title: 'Active Jobs',
            value: stats?.activeJobs || 0,
            icon: CheckCircle,
            color: 'bg-green-500',
            description: 'Currently active'
        },
        {
            title: 'Applications',
            value: stats?.totalApplications || 0,
            icon: FileText,
            color: 'bg-yellow-500',
            description: 'Total applications'
        },
        {
            title: 'Pending Applications',
            value: stats?.pendingApplications || 0,
            icon: Clock,
            color: 'bg-red-500',
            description: 'Awaiting review'
        }
    ];

    const quickActions = [
        {
            title: 'Manage Users',
            description: 'View and manage all users',
            icon: Users,
            action: () => navigate('/admin/users'),
            color: 'bg-blue-500 hover:bg-blue-600'
        },
        {
            title: 'Manage Companies',
            description: 'View and manage companies',
            icon: Building2,
            action: () => navigate('/admin/companies'),
            color: 'bg-purple-500 hover:bg-purple-600'
        },
        {
            title: 'Manage Jobs',
            description: 'View and manage job postings',
            icon: Briefcase,
            action: () => navigate('/admin/jobs'),
            color: 'bg-indigo-500 hover:bg-indigo-600'
        },
        {
            title: 'System Settings',
            description: 'Configure system settings',
            icon: Settings,
            action: () => navigate('/admin/settings'),
            color: 'bg-gray-500 hover:bg-gray-600'
        }
    ];

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
                    <p className="text-gray-600">Welcome back, {user?.fullname}</p>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {statCards.map((stat, index) => (
                        <Card key={index} className="hover:shadow-lg transition-shadow">
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                                        <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                                        <p className="text-xs text-gray-500 mt-1">{stat.description}</p>
                                    </div>
                                    <div className={`p-3 rounded-full ${stat.color} text-white`}>
                                        <stat.icon className="h-6 w-6" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Quick Actions */}
                <div className="mb-8">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {quickActions.map((action, index) => (
                            <Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={action.action}>
                                <CardContent className="p-6">
                                    <div className="flex items-center space-x-3">
                                        <div className={`p-2 rounded-full ${action.color} text-white`}>
                                            <action.icon className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900">{action.title}</h3>
                                            <p className="text-sm text-gray-600">{action.description}</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Recent Users */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <Users className="h-5 w-5" />
                                <span>Recent Users</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {stats?.recentUsers?.map((user, index) => (
                                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                        <div>
                                            <p className="font-medium text-gray-900">{user.fullname}</p>
                                            <p className="text-sm text-gray-600">{user.email}</p>
                                        </div>
                                        <Badge variant={user.role === 'student' ? 'default' : 'secondary'}>
                                            {user.role}
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Recent Jobs */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <Briefcase className="h-5 w-5" />
                                <span>Recent Jobs</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {stats?.recentJobs?.map((job, index) => (
                                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                        <div>
                                            <p className="font-medium text-gray-900">{job.title}</p>
                                            <p className="text-sm text-gray-600">{job.company?.name}</p>
                                        </div>
                                        <Button variant="outline" size="sm" onClick={() => navigate(`/admin/jobs/${job._id}`)}>
                                            <Eye className="h-4 w-4 mr-1" />
                                            View
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard; 