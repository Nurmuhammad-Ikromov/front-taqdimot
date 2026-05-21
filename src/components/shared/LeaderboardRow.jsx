import { motion } from 'framer-motion';
import { Star, Users } from 'lucide-react';

const medals = {
  1: { emoji: '🥇', bg: 'from-yellow-400 to-amber-500', text: 'text-amber-900' },
  2: { emoji: '🥈', bg: 'from-slate-300 to-slate-400', text: 'text-slate-800' },
  3: { emoji: '🥉', bg: 'from-amber-600 to-amber-700', text: 'text-amber-100' },
};

const LeaderboardRow = ({ entry, index, large = false, isPresenting }) => {
  const medal = medals[entry.rank];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className={`
        flex items-center gap-4 p-4 rounded-2xl transition-all duration-300
        ${medal ? `bg-gradient-to-r ${medal.bg} shadow-md` : 'bg-white border border-slate-100 shadow-sm'}
        ${isPresenting ? 'ring-2 ring-primary-400' : ''}
        ${large ? 'p-6' : 'p-4'}
      `}
    >
      <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center font-black
        ${medal ? 'bg-white/30 text-white text-xl' : 'bg-slate-100 text-slate-500 text-sm'}
        ${large ? 'w-14 h-14 text-2xl' : ''}
      `}>
        {medal ? medal.emoji : `#${entry.rank}`}
      </div>

      <div className="flex-1 min-w-0">
        <p className={`font-bold truncate ${medal ? 'text-white' : 'text-slate-900'} ${large ? 'text-xl' : 'text-base'}`}>
          {entry.teamName}
        </p>
        <p className={`text-sm truncate ${medal ? 'text-white/80' : 'text-slate-500'}`}>
          {entry.projectName}
        </p>
        {large && entry.members && entry.members.length > 0 && (
          <div className="flex items-center gap-1 mt-1">
            <Users size={12} className={medal ? 'text-white/70' : 'text-slate-400'} />
            <span className={`text-xs ${medal ? 'text-white/70' : 'text-slate-400'}`}>
              {entry.members.join(', ')}
            </span>
          </div>
        )}
      </div>

      <div className="flex-shrink-0 text-right">
        <div className={`font-black ${large ? 'text-3xl' : 'text-xl'} ${medal ? 'text-white' : 'text-primary-600'}`}>
          {entry.avgScore?.toFixed(1)}
        </div>
        <div className={`flex items-center gap-0.5 justify-end ${medal ? 'text-white/70' : 'text-slate-400'} text-xs`}>
          <Star size={10} fill="currentColor" />
          <span>{entry.judgeCount} judge{entry.judgeCount !== 1 ? 's' : ''}</span>
        </div>
      </div>
    </motion.div>
  );
};

export default LeaderboardRow;
