import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend,
} from 'recharts';
import { BarChart3, Download, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../../components/layout/AdminLayout';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { scoreAPI, eventAPI } from '../../services/api';

const COLORS = ['#2563eb', '#7c3aed', '#059669', '#d97706', '#dc2626', '#0891b2'];

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = async (ev) => {
    setLoading(true);
    try {
      const res = await scoreAPI.getAnalytics(ev._id);
      setAnalytics(res.data.data);
    } catch { toast.error('Failed to load analytics'); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const evRes = await eventAPI.getActive();
        const ev = evRes.data.data;
        setEvent(ev);
        if (ev) await loadData(ev);
        else setLoading(false);
      } catch { setLoading(false); }
    };
    init();
  }, []);

  const exportData = () => {
    if (!analytics) return;
    const rows = [['Rank', 'Team', 'Project', 'Avg Score', 'Judges']];
    analytics.leaderboard.forEach((t) => {
      rows.push([t.rank, t.teamName, t.projectName, t.avgScore, t.judgeCount]);
    });
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${event?.title || 'results'}.csv`;
    a.click();
    toast.success('Exported to CSV');
  };

  const barData = analytics?.leaderboard?.map((t) => ({
    name: t.teamName.split(' ')[0],
    score: parseFloat(t.avgScore.toFixed(1)),
  })) || [];

  return (
    <AdminLayout
      title="Analytics"
      subtitle="Detailed scoring analysis"
      actions={
        <div className="flex gap-2">
          <Button variant="secondary" icon={RefreshCw} size="sm" onClick={() => event && loadData(event)}>Refresh</Button>
          <Button icon={Download} size="sm" onClick={exportData}>Export CSV</Button>
        </div>
      }
    >
      {!event && !loading ? (
        <div className="text-center py-20">
          <BarChart3 size={40} className="mx-auto text-slate-300 mb-3" />
          <p className="text-slate-400">No active event</p>
        </div>
      ) : loading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Summary stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Teams Scored', value: analytics?.leaderboard?.length || 0 },
              { label: 'Total Judges', value: analytics?.judgeSubmissions?.length || 0 },
              { label: 'Votes Cast', value: analytics?.totalScores || 0 },
              { label: 'Top Score', value: analytics?.leaderboard?.[0]?.avgScore?.toFixed(1) || '—' },
            ].map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm text-center"
              >
                <p className="text-3xl font-black text-primary-600">{s.value}</p>
                <p className="text-sm text-slate-400 mt-1">{s.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Score chart */}
          {barData.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
              <h3 className="font-bold text-slate-900 mb-5">Team Average Scores</h3>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={barData} barSize={40}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                  <Bar dataKey="score" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Leaderboard table */}
          {analytics?.leaderboard?.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h3 className="font-bold text-slate-900">Full Rankings</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="text-left px-5 py-3 text-slate-500 font-medium">Rank</th>
                      <th className="text-left px-5 py-3 text-slate-500 font-medium">Team</th>
                      <th className="text-left px-5 py-3 text-slate-500 font-medium">Project</th>
                      <th className="text-right px-5 py-3 text-slate-500 font-medium">Avg Score</th>
                      <th className="text-right px-5 py-3 text-slate-500 font-medium">Judges</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.leaderboard.map((t, i) => (
                      <tr key={t.teamId} className="border-t border-slate-50 hover:bg-slate-50">
                        <td className="px-5 py-3">
                          <span className={`font-black text-base ${i === 0 ? 'text-amber-500' : i === 1 ? 'text-slate-400' : i === 2 ? 'text-amber-700' : 'text-slate-600'}`}>
                            #{t.rank}
                          </span>
                        </td>
                        <td className="px-5 py-3 font-semibold text-slate-900">{t.teamName}</td>
                        <td className="px-5 py-3 text-slate-500">{t.projectName}</td>
                        <td className="px-5 py-3 text-right font-black text-primary-600">{t.avgScore.toFixed(1)}</td>
                        <td className="px-5 py-3 text-right text-slate-400">{t.judgeCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Judge submissions */}
          {analytics?.judgeSubmissions?.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h3 className="font-bold text-slate-900">Judge Activity</h3>
              </div>
              <div className="divide-y divide-slate-50">
                {analytics.judgeSubmissions.map((j) => (
                  <div key={j.judgeId} className="flex items-center gap-4 px-5 py-3">
                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 text-xs font-bold">
                      {j.judgeName.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-slate-900 text-sm">{j.judgeName}</p>
                      <p className="text-xs text-slate-400">Rated {j.teamCount} teams</p>
                    </div>
                    <Badge variant="success" dot>Submitted</Badge>
                    <span className="text-xs text-slate-400">
                      {new Date(j.submittedAt).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </AdminLayout>
  );
};

export default Analytics;
