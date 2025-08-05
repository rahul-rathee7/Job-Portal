import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { applicationAPI } from '../utils/api.js';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card.jsx';
import { Button } from './ui/button.jsx';
import { Badge } from './ui/badge.jsx';
import { 
    Clock, 
    CheckCircle, 
    XCircle, 
    Eye,
    Calendar,
    Building2,
    MapPin,
    DollarSign,
    Briefcase
} from 'lucide-react';
import { APPLICATION_STATUS } from '../utils/constant.js';

const ApplicationTracking = () => {
    const { user } = useSelector(store => store.auth);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('');
    const [stats, setStats] = useState({
        total: 0,
        pending: 0,
        accepted: 0,
        rejected: 0
    });

    useEffect(() => {
        fetchApplications();
        fetchStats();
    }, [selectedStatus]);

    const fetchApplications = async () => {
        try {
            setLoading(true);
            const params = selectedStatus ? { status: selectedStatus } : {};
            const response = await applicationAPI.getUserApplications(params);
            setApplications(response.applications);
            setError('');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const response = await applicationAPI.getApplicationStats();
            setStats(response.stats);
        } catch (err) {
            console.error('Error fetching stats:', err);
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case APPLICATION_STATUS.PENDING:
                return <Clock className="h-4 w-4" />;
            case APPLICATION_STATUS.ACCEPTED:
                return <CheckCircle className="h-4 w-4" />;
            case APPLICATION_STATUS.REJECTED:
                return <XCircle className="h-4 w-4" />;
            default:
                return <Clock className="h-4 w-4" />;
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case APPLICATION_STATUS.PENDING:
                return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case APPLICATION_STATUS.ACCEPTED:
                return 'bg-green-100 text-green-800 border-green-200';
            case APPLICATION_STATUS.REJECTED:
                return 'bg-red-100 text-red-800 border-red-200';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const formatSalary = (salary) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(salary);
    };

    if (loading) {
        return (
            <div className="space-y-4">
                <div className="animate-pulse">
                    <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
                    <div className="space-y-3">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="h-32 bg-gray-200 rounded"></div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Application Tracking</h1>
                <p className="text-gray-600">Monitor your job applications and their status</p>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Total Applications</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.totalApplications || 0}</p>
                            </div>
                            <div className="p-2 bg-blue-100 rounded-full">
                                <Briefcase className="h-6 w-6 text-blue-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Pending</p>
                                <p className="text-2xl font-bold text-yellow-600">{stats.pendingApplications || 0}</p>
                            </div>
                            <div className="p-2 bg-yellow-100 rounded-full">
                                <Clock className="h-6 w-6 text-yellow-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Accepted</p>
                                <p className="text-2xl font-bold text-green-600">{stats.acceptedApplications || 0}</p>
                            </div>
                            <div className="p-2 bg-green-100 rounded-full">
                                <CheckCircle className="h-6 w-6 text-green-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Rejected</p>
                                <p className="text-2xl font-bold text-red-600">{stats.rejectedApplications || 0}</p>
                            </div>
                            <div className="p-2 bg-red-100 rounded-full">
                                <XCircle className="h-6 w-6 text-red-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filter */}
            <Card>
                <CardContent className="p-4">
                    <div className="flex flex-wrap gap-2">
                        <Button
                            variant={selectedStatus === '' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setSelectedStatus('')}
                        >
                            All ({stats.totalApplications || 0})
                        </Button>
                        <Button
                            variant={selectedStatus === APPLICATION_STATUS.PENDING ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setSelectedStatus(APPLICATION_STATUS.PENDING)}
                        >
                            Pending ({stats.pendingApplications || 0})
                        </Button>
                        <Button
                            variant={selectedStatus === APPLICATION_STATUS.ACCEPTED ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setSelectedStatus(APPLICATION_STATUS.ACCEPTED)}
                        >
                            Accepted ({stats.acceptedApplications || 0})
                        </Button>
                        <Button
                            variant={selectedStatus === APPLICATION_STATUS.REJECTED ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setSelectedStatus(APPLICATION_STATUS.REJECTED)}
                        >
                            Rejected ({stats.rejectedApplications || 0})
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Applications List */}
            {error && (
                <Card className="border-red-200 bg-red-50">
                    <CardContent className="p-4">
                        <p className="text-red-700">{error}</p>
                    </CardContent>
                </Card>
            )}

            {applications.length === 0 ? (
                <Card>
                    <CardContent className="p-8 text-center">
                        <Briefcase className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                            {selectedStatus ? `No ${selectedStatus} applications` : 'No applications yet'}
                        </h3>
                        <p className="text-gray-600">
                            {selectedStatus 
                                ? `You don't have any ${selectedStatus} applications.`
                                : 'Start applying to jobs to track your applications here.'
                            }
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-4">
                    {applications.map((application) => (
                        <Card key={application._id} className="hover:shadow-md transition-shadow">
                            <CardContent className="p-6">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-3">
                                            <h3 className="text-lg font-semibold text-gray-900">
                                                {application.job?.title}
                                            </h3>
                                            <Badge 
                                                variant="outline" 
                                                className={`${getStatusColor(application.status)}`}
                                            >
                                                <div className="flex items-center gap-1">
                                                    {getStatusIcon(application.status)}
                                                    {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                                                </div>
                                            </Badge>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                            <div className="flex items-center gap-2">
                                                <Building2 className="h-4 w-4 text-gray-400" />
                                                <span className="text-sm text-gray-600">
                                                    {application.job?.company?.name}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <MapPin className="h-4 w-4 text-gray-400" />
                                                <span className="text-sm text-gray-600">
                                                    {application.job?.location}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <DollarSign className="h-4 w-4 text-gray-400" />
                                                <span className="text-sm text-gray-600">
                                                    {formatSalary(application.job?.salary)}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4 text-sm text-gray-500">
                                            <div className="flex items-center gap-1">
                                                <Calendar className="h-4 w-4" />
                                                Applied: {formatDate(application.createdAt)}
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Briefcase className="h-4 w-4" />
                                                {application.job?.jobType}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => window.open(`/description/${application.job?._id}`, '_blank')}
                                        >
                                            <Eye className="h-4 w-4 mr-1" />
                                            View Job
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ApplicationTracking; 