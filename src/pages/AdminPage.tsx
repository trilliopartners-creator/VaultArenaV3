import React, { useState } from "react";
import { PageLayout } from "../layout/PageLayout";
import { SignatureHeader } from "../components/SignatureHeader";
import { GlassCard } from "../components/ui/GlassCard";
import { Button } from "../components/ui/Button";
import { Avatar } from "../components/ui/Avatar";
import { Chip } from "../components/ui/Chip";
import { BadgeChip } from "../components/ui/BadgeChip";
import {
  Users,
  Shield,
  BarChart3,
  Award,
  Trophy,
  Calendar,
  Sparkles,
  Settings,
  X,
  Flame,
  Zap,
  Video,
  Target
} from "lucide-react";
import { useVaultState, useVaultActions } from "../state/VaultContext";
import { useAuth } from "../hooks/useAuth";
import type { UserRole, Match, MatchStatus, MatchResult, SportType } from "../models";
import { getUserBadges } from "../utils/badgeHelpers";
import { VideoHeadersManager } from "../components/VideoHeadersManager";
import { MatchValidationPanel } from "../components/admin/MatchValidationPanel";
import { CreatorPredictionValidation } from "../components/admin/CreatorPredictionValidation";
import { AffiliationAdminPanel } from "../components/admin/AffiliationAdminPanel";
import { BannerAdminPanel } from "../components/admin/BannerAdminPanel";
import { MissionAdminPanel } from "../components/admin/MissionAdminPanel";
import { MatchesAdminPanel } from "../components/admin/MatchesAdminPanel";
import { UsersAdminPanel } from "../components/admin/UsersAdminPanel";
import { StatsAdminPanel } from "../components/admin/StatsAdminPanel";

type AdminTab = "matches" | "validation" | "creator_validation" | "users" | "stats" | "missions" | "banners" | "affiliation" | "badges" | "videos" | "settings";

