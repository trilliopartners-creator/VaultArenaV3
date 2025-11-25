import React, { useState, useEffect } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { Avatar } from '../ui/Avatar';
import { Trophy, Medal, Award, TrendingUp } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useNavigate } from 'react-router-dom';

interface CreatorStats {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string;
  rep_points: number;
  total: number;
  won: number;
  lost: number;
  winrate: number;
  safe_wins: number;
  safe_total: number;
  value_wins: number;
  value_total: number;
  fun_wins: number;
  fun_total: number;
}

export function CreatorLeaderboard() {
  const navigate = useNavigate();
  const [creators, setCreators] = useState<CreatorStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTag, setSelectedTag] = useState<string>('all');

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const loadLeaderboard = async () => {
    try {
      const { data: predictions, error } = await supabase
        .from('creator_predictions')
        .select(`
          creator_user_id,
          is_correct,
          tag,
          creator:creator_user_id (
            id,
            username,
            display_name,
            avatar_url,
            rep_points
          )
        `)
        .not('is_correct', 'is', null);

      if (error) throw error;

      const creatorMap = new Map<string, CreatorStats>();

      predictions?.forEach((pred) => {
        if (!pred.creator) return;

        const creatorId = pred.creator.id;
        if (!creatorMap.has(creatorId)) {
          creatorMap.set(creatorId, {
            id: pred.creator.id,
            username: pred.creator.username,
            display_name: pred.creator.display_name,
            avatar_url: pred.creator.avatar_url,
            rep_points: pred.creator.rep_points,
            total: 0,
            won: 0,
            lost: 0,
            winrate: 0,
            safe_wins: 0,
            safe_total: 0,
            value_wins: 0,
            value_total: 0,
            fun_wins: 0,
            fun_total: 0,
          });
        }

        const stats = creatorMap.get(creatorId)!;
        stats.total++;

        if (pred.is_correct) {
          stats.won++;
          if (pred.tag === 'SAFE') stats.safe_wins++;
          if (pred.tag === 'VALUE') stats.value_wins++;
          if (pred.tag === 'FUN') stats.fun_wins++;
        } else {
          stats.lost++;
        }

        if (pred.tag === 'SAFE') stats.safe_total++;
        if (pred.tag === 'VALUE') stats.value_total++;
        if (pred.tag === 'FUN') stats.fun_total++;

        stats.winrate = stats.total > 0 ? Math.round((stats.won / stats.total) * 100) : 0;
      });

      const sortedCreators = Array.from(creatorMap.values())
        .filter(c => c.total >= 3)
        .sort((a, b) => {
          if (b.winrate === a.winrate) {
            return b.total - a.total;
          }
          return b.winrate - a.winrate;
        });

      setCreators(sortedCreators);
    } catch (error) {
      console.error('Error loading leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredCreators = () => {
    if (selectedTag === 'all') return creators;

    return creators
      .map(c => {
        let tagTotal = 0;
        let tagWins = 0;

        if (selectedTag === 'SAFE') {
          tagTotal = c.safe_total;
          tagWins = c.safe_wins;
        } else if (selectedTag === 'VALUE') {
          tagTotal = c.value_total;
          tagWins = c.value_wins;
        } else if (selectedTag === 'FUN') {
          tagTotal = c.fun_total;
          tagWins = c.fun_wins;
        }

        const tagWinrate = tagTotal > 0 ? Math.round((tagWins / tagTotal) * 100) : 0;

        return {
          ...c,
          tagTotal,
          tagWins,
          tagWinrate
        };
      })
      .filter(c => c.tagTotal >= 3)
      .sort((a, b) => {
        if (b.tagWinrate === a.tagWinrate) {
          return b.tagTotal - a.tagTotal;
        }
        return b.tagWinrate - a.tagWinrate;
      });
  };

  const filteredCreators = getFilteredCreators();

  const getRankIcon = (index: number) => {
    if (index === 0) return <Trophy className="text-yellow-400" size={24} />;
    if (index === 1) return <Medal className="text-slate-300" size={24} />;
    if (index === 2) return <Award className="text-orange-400" size={24} />;
    return <span className="text-slate-400 font-bold text-lg">#{index + 1}</span>;
  };

  const getRankBg = (index: number) => {
    if (index === 0) return 'bg-yellow-500/10 border-yellow-500/30';
    if (index === 1) return 'bg-slate-500/10 border-slate-500/30';
    if (index === 2) return 'bg-orange-500/10 border-orange-500/30';
    return 'bg-slate-800/50 border-slate-700';
  };

  if (loading) {
    return (
      <GlassCard className="p-8 text-center">
        <p className="text-slate-400">Chargement du classement...</p>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h3 className="text-2xl font-bold text-white flex items-center gap-2 mb-2">
              <TrendingUp className="text-yellow-500" size={28} />
              Top Créateurs
            </h3>
            <p className="text-slate-400 text-sm">
              Classement des meilleurs pronostiqueurs (min. 3 prédictions)
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setSelectedTag('all')}
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                selectedTag === 'all'
                  ? 'bg-cyan-500 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              Tous
            </button>
            <button
              onClick={() => setSelectedTag('SAFE')}
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                selectedTag === 'SAFE'
                  ? 'bg-green-500 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              🛡️ SAFE
            </button>
            <button
              onClick={() => setSelectedTag('VALUE')}
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                selectedTag === 'VALUE'
                  ? 'bg-purple-500 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              💎 VALUE
            </button>
            <button
              onClick={() => setSelectedTag('FUN')}
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                selectedTag === 'FUN'
                  ? 'bg-orange-500 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              🎲 FUN
            </button>
          </div>
        </div>
      </GlassCard>

      <div className="space-y-3">
        {filteredCreators.length === 0 ? (
          <GlassCard className="p-8 text-center">
            <p className="text-slate-400">
              Aucun créateur ne correspond aux critères (min. 3 prédictions requises)
            </p>
          </GlassCard>
        ) : (
          filteredCreators.map((creator: any, index) => (
            <GlassCard
              key={creator.id}
              className={`p-5 border hover:border-cyan-500/50 transition-all cursor-pointer ${getRankBg(index)}`}
              onClick={() => navigate(`/membres/${creator.username}`)}
            >
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center w-12">
                  {getRankIcon(index)}
                </div>

                <Avatar
                  src={creator.avatar_url}
                  alt={creator.display_name}
                  size="md"
                  isPrime={creator.rep_points > 50}
                />

                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-white font-bold text-lg">
                      {creator.display_name}
                    </span>
                    <span className="text-slate-400 text-sm">
                      @{creator.username}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <span className="text-cyan-400 font-semibold">
                      {creator.rep_points} REP
                    </span>
                    <span className="text-slate-500">•</span>
                    <span className="text-slate-400">
                      {selectedTag === 'all' ? creator.total : creator.tagTotal} pronostics
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-3xl font-bold text-white mb-1">
                    {selectedTag === 'all' ? creator.winrate : creator.tagWinrate}%
                  </div>
                  <div className="text-sm text-slate-400">
                    <span className="text-emerald-400">
                      {selectedTag === 'all' ? creator.won : creator.tagWins}W
                    </span>
                    {' / '}
                    <span className="text-red-400">
                      {selectedTag === 'all'
                        ? creator.lost
                        : creator.tagTotal - creator.tagWins}L
                    </span>
                  </div>
                </div>
              </div>
            </GlassCard>
          ))
        )}
      </div>
    </div>
  );
}
