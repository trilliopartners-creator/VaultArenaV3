import { useState } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { Avatar } from '../ui/Avatar';
import { Chip } from '../ui/Chip';
import { Heart, Eye, Star, Edit2, Trash2, Trophy, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

interface CreatorPredictionCardProps {
  prediction: any;
  creator: any;
  onEdit?: () => void;
  onDelete?: () => void;
  onRefresh: () => void;
  isCreator?: boolean;
  isAdmin?: boolean;
}

export function CreatorPredictionCard({
  prediction,
  creator,
  onEdit,
  onDelete,
  onRefresh,
  isCreator,
  isAdmin,
}: CreatorPredictionCardProps) {
  const { user } = useAuth();
  const [hasLiked, setHasLiked] = useState(false);
  const [likeLoading, setLikeLoading] = useState(false);

  const getTagColor = (tag: string) => {
    switch (tag) {
      case 'SAFE':
        return 'bg-emerald-500/20 border-emerald-500 text-emerald-400';
      case 'VALUE':
        return 'bg-cyan-500/20 border-cyan-500 text-cyan-400';
      case 'FUN':
        return 'bg-yellow-500/20 border-yellow-500 text-yellow-400';
      default:
        return 'bg-slate-500/20 border-slate-500 text-slate-400';
    }
  };

  const getPredictionIcon = (choice: string) => {
    switch (choice) {
      case 'home':
        return '🏠';
      case 'away':
        return '✈️';
      case 'draw':
        return '🤝';
      default:
        return '❓';
    }
  };

  const getPredictionLabel = (choice: string) => {
    switch (choice) {
      case 'home':
        return 'Victoire Domicile';
      case 'away':
        return 'Victoire Extérieur';
      case 'draw':
        return 'Match Nul';
      default:
        return 'Inconnu';
    }
  };

  const handleLike = async () => {
    if (!user) return;
    setLikeLoading(true);

    try {
      if (hasLiked) {
        await supabase
          .from('creator_prediction_likes')
          .delete()
          .eq('prediction_id', prediction.id)
          .eq('user_id', user.id);
        setHasLiked(false);
      } else {
        await supabase
          .from('creator_prediction_likes')
          .insert([{
            prediction_id: prediction.id,
            user_id: user.id,
          }]);
        setHasLiked(true);
      }
      onRefresh();
    } catch (error) {
      console.error('Error toggling like:', error);
    } finally {
      setLikeLoading(false);
    }
  };

  const getResultBadge = () => {
    if (prediction.status !== 'finished' || !prediction.result) return null;

    if (prediction.result === 'void' || prediction.result === 'cancelled') {
      return (
        <div className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-slate-500/20 border border-slate-500 text-slate-400 text-sm font-bold">
          <X size={14} />
          Annulé
        </div>
      );
    }

    if (prediction.is_correct) {
      return (
        <div className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500 text-emerald-400 text-sm font-bold">
          <Trophy size={14} />
          Prédiction correcte !
        </div>
      );
    } else {
      return (
        <div className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-red-500/20 border border-red-500 text-red-400 text-sm font-bold">
          <X size={14} />
          Prédiction incorrecte
        </div>
      );
    }
  };

  return (
    <GlassCard className="p-6" hover>
      <div className="flex items-start gap-4">
        <Avatar
          src={creator?.avatar_url}
          alt={creator?.display_name || 'Créateur'}
          size="md"
          isPrime={true}
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-white font-bold">{creator?.display_name}</h3>
              <span className="text-slate-400 text-sm">@{creator?.username}</span>
              <span className={`px-2 py-1 rounded text-xs font-bold border ${getTagColor(prediction.tag)}`}>
                #{prediction.tag.toLowerCase()}
              </span>
              <Chip variant="status">{prediction.status}</Chip>
            </div>

            {(isCreator || isAdmin) && (
              <div className="flex gap-2">
                {isCreator && onEdit && (
                  <button
                    onClick={onEdit}
                    className="text-cyan-400 hover:text-cyan-300 p-2 transition-colors"
                    title="Modifier"
                  >
                    <Edit2 size={16} />
                  </button>
                )}
                {(isCreator || isAdmin) && onDelete && (
                  <button
                    onClick={onDelete}
                    className="text-red-400 hover:text-red-300 p-2 transition-colors"
                    title="Supprimer"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <div className="text-slate-400 text-xs mb-1">Sport</div>
              <Chip variant="sport">{prediction.sport}</Chip>
            </div>
            <div className="md:col-span-2">
              <div className="text-slate-400 text-xs mb-1">Match</div>
              <div className="text-white font-semibold text-lg">
                {prediction.home_team} vs {prediction.away_team}
              </div>
              {prediction.competition && (
                <div className="text-slate-400 text-sm">{prediction.competition}</div>
              )}
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-900/20 to-slate-800/30 rounded-lg p-4 mb-3 border border-purple-500/20">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-purple-400 font-bold text-sm">MON PRONOSTIC</span>
              <div className="flex items-center gap-1">
                {[...Array(prediction.confidence_level)].map((_, i) => (
                  <Star key={i} size={12} className="fill-yellow-400 text-yellow-400" />
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">{getPredictionIcon(prediction.prediction_choice)}</span>
              <span className="text-white font-bold text-lg">
                {getPredictionLabel(prediction.prediction_choice)}
              </span>
            </div>
            <div className="text-slate-300 text-sm whitespace-pre-wrap">
              {prediction.analysis_text}
            </div>
          </div>

          {getResultBadge()}

          <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-700">
            <div className="flex items-center gap-4 text-sm text-slate-400">
              <span className="flex items-center gap-1">
                <Eye size={16} />
                {prediction.views_count || 0}
              </span>
              <button
                onClick={handleLike}
                disabled={likeLoading}
                className={`flex items-center gap-1 transition-colors ${
                  hasLiked ? 'text-red-400' : 'hover:text-red-400'
                }`}
              >
                <Heart size={16} className={hasLiked ? 'fill-red-400' : ''} />
                {prediction.likes_count || 0}
              </button>
            </div>

            <span className="text-slate-500 text-sm">
              {new Date(prediction.start_time).toLocaleString('fr-FR', {
                dateStyle: 'short',
                timeStyle: 'short',
              })}
            </span>
          </div>
        </div>
      </div>
    </GlassCard>
  );
}
