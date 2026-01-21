import React from 'react';
import { MapPin, Calendar, User } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';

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

const IssueCard = ({ issue, onClick }) => {
  return (
    <motion.div
      whileHover={{ y: -4, boxShadow: '0 8px 30px rgba(0,0,0,0.12)' }}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      className="bg-white border border-slate-200 rounded-xl overflow-hidden cursor-pointer shadow-sm hover:shadow-md transition-all"
      data-testid={`issue-card-${issue.id}`}
    >
      {issue.image_url && (
        <div className="relative h-48 overflow-hidden">
          <img
            src={`${BACKEND_URL}${issue.image_url}`}
            alt={issue.title}
            className="w-full h-full object-cover"
            data-testid="issue-card-image"
          />
          <div className="absolute top-3 left-3">
            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${statusColors[issue.status]}`} data-testid="issue-card-status">
              {issue.status.replace('_', ' ')}
            </span>
          </div>
          <div className="absolute top-3 right-3 text-3xl">
            {categoryIcons[issue.category] || '📍'}
          </div>
        </div>
      )}
      <div className="p-4">
        <h3 className="font-semibold text-lg text-slate-900 mb-2 line-clamp-2" data-testid="issue-card-title">
          {issue.title}
        </h3>
        {issue.description && (
          <p className="text-sm text-slate-600 mb-3 line-clamp-2" data-testid="issue-card-description">
            {issue.description}
          </p>
        )}
        <div className="flex flex-col gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            <span className="line-clamp-1" data-testid="issue-card-location">{issue.location_address || `${issue.latitude}, ${issue.longitude}`}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <User className="w-3 h-3" />
              <span data-testid="issue-card-user">{issue.user_name}</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              <span data-testid="issue-card-date">{format(new Date(issue.created_at), 'MMM dd, yyyy')}</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default IssueCard;
