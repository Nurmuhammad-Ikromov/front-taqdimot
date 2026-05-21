import { motion } from 'framer-motion';
import { CheckCircle, Heart, Star } from 'lucide-react';

const ThankYou = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-emerald-600/15 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-primary-600/15 rounded-full blur-3xl" />
      </div>

      {/* Floating stars */}
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 0 }}
          animate={{ opacity: [0, 1, 0], y: -100 - Math.random() * 100 }}
          transition={{ delay: i * 0.3, duration: 2, repeat: Infinity, repeatDelay: 1 }}
          style={{ left: `${10 + i * 16}%`, top: '60%', position: 'fixed' }}
        >
          <Star size={16} className="text-amber-400" fill="currentColor" />
        </motion.div>
      ))}

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', duration: 0.6 }}
        className="relative text-center text-white max-w-sm w-full"
      >
        <div className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl p-10">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.3, stiffness: 200 }}
            className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg"
          >
            <CheckCircle size={48} />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-3xl font-black mb-3"
          >
            Thank You!
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-white/70 text-lg mb-6 leading-relaxed"
          >
            Your scores have been submitted successfully.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-white/10 rounded-2xl p-4 space-y-2 text-sm text-white/60"
          >
            <p className="flex items-center justify-center gap-2">
              <Heart size={14} className="text-red-400" />
              Your evaluation helps students grow
            </p>
            <p>Results will be announced at the end of the event.</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-8"
          >
            <a
              href="/screen"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white/20 hover:bg-white/30 rounded-xl text-sm font-semibold transition-colors"
            >
              <Star size={16} className="text-amber-400" />
              Watch Live Leaderboard
            </a>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default ThankYou;
