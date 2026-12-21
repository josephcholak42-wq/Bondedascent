import { PageBreadcrumb } from '@/components/page-breadcrumb';
import React from 'react';
import { Award, Trophy, Star, Medal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAchievements, useAuth } from '@/lib/hooks';

const tierConfig: Record<string, { color: string; border: string; glow: string }> = {
  bronze: { color: 'text-[#FF6B57]', border: 'border-[#FF6B57]/40', glow: 'shadow-[0_0_12px_rgba(255,107,87,0.15)]' },
  silver: { color: 'text-slate-300', border: 'border-slate-400', glow: 'shadow-[0_0_12px_rgba(203,213,225,0.4)]' },
  gold: { color: 'text-[#FFB800]', border: 'border-[#FFB800]/40', glow: 'shadow-[0_0_12px_rgba(255,184,0,0.15)]' },
  platinum: { color: 'text-[#FF2A3C]', border: 'border-[#FF2A3C]/40', glow: 'shadow-[0_0_12px_rgba(255,42,60,0.15)]' },
  diamond: { color: 'text-[#c4b5a0]', border: 'border-[#a89480]', glow: 'shadow-[0_0_12px_rgba(196,181,160,0.4)]' },
};

const tierIcons: Record<string, React.ReactNode> = {
  bronze: <Medal data-icon-tone="ember" size={28} className="text-[#FF6B57]" />,
  silver: <Star data-icon-tone="gold" size={28} className="text-slate-300" />,
  gold: <Trophy data-icon-tone="gold" size={28} className="text-[#FFB800]" />,
  platinum: <Award data-icon-tone="gold" size={28} className="text-[#FF2A3C]" />,
  diamond: <Award data-icon-tone="gold" size={28} className="text-[#c4b5a0]" />,
};

export default function AchievementsPage() {
  const { data: user } = useAuth();
  const userRole = (user?.role || 'sub') as 'sub' | 'dom';
  const { data: achievements = [] } = useAchievements();

  return (
    <div className="min-h-screen bg-slate-950 p-6 max-w-2xl mx-auto">
      <PageBreadcrumb current="Achievements" />

      <div className="flex items-center gap-3 mb-8">
        <Award data-icon-tone="gold" className="text-[#FF2A3C]" size={28} />
        <h1 className="text-2xl font-bold text-white uppercase tracking-tighter">Achievements</h1>
        <p className="text-xs text-slate-500 mt-1">{userRole === 'dom' ? 'Milestones earned through authority' : 'Milestones earned through devotion'}</p>
      </div>

      {achievements.length === 0 ? (
        <div className="text-center text-slate-500 py-16" data-testid="text-empty-state">
          {userRole === 'dom' ? 'No achievements unlocked yet. Keep commanding!' : 'No achievements unlocked yet. Keep serving!'}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {achievements.map(achievement => {
            const tier = tierConfig[achievement.tier] || tierConfig.bronze;
            const icon = tierIcons[achievement.tier] || tierIcons.bronze;

            return (
              <div
                key={achievement.id}
                className={`bg-slate-900 border-2 ${tier.border} ${tier.glow} rounded-lg p-4 flex flex-col items-center text-center`}
                data-testid={`card-achievement-${achievement.id}`}
              >
                <div className="mb-3" data-testid={`icon-achievement-${achievement.id}`}>
                  {achievement.icon ? (
                    <span className={`text-3xl ${tier.color}`}>{achievement.icon}</span>
                  ) : (
                    icon
                  )}
                </div>
                <h3 className="text-white font-semibold text-sm mb-1" data-testid={`text-name-${achievement.id}`}>
                  {achievement.name}
                </h3>
                {achievement.description && (
                  <p className="text-slate-400 text-xs mb-2" data-testid={`text-description-${achievement.id}`}>
                    {achievement.description}
                  </p>
                )}
                <span
                  className={`text-xs uppercase tracking-wider px-2 py-0.5 rounded border ${tier.color} ${tier.border} bg-slate-800`}
                  data-testid={`badge-tier-${achievement.id}`}
                >
                  {achievement.tier}
                </span>
                {achievement.unlockedAt && (
                  <div className="text-xs text-slate-600 mt-2" data-testid={`text-unlocked-${achievement.id}`}>
                    {new Date(achievement.unlockedAt).toLocaleDateString()}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}