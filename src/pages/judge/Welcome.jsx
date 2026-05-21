import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Award, Users, Star, ChevronRight, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { judgeAPI, eventAPI, setJudgeToken } from '../../services/api';

const Welcome = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [event, setEvent] = useState(null);
  const [judge, setJudge] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const init = async () => {
      try {
        const res = await judgeAPI.getByToken(token);
        const { token: jwt, judge: judgeData } = res.data;

        // sessionStorage ishlatamiz — admin JWT ni o'chirib yozmasin
        setJudgeToken(jwt);
        sessionStorage.setItem('judge_user', JSON.stringify({ ...judgeData, role: 'judge' }));
        setJudge(judgeData);

        const evRes = await eventAPI.getActive();
        setEvent(evRes.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Invalid or expired link');
        toast.error('Invalid judge link');
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-primary-950 to-accent-950 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/60">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-red-950 flex items-center justify-center p-4">
        <div className="text-center text-white max-w-sm">
          <div className="w-16 h-16 bg-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">❌</span>
          </div>
          <h1 className="text-xl font-bold mb-2">Invalid Link</h1>
          <p className="text-white/60">{error}</p>
        </div>
      </div>
    );
  }

  if (judge?.hasSubmitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center text-white max-w-sm"
        >
          <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            <CheckCircle size={40} />
          </div>
          <h1 className="text-2xl font-black mb-2">Already Submitted!</h1>
          <p className="text-white/60">You have already submitted your evaluations. Thank you!</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-primary-950 to-accent-950 flex items-center justify-center p-4">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-600/15 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-accent-600/15 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-sm"
      >
        <div className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl p-8 text-white">
          {/* Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
            className="w-20 h-20 gradient-bg rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-glow"
          >
            <Award size={38} />
          </motion.div>

          {/* Greeting */}
          <div className="text-center mb-6">
            <p className="text-white/60 text-sm font-medium">Welcome,</p>
            <h1 className="text-2xl font-black mt-1">{judge?.name}</h1>
          </div>

          {/* Event info */}
          {event && (
            <div className="bg-white/10 rounded-2xl p-4 mb-6 space-y-2">
              <p className="text-white/50 text-xs font-medium uppercase tracking-wider">Event</p>
              <p className="font-bold text-lg">{event.title}</p>
              {event.description && (
                <p className="text-white/60 text-sm leading-relaxed">{event.description}</p>
              )}
              <div className="flex items-center gap-4 pt-2 text-sm text-white/60">
                <span className="flex items-center gap-1">
                  <Users size={13} /> {event.teamCount} Teams
                </span>
                <span className="flex items-center gap-1">
                  <Star size={13} /> Rate each team
                </span>
              </div>
            </div>
          )}

          {/* Instructions */}
          <div className="space-y-2 mb-6">
            {[
              'You will evaluate each team',
              'Score each category from 1–10',
              'Review before final submit',
              'Submission cannot be undone',
            ].map((step, i) => (
              <div key={i} className="flex items-center gap-3 text-sm text-white/70">
                <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold flex-shrink-0">
                  {i + 1}
                </div>
                {step}
              </div>
            ))}
          </div>

          {/* CTA */}
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/judge/evaluate')}
            className="w-full py-4 gradient-bg rounded-2xl font-black text-lg shadow-glow flex items-center justify-center gap-3 hover:opacity-90 transition-opacity"
          >
            Start Evaluating
            <ChevronRight size={22} />
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};

export default Welcome;
