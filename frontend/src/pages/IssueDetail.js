import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { MapPin, Calendar, User, ArrowLeft, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import MapComponent from '../components/MapComponent';
import { getAuthHeaders, getUser } from '../lib/auth';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const statusColors = {
  pending: 'text-amber-600 bg-amber-50 border-amber-200',
  in_progress: 'text-blue-600 bg-blue-50 border-blue-200',
  resolved: 'text-emerald-600 bg-emerald-50 border-emerald-200',
};

const categoryIcons = {
  pothole: '🕳️',
  streetlight: '💡',
  garbage: '🗑️',
  speed_breaker: '⚠️',
  dustbin: '🚮',
};

const IssueDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const user = getUser();

  useEffect(() => {
    fetchIssue();
  }, [id]);

  const fetchIssue = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${BACKEND_URL}/api/issues/${id}`);
      setIssue(response.data);
    } catch (error) {
      toast.error('Failed to fetch issue details');
      navigate('/issues');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (newStatus) => {
    setUpdating(true);
    try {
      await axios.patch(
        `${BACKEND_URL}/api/issues/${id}/status`,
        { status: newStatus },
        { headers: getAuthHeaders() }
      );
      toast.success('Issue status updated successfully!');
      fetchIssue();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-slate-600" />
      </div>
    );
  }

  if (!issue) return null;

  const isOwner = user && user.id === issue.user_id;

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-6">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-6 transition-colors"
          data-testid="back-button"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
        >
          {/* Image */}
          {issue.image_url && (
            <div className="relative h-96 overflow-hidden">
              <img
                src={`${BACKEND_URL}${issue.image_url}`}
                alt={issue.title}
                className="w-full h-full object-cover"
                data-testid="issue-detail-image"
              />
              <div className="absolute top-6 left-6">
                <span
                  className={`px-4 py-2 rounded-full text-sm font-medium border ${
                    statusColors[issue.status]
                  }`}
                  data-testid="issue-detail-status"
                >
                  {issue.status.replace('_', ' ')}
                </span>
              </div>
              <div className="absolute top-6 right-6 text-5xl">{categoryIcons[issue.category] || '📍'}</div>
            </div>
          )}

          {/* Content */}
          <div className="p-8">
            <h1 className="font-['Work_Sans'] font-bold text-3xl text-slate-900 mb-4" data-testid="issue-detail-title">
              {issue.title}
            </h1>

            {issue.description && (
              <p className="text-slate-600 leading-relaxed mb-6" data-testid="issue-detail-description">
                {issue.description}
              </p>
            )}

            {/* Meta Info */}
            <div className="flex flex-wrap gap-6 mb-6 pb-6 border-b border-slate-200">
              <div className="flex items-center gap-2 text-slate-600">
                <User className="w-5 h-5" />
                <span data-testid="issue-detail-user">Reported by {issue.user_name}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Calendar className="w-5 h-5" />
                <span data-testid="issue-detail-date">{format(new Date(issue.created_at), 'MMMM dd, yyyy')}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <MapPin className="w-5 h-5" />
                <span className="capitalize" data-testid="issue-detail-category">{issue.category.replace('_', ' ')}</span>
              </div>
            </div>

            {/* Location */}
            <div className="mb-6">
              <h2 className="font-semibold text-lg text-slate-900 mb-3">Location</h2>
              <MapComponent
                center={[issue.latitude, issue.longitude]}
                markers={[
                  {
                    lat: issue.latitude,
                    lng: issue.longitude,
                    popup: issue.title,
                  },
                ]}
                height="300px"
              />
              {issue.location_address && (
                <p className="text-sm text-slate-600 mt-3" data-testid="issue-detail-address">
                  {issue.location_address}
                </p>
              )}
            </div>

            {/* Status Update (Only for owner) */}
            {isOwner && (
              <div className="mt-6 pt-6 border-t border-slate-200">
                <h2 className="font-semibold text-lg text-slate-900 mb-3">Update Status</h2>
                <div className="flex gap-3">
                  {['pending', 'in_progress', 'resolved'].map((status) => (
                    <button
                      key={status}
                      onClick={() => updateStatus(status)}
                      disabled={updating || issue.status === status}
                      className={`flex-1 h-10 rounded-md font-medium transition-all ${
                        issue.status === status
                          ? 'bg-slate-900 text-white'
                          : 'bg-white border border-slate-200 text-slate-900 hover:bg-slate-50'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                      data-testid={`status-button-${status}`}
                    >
                      {status.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default IssueDetail;