export function AdminPage() {
  const state = useVaultState();
  const actions = useVaultActions();
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>("matches");
  const [showCreateMatch, setShowCreateMatch] = useState(false);

  const currentUser = state.users.find((u) => u.id === state.currentUserId);

  const handleRoleChange = (userId: string, newRole: UserRole) => {
    actions.updateUser(userId, { role: newRole });
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case "founder":
        return <span className="px-2 py-1 rounded bg-yellow-500/20 text-yellow-400 text-xs font-bold">FONDATEUR</span>;
      case "admin":
        return <span className="px-2 py-1 rounded bg-red-500/20 text-red-400 text-xs font-bold">ADMIN</span>;
      default:
        return <span className="px-2 py-1 rounded bg-slate-500/20 text-slate-400 text-xs">Membre</span>;
    }
  };

  const canManageRoles = currentUser?.role === "founder";

  const tabs = [
    { id: "matches" as AdminTab, label: "🏆 Matchs", icon: Trophy },
    { id: "validation" as AdminTab, label: "✅ Validation Matchs", icon: Calendar },
    { id: "creator_validation" as AdminTab, label: "⭐ Validation Créateurs", icon: Sparkles },
    { id: "users" as AdminTab, label: "👥 Utilisateurs", icon: Users },
    { id: "stats" as AdminTab, label: "📊 Statistiques", icon: BarChart3 },
    { id: "missions" as AdminTab, label: "🎯 Missions", icon: Target },
    { id: "banners" as AdminTab, label: "🎨 Bannières", icon: Sparkles },
    { id: "affiliation" as AdminTab, label: "💰 Affiliation", icon: Zap },
    { id: "badges" as AdminTab, label: "🏅 Badges", icon: Award },
    { id: "videos" as AdminTab, label: "🎬 Headers Vidéo", icon: Video },
    { id: "settings" as AdminTab, label: "⚙️ Paramètres", icon: Settings },
  ];

  return (
    <PageLayout pageKey="admin">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <SignatureHeader
          variant="admin"
          subtitle="Panneau d'administration"
          showStats
          stats={[
            { label: "Utilisateurs", value: state.users.length },
            { label: "Matchs", value: state.matches.length },
            { label: "Total VT", value: state.users.reduce((sum, u) => sum + u.vtPoints, 0) },
          ]}
        />

        <div className="mb-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 rounded-lg font-semibold transition-all ${
                    activeTab === tab.id
                      ? "bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-lg scale-105"
                      : "bg-slate-800/50 text-slate-400 hover:bg-slate-800 hover:text-white hover:scale-102"
                  }`}
                >
                  <Icon size={18} />
                  <span className="text-sm">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {activeTab === "matches" && <MatchesAdminPanel />}
        {activeTab === "validation" && <MatchValidationPanel />}
        {activeTab === "creator_validation" && <CreatorPredictionValidation />}
        {activeTab === "users" && <UsersAdminPanel />}
        {activeTab === "stats" && <StatsAdminPanel />}
        {activeTab === "missions" && <MissionAdminPanel />}
        {activeTab === "banners" && <BannerAdminPanel />}
        {activeTab === "affiliation" && <AffiliationAdminPanel />}
        {activeTab === "badges" && <BadgesTab state={state} canManageRoles={canManageRoles} />}
        {activeTab === "videos" && <VideosTab />}
        {activeTab === "settings" && <SettingsTab currentUser={currentUser} getRoleBadge={getRoleBadge} canManageRoles={canManageRoles} />}
      </div>
    </PageLayout>
  );
}


function BadgesTab({ state, canManageRoles }: any) {
  const [selectedBadge, setSelectedBadge] = useState<any>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);

  const handleBadgeClick = (badge: any) => {
    setSelectedBadge(badge);
    setShowEditModal(true);
  };

  const handleAssignBadge = (badge: any) => {
    setSelectedBadge(badge);
    setShowAssignModal(true);
  };

  return (
    <>
      <GlassCard className="p-6">
        <div className="mb-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2 mb-2">
            <Award size={20} />
            Système de badges
          </h3>
          <p className="text-slate-400 text-sm">
            {canManageRoles ? "Cliquez sur un badge pour gérer ses permissions et l'attribuer aux membres." : "Vue d'ensemble des badges disponibles."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.badgeDefinitions.map((badge: any) => {
            const assignedUsers = state.userBadges.filter((ub: any) => ub.badgeId === badge.id);
            return (
              <div
                key={badge.id}
                onClick={() => canManageRoles && handleBadgeClick(badge)}
                className={`bg-slate-800/50 rounded-lg p-4 border border-slate-700 transition-all ${
                  canManageRoles ? "hover:border-slate-500 cursor-pointer hover:shadow-lg" : ""
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{badge.icon || "🏅"}</span>
                    <div>
                      <div className="text-white font-bold mb-1">{badge.displayName}</div>
                      <div className="text-slate-400 text-xs">{badge.description}</div>
                    </div>
                  </div>
                  <Chip variant={badge.rarity as any}>
                    {badge.rarity.toUpperCase()}
                  </Chip>
                </div>
                <div className="flex flex-wrap gap-2 mt-3 text-xs">
                  {badge.canAccessAdmin && (
                    <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded">Admin</span>
                  )}
                  {badge.canAccessPrime && (
                    <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded">Prime</span>
                  )}
                  {badge.canCreateCreatorMatches && (
                    <span className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded">Creator</span>
                  )}
                  {badge.canModerateContent && (
                    <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded">Modo</span>
                  )}
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-slate-500 text-xs">
                    Attribué à {assignedUsers.length} utilisateur(s)
                  </span>
                  {canManageRoles && (
                    <Button
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAssignBadge(badge);
                      }}
                      className="text-xs px-2 py-1"
                    >
                      Attribuer
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {showEditModal && selectedBadge && (
        <BadgeEditModal
          badge={selectedBadge}
          onClose={() => {
            setShowEditModal(false);
            setSelectedBadge(null);
          }}
        />
      )}

      {showAssignModal && selectedBadge && (
        <BadgeAssignModal
          badge={selectedBadge}
          users={state.users}
          userBadges={state.userBadges}
          onClose={() => {
            setShowAssignModal(false);
            setSelectedBadge(null);
          }}
        />
      )}
    </>
  );
}

