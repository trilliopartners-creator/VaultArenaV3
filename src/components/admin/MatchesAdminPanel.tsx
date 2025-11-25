import React, { useState, useEffect } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { Button } from '../ui/Button';
import { Trophy, Plus, Edit, Trash2, Play, CheckCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { CreateMatchModal } from '../arena/CreateMatchModal';
import type { MatchFormData } from '../arena/CreateMatchModal';

export function MatchesAdminPanel() {
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingMatch, setEditingMatch] = useState<any>(null);

  useEffect(() => {
    loadMatches();
  }, []);

  const loadMatches = async () => {
    try {
      const { data, error } = await supabase
        .from('matches')
        .select('*')
        .order('start_time', { ascending: false });

      if (error) throw error;
      setMatches(data || []);
    } catch (error) {
      console.error('Error loading matches:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMatch = async (matchData: MatchFormData) => {
    try {
      const { error } = await supabase.from('matches').insert([{
        sport: matchData.sport,
        competition: matchData.competition || null,
        home_team: matchData.homeTeam,
        away_team: matchData.awayTeam,
        start_time: new Date(matchData.startTime).toISOString(),
        status: matchData.status,
        is_prime_exclusive: matchData.isPrimeExclusive,
        is_pinned: matchData.is_pinned,
        is_boosted: matchData.is_boosted,
        bonus_multiplier: matchData.bonus_multiplier,
        match_type: matchData.match_type,
        bonus_description: matchData.bonus_description || null,
      }]);

      if (error) throw error;

      alert('Match créé avec succès !');
      setShowCreateModal(false);
      loadMatches();
    } catch (error: any) {
      console.error('Error creating match:', error);
      alert('Erreur: ' + error.message);
    }
  };

  const handleUpdateMatch = async (matchData: MatchFormData) => {
    if (!editingMatch) return;

    try {
      const { error } = await supabase
        .from('matches')
        .update({
          sport: matchData.sport,
          competition: matchData.competition || null,
          home_team: matchData.homeTeam,
          away_team: matchData.awayTeam,
          start_time: new Date(matchData.startTime).toISOString(),
          status: matchData.status,
          is_prime_exclusive: matchData.isPrimeExclusive,
          is_pinned: matchData.is_pinned,
          is_boosted: matchData.is_boosted,
          bonus_multiplier: matchData.bonus_multiplier,
          match_type: matchData.match_type,
          bonus_description: matchData.bonus_description || null,
        })
        .eq('id', editingMatch.id);

      if (error) throw error;

      alert('Match mis à jour avec succès !');
      setEditingMatch(null);
      loadMatches();
    } catch (error: any) {
      console.error('Error updating match:', error);
      alert('Erreur: ' + error.message);
    }
  };

  const handleDeleteMatch = async (matchId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce match ?')) return;

    try {
      const { error } = await supabase
        .from('matches')
        .delete()
        .eq('id', matchId);

      if (error) throw error;

      alert('Match supprimé avec succès !');
      loadMatches();
    } catch (error: any) {
      console.error('Error deleting match:', error);
      alert('Erreur: ' + error.message);
    }
  };

  const handleSetLive = async (matchId: string) => {
    try {
      const { error } = await supabase
        .from('matches')
        .update({ status: 'live' })
        .eq('id', matchId);

      if (error) throw error;
      loadMatches();
    } catch (error: any) {
      console.error('Error setting live:', error);
      alert('Erreur: ' + error.message);
    }
  };

  const handleFinishMatch = async (matchId: string, result: string) => {
    try {
      const { error } = await supabase
        .from('matches')
        .update({
          status: 'finished',
          result: result
        })
        .eq('id', matchId);

      if (error) throw error;
      loadMatches();
    } catch (error: any) {
      console.error('Error finishing match:', error);
      alert('Erreur: ' + error.message);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'upcoming':
        return <span className="px-2 py-1 rounded bg-slate-500/20 text-slate-300 text-xs">À venir</span>;
      case 'live':
        return <span className="px-2 py-1 rounded bg-red-500/20 text-red-400 text-xs font-bold">🔴 LIVE</span>;
      case 'finished':
        return <span className="px-2 py-1 rounded bg-emerald-500/20 text-emerald-400 text-xs">✅ Terminé</span>;
      default:
        return <span className="px-2 py-1 rounded bg-slate-600/20 text-slate-400 text-xs">{status}</span>;
    }
  };

  if (loading) {
    return (
      <GlassCard className="p-8 text-center">
        <p className="text-slate-400">Chargement des matchs...</p>
      </GlassCard>
    );
  }

  return (
    <>
      <GlassCard className="p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-2xl font-bold text-white flex items-center gap-2">
              <Trophy className="text-red-500" size={28} />
              Gestion des Matchs
            </h3>
            <p className="text-slate-400 text-sm mt-1">
              Créez, modifiez et gérez tous les matchs de l'Arena
            </p>
          </div>
          <Button
            variant="primary"
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2"
          >
            <Plus size={18} />
            Créer un match
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
          <div className="bg-slate-800/50 rounded-lg p-4">
            <p className="text-slate-400 text-sm">Total matchs</p>
            <p className="text-2xl font-bold text-white mt-1">{matches.length}</p>
          </div>
          <div className="bg-slate-800/50 rounded-lg p-4">
            <p className="text-slate-400 text-sm">À venir</p>
            <p className="text-2xl font-bold text-slate-300 mt-1">
              {matches.filter(m => m.status === 'upcoming').length}
            </p>
          </div>
          <div className="bg-slate-800/50 rounded-lg p-4">
            <p className="text-slate-400 text-sm">Live</p>
            <p className="text-2xl font-bold text-red-400 mt-1">
              {matches.filter(m => m.status === 'live').length}
            </p>
          </div>
          <div className="bg-slate-800/50 rounded-lg p-4">
            <p className="text-slate-400 text-sm">Terminés</p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">
              {matches.filter(m => m.status === 'finished').length}
            </p>
          </div>
        </div>
      </GlassCard>

      <GlassCard className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left p-4 text-slate-400 font-semibold">Match</th>
                <th className="text-center p-4 text-slate-400 font-semibold">Sport</th>
                <th className="text-center p-4 text-slate-400 font-semibold">Date</th>
                <th className="text-center p-4 text-slate-400 font-semibold">Statut</th>
                <th className="text-center p-4 text-slate-400 font-semibold">Résultat</th>
                <th className="text-center p-4 text-slate-400 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {matches.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    Aucun match créé. Cliquez sur "Créer un match" pour commencer.
                  </td>
                </tr>
              ) : (
                matches.map((match) => (
                  <tr key={match.id} className="border-b border-slate-800 hover:bg-slate-800/30">
                    <td className="p-4">
                      <div className="text-white font-semibold">
                        {match.home_team} vs {match.away_team}
                      </div>
                      {match.competition && (
                        <div className="text-slate-400 text-xs">{match.competition}</div>
                      )}
                      <div className="flex gap-2 mt-1">
                        {match.is_pinned && (
                          <span className="text-xs px-2 py-0.5 rounded bg-orange-500/20 text-orange-400">
                            📌 PIN
                          </span>
                        )}
                        {match.is_boosted && (
                          <span className="text-xs px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-400">
                            ⚡ BOOST
                          </span>
                        )}
                        {match.is_prime_exclusive && (
                          <span className="text-xs px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-400">
                            ⭐ PRIME
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-center text-white">{match.sport}</td>
                    <td className="p-4 text-center text-slate-300 text-sm">
                      {new Date(match.start_time).toLocaleDateString('fr-FR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td className="p-4 text-center">{getStatusBadge(match.status)}</td>
                    <td className="p-4 text-center">
                      {match.result ? (
                        <span className="text-emerald-400 font-bold">
                          {match.result === 'home' ? match.home_team :
                           match.result === 'away' ? match.away_team :
                           match.result === 'draw' ? 'Match Nul' : 'VOID'}
                        </span>
                      ) : (
                        <span className="text-slate-500">-</span>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex gap-1 justify-center flex-wrap">
                        <Button
                          variant="ghost"
                          onClick={() => setEditingMatch(match)}
                          className="text-xs px-2 py-1"
                          title="Modifier"
                        >
                          <Edit size={14} />
                        </Button>

                        {match.status === 'upcoming' && (
                          <Button
                            variant="ghost"
                            onClick={() => handleSetLive(match.id)}
                            className="text-xs px-2 py-1 text-red-400"
                            title="Passer en Live"
                          >
                            <Play size={14} />
                          </Button>
                        )}

                        {match.status === 'live' && (
                          <>
                            <Button
                              variant="ghost"
                              onClick={() => handleFinishMatch(match.id, 'home')}
                              className="text-xs px-2 py-1 text-emerald-400"
                              title={`Victoire ${match.home_team}`}
                            >
                              ✅1
                            </Button>
                            <Button
                              variant="ghost"
                              onClick={() => handleFinishMatch(match.id, 'away')}
                              className="text-xs px-2 py-1 text-emerald-400"
                              title={`Victoire ${match.away_team}`}
                            >
                              ✅2
                            </Button>
                            {match.match_type === '3-way' && (
                              <Button
                                variant="ghost"
                                onClick={() => handleFinishMatch(match.id, 'draw')}
                                className="text-xs px-2 py-1 text-blue-400"
                                title="Match Nul"
                              >
                                🤝
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              onClick={() => handleFinishMatch(match.id, 'void')}
                              className="text-xs px-2 py-1 text-slate-400"
                              title="Annuler"
                            >
                              ❌
                            </Button>
                          </>
                        )}

                        <Button
                          variant="ghost"
                          onClick={() => handleDeleteMatch(match.id)}
                          className="text-xs px-2 py-1 text-red-400"
                          title="Supprimer"
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {(showCreateModal || editingMatch) && (
        <CreateMatchModal
          onClose={() => {
            setShowCreateModal(false);
            setEditingMatch(null);
          }}
          onCreateMatch={editingMatch ? handleUpdateMatch : handleCreateMatch}
          editMatch={editingMatch}
        />
      )}
    </>
  );
}
