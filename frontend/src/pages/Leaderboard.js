import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Trophy, Award, Users, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${BACKEND_URL}/api/users/leaderboard`);
      setLeaderboard(response.data);
    } catch (error) {
      toast.error('Failed to fetch leaderboard');
    } finally {
      setLoading(false);
    }
  };

  const getMedalColor = (rank) => {
    if (rank === 0) return 'text-yellow-500';
    if (rank === 1) return 'text-slate-400';
    if (rank === 2) return 'text-amber-600';
    return 'text-slate-600';
  };

  const getMedalBg = (rank) => {
    if (rank === 0) return 'bg-yellow-50';
    if (rank === 1) return 'bg-slate-50';
    if (rank === 2) return 'bg-amber-50';
    return 'bg-white';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-slate-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-6">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <Trophy className="w-10 h-10 text-orange-500" />
            <h1 className="font-['Work_Sans'] font-bold text-3xl md:text-4xl text-slate-900" data-testid="leaderboard-heading">
              Community Leaderboard
            </h1>
          </div>
          <p className="text-slate-600">Top contributors making a difference in our community</p>
        </motion.div>

        {/* Top 3 Podium */}
        {leaderboard.length >= 3 && (
          <div className="grid grid-cols-3 gap-4 mb-12">
            {/* Second Place */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="order-1 pt-12"
            >
              <div className={`${getMedalBg(1)} border border-slate-200 rounded-xl p-6 text-center shadow-sm`}>
                <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center text-3xl mx-auto mb-3">
                  🥈
                </div>
                <p className="font-semibold text-lg text-slate-900 mb-1" data-testid="podium-name-2">
                  {leaderboard[1].name}
                </p>
                <p className="text-2xl font-bold text-slate-900 font-['Work_Sans']" data-testid="podium-points-2">
                  {leaderboard[1].points}
                </p>
                <p className="text-xs text-slate-500">points</p>
                <p className="text-sm text-slate-600 mt-2">{leaderboard[1].issues_count} issues</p>
              </div>
            </motion.div>

            {/* First Place */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="order-2"
            >
              <div className={`${getMedalBg(0)} border-2 border-orange-500 rounded-xl p-6 text-center shadow-lg`}>
                <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center text-4xl mx-auto mb-3">
                  🏆
                </div>
                <p className="font-semibold text-xl text-slate-900 mb-1" data-testid="podium-name-1">
                  {leaderboard[0].name}
                </p>
                <p className="text-3xl font-bold text-orange-500 font-['Work_Sans']" data-testid="podium-points-1">
                  {leaderboard[0].points}
                </p>
                <p className="text-xs text-slate-500">points</p>
                <p className="text-sm text-slate-600 mt-2">{leaderboard[0].issues_count} issues</p>
              </div>
            </motion.div>

            {/* Third Place */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="order-3 pt-16"
            >
              <div className={`${getMedalBg(2)} border border-slate-200 rounded-xl p-6 text-center shadow-sm`}>
                <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center text-3xl mx-auto mb-3">
                  🥉
                </div>
                <p className="font-semibold text-lg text-slate-900 mb-1" data-testid="podium-name-3">
                  {leaderboard[2].name}
                </p>
                <p className="text-2xl font-bold text-slate-900 font-['Work_Sans']" data-testid="podium-points-3">
                  {leaderboard[2].points}
                </p>
                <p className="text-xs text-slate-500">points</p>
                <p className="text-sm text-slate-600 mt-2">{leaderboard[2].issues_count} issues</p>
              </div>
            </motion.div>
          </div>
        )}

        {/* Full Leaderboard */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-200 bg-slate-50">
            <h2 className="font-['Work_Sans'] font-semibold text-xl text-slate-900">All Contributors</h2>
          </div>
          <div className="divide-y divide-slate-100" data-testid="leaderboard-list">
            {leaderboard.map((user, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="p-4 hover:bg-slate-50 transition-colors"
                data-testid={`leaderboard-row-${idx}`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-full ${getMedalBg(idx)} flex items-center justify-center font-bold ${getMedalColor(idx)}`}
                  >
                    {idx < 3 ? (idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉') : idx + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-slate-900" data-testid={`leaderboard-name-${idx}`}>{user.name}</p>
                    <p className="text-sm text-slate-500">{user.email}</p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-2 text-orange-500 font-bold">
                      <Award className="w-5 h-5" />
                      <span data-testid={`leaderboard-points-${idx}`}>{user.points}</span>
                    </div>
                    <p className="text-sm text-slate-500">{user.issues_count} issues</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {leaderboard.length === 0 && (
          <div className="text-center py-20">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600">No contributors yet</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;
