import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Award, Star, Wifi, Users } from 'lucide-react';
import { scoreAPI, eventAPI } from '../../services/api';
import { useSocket } from '../../hooks/useSocket';

const medals = {
  1: { emoji: '🥇', gradient: 'from-yellow-400 via-amber-400 to-yellow-500', glow: 'shadow-[0_0_40px_rgba(251,191,36,0.5)]' },
  2: { emoji: '🥈', gradient: 'from-slate-300 via-slate-200 to-slate-400', glow: 'shadow-[0_0_30px_rgba(148,163,184,0.4)]' },
  3: { emoji: '🥉', gradient: 'from-amber-600 via-amber-700 to-amber-800', glow: 'shadow-[0_0_30px_rgba(146,64,14,0.4)]' },
};

const TopThree = ({ teams }) => {
  const [first, second, third] = teams;

  return (
    <div className="flex items-end justify-center gap-4 mb-8 px-4">
      {/* Second place */}
      {second && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex-1 max-w-xs text-center"
        >
          <div className={`bg-gradient-to-br ${medals[2].gradient} rounded-2xl p-5 ${medals[2].glow} mb-2`}>
            <div className="text-3xl mb-2">🥈</div>
            <p className="font-black text-white text-xl truncate">{second.teamName}</p>
            <p className="text-white/70 text-sm truncate">{second.projectName}</p>
            <p className="text-3xl font-black text-white mt-3">{second.avgScore?.toFixed(1)}</p>
          </div>
          <div className="h-24 bg-gradient-to-t from-slate-300 to-slate-200 rounded-t-xl" />
        </motion.div>
      )}

      {/* First place */}
      {first && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0 }}
          className="flex-1 max-w-xs text-center"
        >
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div className={`bg-gradient-to-br ${medals[1].gradient} rounded-2xl p-6 ${medals[1].glow} mb-2`}>
              <div className="text-4xl mb-2">🥇</div>
              <div className="w-8 h-1 bg-yellow-200 rounded mx-auto mb-2" />
              <p className="font-black text-white text-2xl truncate">{first.teamName}</p>
              <p className="text-yellow-100 text-sm truncate">{first.projectName}</p>
              <p className="text-4xl font-black text-white mt-3">{first.avgScore?.toFixed(1)}</p>
              {first.members?.length > 0 && (
                <p className="text-yellow-200/70 text-xs mt-1">{first.members.join(' · ')}</p>
              )}
            </div>
          </motion.div>
          <div className="h-32 bg-gradient-to-t from-yellow-400 to-amber-300 rounded-t-xl" />
        </motion.div>
      )}

      {/* Third place */}
      {third && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex-1 max-w-xs text-center"
        >
          <div className={`bg-gradient-to-br ${medals[3].gradient} rounded-2xl p-5 ${medals[3].glow} mb-2`}>
            <div className="text-3xl mb-2">🥉</div>
            <p className="font-black text-white text-xl truncate">{third.teamName}</p>
            <p className="text-white/70 text-sm truncate">{third.projectName}</p>
            <p className="text-3xl font-black text-white mt-3">{third.avgScore?.toFixed(1)}</p>
          </div>
          <div className="h-16 bg-gradient-to-t from-amber-700 to-amber-600 rounded-t-xl" />
        </motion.div>
      )}
    </div>
  );
};

const ScreenLeaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const evRes = await eventAPI.getActive();
        const ev = evRes.data.data;
        setEvent(ev);
        if (ev) {
          const res = await scoreAPI.getLeaderboard(ev._id);
          setLeaderboard(res.data.data);
        }
      } finally { setLoading(false); }
    };
    init();

    const interval = setInterval(async () => {
      try {
        const evRes = await eventAPI.getActive();
        const ev = evRes.data.data;
        if (ev) {
          const res = await scoreAPI.getLeaderboard(ev._id);
          setLeaderboard(res.data.data);
        }
      } catch {}
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  useSocket(event?._id, {
    'scores-updated': ({ leaderboard: lb }) => {
      setLeaderboard(lb);
      setConnected(true);
    },
    connect: () => setConnected(true),
    disconnect: () => setConnected(false),
  });

  const top3 = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3);

  return (
    <div className="min-h-screen bg-slate-950 overflow-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-primary-950 to-slate-900 border-b border-white/10 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center">
              <Award size={20} className="text-white" />
            </div>
            <div>
              <p className="text-white font-black text-lg">{event?.title || 'Project Jury'}</p>
              <p className="text-white/40 text-xs">Live Leaderboard</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Wifi size={14} className={connected ? 'text-emerald-400' : 'text-slate-600'} />
            <span className="text-xs text-white/30">{connected ? 'Live' : 'Offline'}</span>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-6">
        {loading ? (
          <div className="text-center py-20">
            <div className="w-12 h-12 border-4 border-white/10 border-t-white/50 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-white/30">Loading...</p>
          </div>
        ) : leaderboard.length === 0 ? (
          <div className="text-center py-20">
            <Trophy size={64} className="mx-auto text-white/10 mb-4" />
            <p className="text-white/30 text-xl font-bold">Waiting for scores...</p>
            <p className="text-white/20 text-sm mt-2">Judges are currently evaluating teams</p>
          </div>
        ) : (
          <>
            {top3.length >= 2 && <TopThree teams={top3} />}

            {rest.length > 0 && (
              <div className="space-y-3">
                <p className="text-white/20 text-sm font-medium uppercase tracking-wider px-2">Other Rankings</p>
                <AnimatePresence>
                  {rest.map((entry, i) => (
                    <motion.div
                      key={entry.teamId}
                      layout
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className={`flex items-center gap-4 p-4 rounded-2xl border
                        ${entry.isPresenting
                          ? 'bg-primary-900/30 border-primary-500/30'
                          : 'bg-white/5 border-white/10'
                        }`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center font-black text-white/60">
                        #{entry.rank}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-white truncate">{entry.teamName}</p>
                        <p className="text-white/40 text-sm truncate">{entry.projectName}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-black text-2xl text-white/80">{entry.avgScore?.toFixed(1)}</p>
                        <p className="text-white/30 text-xs">{entry.judgeCount} votes</p>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ScreenLeaderboard;
