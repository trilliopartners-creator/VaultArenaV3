import React, { useState, useEffect } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { Button } from '../ui/Button';
import { Trophy, TrendingUp, Target, Edit, Trash2, CheckCircle, Users } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { CreatorPredictionForm } from './CreatorPredictionForm';

export function CreatorDashboard() {
  const { profile } = useAuth();
  const [myPredictions, setMyPredictions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPrediction, setEditingPrediction] = useState<any>(null);
  const [validatingId, setValidatingId] = useState<string | null>(null);

  useEffect(() => {
    loadMyPredictions();
  }, [profile?.id]);

  const loadMyPredictions = async () => {
    if (!profile?.id) return;

    try {
      const { data, error } = await supabase
        .from('creator_predictions')
        .select('*, validation_votes(*)')
        .eq('creator_user_id', profile.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMyPredictions(data || []);
    } catch (error) {
      console.error('Error loading predictions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleValidateResult = async (predictionId: string, isCorrect: boolean) => {
    setValidatingId(predictionId);

    try {
      const { error } = await supabase
        .from('creator_predictions')
        .update({
          is_correct: isCorrect,
          status: 'finished',
          validated_at: new Date().toISOString(),
          validated_by: profile?.id
        })
        .eq('id', predictionId);

      if (error) throw error;

      if (isCorrect) {
        const prediction = myPredictions.find(p => p.id === predictionId);
        const repReward = prediction?.tag === 'SAFE' ? 5 : prediction?.tag === 'VALUE' ? 10 : 3;

        await supabase.rpc('increment_rep_points', {
          user_id: profile?.id,
          amount: repReward
        });
      }

      alert(isCorrect ? '✅ Prédiction validée comme CORRECTE !' : '❌ Prédiction validée comme INCORRECTE');
      loadMyPredictions();
    } catch (error: any) {
      console.error('Error validating:', error);
      alert('Erreur: ' + error.message);
    } finally {
      setValidatingId(null);
    }
  };

  const handleDelete = async (predictionId: string) => {
    if (!confirm('Supprimer cette prédiction ?')) return;

    try {
      const { error } = await supabase
        .from('creator_predictions')
        .delete()
        .eq('id', predictionId);

      if (error) throw error;

      alert('✅ Prédiction supprimée !');
      loadMyPredictions();
    } catch (error: any) {
      console.error('Error deleting:', error);
      alert('Erreur: ' + error.message);
    }
  };

  const handlePredictionCreated = () => {
    setShowForm(false);
    setEditingPrediction(null);
    loadMyPredictions();
  };

  const stats = {
    total: myPredictions.length,
    won: myPredictions.filter(p => p.is_correct === true).length,
    lost: myPredictions.filter(p => p.is_correct === false).length,
    pending: myPredictions.filter(p => p.is_correct === null).length,
    winrate: myPredictions.filter(p => p.is_correct !== null).length > 0
      ? Math.round((myPredictions.filter(p => p.is_correct === true).length / myPredictions.filter(p => p.is_correct !== null).length) * 100)
      : 0
  };

  const getTagBadge = (tag: string) => {
    switch (tag) {
      case 'SAFE':
        return <span className="px-2 py-1 rounded bg-green-500/20 text-green-400 text-xs font-bold">🛡️ SAFE</span>;
      case 'VALUE':
        return <span className="px-2 py-1 rounded bg-purple-500/20 text-purple-400 text-xs font-bold">💎 VALUE</span>;
      case 'FUN':
        return <span className="px-2 py-1 rounded bg-orange-500/20 text-orange-400 text-xs font-bold">🎲 FUN</span>;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <GlassCard className="p-8 text-center">
        <p className="text-slate-400">Chargement...</p>
      </GlassCard>
    );
  }

  return (
    <>
      <GlassCard className="p-6 mb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-2xl font-bold text-white flex items-center gap-2">
              <Target className="text-purple-500" size={28} />
              Mon Dashboard Créateur
            </h3>
            <p className="text-slate-400 text-sm mt-1">
              Gérez vos prédictions et validez vos résultats
            </p>
          </div>
          <Button
            variant="primary"
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2"
          >
            + Nouvelle Prédiction
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-slate-800/50 rounded-lg p-4">
            <p className="text-slate-400 text-sm">Total</p>
            <p className="text-2xl font-bold text-white mt-1">{stats.total}</p>
          </div>
          <div className="bg-emerald-500/10 rounded-lg p-4">
            <p className="text-emerald-400 text-sm">Gagnées</p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">{stats.won}</p>
          </div>
          <div className="bg-red-500/10 rounded-lg p-4">
            <p className="text-red-400 text-sm">Perdues</p>
            <p className="text-2xl font-bold text-red-400 mt-1">{stats.lost}</p>
          </div>
          <div className="bg-slate-500/10 rounded-lg p-4">
            <p className="text-slate-400 text-sm">En attente</p>
            <p className="text-2xl font-bold text-slate-300 mt-1">{stats.pending}</p>
          </div>
          <div className="bg-purple-500/10 rounded-lg p-4">
            <p className="text-purple-400 text-sm">Winrate</p>
            <p className="text-2xl font-bold text-purple-400 mt-1">{stats.winrate}%</p>
          </div>
        </div>
      </GlassCard>

      <div className="space-y-4">
        {myPredictions.length === 0 ? (
          <GlassCard className="p-8 text-center">
            <p className="text-slate-400 mb-4">Vous n'avez pas encore de prédictions</p>
            <Button variant="primary" onClick={() => setShowForm(true)}>
              Créer ma première prédiction
            </Button>
          </GlassCard>
        ) : (
          myPredictions.map((prediction) => (
            <GlassCard key={prediction.id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {getTagBadge(prediction.tag)}
                    <span className="text-slate-400 text-sm">
                      {prediction.sport} • {prediction.competition}
                    </span>
                  </div>
                  <h4 className="text-xl font-bold text-white mb-1">
                    {prediction.home_team} vs {prediction.away_team}
                  </h4>
                  <div className="flex items-center gap-4 text-sm text-slate-400">
                    <span>
                      {new Date(prediction.start_time).toLocaleDateString('fr-FR', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                    <span className="flex items-center gap-1">
                      ⭐ {prediction.confidence_level}/5
                    </span>
                  </div>
                </div>

                {prediction.is_correct === null && (
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setEditingPrediction(prediction);
                        setShowForm(true);
                      }}
                      className="text-xs px-3 py-1"
                      title="Modifier"
                    >
                      <Edit size={16} />
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => handleDelete(prediction.id)}
                      className="text-xs px-3 py-1 text-red-400"
                      title="Supprimer"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                )}
              </div>

              <div className="bg-slate-800/50 rounded-lg p-4 mb-4">
                <p className="text-sm text-slate-400 mb-2">Mon Pronostic</p>
                <p className="text-white font-bold text-lg">
                  {prediction.prediction_choice === 'home'
                    ? `🏠 ${prediction.home_team}`
                    : prediction.prediction_choice === 'away'
                    ? `✈️ ${prediction.away_team}`
                    : '🤝 Match Nul'}
                </p>
              </div>

              <div className="bg-slate-800/50 rounded-lg p-4 mb-4">
                <p className="text-sm text-slate-400 mb-2">Mon Analyse</p>
                <p className="text-slate-300 text-sm">{prediction.analysis_text}</p>
              </div>

              {prediction.is_correct === null && prediction.status === 'upcoming' && (
                <div className="border-t border-slate-700 pt-4">
                  <p className="text-sm text-slate-400 mb-3">
                    Valider le résultat (une fois le match terminé)
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="primary"
                      onClick={() => handleValidateResult(prediction.id, true)}
                      disabled={validatingId === prediction.id}
                      className="flex-1 bg-emerald-500 hover:bg-emerald-600"
                    >
                      <CheckCircle size={18} className="mr-2" />
                      ✅ Correct
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => handleValidateResult(prediction.id, false)}
                      disabled={validatingId === prediction.id}
                      className="flex-1"
                    >
                      ❌ Incorrect
                    </Button>
                  </div>
                  <p className="text-xs text-slate-500 mt-2 text-center">
                    💡 Ou attendez 3 validations de membres PRIME pour auto-validation
                  </p>
                </div>
              )}

              {prediction.is_correct !== null && (
                <div
                  className={`border-t pt-4 ${
                    prediction.is_correct ? 'border-emerald-500/30' : 'border-red-500/30'
                  }`}
                >
                  <div
                    className={`text-center py-3 rounded-lg ${
                      prediction.is_correct
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}
                  >
                    {prediction.is_correct ? (
                      <span className="font-bold text-lg">✅ PRÉDICTION CORRECTE</span>
                    ) : (
                      <span className="font-bold text-lg">❌ PRÉDICTION INCORRECTE</span>
                    )}
                  </div>
                </div>
              )}

              {prediction.validation_votes && prediction.validation_votes.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-700">
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <Users size={16} />
                    <span>{prediction.validation_votes.length} vote(s) de membres PRIME</span>
                  </div>
                </div>
              )}
            </GlassCard>
          ))
        )}
      </div>

      {(showForm || editingPrediction) && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="max-w-4xl w-full my-8">
            <CreatorPredictionForm
              onClose={() => {
                setShowForm(false);
                setEditingPrediction(null);
              }}
              onSuccess={handlePredictionCreated}
              editingPrediction={editingPrediction}
            />
          </div>
        </div>
      )}
    </>
  );
}
