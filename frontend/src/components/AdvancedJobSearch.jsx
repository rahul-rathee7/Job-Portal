import React, { useState, useEffect } from 'react';
import { jobAPI } from '../utils/api.js';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card.jsx';
import { Button } from './ui/button.jsx';
import { Input } from './ui/input.jsx';
import { Label } from './ui/label.jsx';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select.jsx';
import { Badge } from './ui/badge.jsx';
import { 
    Search, 
    Filter, 
    MapPin, 
    DollarSign, 
    Briefcase,
    Calendar,
    X,
    SlidersHorizontal
} from 'lucide-react';
import { JOB_TYPES, EXPERIENCE_LEVELS } from '../utils/constant.js';

const AdvancedJobSearch = ({ onJobsFound, onLoading }) => {
    const [searchParams, setSearchParams] = useState({
        search: '',
        location: '',
        jobType: '',
        experienceLevel: '',
        minSalary: '',
        maxSalary: '',
        category: '',
        sortBy: 'createdAt',
        sortOrder: 'desc'
    });

    const [filters, setFilters] = useState({
        locations: [],
        categories: [],
        jobTypes: JOB_TYPES
    });

    const [showFilters, setShowFilters] = useState(false);
    const [loading, setLoading] = useState(false);

    // Fetch available filters
    useEffect(() => {
        fetchFilters();
    }, []);

    const fetchFilters = async () => {
        try {
            const response = await jobAPI.getAllJobs({ limit: 1 });
            if (response.filters) {
                setFilters(prev => ({
                    ...prev,
                    locations: response.filters.locations || [],
                    categories: response.filters.categories || []
                }));
            }
        } catch (error) {
            console.error('Error fetching filters:', error);
        }
    };

    const handleSearch = async () => {
        try {
            setLoading(true);
            onLoading?.(true);
            
            const params = { ...searchParams };
            
            // Remove empty values
            Object.keys(params).forEach(key => {
                if (!params[key]) delete params[key];
            });

            const response = await jobAPI.getAllJobs(params);
            
            onJobsFound?.(response.jobs, response.pagination);
        } catch (error) {
            console.error('Search error:', error);
        } finally {
            setLoading(false);
            onLoading?.(false);
        }
    };

    const handleInputChange = (field, value) => {
        setSearchParams(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const clearFilters = () => {
        setSearchParams({
            search: '',
            location: '',
            jobType: '',
            experienceLevel: '',
            minSalary: '',
            maxSalary: '',
            category: '',
            sortBy: 'createdAt',
            sortOrder: 'desc'
        });
    };

    const hasActiveFilters = () => {
        return Object.values(searchParams).some(value => 
            value && value !== 'createdAt' && value !== 'desc'
        );
    };

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Search className="h-5 w-5" />
                    Advanced Job Search
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Search Bar */}
                <div className="flex gap-2">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                        <Input
                            placeholder="Search jobs, skills, or companies..."
                            value={searchParams.search}
                            onChange={(e) => handleInputChange('search', e.target.value)}
                            className="pl-10"
                        />
                    </div>
                    <Button 
                        onClick={() => setShowFilters(!showFilters)}
                        variant="outline"
                        size="icon"
                    >
                        <SlidersHorizontal className="h-4 w-4" />
                    </Button>
                    <Button onClick={handleSearch} disabled={loading}>
                        {loading ? 'Searching...' : 'Search'}
                    </Button>
                </div>

                {/* Active Filters */}
                {hasActiveFilters() && (
                    <div className="flex flex-wrap gap-2 items-center">
                        <span className="text-sm text-gray-600">Active filters:</span>
                        {searchParams.location && (
                            <Badge variant="secondary" className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {searchParams.location}
                                <X 
                                    className="h-3 w-3 cursor-pointer" 
                                    onClick={() => handleInputChange('location', '')}
                                />
                            </Badge>
                        )}
                        {searchParams.jobType && (
                            <Badge variant="secondary" className="flex items-center gap-1">
                                <Briefcase className="h-3 w-3" />
                                {searchParams.jobType}
                                <X 
                                    className="h-3 w-3 cursor-pointer" 
                                    onClick={() => handleInputChange('jobType', '')}
                                />
                            </Badge>
                        )}
                        {searchParams.category && (
                            <Badge variant="secondary" className="flex items-center gap-1">
                                {searchParams.category}
                                <X 
                                    className="h-3 w-3 cursor-pointer" 
                                    onClick={() => handleInputChange('category', '')}
                                />
                            </Badge>
                        )}
                        <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={clearFilters}
                            className="text-red-600 hover:text-red-700"
                        >
                            Clear all
                        </Button>
                    </div>
                )}

                {/* Advanced Filters */}
                {showFilters && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4 border rounded-lg bg-gray-50">
                        {/* Location */}
                        <div className="space-y-2">
                            <Label htmlFor="location">Location</Label>
                            <Select 
                                value={searchParams.location} 
                                onValueChange={(value) => handleInputChange('location', value)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select location" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="">All locations</SelectItem>
                                    {filters.locations.map((location, index) => (
                                        <SelectItem key={index} value={location}>
                                            {location}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Job Type */}
                        <div className="space-y-2">
                            <Label htmlFor="jobType">Job Type</Label>
                            <Select 
                                value={searchParams.jobType} 
                                onValueChange={(value) => handleInputChange('jobType', value)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select job type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="">All types</SelectItem>
                                    {filters.jobTypes.map((type) => (
                                        <SelectItem key={type.value} value={type.value}>
                                            {type.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Experience Level */}
                        <div className="space-y-2">
                            <Label htmlFor="experienceLevel">Experience Level</Label>
                            <Select 
                                value={searchParams.experienceLevel} 
                                onValueChange={(value) => handleInputChange('experienceLevel', value)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select experience" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="">All levels</SelectItem>
                                    {EXPERIENCE_LEVELS.map((level) => (
                                        <SelectItem key={level.value} value={level.value.toString()}>
                                            {level.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Category */}
                        <div className="space-y-2">
                            <Label htmlFor="category">Category</Label>
                            <Select 
                                value={searchParams.category} 
                                onValueChange={(value) => handleInputChange('category', value)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="">All categories</SelectItem>
                                    {filters.categories.map((category, index) => (
                                        <SelectItem key={index} value={category}>
                                            {category}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Salary Range */}
                        <div className="space-y-2">
                            <Label htmlFor="minSalary">Min Salary</Label>
                            <Input
                                type="number"
                                placeholder="Min salary"
                                value={searchParams.minSalary}
                                onChange={(e) => handleInputChange('minSalary', e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="maxSalary">Max Salary</Label>
                            <Input
                                type="number"
                                placeholder="Max salary"
                                value={searchParams.maxSalary}
                                onChange={(e) => handleInputChange('maxSalary', e.target.value)}
                            />
                        </div>

                        {/* Sort Options */}
                        <div className="space-y-2">
                            <Label htmlFor="sortBy">Sort By</Label>
                            <Select 
                                value={searchParams.sortBy} 
                                onValueChange={(value) => handleInputChange('sortBy', value)}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="createdAt">Date Posted</SelectItem>
                                    <SelectItem value="salary">Salary</SelectItem>
                                    <SelectItem value="title">Job Title</SelectItem>
                                    <SelectItem value="location">Location</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="sortOrder">Sort Order</Label>
                            <Select 
                                value={searchParams.sortOrder} 
                                onValueChange={(value) => handleInputChange('sortOrder', value)}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="desc">Newest First</SelectItem>
                                    <SelectItem value="asc">Oldest First</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

export default AdvancedJobSearch; 