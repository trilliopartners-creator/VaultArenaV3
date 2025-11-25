import { useState, useEffect } from 'react';
import { PageLayout } from '../layout/PageLayout';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { ShoppingBag, Sparkles, Star, Zap, Crown, Check, Lock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';

export function ShopPage() {
  const { profile } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [purchasingId, setPurchasingId] = useState<string | null>(null);
  const [equippingId, setEquippingId] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);

    const { data: itemsData } = await supabase
      .from('cosmetic_items')
      .select('*')
      .eq('is_available', true)
      .order('rep_cost', { ascending: true });

    if (itemsData) {
      setItems(itemsData);
    }

    if (profile) {
      const { data: inventoryData } = await supabase
        .from('user_inventory')
        .select('*')
        .eq('user_id', profile.id);

      if (inventoryData) {
        setInventory(inventoryData);
      }
    }

    setLoading(false);
  };

  const handlePurchase = async (itemId: string, cost: number) => {
    if (!profile || (profile.rep_points || 0) < cost) {
      alert('REP Points insuffisants !');
      return;
    }

    setPurchasingId(itemId);

    const { data, error } = await supabase.rpc('purchase_cosmetic', {
      p_item_id: itemId,
    });

    if (error) {
      alert('Erreur: ' + error.message);
    } else if (data?.success) {
      await loadData();
      alert('Achat réussi !');
    } else {
      alert(data?.error || 'Erreur lors de l\'achat');
    }

    setPurchasingId(null);
  };

  const handleEquip = async (itemId: string, currentlyEquipped: boolean) => {
    if (!profile) return;

    setEquippingId(itemId);

    const { error } = await supabase.rpc('equip_cosmetic', {
      p_item_id: itemId,
      p_equip: !currentlyEquipped,
    });

    if (error) {
      alert('Erreur: ' + error.message);
    } else {
      await loadData();
    }

    setEquippingId(null);
  };

  const isOwned = (itemId: string) => {
    return inventory.some((inv) => inv.item_id === itemId);
  };

  const isEquipped = (itemId: string) => {
    return inventory.some((inv) => inv.item_id === itemId && inv.is_equipped);
  };

  const getRarityColor = (rarity: string) => {
    const colors: Record<string, string> = {
      common: 'border-slate-500',
      rare: 'border-blue-500',
      epic: 'border-purple-500',
      legendary: 'border-orange-500',
      mythic: 'border-pink-500',
    };
    return colors[rarity] || 'border-slate-500';
  };

  return (
    <PageLayout pageKey="shop">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* HEADER */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <ShoppingBag className="text-white" size={28} />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">BOUTIQUE</h1>
                <p className="text-slate-400">Cosmétiques avec Reputation</p>
              </div>
            </div>

            {/* REP BALANCE */}
            <div className="bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border-2 border-emerald-500/50 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <Sparkles className="text-emerald-400" size={24} />
                <div>
                  <div className="text-emerald-400 text-2xl font-bold">
                    {profile?.rep_points || 0}
                  </div>
                  <div className="text-slate-400 text-xs">REP (Reputation)</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* INFO BANNER */}
        <div className="mb-8 bg-gradient-to-r from-purple-500/20 to-pink-500/20 border-2 border-purple-500/50 rounded-lg p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center flex-shrink-0">
              <Star className="text-purple-400" size={24} />
            </div>
            <div>
              <h3 className="text-purple-400 font-bold text-lg mb-1">
                Comment gagner de la Reputation (REP) ?
              </h3>
              <div className="flex flex-wrap gap-4 text-sm text-slate-300">
                <div className="flex items-center gap-2">
                  <Zap className="text-yellow-400" size={16} />
                  <span>Missions sociales</span>
                </div>
                <div className="flex items-center gap-2">
                  <Crown className="text-yellow-400" size={16} />
                  <span>Missions quotidiennes</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="text-yellow-400" size={16} />
                  <span>Activités communautaires</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ITEMS GRID */}
        {loading ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-slate-400">Chargement...</p>
          </div>
        ) : items.length === 0 ? (
          <GlassCard className="p-12 text-center">
            <ShoppingBag size={48} className="mx-auto text-slate-600 mb-4" />
            <p className="text-slate-400 text-lg">Boutique vide</p>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => {
              const owned = isOwned(item.id);
              const equipped = isEquipped(item.id);
              const canAfford = (profile?.rep_points || 0) >= item.rep_cost;

              return (
                <GlassCard
                  key={item.id}
                  className={`p-6 border-2 ${getRarityColor(item.rarity)}`}
                >
                  {/* HEADER */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 rounded-full text-xs font-bold uppercase text-slate-300 bg-slate-800/50">
                      {item.rarity}
                    </span>
                    {equipped && (
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-500/20 text-green-400 flex items-center gap-1">
                        <Check size={12} />
                        Équipé
                      </span>
                    )}
                  </div>

                  {/* ICON */}
                  <div className="w-full h-32 bg-slate-800/50 rounded-lg mb-4 flex items-center justify-center">
                    <Sparkles size={48} className="text-purple-400" />
                  </div>

                  {/* INFO */}
                  <h3 className="text-white font-bold text-lg mb-2">{item.display_name}</h3>
                  <p className="text-slate-400 text-sm mb-4 h-10">{item.description}</p>

                  {/* PRICE & ACTION */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="text-emerald-400" size={20} />
                      <span className={`text-xl font-bold ${canAfford ? 'text-emerald-400' : 'text-red-400'}`}>
                        {item.rep_cost}
                      </span>
                      <span className="text-slate-500 text-sm">REP</span>
                    </div>

                    {!owned ? (
                      <Button
                        onClick={() => handlePurchase(item.id, item.rep_cost)}
                        disabled={!canAfford || purchasingId === item.id}
                        className={`${
                          canAfford
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                            : 'bg-slate-700 cursor-not-allowed'
                        } text-white font-bold`}
                      >
                        {purchasingId === item.id ? (
                          'Achat...'
                        ) : canAfford ? (
                          <>
                            <ShoppingBag size={16} />
                            Acheter
                          </>
                        ) : (
                          <>
                            <Lock size={16} />
                            Insuffisant
                          </>
                        )}
                      </Button>
                    ) : (
                      <Button
                        onClick={() => handleEquip(item.id, equipped)}
                        disabled={equippingId === item.id}
                        className={`${
                          equipped
                            ? 'bg-slate-700'
                            : 'bg-gradient-to-r from-purple-500 to-pink-500'
                        } text-white font-bold`}
                      >
                        {equippingId === item.id ? (
                          '...'
                        ) : equipped ? (
                          'Retirer'
                        ) : (
                          <>
                            <Zap size={16} />
                            Équiper
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}
      </div>
    </PageLayout>
  );
}
