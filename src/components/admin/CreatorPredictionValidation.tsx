import { useState, useEffect } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { Button } from '../ui/Button';
import { Check, X, AlertCircle, Trophy, Star } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

export function CreatorPredictionValidation() {
  const { user } = useAuth();
  const [predictions, setPredictions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);

  useEffect(() => {
    loadPredictions();
  }, []);

  const loadPredictions = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from('creator_predictions')
      .select(`
        *,
        creator:creator_user_id (
          id,
          username,
          display_name,
          avatar_url
        )
      `)
      .eq('status', 'finished')
      .is('result', null)
      .order('start_time', { ascending: false });

    if (data) {
      setPredictions(data);
    }

    if (error) {
      console.error('Error loading predictions:', error);
    }

    setLoading(false);
  };

  const validatePrediction = async (predictionId: string, result: 'home' | 'away' | 'draw' | 'void') => {
    setProcessing(predictionId);

    try {
      const { error } = await supabase
        .from('creator_predictions')
        .update({
          result,
          status: 'finished',
          validated_at: new Date().toISOString(),
          validated_by_user_id: user?.id,
        })
        .eq('id', predictionId);

      if (error) {
        alert('Erreur lors de la validation');
        throw error;
      }

      await loadPredictions();
    } catch (error) {
      console.error('Error validating prediction:', error);
    } finally {
      setProcessing(null);
    }
  };

  const getPredictionLabel = (choice: string) => {
    switch (choice) {
      case 'home':
        return '🏠 Domicile';
      case 'away':
        return '✈️ Extérieur';
      case 'draw':
        return '🤝 Nul';
      default:
        return '❓';
    }
  };

  const getTagColor = (tag: string) => {
    switch (tag) {
      case 'SAFE':
        return 'bg-emerald-500/20 text-emerald-400';
      case 'VALUE':
        return 'bg-cyan-500/20 text-cyan-400';
      case 'FUN':
        return 'bg-yellow-500/20 text-yellow-400';
      default:
        return 'bg-slate-500/20 text-slate-400';
    }
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-400">Chargement des prédictions...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {predictions.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle size={24} className="text-purple-400" />
            <h3 className="text-xl font-bold text-white">
              {predictions.length} PRÉDICTIONS CRÉATEURS EN ATTENTE
            </h3>
          </div>
          <p className="text-slate-400 text-sm mb-4">
            Ces prédictions créateurs sont terminées et attendent validation du résultat.
          </p>

          <div className="space-y-4">
            {predictions.map((prediction) => (
              <GlassCard key={prediction.id} className="p-6 border-2 border-purple-500/30">
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={prediction.creator.avatar_url || '/default-avatar.png'}
                        alt={prediction.creator.display_name}
                        className="w-10 h-10 rounded-full"
                      />
                      <div>
                        <p className="text-white font-bold">{prediction.creator.display_name}</p>
                        <p className="text-slate-400 text-sm">@{prediction.creator.username}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-lg text-xs font-bold ${getTagColor(prediction.tag)}`}>
                        #{prediction.tag}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-yellow-400">
                      {[...Array(prediction.confidence_level)].map((_, i) => (
                        <Star key={i} size={16} className="fill-yellow-400" />
                      ))}
                    </div>
                  </div>

                  <div className="text-center mb-4">
                    <div className="text-slate-400 text-xs mb-1">{prediction.sport} • {prediction.competition}</div>
                    <h4 className="text-lg font-bold text-white mb-2">
                      {prediction.home_team} vs {prediction.away_team}
                    </h4>
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-500/20 border border-purple-500">
                      <span className="text-purple-400 font-bold text-sm">PRONOSTIC:</span>
                      <span className="text-white font-bold">
                        {getPredictionLabel(prediction.prediction_choice)}
                      </span>
                    </div>
                  </div>

                  <div className="bg-slate-800/50 rounded-lg p-4 mb-4">
                    <p className="text-slate-300 text-sm">{prediction.analysis_text}</p>
                  </div>

                  <div className="text-slate-500 text-xs text-center mb-4">
                    Match du {new Date(prediction.start_time).toLocaleString('fr-FR')}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-bold text-slate-300 mb-2">Valider le résultat réel :</p>
                  <div className="grid grid-cols-3 gap-2">
                    <Button
                      onClick={() => validatePrediction(prediction.id, 'home')}
                      disabled={processing === prediction.id}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white"
                    >
                      <Trophy size={16} className="mr-1" />
                      Domicile
                    </Button>
                    <Button
                      onClick={() => validatePrediction(prediction.id, 'draw')}
                      disabled={processing === prediction.id}
                      className="bg-yellow-600 hover:bg-yellow-700 text-white"
                    >
                      <Check size={16} className="mr-1" />
                      Nul
                    </Button>
                    <Button
                      onClick={() => validatePrediction(prediction.id, 'away')}
                      disabled={processing === prediction.id}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      <Trophy size={16} className="mr-1" />
                      Extérieur
                    </Button>
                  </div>
                  <Button
                    onClick={() => validatePrediction(prediction.id, 'void')}
                    disabled={processing === prediction.id}
                    variant="secondary"
                    className="w-full"
                  >
                    <X size={16} className="mr-2" />
                    Annuler le match
                  </Button>
                </div>

                {processing === prediction.id && (
                  <div className="mt-4 text-center">
                    <div className="inline-flex items-center gap-2 text-purple-400">
                      <div className="w-4 h-4 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
                      <span className="text-sm">Validation en cours...</span>
                    </div>
                  </div>
                )}
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {predictions.length === 0 && (
        <div className="text-center py-12">
          <Trophy size={48} className="mx-auto text-slate-600 mb-4" />
          <p className="text-slate-400 text-lg">Aucune prédiction créateur à valider</p>
          <p className="text-slate-500 text-sm mt-2">
            Les prédictions terminées apparaîtront ici automatiquement
          </p>
        </div>
      )}
    </div>
  );
}
