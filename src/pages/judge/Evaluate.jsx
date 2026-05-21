import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Send, Users, Briefcase, CheckCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import ScoreButtons from '../../components/shared/ScoreButtons';
import { teamAPI, categoryAPI, scoreAPI, eventAPI } from '../../services/api';
import { useSocket } from '../../hooks/useSocket';

const getJudgeUser = () => {
  try {
    return JSON.parse(sessionStorage.getItem('judge_user') || 'null');
  } catch {
    return null;
  }
};

const Evaluate = () => {
  const navigate = useNavigate();
  const [judgeUser, setJudgeUser] = useState(() => getJudgeUser());
  const [teams, setTeams] = useState([]);
  const [categories, setCategories] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [scores, setScores] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [eventId, setEventId] = useState(null);
  const [showReview, setShowReview] = useState(false);

  useSocket(eventId, {
    'team-presenting': ({ teamId }) => {
      if (teamId) {
        const idx = teams.findIndex((t) => t._id === teamId);
        if (idx !== -1) setCurrentIndex(idx);
      }
    },
  });

  useEffect(() => {
    if (!judgeUser || judgeUser.role !== 'judge') {
      navigate('/');
      return;
    }
    if (judgeUser.hasSubmitted) {
      navigate('/judge/thanks');
      return;
    }

    const load = async () => {
      try {
        const evRes = await eventAPI.getActive();
        const ev = evRes.data.data;
        if (!ev) { toast.error('No active event'); return; }
        setEventId(ev._id);

        const [teamsRes, catsRes] = await Promise.all([
          teamAPI.getAll(ev._id),
          categoryAPI.getAll(ev._id),
        ]);

        setTeams(teamsRes.data.data);
        setCategories(catsRes.data.data);

        const statusRes = await scoreAPI.getStatus(ev._id);
        const { draftScores } = statusRes.data.data;
        if (Object.keys(draftScores).length > 0) {
          const rebuilt = {};
          Object.entries(draftScores).forEach(([teamId, catScores]) => {
            rebuilt[teamId] = {};
            catScores.forEach((cs) => {
              rebuilt[teamId][cs.categoryId] = cs.score;
            });
          });
          setScores(rebuilt);
        }
      } catch { toast.error('Failed to load evaluation data'); }
      finally { setLoading(false); }
    };
    load();
  }, [judgeUser]);

  const team = teams[currentIndex];

  const getTeamScore = (teamId, catId) => scores[teamId]?.[catId] || 0;

  const setScore = (teamId, catId, value) => {
    setScores((prev) => ({
      ...prev,
      [teamId]: { ...(prev[teamId] || {}), [catId]: value },
    }));
  };

  const isTeamComplete = (teamId) => {
    return categories.every((c) => (scores[teamId]?.[c._id] || 0) > 0);
  };

  const completedCount = teams.filter((t) => isTeamComplete(t._id)).length;
  const allComplete = completedCount === teams.length;

  const handleNext = () => {
    if (currentIndex < teams.length - 1) setCurrentIndex(currentIndex + 1);
    else setShowReview(true);
  };

  const handlePrev = () => {
    if (showReview) setShowReview(false);
    else if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  const handleSubmit = async () => {
    if (!allComplete) {
      toast.error('Please score all teams before submitting');
      return;
    }
    setSubmitting(true);
    try {
      const scoresArray = teams.map((team) => ({
        teamId: team._id,
        categoryScores: categories.map((cat) => ({
          categoryId: cat._id,
          categoryName: cat.name,
          score: scores[team._id]?.[cat._id] || 0,
          maxScore: cat.maxScore,
        })),
      }));

      await scoreAPI.submit({ eventId, scores: scoresArray });
      const updated = { ...judgeUser, hasSubmitted: true };
      setJudgeUser(updated);
      sessionStorage.setItem('judge_user', JSON.stringify(updated));
      toast.success('Scores submitted!');
      navigate('/judge/thanks');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-slate-400 text-sm">Loading teams...</p>
        </div>
      </div>
    );
  }

  if (showReview) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="sticky top-0 z-10 bg-white border-b border-slate-100 px-4 py-4">
          <div className="flex items-center gap-3">
            <button onClick={() => setShowReview(false)} className="p-2 rounded-xl hover:bg-slate-100">
              <ChevronLeft size={20} />
            </button>
            <div>
              <h1 className="font-bold text-slate-900">Review Scores</h1>
              <p className="text-xs text-slate-400">{completedCount}/{teams.length} completed</p>
            </div>
          </div>
        </div>

        <div className="p-4 max-w-lg mx-auto space-y-3 pb-32">
          {teams.map((t, i) => (
            <motion.div key={t._id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-bold text-slate-900">{t.name}</p>
                  <p className="text-xs text-primary-600">{t.projectName}</p>
                </div>
                {isTeamComplete(t._id)
                  ? <CheckCircle size={20} className="text-emerald-500" />
                  : <AlertCircle size={20} className="text-amber-500" />
                }
              </div>
              <div className="space-y-1">
                {categories.map((cat) => {
                  const score = scores[t._id]?.[cat._id] || 0;
                  return (
                    <div key={cat._id} className="flex items-center justify-between text-sm">
                      <span className="text-slate-500">{cat.name}</span>
                      <span className={`font-bold ${score > 0 ? 'text-primary-600' : 'text-slate-300'}`}>
                        {score > 0 ? `${score}/${cat.maxScore}` : '—'}
                      </span>
                    </div>
                  );
                })}
              </div>
              <button onClick={() => { setShowReview(false); setCurrentIndex(i); }}
                className="mt-3 text-xs text-primary-600 hover:underline font-medium"
              >
                Edit scores
              </button>
            </motion.div>
          ))}
        </div>

        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-100">
          <div className="max-w-lg mx-auto">
            {!allComplete && (
              <p className="text-center text-amber-500 text-sm mb-3 font-medium">
                ⚠️ {teams.length - completedCount} team(s) not scored yet
              </p>
            )}
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleSubmit}
              disabled={submitting || !allComplete}
              className="w-full py-4 gradient-bg text-white rounded-2xl font-black text-lg shadow-glow flex items-center justify-center gap-3 disabled:opacity-50 hover:opacity-90 transition-opacity"
            >
              {submitting ? (
                <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Submitting...</>
              ) : (
                <><Send size={20} /> Final Submit</>
              )}
            </motion.button>
          </div>
        </div>
      </div>
    );
  }

  if (!team) return null;

  const teamScore = scores[team._id] || {};
  const totalScore = categories.reduce((s, c) => s + (teamScore[c._id] || 0), 0);
  const maxTotal = categories.reduce((s, c) => s + c.maxScore, 0);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-slate-100 px-4 py-3">
        <div className="flex items-center gap-3 max-w-lg mx-auto">
          <button onClick={handlePrev} disabled={currentIndex === 0} className="p-2 rounded-xl hover:bg-slate-100 disabled:opacity-30">
            <ChevronLeft size={20} />
          </button>
          <div className="flex-1 text-center">
            <p className="text-xs text-slate-400 font-medium">Team {currentIndex + 1} of {teams.length}</p>
            <div className="flex gap-1 justify-center mt-1.5">
              {teams.map((_, i) => (
                <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${i <= currentIndex ? 'bg-primary-500' : 'bg-slate-200'}`} />
              ))}
            </div>
          </div>
          <div className="w-9 text-right">
            <p className="text-xs font-bold text-primary-600">{completedCount}/{teams.length}</p>
          </div>
        </div>
      </div>

      {/* Team card */}
      <div className="max-w-lg mx-auto p-4 pb-32 space-y-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={team._id}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.25 }}
          >
            {/* Team info */}
            <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
              {team.image ? (
                <img src={team.image} alt={team.name} className="w-full h-40 object-cover" />
              ) : (
                <div className="w-full h-40 bg-gradient-to-br from-primary-100 to-accent-100 flex items-center justify-center">
                  <span className="text-6xl font-black text-primary-300">{team.name.charAt(0)}</span>
                </div>
              )}
              <div className="p-5 space-y-3">
                <div>
                  <h2 className="text-xl font-black text-slate-900">{team.name}</h2>
                  <p className="text-sm text-primary-600 font-semibold flex items-center gap-1 mt-0.5">
                    <Briefcase size={13} /> {team.projectName}
                  </p>
                </div>
                {team.description && (
                  <p className="text-sm text-slate-500 leading-relaxed">{team.description}</p>
                )}
                {team.members?.length > 0 && (
                  <div className="flex items-start gap-2">
                    <Users size={14} className="text-slate-400 mt-0.5" />
                    <div className="flex flex-wrap gap-1">
                      {team.members.map((m, i) => (
                        <span key={i} className="text-xs bg-slate-100 px-2 py-0.5 rounded-full text-slate-600">{m}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Scoring */}
            <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900">Rate this team</h3>
                {totalScore > 0 && (
                  <span className="text-sm font-black text-primary-600">{totalScore}/{maxTotal}</span>
                )}
              </div>

              {categories.map((cat) => (
                <ScoreButtons
                  key={cat._id}
                  value={teamScore[cat._id] || 0}
                  onChange={(v) => setScore(team._id, cat._id, v)}
                  max={cat.maxScore}
                  categoryName={cat.name}
                />
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Next button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-100">
        <div className="max-w-lg mx-auto">
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleNext}
            className={`w-full py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-3 transition-all
              ${isTeamComplete(team._id)
                ? 'gradient-bg text-white shadow-glow'
                : 'bg-slate-200 text-slate-500'
              }`}
          >
            {currentIndex === teams.length - 1 ? (
              <><CheckCircle size={20} /> Review & Submit</>
            ) : (
              <>Next Team <ChevronRight size={20} /></>
            )}
          </motion.button>
          {!isTeamComplete(team._id) && (
            <p className="text-center text-xs text-slate-400 mt-2">Score all categories to continue</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Evaluate;
