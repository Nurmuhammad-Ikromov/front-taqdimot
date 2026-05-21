import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, Users, Award } from 'lucide-react';
import { scoreAPI, eventAPI } from '../../services/api';

const Confetti = () => {
  const colors = ['#fbbf24', '#7c3aed', '#2563eb', '#10b981', '#f43f5e', '#f97316'];
  const pieces = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    color: colors[Math.floor(Math.random() * colors.length)],
    delay: Math.random() * 2,
    duration: 3 + Math.random() * 3,
    size: 6 + Math.random() * 10,
    rotation: Math.random() * 360,
  }));

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {pieces.map((p) => (
        <motion.div
          key={p.id}
          initial={{ y: -20, x: `${p.x}vw`, rotate: 0, opacity: 1 }}
          animate={{ y: '110vh', rotate: p.rotation * 4, opacity: 0 }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, repeatDelay: Math.random() * 2 }}
          style={{
            position: 'absolute',
            width: p.size,
            height: p.size * 0.6,
            backgroundColor: p.color,
            borderRadius: 2,
            top: -20,
          }}
        />
      ))}
    </div>
  );
};

const WinnerCard = ({ entry, delay }) => {
  const medalConfig = {
    1: { emoji: '🥇', label: '1st Place', bg: 'from-yellow-400 to-amber-500', size: 'text-6xl', cardBg: 'bg-gradient-to-br from-yellow-900/50 to-amber-900/50', border: 'border-yellow-500/30' },
    2: { emoji: '🥈', label: '2nd Place', bg: 'from-slate-300 to-slate-400', size: 'text-5xl', cardBg: 'bg-gradient-to-br from-slate-800/50 to-slate-700/50', border: 'border-slate-500/30' },
    3: { emoji: '🥉', label: '3rd Place', bg: 'from-amber-600 to-amber-700', size: 'text-5xl', cardBg: 'bg-gradient-to-br from-amber-900/50 to-amber-800/50', border: 'border-amber-600/30' },
  };

  const config = medalConfig[entry.rank];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5, y: 50 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', delay, stiffness: 150 }}
      className={`${config.cardBg} border ${config.border} rounded-3xl p-6 text-white text-center backdrop-blur-sm`}
    >
      <motion.div
        animate={{ rotate: [0, -5, 5, 0] }}
        transition={{ duration: 2, repeat: Infinity, delay: delay + 1 }}
        className={config.size}
      >
        {config.emoji}
      </motion.div>

      <p className="text-white/50 text-sm font-bold mt-2 uppercase tracking-widest">{config.label}</p>

      <h2 className={`font-black mt-3 ${entry.rank === 1 ? 'text-3xl' : 'text-2xl'}`}>
        {entry.teamName}
      </h2>

      <p className="text-white/60 font-medium mt-1">{entry.projectName}</p>

      {entry.members?.length > 0 && (
        <div className="flex items-center justify-center gap-1 mt-2 text-white/40 text-sm">
          <Users size={12} />
          <span>{entry.members.join(', ')}</span>
        </div>
      )}

      <div className="mt-4 pt-4 border-t border-white/10">
        <div className="flex items-center justify-center gap-1">
          <Star size={16} className="text-amber-400" fill="currentColor" />
          <span className="text-2xl font-black">{entry.avgScore?.toFixed(1)}</span>
          <span className="text-white/40 text-sm">avg</span>
        </div>
        <p className="text-white/30 text-xs mt-1">{entry.judgeCount} judge{entry.judgeCount !== 1 ? 's' : ''}</p>
      </div>
    </motion.div>
  );
};

const Winners = () => {
  const [winners, setWinners] = useState([]);
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const evRes = await eventAPI.getActive();
        const ev = evRes.data.data;
        setEvent(ev);
        if (ev) {
          const res = await scoreAPI.getLeaderboard(ev._id);
          setWinners(res.data.data.slice(0, 3));
        }
      } finally {
        setLoading(false);
        setTimeout(() => setShowContent(true), 500);
      }
    };
    init();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 overflow-auto">
      {showContent && winners.length > 0 && <Confetti />}

      <div className="relative z-10 max-w-4xl mx-auto p-6 py-12">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
            className="w-24 h-24 gradient-bg rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-glow"
          >
            <Trophy size={48} className="text-white" />
          </motion.div>
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-5xl font-black text-white mb-2"
          >
            🏆 Winners
          </motion.h1>
          {event && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-white/40 text-lg"
            >
              {event.title}
            </motion.p>
          )}
        </motion.div>

        {loading ? (
          <div className="text-center py-20">
            <div className="w-12 h-12 border-4 border-white/10 border-t-white/50 rounded-full animate-spin mx-auto" />
          </div>
        ) : winners.length === 0 ? (
          <div className="text-center py-20">
            <Trophy size={64} className="mx-auto text-white/10 mb-4" />
            <p className="text-white/30 text-xl">No results yet</p>
          </div>
        ) : (
          <AnimatePresence>
            <div className={`grid gap-6 ${winners.length === 1 ? 'max-w-sm mx-auto' : winners.length === 2 ? 'grid-cols-2' : 'grid-cols-1 md:grid-cols-3'}`}>
              {winners.map((w, i) => (
                <WinnerCard key={w.teamId} entry={w} delay={i * 0.3} />
              ))}
            </div>
          </AnimatePresence>
        )}

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="text-center mt-12"
        >
          <p className="text-white/20 text-sm">Congratulations to all participants! 🎉</p>
        </motion.div>
      </div>
    </div>
  );
};

export default Winners;
