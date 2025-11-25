import { useState } from "react";
import { GlassCard } from "./ui/GlassCard";
import { Button } from "./ui/Button";
import { Chip } from "./ui/Chip";
import { Sparkles, Edit2, Trash2 } from "lucide-react";
import { useVaultState, useVaultActions } from "../state/VaultContext";
import { userHasCapability, getCreatorMatchesByUser, getTagColor } from "../utils/badgeHelpers";
import type { SportType, CreatorMatchTag, CreatorMatch, MatchStatus, MatchResult } from "../models";

export function CreatorSection() {
  const state = useVaultState();
  const actions = useVaultActions();
  const [showForm, setShowForm] = useState(false);
  const [editingMatch, setEditingMatch] = useState<CreatorMatch | null>(null);

  const [formData, setFormData] = useState({
    sport: "Football" as SportType,
    competition: "",
    homeTeam: "",
    awayTeam: "",
    startTime: "",
    tag: "VALUE" as CreatorMatchTag,
    creatorComment: "",
  });

  const canCreate = userHasCapability(state, state.currentUserId, "canCreateCreatorMatches");
  const userMatches = getCreatorMatchesByUser(state, state.currentUserId);

  const resetForm = () => {
    setFormData({
      sport: "Football",
      competition: "",
      homeTeam: "",
      awayTeam: "",
      startTime: "",
      tag: "VALUE",
      creatorComment: "",
    });
    setEditingMatch(null);
    setShowForm(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingMatch) {
      actions.updateCreatorMatch(editingMatch.id, {
        ...formData,
        updatedAt: new Date().toISOString(),
      });
    } else {
      actions.createCreatorMatch(formData);
    }

    resetForm();
  };

  const handleEdit = (match: CreatorMatch) => {
    setFormData({
      sport: match.sport,
      competition: match.competition || "",
      homeTeam: match.homeTeam,
      awayTeam: match.awayTeam,
      startTime: match.startTime,
      tag: match.tag,
      creatorComment: match.creatorComment,
    });
    setEditingMatch(match);
    setShowForm(true);
  };

  const handleDelete = (matchId: string) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cette prédiction ?")) {
      actions.deleteCreatorMatch(matchId);
    }
  };

  if (!canCreate) {
    return (
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
          <Sparkles className="text-purple-400" size={28} />
          Espace Créateur
        </h2>
        <GlassCard className="p-6 text-center">
          <p className="text-slate-400">
            Tu n'as pas encore le badge Créateur. Contacte l'administration pour en savoir plus.
          </p>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <Sparkles className="text-purple-400" size={28} />
          Espace Créateur
        </h2>
        <Button
          onClick={() => {
            if (showForm) {
              resetForm();
            } else {
              setShowForm(true);
            }
          }}
          variant="primary"
        >
          {showForm ? "Annuler" : "Nouvelle prédiction"}
        </Button>
      </div>

      {showForm && (
        <GlassCard className="p-6 mb-6">
          <h3 className="text-xl font-bold text-white mb-4">
            {editingMatch ? "Modifier la prédiction" : "Publier une prédiction"}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-400 text-sm mb-2">Sport</label>
                <select
                  value={formData.sport}
                  onChange={(e) => setFormData({ ...formData, sport: e.target.value as SportType })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500"
                  required
                >
                  <option value="Football">Football</option>
                  <option value="Tennis">Tennis</option>
                  <option value="Basketball">Basketball</option>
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
                <label className="block text-slate-400 text-sm mb-2">Équipe domicile</label>
                <input
                  type="text"
                  value={formData.homeTeam}
                  onChange={(e) => setFormData({ ...formData, homeTeam: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-400 text-sm mb-2">Équipe extérieure</label>
                <input
                  type="text"
                  value={formData.awayTeam}
                  onChange={(e) => setFormData({ ...formData, awayTeam: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-400 text-sm mb-2">Date & heure</label>
                <input
                  type="datetime-local"
                  value={formData.startTime ? new Date(formData.startTime).toISOString().slice(0, 16) : ""}
                  onChange={(e) => setFormData({ ...formData, startTime: new Date(e.target.value).toISOString() })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-400 text-sm mb-2">Tag</label>
                <select
                  value={formData.tag}
                  onChange={(e) => setFormData({ ...formData, tag: e.target.value as CreatorMatchTag })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500"
                  required
                >
                  <option value="SAFE">#safe - Mise sûre</option>
                  <option value="VALUE">#value - Bonne valeur</option>
                  <option value="FUN">#fun - Pour le fun</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-400 text-sm mb-2">Ton analyse / commentaire</label>
              <textarea
                value={formData.creatorComment}
                onChange={(e) => setFormData({ ...formData, creatorComment: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500"
                rows={4}
                required
                placeholder="Partage ton analyse et pourquoi tu penses que c'est un bon pari..."
              />
            </div>

            <Button type="submit" variant="primary">
              {editingMatch ? "Modifier" : "Publier ma prédiction"}
            </Button>
          </form>
        </GlassCard>
      )}

      <GlassCard className="overflow-hidden">
        <div className="p-6">
          <h3 className="text-lg font-bold text-white mb-4">Mes prédictions créateur</h3>

          {userMatches.length === 0 ? (
            <p className="text-slate-400 text-center py-4">
              Tu n'as pas encore publié de prédiction créateur.
            </p>
          ) : (
            <div className="space-y-4">
              {userMatches.map((match) => (
                <div key={match.id} className="bg-slate-800/30 rounded-lg p-4 border border-slate-700/50">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Chip variant="sport">{match.sport}</Chip>
                      <span className={`px-2 py-1 rounded text-xs font-bold border ${getTagColor(match.tag)}`}>
                        #{match.tag.toLowerCase()}
                      </span>
                      <Chip variant="status">{match.status}</Chip>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(match)}
                        className="text-cyan-400 hover:text-cyan-300 p-2"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(match.id)}
                        className="text-red-400 hover:text-red-300 p-2"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="text-white font-bold text-lg mb-1">
                    {match.homeTeam} vs {match.awayTeam}
                  </div>
                  {match.competition && (
                    <div className="text-slate-400 text-sm mb-2">{match.competition}</div>
                  )}

                  <div className="bg-slate-800/50 rounded p-3 mb-2">
                    <p className="text-slate-300 text-sm">{match.creatorComment}</p>
                  </div>

                  <div className="text-slate-400 text-xs">
                    {new Date(match.startTime).toLocaleString("fr-FR", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );
}
