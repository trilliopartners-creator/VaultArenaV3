import { useState } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { Button } from '../ui/Button';
import { X, Star } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

interface CreatorPredictionFormProps {
  onClose: () => void;
  onSuccess: () => void;
  editingPrediction?: any;
}

export function CreatorPredictionForm({ onClose, onSuccess, editingPrediction }: CreatorPredictionFormProps) {
  const { profile } = useAuth();

  const getTodayDateTime = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const [formData, setFormData] = useState({
    sport: editingPrediction?.sport || 'Football',
    competition: editingPrediction?.competition || '',
    home_team: editingPrediction?.home_team || '',
    away_team: editingPrediction?.away_team || '',
    start_time: editingPrediction?.start_time
      ? new Date(editingPrediction.start_time).toISOString().slice(0, 16)
      : getTodayDateTime(),
    prediction_choice: editingPrediction?.prediction_choice || 'home',
    analysis_text: editingPrediction?.analysis_text || '',
    prediction_type: editingPrediction?.prediction_type || editingPrediction?.tag?.toLowerCase() || 'value',
    confidence_level: editingPrediction?.confidence_level || 3,
  });

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!profile?.id) {
        throw new Error('Vous devez être connecté');
      }

      const data = {
        creator_user_id: profile.id,
        sport: formData.sport,
        competition: formData.competition || null,
        home_team: formData.home_team,
        away_team: formData.away_team,
        start_time: new Date(formData.start_time).toISOString(),
        prediction_choice: formData.prediction_choice,
        analysis_text: formData.analysis_text,
        tag: formData.prediction_type.toUpperCase(),
        prediction_type: formData.prediction_type,
        confidence_level: formData.confidence_level,
        status: 'upcoming',
      };

      if (editingPrediction) {
        const { error } = await supabase
          .from('creator_predictions')
          .update(data)
          .eq('id', editingPrediction.id);

        if (error) throw error;
        alert('✅ Prédiction modifiée avec succès !');
      } else {
        const { error } = await supabase
          .from('creator_predictions')
          .insert([data]);

        if (error) throw error;
        alert('✅ Prédiction créée avec succès !');
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Error saving prediction:', error);
      alert('❌ Erreur: ' + (error.message || 'Erreur lors de la sauvegarde de la prédiction'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassCard className="p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white">
          {editingPrediction ? 'Modifier ma prédiction' : 'Nouvelle prédiction'}
        </h3>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white transition-colors"
        >
          <X size={24} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-slate-400 text-sm mb-2">Sport *</label>
            <select
              value={formData.sport}
              onChange={(e) => setFormData({ ...formData, sport: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500"
              required
            >
              <option value="Football">⚽ Football</option>
              <option value="Tennis">🎾 Tennis</option>
              <option value="Basketball">🏀 Basketball</option>
              <option value="E-Sport">🎮 E-Sport</option>
              <option value="Rugby">🏉 Rugby</option>
              <option value="Volleyball">🏐 Volleyball</option>
              <option value="Handball">🤾 Handball</option>
              <option value="Ice Hockey">🏒 Hockey sur glace</option>
              <option value="Baseball">⚾ Baseball</option>
              <option value="American Football">🏈 Football Américain</option>
              <option value="MMA">🥊 MMA</option>
              <option value="Boxing">🥊 Boxe</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-400 text-sm mb-2">Compétition</label>
            <input
              type="text"
              value={formData.competition}
              onChange={(e) => setFormData({ ...formData, competition: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500"
              placeholder="Ex: Ligue 1, Premier League..."
            />
          </div>

          <div>
            <label className="block text-slate-400 text-sm mb-2">Équipe domicile *</label>
            <input
              type="text"
              value={formData.home_team}
              onChange={(e) => setFormData({ ...formData, home_team: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500"
              placeholder="Équipe à domicile"
              required
            />
          </div>

          <div>
            <label className="block text-slate-400 text-sm mb-2">Équipe extérieure *</label>
            <input
              type="text"
              value={formData.away_team}
              onChange={(e) => setFormData({ ...formData, away_team: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500"
              placeholder="Équipe à l'extérieur"
              required
            />
          </div>

          <div>
            <label className="block text-slate-400 text-sm mb-2">Date et heure du match *</label>
            <input
              type="datetime-local"
              value={formData.start_time}
              onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500"
              required
            />
          </div>

          <div>
            <label className="block text-slate-400 text-sm mb-2">Mon pronostic *</label>
            <select
              value={formData.prediction_choice}
              onChange={(e) => setFormData({ ...formData, prediction_choice: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500"
              required
            >
              {formData.home_team ? (
                <option value="home">🏠 {formData.home_team}</option>
              ) : (
                <option value="home">🏠 Victoire Domicile</option>
              )}

              {formData.away_team ? (
                <option value="away">✈️ {formData.away_team}</option>
              ) : (
                <option value="away">✈️ Victoire Extérieur</option>
              )}

              <option value="draw">🤝 Match Nul</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-400 text-sm mb-2">Type de Prédiction *</label>
            <select
              value={formData.prediction_type}
              onChange={(e) => setFormData({ ...formData, prediction_type: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500"
              required
            >
              <option value="safe">🛡️ SAFE - Pari sûr</option>
              <option value="value">💎 VALUE - Bonne cote</option>
              <option value="fun">🎲 FUN - Pour le plaisir</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-400 text-sm mb-2">Niveau de confiance *</label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setFormData({ ...formData, confidence_level: level })}
                  className="p-2 transition-colors"
                >
                  <Star
                    size={24}
                    className={
                      level <= formData.confidence_level
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-slate-600'
                    }
                  />
                </button>
              ))}
              <span className="text-slate-400 text-sm ml-2">
                {formData.confidence_level}/5
              </span>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-slate-400 text-sm mb-2">Mon analyse détaillée *</label>
          <textarea
            value={formData.analysis_text}
            onChange={(e) => setFormData({ ...formData, analysis_text: e.target.value })}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500"
            rows={6}
            placeholder="Partage ton analyse approfondie : forme des équipes, statistiques, historique, contexte du match, pourquoi tu penses que c'est un bon pari..."
            required
          />
          <p className="text-slate-500 text-xs mt-1">
            Minimum 50 caractères - Sois détaillé pour aider la communauté !
          </p>
        </div>

        <div className="flex gap-3">
          <Button
            type="submit"
            variant="primary"
            disabled={loading || formData.analysis_text.length < 50}
            className="flex-1"
          >
            {loading ? 'Sauvegarde...' : editingPrediction ? 'Modifier' : 'Publier ma prédiction'}
          </Button>
          <Button type="button" variant="secondary" onClick={onClose}>
            Annuler
          </Button>
        </div>
      </form>
    </GlassCard>
  );
}
