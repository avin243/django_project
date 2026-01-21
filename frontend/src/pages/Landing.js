import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin, Users, BarChart3, Award } from 'lucide-react';
import { motion } from 'framer-motion';
import { isAuthenticated } from '../lib/auth';

const Landing = () => {
  const navigate = useNavigate();
  const authenticated = isAuthenticated();

  const handleGetStarted = () => {
    if (authenticated) {
      navigate('/report');
    } else {
      navigate('/register');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.4\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'
          }}></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-6 py-24 lg:py-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-4xl mx-auto"
          >
            <h1 className="font-['Work_Sans'] font-bold text-4xl md:text-6xl tracking-tight mb-6" data-testid="hero-heading">
              Empowering Citizens,<br />Fixing Communities
            </h1>
            <p className="text-lg md:text-xl text-slate-300 mb-8 leading-relaxed" data-testid="hero-subheading">
              Report civic issues like potholes, broken streetlights, and garbage accumulation. 
              Track progress, earn rewards, and make your community safer and cleaner.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={handleGetStarted}
                className="flex items-center justify-center gap-2 px-8 h-12 bg-orange-500 text-white hover:bg-orange-600 rounded-md font-medium transition-all active:scale-95 shadow-lg"
                data-testid="hero-cta-button"
              >
                Get Started
                <ArrowRight className="w-5 h-5" />
              </button>
              <Link
                to="/issues"
                className="flex items-center justify-center gap-2 px-8 h-12 bg-white/10 backdrop-blur text-white border border-white/20 hover:bg-white/20 rounded-md font-medium transition-all"
                data-testid="hero-view-issues-button"
              >
                View Issues
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { icon: MapPin, label: 'Issues Reported', value: '1000+', color: 'text-orange-500' },
              { icon: Users, label: 'Active Citizens', value: '500+', color: 'text-blue-500' },
              { icon: BarChart3, label: 'Issues Resolved', value: '750+', color: 'text-emerald-500' },
              { icon: Award, label: 'Points Awarded', value: '15K+', color: 'text-amber-500' },
            ].map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
                data-testid={`stat-${idx}`}
              >
                <stat.icon className={`w-10 h-10 mx-auto mb-3 ${stat.color}`} />
                <p className="text-3xl font-bold text-slate-900 font-['Work_Sans']">{stat.value}</p>
                <p className="text-sm text-slate-600 mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-['Work_Sans'] font-semibold text-3xl md:text-4xl text-slate-900 mb-4">
              How RoadRakshaka Works
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              Simple, transparent, and effective way to report and track civic issues in your community.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Report Issues',
                description: 'Upload a photo, tag location using GPS, and describe the civic issue you encounter.',
                icon: '📸',
              },
              {
                step: '02',
                title: 'Track Progress',
                description: 'Monitor the status of your reported issues through your personal dashboard.',
                icon: '📊',
              },
              {
                step: '03',
                title: 'Earn Rewards',
                description: 'Get points for every issue you report and climb up the community leaderboard.',
                icon: '🏆',
              },
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.15 }}
                viewport={{ once: true }}
                className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm hover:shadow-md transition-shadow"
                data-testid={`feature-${idx}`}
              >
                <div className="text-5xl mb-4">{feature.icon}</div>
                <div className="text-xs font-bold text-orange-500 mb-2">STEP {feature.step}</div>
                <h3 className="font-['Work_Sans'] font-semibold text-xl text-slate-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-slate-600 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-slate-900 text-white">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="font-['Work_Sans'] font-bold text-3xl md:text-4xl mb-6">
            Ready to Make a Difference?
          </h2>
          <p className="text-slate-300 mb-8 text-lg">
            Join thousands of citizens who are actively improving their communities.
          </p>
          <button
            onClick={handleGetStarted}
            className="px-8 h-12 bg-orange-500 text-white hover:bg-orange-600 rounded-md font-medium transition-all active:scale-95 shadow-lg"
            data-testid="cta-button"
          >
            Start Reporting Today
          </button>
        </div>
      </section>
    </div>
  );
};

export default Landing;
