import React, { useState, useEffect } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { Button } from '../ui/Button';
import { Avatar } from '../ui/Avatar';
import { Users, Search, Shield, Crown, User } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export function UsersAdminPanel() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    if (!confirm(`Changer le rôle de cet utilisateur en "${newRole}" ?`)) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', userId);

      if (error) throw error;

      alert('Rôle mis à jour avec succès !');
      loadUsers();
    } catch (error: any) {
      console.error('Error updating role:', error);
      alert('Erreur: ' + error.message);
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'founder':
        return (
          <span className="px-3 py-1 rounded-full bg-yellow-500/20 text-yellow-400 text-xs font-bold flex items-center gap-1">
            <Crown size={12} />
            FONDATEUR
          </span>
        );
      case 'admin':
        return (
          <span className="px-3 py-1 rounded-full bg-red-500/20 text-red-400 text-xs font-bold flex items-center gap-1">
            <Shield size={12} />
            ADMIN
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 rounded-full bg-slate-500/20 text-slate-400 text-xs flex items-center gap-1">
            <User size={12} />
            Membre
          </span>
        );
    }
  };

  const filteredUsers = users.filter(user =>
    user.display_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <GlassCard className="p-8 text-center">
        <p className="text-slate-400">Chargement des utilisateurs...</p>
      </GlassCard>
    );
  }

  return (
    <>
      <GlassCard className="p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-2xl font-bold text-white flex items-center gap-2">
              <Users className="text-blue-500" size={28} />
              Gestion des Utilisateurs
            </h3>
            <p className="text-slate-400 text-sm mt-1">
              Gérez les rôles et permissions des membres
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
          <div className="bg-slate-800/50 rounded-lg p-4">
            <p className="text-slate-400 text-sm">Total utilisateurs</p>
            <p className="text-2xl font-bold text-white mt-1">{users.length}</p>
          </div>
          <div className="bg-slate-800/50 rounded-lg p-4">
            <p className="text-slate-400 text-sm">Admins</p>
            <p className="text-2xl font-bold text-red-400 mt-1">
              {users.filter(u => u.role === 'admin' || u.role === 'founder').length}
            </p>
          </div>
          <div className="bg-slate-800/50 rounded-lg p-4">
            <p className="text-slate-400 text-sm">Membres</p>
            <p className="text-2xl font-bold text-slate-300 mt-1">
              {users.filter(u => u.role === 'member' || !u.role).length}
            </p>
          </div>
          <div className="bg-slate-800/50 rounded-lg p-4">
            <p className="text-slate-400 text-sm">VT Total</p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">
              {users.reduce((sum, u) => sum + (u.vt_points || 0), 0)}
            </p>
          </div>
        </div>

        <div className="mt-6 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par nom, username ou email..."
            className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-12 pr-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
          />
        </div>
      </GlassCard>

      <GlassCard className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left p-4 text-slate-400 font-semibold">Utilisateur</th>
                <th className="text-center p-4 text-slate-400 font-semibold">Rôle</th>
                <th className="text-center p-4 text-slate-400 font-semibold">VT</th>
                <th className="text-center p-4 text-slate-400 font-semibold">REP</th>
                <th className="text-center p-4 text-slate-400 font-semibold">VP</th>
                <th className="text-center p-4 text-slate-400 font-semibold">W/L</th>
                <th className="text-center p-4 text-slate-400 font-semibold">Inscription</th>
                <th className="text-center p-4 text-slate-400 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    {searchQuery ? 'Aucun utilisateur trouvé.' : 'Aucun utilisateur inscrit.'}
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="border-b border-slate-800 hover:bg-slate-800/30">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <Avatar
                          src={user.avatar_url}
                          alt={user.display_name}
                          size="sm"
                          isPrime={false}
                        />
                        <div>
                          <div className="text-white font-semibold">{user.display_name || 'Sans nom'}</div>
                          <div className="text-slate-400 text-sm">@{user.username || 'sans-username'}</div>
                          {user.email && (
                            <div className="text-slate-500 text-xs">{user.email}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex justify-center">
                        {getRoleBadge(user.role || 'member')}
                      </div>
                    </td>
                    <td className="p-4 text-center text-emerald-400 font-bold">
                      {user.vt_points || 0}
                    </td>
                    <td className="p-4 text-center text-cyan-400 font-bold">
                      {user.rep_points || 0}
                    </td>
                    <td className="p-4 text-center text-yellow-400 font-bold">
                      {user.vp_points || 0}
                    </td>
                    <td className="p-4 text-center text-white text-sm">
                      <span className="text-emerald-400">{user.total_wins || 0}</span>
                      {' / '}
                      <span className="text-red-400">{user.total_losses || 0}</span>
                    </td>
                    <td className="p-4 text-center text-slate-300 text-xs">
                      {user.created_at ? new Date(user.created_at).toLocaleDateString('fr-FR') : '-'}
                    </td>
                    <td className="p-4">
                      <div className="flex gap-1 justify-center">
                        {user.role !== 'founder' && (
                          <>
                            {user.role === 'admin' ? (
                              <Button
                                variant="ghost"
                                onClick={() => handleRoleChange(user.id, 'member')}
                                className="text-xs px-3 py-1"
                              >
                                ↓ Membre
                              </Button>
                            ) : (
                              <Button
                                variant="ghost"
                                onClick={() => handleRoleChange(user.id, 'admin')}
                                className="text-xs px-3 py-1"
                              >
                                ↑ Admin
                              </Button>
                            )}
                          </>
                        )}
                        {user.role === 'founder' && (
                          <span className="text-slate-500 text-xs px-3 py-1">Protégé</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </>
  );
}
