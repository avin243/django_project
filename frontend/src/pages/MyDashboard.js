import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle, Clock, Award, Plus } from 'lucide-react';
import IssueCard from '../components/IssueCard';
import { getAuthHeaders } from '../lib/auth';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const MyDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, issuesRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/users/me/stats`, {
          headers: getAuthHeaders(),
        }),
        axios.get(`${BACKEND_URL}/api/issues/my`, {
          headers: getAuthHeaders(),
        }),
      ]);
      setStats(statsRes.data);
      setIssues(issuesRes.data);
    } catch (error) {
      toast.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const statCards = stats
    ? [
        {
          icon: AlertTriangle,
          label: 'Total Issues',
          value: stats.total_issues,
          color: 'text-blue-500',
          bg: 'bg-blue-50',
        },
        {
          icon: Clock,
          label: 'Pending',
          value: stats.pending_issues,
          color: 'text-amber-500',
          bg: 'bg-amber-50',
        },
        {
          icon: CheckCircle,
          label: 'Resolved',
          value: stats.resolved_issues,
          color: 'text-emerald-500',
          bg: 'bg-emerald-50',
        },
        {
          icon: Award,
          label: 'Total Points',
          value: stats.total_points,
          color: 'text-orange-500',
          bg: 'bg-orange-50',
        },
      ]
    : [];

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-slate-900 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex items-center justify-between"
        >
          <div>
            <h1 className="font-['Work_Sans'] font-bold text-3xl md:text-4xl text-slate-900 mb-2" data-testid="my-dashboard-heading">
              My Dashboard
            </h1>
            <p className="text-slate-600">Track your reported issues and earned points</p>
          </div>
          <button
            onClick={() => navigate('/report')}
            className="flex items-center gap-2 px-6 h-11 bg-orange-500 text-white hover:bg-orange-600 rounded-md font-medium transition-all active:scale-95 shadow-sm"
            data-testid="report-new-issue-button"
          >
            <Plus className="w-5 h-5" />
            Report Issue
          </button>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
              data-testid={`stat-card-${idx}`}
            >
              <div className={`w-12 h-12 ${stat.bg} rounded-lg flex items-center justify-center mb-4`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <p className="text-2xl font-bold text-slate-900 font-['Work_Sans'] mb-1">
                {stat.value}
              </p>
              <p className="text-sm text-slate-600">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Issues List */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h2 className="font-['Work_Sans'] font-semibold text-xl text-slate-900 mb-6">
            Your Reported Issues
          </h2>
          {issues.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="my-issues-list">
              {issues.map((issue) => (
                <IssueCard
                  key={issue.id}
                  issue={issue}
                  onClick={() => navigate(`/issues/${issue.id}`)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <AlertTriangle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-600 mb-4">You haven't reported any issues yet</p>
              <button
                onClick={() => navigate('/report')}
                className="px-6 h-10 bg-slate-900 text-white hover:bg-slate-800 rounded-md font-medium transition-all"
                data-testid="report-first-issue-button"
              >
                Report Your First Issue
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyDashboard;
