import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Maximize2, Trophy, RefreshCw, Tv, Award } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../../components/layout/AdminLayout';
import LeaderboardRow from '../../components/shared/LeaderboardRow';
import Button from '../../components/ui/Button';
import { scoreAPI, eventAPI } from '../../services/api';
import { useSocket } from '../../hooks/useSocket';

const AdminLeaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [fullscreen, setFullscreen] = useState(false);

  const loadData = async (ev) => {
    try {
      const res = await scoreAPI.getLeaderboard(ev._id);
      setLeaderboard(res.data.data);
      setLastUpdated(new Date());
    } catch { toast.error('Failed to load leaderboard'); }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const evRes = await eventAPI.getActive();
        const ev = evRes.data.data;
        setEvent(ev);
        if (ev) await loadData(ev);
      } finally { setLoading(false); }
    };
    init();
  }, []);

  useSocket(event?._id, {
    'scores-updated': ({ leaderboard: lb }) => {
      setLeaderboard(lb);
      setLastUpdated(new Date());
    },
  });

  const LeaderboardContent = () => (
    <div className={`${fullscreen ? 'min-h-screen bg-slate-950 p-8' : ''}`}>
      {fullscreen && (
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Award size={32} className="text-amber-400" />
            <h1 className="text-4xl font-black text-white">{event?.title}</h1>
            <Award size={32} className="text-amber-400" />
          </div>
          <p className="text-slate-400">Live Leaderboard</p>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-slate-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : leaderboard.length === 0 ? (
        <div className={`text-center py-16 ${fullscreen ? 'text-white' : ''}`}>
          <Trophy size={48} className={`mx-auto mb-3 ${fullscreen ? 'text-slate-600' : 'text-slate-300'}`} />
          <p className={fullscreen ? 'text-slate-400' : 'text-slate-400'}>
            No scores yet. Waiting for judges to submit...
          </p>
        </div>
      ) : (
        <div className={`space-y-3 ${fullscreen ? 'max-w-3xl mx-auto' : ''}`}>
          <AnimatePresence>
            {leaderboard.map((entry, i) => (
              <LeaderboardRow
                key={entry.teamId}
                entry={entry}
                index={i}
                large={fullscreen}
                isPresenting={entry.isPresenting}
              />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );

  if (fullscreen) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950 overflow-auto">
        <button
          onClick={() => setFullscreen(false)}
          className="fixed top-4 right-4 z-50 p-3 rounded-xl bg-white/10 text-white hover:bg-white/20"
        >
          <Maximize2 size={20} />
        </button>
        <LeaderboardContent />
      </div>
    );
  }

  return (
    <AdminLayout
      title="Live Leaderboard"
      subtitle={lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : 'Waiting for scores...'}
      actions={
        <div className="flex gap-2">
          <Button variant="secondary" icon={RefreshCw} size="sm" onClick={() => event && loadData(event)}>Refresh</Button>
          <Button icon={Maximize2} size="sm" onClick={() => setFullscreen(true)}>Fullscreen</Button>
          <Button variant="secondary" icon={Tv} size="sm" onClick={() => window.open('/screen', '_blank')}>Screen</Button>
        </div>
      }
    >
      {!event && !loading ? (
        <div className="text-center py-20">
          <Trophy size={40} className="mx-auto text-slate-300 mb-3" />
          <p className="text-slate-400">No active event</p>
        </div>
      ) : (
        <div className="space-y-3">
          <LeaderboardContent />
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminLeaderboard;
