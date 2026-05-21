import { motion } from 'framer-motion';

const ScoreButtons = ({ value, onChange, max = 10, categoryName }) => {
  const scores = Array.from({ length: max }, (_, i) => i + 1);

  const getColor = (score, selected) => {
    if (!selected) return 'bg-slate-100 text-slate-500 hover:bg-slate-200';
    if (score <= max * 0.3) return 'bg-red-500 text-white shadow-lg';
    if (score <= max * 0.6) return 'bg-amber-500 text-white shadow-lg';
    if (score <= max * 0.8) return 'bg-blue-500 text-white shadow-lg';
    return 'bg-emerald-500 text-white shadow-lg';
  };

  return (
    <div className="space-y-3">
      {categoryName && (
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-600">{categoryName}</span>
          {value > 0 && (
            <span className="text-sm font-bold text-primary-600">
              {value}/{max}
            </span>
          )}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {scores.map((score) => {
          const isSelected = value === score;
          return (
            <motion.button
              key={score}
              type="button"
              onClick={() => onChange(score)}
              whileTap={{ scale: 0.88 }}
              whileHover={{ scale: 1.05 }}
              className={`
                w-11 h-11 rounded-xl font-bold text-sm transition-all duration-150
                focus:outline-none focus:ring-2 focus:ring-primary-400 select-none
                ${getColor(score, isSelected)}
              `}
            >
              {score}
            </motion.button>
          );
        })}
      </div>
      {value === 0 && (
        <p className="text-xs text-slate-400 italic">Tap a number to score</p>
      )}
    </div>
  );
};

export default ScoreButtons;
