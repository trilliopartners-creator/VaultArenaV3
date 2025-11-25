import React, { useState, useEffect } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { Avatar } from '../ui/Avatar';
import { Trophy, TrendingUp, Filter, Search } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useNavigate } from 'react-router-dom';

export function CreatorFeed() {
  const navigate = useNavigate();
  const [predictions, setPredictions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [selectedSport, setSelectedSport] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadPredictions();
  }, []);

  const loadPredictions = async () => {
    try {
      const { data, error } = await supabase
        .from('creator_predictions')
        .select(`
          *,
          creator:creator_user_id (
            id,
            username,
            display_name,
            avatar_url,
            rep_points
          )
        `)
        .not('is_correct', 'is', null)
        .order('validated_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setPredictions(data || []);
    } catch (error) {
      console.error('Error loading feed:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPredictions = predictions.filter(pred => {
    if (selectedTag !== 'all' && pred.tag !== selectedTag) return false;
    if (selectedSport !== 'all' && pred.sport !== selectedSport) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        pred.home_team.toLowerCase().includes(query) ||
        pred.away_team.toLowerCase().includes(query) ||
        pred.creator?.display_name.toLowerCase().includes(query) ||
        pred.creator?.username.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const getTagBadge = (tag: string) => {
    switch (tag) {
      case 'SAFE':
        return <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-bold flex items-center gap-1">
          🛡️ SAFE
        </span>;
      case 'VALUE':
        return <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-400 text-xs font-bold flex items-center gap-1">
          💎 VALUE
        </span>;
      case 'FUN':
        return <span className="px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 text-xs font-bold flex items-center gap-1">
          🎲 FUN
        </span>;
      default:
        return null;
    }
  };

  const stats = {
    safe: predictions.filter(p => p.tag === 'SAFE').length,
    value: predictions.filter(p => p.tag === 'VALUE').length,
    fun: predictions.filter(p => p.tag === 'FUN').length,
  };

  if (loading) {
    return (
      <GlassCard className="p-8 text-center">
        <p className="text-slate-400">Chargement du fil d'actualité...</p>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6">
          <div className="flex-1">
            <h3 className="text-2xl font-bold text-white flex items-center gap-2 mb-2">
              <TrendingUp className="text-cyan-500" size={28} />
              Fil d'Actualité Créateurs
            </h3>
            <p className="text-slate-400 text-sm">
              Découvrez les prédictions validées des meilleurs créateurs
            </p>
          </div>

          <div className="flex gap-2">
            <div className="bg-green-500/10 rounded-lg px-4 py-2">
              <p className="text-xs text-green-400">SAFE</p>
              <p className="text-lg font-bold text-white">{stats.safe}</p>
            </div>
            <div className="bg-purple-500/10 rounded-lg px-4 py-2">
              <p className="text-xs text-purple-400">VALUE</p>
              <p className="text-lg font-bold text-white">{stats.value}</p>
            </div>
            <div className="bg-orange-500/10 rounded-lg px-4 py-2">
              <p className="text-xs text-orange-400">FUN</p>
              <p className="text-lg font-bold text-white">{stats.fun}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher créateur ou match..."
              className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500"
            >
              <option value="all">Tous les tags</option>
              <option value="SAFE">🛡️ SAFE</option>
              <option value="VALUE">💎 VALUE</option>
              <option value="FUN">🎲 FUN</option>
            </select>

            <select
              value={selectedSport}
              onChange={(e) => setSelectedSport(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500"
            >
              <option value="all">Tous les sports</option>
              <option value="Football">⚽ Football</option>
              <option value="Tennis">🎾 Tennis</option>
              <option value="Basketball">🏀 Basketball</option>
              <option value="E-Sport">🎮 E-Sport</option>
            </select>
          </div>
        </div>
      </GlassCard>

      <div className="space-y-4">
        {filteredPredictions.length === 0 ? (
          <GlassCard className="p-8 text-center">
            <p className="text-slate-400">
              {searchQuery || selectedTag !== 'all' || selectedSport !== 'all'
                ? 'Aucune prédiction ne correspond aux filtres'
                : 'Aucune prédiction validée pour le moment'}
            </p>
          </GlassCard>
        ) : (
          filteredPredictions.map((prediction) => (
            <GlassCard
              key={prediction.id}
              className="p-6 hover:border-cyan-500/50 transition-all cursor-pointer"
              onClick={() => navigate(`/membres/${prediction.creator.username}`)}
            >
              <div className="flex items-start gap-4">
                <Avatar
                  src={prediction.creator?.avatar_url}
                  alt={prediction.creator?.display_name}
                  size="md"
                  isPrime={prediction.creator?.rep_points > 50}
                />

                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className="text-white font-bold hover:text-cyan-400 transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/membres/${prediction.creator.username}`);
                      }}
                    >
                      {prediction.creator?.display_name}
                    </span>
                    <span className="text-slate-400 text-sm">
                      @{prediction.creator?.username}
                    </span>
                    <span className="text-slate-500 text-xs">•</span>
                    <span className="text-slate-500 text-xs">
                      {new Date(prediction.validated_at).toLocaleDateString('fr-FR', {
                        day: '2-digit',
                        month: 'short'
                      })}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mb-3">
                    {getTagBadge(prediction.tag)}
                    <span className="text-slate-400 text-sm">
                      {prediction.sport}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-slate-400">
                      ⭐ {prediction.confidence_level}/5
                    </span>
                  </div>

                  <div className="bg-slate-800/50 rounded-lg p-4 mb-3">
                    <h4 className="text-lg font-bold text-white mb-2">
                      {prediction.home_team} vs {prediction.away_team}
                    </h4>
                    <p className="text-sm text-slate-400 mb-2">
                      {prediction.competition || 'Compétition non spécifiée'}
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="text-white font-semibold">Pronostic:</span>
                      <span className="text-cyan-400 font-bold">
                        {prediction.prediction_choice === 'home'
                          ? `🏠 ${prediction.home_team}`
                          : prediction.prediction_choice === 'away'
                          ? `✈️ ${prediction.away_team}`
                          : '🤝 Match Nul'}
                      </span>
                    </div>
                  </div>

                  {prediction.analysis_text && (
                    <p className="text-sm text-slate-300 mb-3 line-clamp-3">
                      {prediction.analysis_text}
                    </p>
                  )}

                  <div
                    className={`flex items-center justify-between p-3 rounded-lg ${
                      prediction.is_correct
                        ? 'bg-emerald-500/20 border border-emerald-500/30'
                        : 'bg-red-500/20 border border-red-500/30'
                    }`}
                  >
                    <span
                      className={`font-bold ${
                        prediction.is_correct ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {prediction.is_correct ? '✅ CORRECT' : '❌ INCORRECT'}
                    </span>
                    {prediction.is_correct && (
                      <span className="text-cyan-400 text-sm font-semibold">
                        +{prediction.tag === 'SAFE' ? 5 : prediction.tag === 'VALUE' ? 10 : 3} REP
                      </span>
                    )}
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
