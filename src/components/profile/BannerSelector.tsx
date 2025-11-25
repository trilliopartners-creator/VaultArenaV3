import { useState, useEffect } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { Button } from '../ui/Button';
import { Image, ShoppingCart, Check, Lock, Sparkles } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

interface Banner {
  id: string;
  name: string;
  description: string;
  image_url: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
  price_rep: number;
  is_default: boolean;
  requires_badge: string | null;
}

interface OwnedBanner {
  banner_id: string;
}

export function BannerSelector() {
  const { profile } = useAuth();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [ownedBanners, setOwnedBanners] = useState<Set<string>>(new Set());
  const [activeBannerId, setActiveBannerId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState<string | null>(null);

  useEffect(() => {
    if (profile?.id) {
      loadData();
    }
  }, [profile?.id]);

  const loadData = async () => {
    setLoading(true);

    const [bannersRes, inventoryRes] = await Promise.all([
      supabase.from('profile_banners').select('*').eq('is_available', true).order('price_rep'),
      supabase.from('user_banner_inventory').select('banner_id').eq('user_id', profile?.id)
    ]);

    if (bannersRes.data) {
      setBanners(bannersRes.data);
    }

    if (inventoryRes.data) {
      setOwnedBanners(new Set(inventoryRes.data.map((item: OwnedBanner) => item.banner_id)));
    }

    setActiveBannerId(profile?.active_banner_id || null);
    setLoading(false);
  };

  const handlePurchase = async (bannerId: string) => {
    setPurchasing(bannerId);

    const { data, error } = await supabase.rpc('purchase_banner', {
      p_banner_id: bannerId
    });

    if (error) {
      alert('❌ Erreur: ' + error.message);
    } else if (data?.success) {
      alert('✅ Bannière achetée avec succès !');
      await loadData();
      window.location.reload();
    } else {
      alert('❌ ' + (data?.error || 'Erreur lors de l\'achat'));
    }

    setPurchasing(null);
  };

  const handleEquip = async (bannerId: string) => {
    const { data, error } = await supabase.rpc('equip_banner', {
      p_banner_id: bannerId
    });

    if (error) {
      alert('❌ Erreur: ' + error.message);
    } else if (data?.success) {
      setActiveBannerId(bannerId);
      window.location.reload();
    } else {
      alert('❌ ' + (data?.error || 'Erreur lors de l\'équipement'));
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'text-slate-400 border-slate-600';
      case 'rare': return 'text-cyan-400 border-cyan-600';
      case 'epic': return 'text-purple-400 border-purple-600';
      case 'legendary': return 'text-yellow-400 border-yellow-600';
      case 'mythic': return 'text-red-400 border-red-600';
      default: return 'text-slate-400 border-slate-600';
    }
  };

  const getRarityGradient = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'from-slate-500/20 to-slate-600/20';
      case 'rare': return 'from-cyan-500/20 to-blue-600/20';
      case 'epic': return 'from-purple-500/20 to-pink-600/20';
      case 'legendary': return 'from-yellow-500/20 to-orange-600/20';
      case 'mythic': return 'from-red-500/20 to-rose-600/20';
      default: return 'from-slate-500/20 to-slate-600/20';
    }
  };

  if (loading) {
    return (
      <GlassCard className="p-6">
        <div className="text-center py-8">
          <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Chargement des bannières...</p>
        </div>
      </GlassCard>
    );
  }

  return (
    <GlassCard className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
          <Image className="text-white" size={24} />
        </div>
        <div>
          <h3 className="text-xl font-bold text-white">Bannières de Profil</h3>
          <p className="text-slate-400 text-sm">Personnalise ton profil avec style</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {banners.map((banner) => {
          const isOwned = ownedBanners.has(banner.id);
          const isActive = activeBannerId === banner.id;

          return (
            <div
              key={banner.id}
              className={`relative rounded-lg border-2 overflow-hidden transition-all ${
                isActive ? 'border-emerald-500 ring-2 ring-emerald-500/20' : getRarityColor(banner.rarity)
              }`}
            >
              <div className="relative h-32 overflow-hidden">
                <img
                  src={banner.image_url}
                  alt={banner.name}
                  className="w-full h-full object-cover"
                />
                <div className={`absolute inset-0 bg-gradient-to-t ${getRarityGradient(banner.rarity)}`} />

                {isActive && (
                  <div className="absolute top-2 right-2 bg-emerald-500 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                    <Check size={14} />
                    Équipée
                  </div>
                )}

                {banner.requires_badge && !isOwned && (
                  <div className="absolute top-2 left-2 bg-yellow-500/90 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                    <Lock size={14} />
                    Badge requis
                  </div>
                )}
              </div>

              <div className="p-4 bg-slate-900/50">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="text-white font-bold flex items-center gap-2">
                      {banner.name}
                      {banner.rarity !== 'common' && (
                        <Sparkles size={14} className={getRarityColor(banner.rarity).split(' ')[0]} />
                      )}
                    </h4>
                    <p className="text-slate-400 text-xs">{banner.description}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold uppercase ${getRarityColor(banner.rarity).split(' ')[0]}`}>
                      {banner.rarity}
                    </span>
                    {banner.price_rep > 0 && (
                      <span className="text-yellow-400 text-sm font-bold">
                        {banner.price_rep} REP
                      </span>
                    )}
                    {banner.is_default && (
                      <span className="text-emerald-400 text-xs">Gratuit</span>
                    )}
                  </div>

                  {isOwned ? (
                    <Button
                      onClick={() => handleEquip(banner.id)}
                      disabled={isActive}
                      variant={isActive ? 'secondary' : 'primary'}
                      className="text-sm py-1 px-3"
                    >
                      {isActive ? 'Équipée' : 'Équiper'}
                    </Button>
                  ) : (
                    <Button
                      onClick={() => handlePurchase(banner.id)}
                      disabled={purchasing === banner.id || (profile?.rep_points || 0) < banner.price_rep}
                      className="text-sm py-1 px-3 bg-gradient-to-r from-purple-500 to-pink-500"
                    >
                      {purchasing === banner.id ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <ShoppingCart size={14} />
                          Acheter
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 p-4 bg-purple-500/10 border border-purple-500/30 rounded-lg">
        <p className="text-sm text-slate-300">
          💡 <span className="font-bold">Astuce:</span> Les bannières sont permanentes une fois achetées. Gagne des REP via les missions, l'affiliation ou en achetant des items dans la boutique !
        </p>
      </div>
    </GlassCard>
  );
}
