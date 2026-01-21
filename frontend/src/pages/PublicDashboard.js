import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Filter, Loader2 } from 'lucide-react';
import IssueCard from '../components/IssueCard';
import MapComponent from '../components/MapComponent';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const categories = [
  { value: '', label: 'All Categories' },
  { value: 'pothole', label: 'Pothole' },
  { value: 'streetlight', label: 'Streetlight' },
  { value: 'garbage', label: 'Garbage' },
  { value: 'speed_breaker', label: 'Speed Breaker' },
  { value: 'dustbin', label: 'Dustbin' },
];

const statuses = [
  { value: '', label: 'All Status' },
  { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
];

const PublicDashboard = () => {
  const navigate = useNavigate();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: '',
    status: '',
  });
  const [viewMode, setViewMode] = useState('grid'); // grid or map

  useEffect(() => {
    fetchIssues();
  }, [filters]);

  const fetchIssues = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.category) params.append('category', filters.category);
      if (filters.status) params.append('status', filters.status);

      const response = await axios.get(`${BACKEND_URL}/api/issues?${params.toString()}`);
      setIssues(response.data);
    } catch (error) {
      toast.error('Failed to fetch issues');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const mapMarkers = issues.map((issue) => ({
    lat: issue.latitude,
    lng: issue.longitude,
    popup: `<strong>${issue.title}</strong><br/>${issue.category}`,
  }));

  const mapCenter =
    issues.length > 0 ? [issues[0].latitude, issues[0].longitude] : [28.6139, 77.209];

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="font-['Work_Sans'] font-bold text-3xl md:text-4xl text-slate-900 mb-2" data-testid="public-dashboard-heading">
            Public Issues Dashboard
          </h1>
          <p className="text-slate-600">Browse and track all reported civic issues in your community</p>
        </motion.div>

        {/* Filters */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 mb-8 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <Filter className="w-5 h-5 text-slate-600" />
            <h2 className="font-semibold text-lg text-slate-900">Filters</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-slate-900 mb-2">
                Category
              </label>
              <select
                id="category"
                name="category"
                value={filters.category}
                onChange={handleFilterChange}
                className="w-full h-10 px-4 border border-slate-200 rounded-md focus:ring-2 focus:ring-slate-900 bg-white"
                data-testid="filter-category"
              >
                {categories.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-slate-900 mb-2">
                Status
              </label>
              <select
                id="status"
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
                className="w-full h-10 px-4 border border-slate-200 rounded-md focus:ring-2 focus:ring-slate-900 bg-white"
                data-testid="filter-status"
              >
                {statuses.map((stat) => (
                  <option key={stat.value} value={stat.value}>
                    {stat.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-900 mb-2">View Mode</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`flex-1 h-10 rounded-md font-medium transition-all ${
                    viewMode === 'grid'
                      ? 'bg-slate-900 text-white'
                      : 'bg-white border border-slate-200 text-slate-900 hover:bg-slate-50'
                  }`}
                  data-testid="view-mode-grid"
                >
                  Grid
                </button>
                <button
                  onClick={() => setViewMode('map')}
                  className={`flex-1 h-10 rounded-md font-medium transition-all ${
                    viewMode === 'map'
                      ? 'bg-slate-900 text-white'
                      : 'bg-white border border-slate-200 text-slate-900 hover:bg-slate-50'
                  }`}
                  data-testid="view-mode-map"
                >
                  Map
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-slate-600" />
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="issues-grid">
            {issues.length > 0 ? (
              issues.map((issue) => (
                <IssueCard
                  key={issue.id}
                  issue={issue}
                  onClick={() => navigate(`/issues/${issue.id}`)}
                />
              ))
            ) : (
              <div className="col-span-full text-center py-20">
                <p className="text-slate-600">No issues found</p>
              </div>
            )}
          </div>
        ) : (
          <div data-testid="issues-map">
            <MapComponent center={mapCenter} markers={mapMarkers} height="600px" zoom={12} />
          </div>
        )}
      </div>
    </div>
  );
};

export default PublicDashboard;
