import { useState, useEffect } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { Button } from '../ui/Button';
import { Target, Plus, Edit, Trash, Check } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface Mission {
  id: string;
  mission_key: string;
  title: string;
  description: string;
  mission_type: string;
  required_count: number;
  rep_reward: number;
  is_active: boolean;
  reset_frequency: string;
  icon: string;
  created_at: string;
}

export function MissionAdminPanel() {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const [formData, setFormData] = useState({
    mission_key: '',
    title: '',
    description: '',
    mission_type: 'predictions',
    required_count: 1,
    rep_reward: 10,
    is_active: true,
    reset_frequency: 'once',
    icon: '🎯'
  });

  useEffect(() => {
    loadMissions();
  }, []);

  const loadMissions = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('missions')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setMissions(data);
    }
    setLoading(false);
  };

  const handleCreate = async () => {
    const { error } = await supabase
      .from('missions')
      .insert([formData]);

    if (error) {
      alert('❌ Erreur: ' + error.message);
    } else {
      alert('✅ Mission créée !');
      setShowCreate(false);
      resetForm();
      loadMissions();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer cette mission ?')) return;

    const { error } = await supabase
      .from('missions')
      .delete()
      .eq('id', id);

    if (error) {
      alert('❌ Erreur: ' + error.message);
    } else {
      alert('✅ Mission supprimée !');
      loadMissions();
    }
  };

  const toggleActive = async (mission: Mission) => {
    const { error } = await supabase
      .from('missions')
      .update({ is_active: !mission.is_active })
      .eq('id', mission.id);

    if (!error) {
      loadMissions();
    }
  };

  const resetForm = () => {
    setFormData({
      mission_key: '',
      title: '',
      description: '',
      mission_type: 'predictions',
      required_count: 1,
      rep_reward: 10,
      is_active: true,
      reset_frequency: 'once',
      icon: '🎯'
    });
  };

  const getMissionTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      predictions: 'Faire des prédictions',
      wins: 'Gagner des matchs',
      streak: 'Faire une série',
      referrals: 'Parrainer des membres',
      shop: 'Acheter dans la boutique',
      login: 'Se connecter',
      social: 'Partager sur les réseaux'
    };
    return types[type] || type;
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-400">Chargement...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
          <Target size={28} className="text-emerald-400" />
          Gestion des Missions ({missions.length})
        </h2>
        <Button onClick={() => setShowCreate(true)} className="bg-gradient-to-r from-emerald-500 to-teal-500">
          <Plus size={18} />
          Nouvelle Mission
        </Button>
      </div>

      {showCreate && (
        <GlassCard className="p-6">
          <h3 className="text-xl font-bold text-white mb-4">Créer une Mission</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-300 mb-2">Clé Mission</label>
              <input
                type="text"
                value={formData.mission_key}
                onChange={(e) => setFormData({ ...formData, mission_key: e.target.value })}
                className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white"
                placeholder="first_prediction"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-300 mb-2">Icône</label>
              <input
                type="text"
                value={formData.icon}
                onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white"
                placeholder="🎯"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-slate-300 mb-2">Titre</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white"
                placeholder="Titre de la mission"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-slate-300 mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white"
                rows={2}
                placeholder="Description de la mission"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-300 mb-2">Type</label>
              <select
                value={formData.mission_type}
                onChange={(e) => setFormData({ ...formData, mission_type: e.target.value })}
                className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white"
              >
                <option value="predictions">Prédictions</option>
                <option value="wins">Victoires</option>
                <option value="streak">Série</option>
                <option value="referrals">Parrainages</option>
                <option value="shop">Achats</option>
                <option value="login">Connexion</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-300 mb-2">Fréquence</label>
              <select
                value={formData.reset_frequency}
                onChange={(e) => setFormData({ ...formData, reset_frequency: e.target.value })}
                className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white"
              >
                <option value="once">Une fois</option>
                <option value="daily">Quotidien</option>
                <option value="weekly">Hebdomadaire</option>
                <option value="monthly">Mensuel</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-300 mb-2">Objectif</label>
              <input
                type="number"
                value={formData.required_count}
                onChange={(e) => setFormData({ ...formData, required_count: parseInt(e.target.value) })}
                className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-300 mb-2">Récompense (REP)</label>
              <input
                type="number"
                value={formData.rep_reward}
                onChange={(e) => setFormData({ ...formData, rep_reward: parseInt(e.target.value) })}
                className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white"
              />
            </div>

            <div className="md:col-span-2">
              <label className="flex items-center gap-2 text-slate-300">
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="w-5 h-5 rounded"
                />
                Active
              </label>
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <Button onClick={handleCreate} className="flex-1 bg-emerald-500 hover:bg-emerald-600">
              Créer
            </Button>
            <Button onClick={() => setShowCreate(false)} variant="secondary" className="flex-1">
              Annuler
            </Button>
          </div>
        </GlassCard>
      )}

      <div className="space-y-3">
        {missions.map((mission) => (
          <GlassCard key={mission.id} className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl">{mission.icon}</span>
                  <h4 className="text-white font-bold text-lg">{mission.title}</h4>
                  {mission.is_active ? (
                    <span className="px-2 py-1 rounded bg-emerald-500/20 text-emerald-400 text-xs font-bold">
                      ACTIVE
                    </span>
                  ) : (
                    <span className="px-2 py-1 rounded bg-slate-500/20 text-slate-400 text-xs font-bold">
                      INACTIVE
                    </span>
                  )}
                  {mission.is_repeatable && (
                    <span className="px-2 py-1 rounded bg-cyan-500/20 text-cyan-400 text-xs font-bold">
                      RÉPÉTABLE
                    </span>
                  )}
                </div>

                <p className="text-slate-400 text-sm mb-2">{mission.description}</p>

                <div className="flex items-center gap-4 text-sm">
                  <div className="text-slate-400">
                    Type: <span className="text-white">{getMissionTypeLabel(mission.mission_type)}</span>
                  </div>
                  <div className="text-slate-400">
                    Objectif: <span className="text-white">{mission.required_count}</span>
                  </div>
                  <div className="text-slate-400">
                    Fréq: <span className="text-white">{mission.reset_frequency}</span>
                  </div>
                  <div className="text-yellow-400 font-bold">
                    +{mission.rep_reward} REP
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() => toggleActive(mission)}
                  variant="ghost"
                  className="text-xs py-1 px-2"
                >
                  {mission.is_active ? <Check size={14} className="text-emerald-400" /> : <Check size={14} />}
                </Button>
                <Button
                  onClick={() => handleDelete(mission.id)}
                  variant="ghost"
                  className="text-xs py-1 px-2 text-red-400"
                >
                  <Trash size={14} />
                </Button>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
