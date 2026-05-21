import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, UserCheck, Trophy, CheckCircle, TrendingUp, Calendar, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis } from 'recharts';
import AdminLayout from '../../components/layout/AdminLayout';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { eventAPI, scoreAPI } from '../../services/api';
import toast from 'react-hot-toast';

const StatCard = ({ icon: Icon, label, value, color, sub }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm"
  >
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-slate-500 font-medium">{label}</p>
        <p className="text-3xl font-black text-slate-900 mt-1">{value}</p>
        {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
      </div>
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={20} className="text-white" />
      </div>
    </div>
  </motion.div>
);

const Dashboard = () => {
  const [event, setEvent] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const evRes = await eventAPI.getActive();
        if (evRes.data.data) {
          setEvent(evRes.data.data);
          const anaRes = await scoreAPI.getAnalytics(evRes.data.data._id);
          setAnalytics(anaRes.data.data);
        }
      } catch (err) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const stats = event ? [
    { icon: Users, label: 'Total Teams', value: event.teamCount || 0, color: 'bg-primary-500', sub: 'Registered teams' },
    { icon: UserCheck, label: 'Total Judges', value: event.judgeCount || 0, color: 'bg-accent-500', sub: 'Parent judges' },
    { icon: CheckCircle, label: 'Submitted Votes', value: event.submittedCount || 0, color: 'bg-emerald-500', sub: `of ${event.judgeCount || 0} judges` },
    { icon: Trophy, label: 'Live Ranking', value: analytics?.leaderboard?.[0]?.teamName || '—', color: 'bg-amber-500', sub: '#1 team' },
  ] : [];

  const chartData = analytics?.leaderboard?.slice(0, 6).map((t) => ({
    name: t.teamName.split(' ')[0],
    score: parseFloat(t.avgScore.toFixed(1)),
  })) || [];

  return (
    <AdminLayout title="Dashboard" subtitle={event?.title || 'No active event'}>
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : !event ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
            <Calendar size={32} className="text-slate-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-700">No Active Event</h2>
          <p className="text-slate-400 mt-2 mb-6">Create an event and activate it to start</p>
          <Link to="/admin/events" className="btn-primary flex items-center gap-2">
            Create Event <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Active event banner */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="gradient-bg rounded-2xl p-5 text-white flex items-center justify-between"
          >
            <div>
              <p className="text-white/70 text-sm font-medium">Active Event</p>
              <h2 className="text-xl font-black mt-0.5">{event.title}</h2>
              <p className="text-white/60 text-sm mt-1">{new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse-slow" />
              <span className="text-white/80 text-sm font-medium">Live</span>
            </div>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                <StatCard {...s} />
              </motion.div>
            ))}
          </div>

          {/* Charts */}
          {chartData.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
                <h3 className="font-bold text-slate-900 mb-4">Team Scores</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={chartData} barSize={32}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} domain={[0, 'dataMax + 5']} />
                    <Tooltip
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                      cursor={{ fill: '#f8fafc' }}
                    />
                    <Bar dataKey="score" fill="#2563eb" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
                <h3 className="font-bold text-slate-900 mb-4">Current Top 3</h3>
                <div className="space-y-3">
                  {analytics?.leaderboard?.slice(0, 3).map((team, i) => {
                    const medals = ['🥇', '🥈', '🥉'];
                    const colors = ['text-amber-500', 'text-slate-400', 'text-amber-700'];
                    return (
                      <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                        <span className="text-2xl">{medals[i]}</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-slate-900 truncate">{team.teamName}</p>
                          <p className="text-xs text-slate-400 truncate">{team.projectName}</p>
                        </div>
                        <span className={`text-xl font-black ${colors[i]}`}>{team.avgScore?.toFixed(1)}</span>
                      </div>
                    );
                  })}
                  {(!analytics?.leaderboard || analytics.leaderboard.length === 0) && (
                    <div className="text-center py-8 text-slate-400">
                      <TrendingUp size={32} className="mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No scores yet</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </AdminLayout>
  );
};

export default Dashboard;
