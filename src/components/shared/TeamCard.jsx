import { Users, Briefcase } from 'lucide-react';
import Badge from '../ui/Badge';

const TeamCard = ({ team, rank, showScore, avgScore, isPresenting }) => {
  const rankColors = {
    1: 'rank-gold',
    2: 'rank-silver',
    3: 'rank-bronze',
  };

  return (
    <div className={`bg-white rounded-2xl border overflow-hidden transition-all duration-300
      ${isPresenting ? 'border-primary-400 ring-2 ring-primary-200 shadow-glow' : 'border-slate-100 shadow-sm'}
    `}>
      <div className="relative">
        {team.image ? (
          <img
            src={team.image}
            alt={team.name}
            className="w-full h-32 object-cover"
          />
        ) : (
          <div className="w-full h-32 bg-gradient-to-br from-primary-100 to-accent-100 flex items-center justify-center">
            <span className="text-4xl font-black text-primary-400">
              {team.name.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
        {rank && (
          <div className={`absolute top-3 left-3 w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm ${rankColors[rank] || 'bg-slate-600 text-white'}`}>
            #{rank}
          </div>
        )}
        {isPresenting && (
          <div className="absolute top-3 right-3">
            <Badge variant="primary" dot>Now Presenting</Badge>
          </div>
        )}
      </div>

      <div className="p-4 space-y-3">
        <div>
          <h3 className="font-bold text-slate-900 text-lg leading-tight">{team.name}</h3>
          <p className="text-sm text-primary-600 font-medium flex items-center gap-1 mt-0.5">
            <Briefcase size={13} />
            {team.projectName}
          </p>
        </div>

        {team.description && (
          <p className="text-sm text-slate-500 leading-relaxed line-clamp-2">{team.description}</p>
        )}

        {team.members && team.members.length > 0 && (
          <div className="flex items-start gap-2">
            <Users size={14} className="text-slate-400 mt-0.5 flex-shrink-0" />
            <div className="flex flex-wrap gap-1">
              {team.members.map((member, i) => (
                <span key={i} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                  {member}
                </span>
              ))}
            </div>
          </div>
        )}

        {showScore && avgScore !== undefined && (
          <div className="pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Average Score</span>
              <span className={`text-xl font-black ${rank === 1 ? 'text-amber-500' : rank === 2 ? 'text-slate-400' : rank === 3 ? 'text-amber-700' : 'text-primary-600'}`}>
                {avgScore.toFixed(1)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeamCard;