function BadgeEditModal({ badge, onClose }: any) {
  const actions = useVaultActions();
  const [permissions, setPermissions] = useState({
    canAccessAdmin: badge.canAccessAdmin || false,
    canAccessPrime: badge.canAccessPrime || false,
    canViewVipStats: badge.canViewVipStats || false,
    canCreateCreatorMatches: badge.canCreateCreatorMatches || false,
    canModerateContent: badge.canModerateContent || false,
    canManageBadges: badge.canManageBadges || false,
    canManageMatches: badge.canManageMatches || false,
  });

  const handleSave = () => {
    actions.updateBadgeDefinition(badge.id, permissions);
    onClose();
  };

  const permissionsList = [
    { key: "canAccessAdmin", label: "Accès Admin", description: "Peut accéder au panneau d'administration", color: "red" },
    { key: "canAccessPrime", label: "Accès Prime", description: "Peut accéder au contenu Prime exclusif", color: "yellow" },
    { key: "canViewVipStats", label: "Stats VIP", description: "Peut voir les statistiques avancées", color: "cyan" },
    { key: "canCreateCreatorMatches", label: "Créateur de matchs", description: "Peut publier ses propres prédictions", color: "purple" },
    { key: "canModerateContent", label: "Modération", description: "Peut modérer le contenu de la communauté", color: "blue" },
    { key: "canManageBadges", label: "Gestion des badges", description: "Peut gérer et attribuer des badges", color: "green" },
    { key: "canManageMatches", label: "Gestion des matchs", description: "Peut créer et gérer les matchs", color: "orange" },
  ];

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-slate-900 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-slate-900 border-b border-slate-700 p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{badge.icon || "🏅"}</span>
            <div>
              <h2 className="text-2xl font-bold text-white">{badge.displayName}</h2>
              <p className="text-slate-400 text-sm">{badge.description}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <div className="p-6">
          <h3 className="text-lg font-bold text-white mb-4">Permissions du badge</h3>
          <div className="space-y-3">
            {permissionsList.map((perm) => (
              <label
                key={perm.key}
                className="flex items-start gap-3 p-4 bg-slate-800/50 rounded-lg cursor-pointer hover:bg-slate-800 transition-colors"
              >
                <input
                  type="checkbox"
                  checked={(permissions as any)[perm.key]}
                  onChange={(e) => setPermissions({ ...permissions, [perm.key]: e.target.checked })}
                  className="mt-1"
                />
                <div className="flex-1">
                  <div className={`font-semibold text-${perm.color}-400`}>{perm.label}</div>
                  <div className="text-slate-400 text-sm">{perm.description}</div>
                </div>
              </label>
            ))}
          </div>

          <div className="mt-6 flex gap-2">
            <Button variant="ghost" onClick={onClose} className="flex-1">
              Annuler
            </Button>
            <Button variant="primary" onClick={handleSave} className="flex-1">
              Enregistrer
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function BadgeAssignModal({ badge, users, userBadges, onClose }: any) {
  const actions = useVaultActions();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "with" | "without">("all");
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());

  const usersWithBadge = userBadges
    .filter((ub: any) => ub.badgeId === badge.id)
    .map((ub: any) => ub.userId);

  let filteredUsers = users.filter((user: any) =>
    user.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (filterMode === "with") {
    filteredUsers = filteredUsers.filter((user: any) => usersWithBadge.includes(user.id));
  } else if (filterMode === "without") {
    filteredUsers = filteredUsers.filter((user: any) => !usersWithBadge.includes(user.id));
  }

  const handleToggleBadge = (userId: string) => {
    if (usersWithBadge.includes(userId)) {
      actions.revokeBadgeFromUser(userId, badge.id);
    } else {
      actions.assignBadgeToUser(userId, badge.id);
    }
  };

  const handleSelectAll = () => {
    const allUserIds = new Set(filteredUsers.map((u: any) => u.id));
    setSelectedUsers(allUserIds);
  };

  const handleDeselectAll = () => {
    setSelectedUsers(new Set());
  };

  const handleBulkAssign = () => {
    selectedUsers.forEach((userId) => {
      if (!usersWithBadge.includes(userId)) {
        actions.assignBadgeToUser(userId, badge.id);
      }
    });
    setSelectedUsers(new Set());
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-slate-900 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-slate-900 border-b border-slate-700 p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{badge.icon || "🏅"}</span>
            <div>
              <h2 className="text-2xl font-bold text-white">Attribuer: {badge.displayName}</h2>
              <p className="text-slate-400 text-sm">Sélectionnez les membres qui recevront ce badge</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-4 space-y-3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un membre..."
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-400 focus:outline-none focus:border-red-500"
            />

            <div className="flex gap-2 items-center">
              <span className="text-slate-400 text-sm">Filtrer:</span>
              <button
                onClick={() => setFilterMode("all")}
                className={`px-3 py-1 rounded text-sm transition-colors ${
                  filterMode === "all"
                    ? "bg-red-500 text-white"
                    : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                }`}
              >
                Tous ({users.length})
              </button>
              <button
                onClick={() => setFilterMode("with")}
                className={`px-3 py-1 rounded text-sm transition-colors ${
                  filterMode === "with"
                    ? "bg-red-500 text-white"
                    : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                }`}
              >
                Avec badge ({usersWithBadge.length})
              </button>
              <button
                onClick={() => setFilterMode("without")}
                className={`px-3 py-1 rounded text-sm transition-colors ${
                  filterMode === "without"
                    ? "bg-red-500 text-white"
                    : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                }`}
              >
                Sans badge ({users.length - usersWithBadge.length})
              </button>
            </div>

            {filterMode === "without" && (
              <div className="flex gap-2">
                <Button variant="ghost" onClick={handleSelectAll} className="text-xs">
                  Tout sélectionner
                </Button>
                <Button variant="ghost" onClick={handleDeselectAll} className="text-xs">
                  Tout désélectionner
                </Button>
                {selectedUsers.size > 0 && (
                  <Button variant="primary" onClick={handleBulkAssign} className="text-xs">
                    Attribuer à {selectedUsers.size} membres
                  </Button>
                )}
              </div>
            )}
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filteredUsers.map((user: any) => {
              const hasBadge = usersWithBadge.includes(user.id);
              const isSelected = selectedUsers.has(user.id);
              return (
                <label
                  key={user.id}
                  className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg cursor-pointer hover:bg-slate-800 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={hasBadge || isSelected}
                    onChange={() => {
                      if (filterMode === "without" && !hasBadge) {
                        const newSelected = new Set(selectedUsers);
                        if (isSelected) {
                          newSelected.delete(user.id);
                        } else {
                          newSelected.add(user.id);
                        }
                        setSelectedUsers(newSelected);
                      } else {
                        handleToggleBadge(user.id);
                      }
                    }}
                  />
                  <Avatar
                    src={user.avatarUrl}
                    alt={user.displayName}
                    size="sm"
                    isPrime={false}
                  />
                  <div className="flex-1">
                    <div className="text-white font-semibold">{user.displayName}</div>
                    <div className="text-slate-400 text-sm">@{user.username}</div>
                  </div>
                  {hasBadge && (
                    <span className="text-emerald-400 text-sm">✓ Attribué</span>
                  )}
                </label>
              );
            })}
          </div>

          <div className="mt-6">
            <Button variant="ghost" onClick={onClose} className="w-full">
              Fermer
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}


function SettingsTab({ currentUser, getRoleBadge, canManageRoles }: any) {
  return (
    <GlassCard className="p-6">
      <h3 className="text-xl font-bold text-white mb-4">Informations de session</h3>
      <div className="space-y-2 text-slate-300">
        <p>• Connecté en tant que: <span className="text-white font-bold">{currentUser?.displayName}</span></p>
        <p>• Votre rôle: {getRoleBadge(currentUser!.role)}</p>
        {canManageRoles && (
          <p className="text-yellow-400 mt-4">
            ⚠️ En tant que FONDATEUR, vous avez tous les pouvoirs d'administration.
          </p>
        )}
      </div>

      <div className="mt-8 pt-8 border-t border-slate-700">
        <h4 className="text-lg font-bold text-white mb-4">Configuration</h4>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg">
            <span className="text-slate-300">Mot de passe admin</span>
            <span className="text-slate-400 text-sm">admin</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg">
            <span className="text-slate-300">Version</span>
            <span className="text-slate-400 text-sm">2.5.0</span>
          </div>
        </div>
      </div>
    </GlassCard>
  );
}

function VideosTab() {
  return <VideoHeadersManager />;
}
