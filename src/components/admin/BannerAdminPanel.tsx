import { useState, useEffect } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { Button } from '../ui/Button';
import { Image, Plus, Edit, Trash, Eye, EyeOff } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface Banner {
  id: string;
  name: string;
  description: string;
  image_url: string;
  rarity: string;
  price_rep: number;
  is_available: boolean;
  is_default: boolean;
  requires_badge: string | null;
}

export function BannerAdminPanel() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image_url: '',
    rarity: 'common',
    price_rep: 0,
    is_available: true,
    is_default: false,
    requires_badge: ''
  });

  useEffect(() => {
    loadBanners();
  }, []);

  const loadBanners = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('profile_banners')
      .select('*')
      .order('price_rep');

    if (!error && data) {
      setBanners(data);
    }
    setLoading(false);
  };

  const handleCreate = async () => {
    const { error } = await supabase
      .from('profile_banners')
      .insert([formData]);

    if (error) {
      alert('❌ Erreur: ' + error.message);
    } else {
      alert('✅ Bannière créée !');
      setShowCreate(false);
      resetForm();
      loadBanners();
    }
  };

  const handleUpdate = async () => {
    if (!editingBanner) return;

    const { error } = await supabase
      .from('profile_banners')
      .update(formData)
      .eq('id', editingBanner.id);

    if (error) {
      alert('❌ Erreur: ' + error.message);
    } else {
      alert('✅ Bannière mise à jour !');
      setEditingBanner(null);
      resetForm();
      loadBanners();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer cette bannière ?')) return;

    const { error } = await supabase
      .from('profile_banners')
      .delete()
      .eq('id', id);

    if (error) {
      alert('❌ Erreur: ' + error.message);
    } else {
      alert('✅ Bannière supprimée !');
      loadBanners();
    }
  };

  const toggleAvailability = async (banner: Banner) => {
    const { error } = await supabase
      .from('profile_banners')
      .update({ is_available: !banner.is_available })
      .eq('id', banner.id);

    if (!error) {
      loadBanners();
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      image_url: '',
      rarity: 'common',
      price_rep: 0,
      is_available: true,
      is_default: false,
      requires_badge: ''
    });
  };

  const startEdit = (banner: Banner) => {
    setEditingBanner(banner);
    setFormData({
      name: banner.name,
      description: banner.description || '',
      image_url: banner.image_url,
      rarity: banner.rarity,
      price_rep: banner.price_rep,
      is_available: banner.is_available,
      is_default: banner.is_default,
      requires_badge: banner.requires_badge || ''
    });
    setShowCreate(true);
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'text-slate-400 bg-slate-500/20';
      case 'rare': return 'text-cyan-400 bg-cyan-500/20';
      case 'epic': return 'text-purple-400 bg-purple-500/20';
      case 'legendary': return 'text-yellow-400 bg-yellow-500/20';
      case 'mythic': return 'text-red-400 bg-red-500/20';
      default: return 'text-slate-400 bg-slate-500/20';
    }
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
          <Image size={28} className="text-purple-400" />
          Gestion des Bannières ({banners.length})
        </h2>
        <Button onClick={() => setShowCreate(true)} className="bg-gradient-to-r from-purple-500 to-pink-500">
          <Plus size={18} />
          Nouvelle Bannière
        </Button>
      </div>

      {(showCreate || editingBanner) && (
        <GlassCard className="p-6">
          <h3 className="text-xl font-bold text-white mb-4">
            {editingBanner ? 'Modifier la Bannière' : 'Créer une Bannière'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-300 mb-2">Nom</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white"
                placeholder="Nom de la bannière"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-300 mb-2">Prix (REP)</label>
              <input
                type="number"
                value={formData.price_rep}
                onChange={(e) => setFormData({ ...formData, price_rep: parseInt(e.target.value) })}
                className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-300 mb-2">URL Image</label>
              <input
                type="text"
                value={formData.image_url}
                onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white"
                placeholder="https://..."
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-300 mb-2">Rareté</label>
              <select
                value={formData.rarity}
                onChange={(e) => setFormData({ ...formData, rarity: e.target.value })}
                className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white"
              >
                <option value="common">Common</option>
                <option value="rare">Rare</option>
                <option value="epic">Epic</option>
                <option value="legendary">Legendary</option>
                <option value="mythic">Mythic</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-slate-300 mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white"
                rows={2}
                placeholder="Description de la bannière"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-slate-300">
                <input
                  type="checkbox"
                  checked={formData.is_available}
                  onChange={(e) => setFormData({ ...formData, is_available: e.target.checked })}
                  className="w-5 h-5 rounded"
                />
                Disponible à l'achat
              </label>
            </div>

            <div>
              <label className="flex items-center gap-2 text-slate-300">
                <input
                  type="checkbox"
                  checked={formData.is_default}
                  onChange={(e) => setFormData({ ...formData, is_default: e.target.checked })}
                  className="w-5 h-5 rounded"
                />
                Bannière par défaut
              </label>
            </div>
          </div>

          {formData.image_url && (
            <div className="mt-4">
              <label className="block text-sm font-bold text-slate-300 mb-2">Preview</label>
              <div className="h-32 rounded-lg overflow-hidden">
                <img src={formData.image_url} alt="Preview" className="w-full h-full object-cover" />
              </div>
            </div>
          )}

          <div className="flex gap-3 mt-6">
            <Button
              onClick={editingBanner ? handleUpdate : handleCreate}
              className="flex-1 bg-emerald-500 hover:bg-emerald-600"
            >
              {editingBanner ? 'Mettre à jour' : 'Créer'}
            </Button>
            <Button
              onClick={() => {
                setShowCreate(false);
                setEditingBanner(null);
                resetForm();
              }}
              variant="secondary"
              className="flex-1"
            >
              Annuler
            </Button>
          </div>
        </GlassCard>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {banners.map((banner) => (
          <GlassCard key={banner.id} className="p-4">
            <div className="relative h-32 rounded-lg overflow-hidden mb-3">
              <img src={banner.image_url} alt={banner.name} className="w-full h-full object-cover" />
              {banner.is_default && (
                <div className="absolute top-2 left-2 bg-emerald-500 text-white px-2 py-1 rounded text-xs font-bold">
                  DEFAULT
                </div>
              )}
            </div>

            <div className="flex items-start justify-between mb-2">
              <div>
                <h4 className="text-white font-bold">{banner.name}</h4>
                <p className="text-slate-400 text-xs">{banner.description}</p>
              </div>
              <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${getRarityColor(banner.rarity)}`}>
                {banner.rarity}
              </span>
            </div>

            <div className="flex items-center justify-between mt-3">
              <div className="text-yellow-400 font-bold">{banner.price_rep} REP</div>
              <div className="flex gap-2">
                <Button
                  onClick={() => toggleAvailability(banner)}
                  variant="ghost"
                  className="text-xs py-1 px-2"
                >
                  {banner.is_available ? <Eye size={14} /> : <EyeOff size={14} />}
                </Button>
                <Button
                  onClick={() => startEdit(banner)}
                  variant="ghost"
                  className="text-xs py-1 px-2"
                >
                  <Edit size={14} />
                </Button>
                {!banner.is_default && (
                  <Button
                    onClick={() => handleDelete(banner.id)}
                    variant="ghost"
                    className="text-xs py-1 px-2 text-red-400"
                  >
                    <Trash size={14} />
                  </Button>
                )}
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
