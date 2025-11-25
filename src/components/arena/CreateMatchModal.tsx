import React, { useState, useEffect } from "react";
import { X, Flame, Zap } from "lucide-react";
import { Button } from "../ui/Button";
import type { SportType, MatchStatus } from "../../models";

interface CreateMatchModalProps {
  onClose: () => void;
  onCreateMatch: (matchData: MatchFormData) => void;
  editMatch?: any;
}

export interface MatchFormData {
  sport: SportType;
  competition: string;
  homeTeam: string;
  awayTeam: string;
  startTime: string;
  status: MatchStatus;
  isPrimeExclusive: boolean;
  is_pinned: boolean;
  is_boosted: boolean;
  bonus_multiplier: number;
  match_type: "2-way" | "3-way";
  bonus_description: string;
}

const SPORTS: SportType[] = ["Football", "Tennis", "Basketball", "E-Sport"];
const SPORT_ICONS: Record<string, string> = {
  Football: "⚽",
  Tennis: "🎾",
  Basketball: "🏀",
  "E-Sport": "🎮"
};

export function CreateMatchModal({ onClose, onCreateMatch, editMatch }: CreateMatchModalProps) {
  const [formData, setFormData] = useState<MatchFormData>({
    sport: "Football",
    competition: "",
    homeTeam: "",
    awayTeam: "",
    startTime: "",
    status: "upcoming",
    isPrimeExclusive: false,
    is_pinned: false,
    is_boosted: false,
    bonus_multiplier: 1.0,
    match_type: "2-way",
    bonus_description: ""
  });

  useEffect(() => {
    if (editMatch) {
      const startDate = new Date(editMatch.startTime);
      const dateStr = startDate.toISOString().slice(0, 16);

      setFormData({
        sport: editMatch.sport,
        competition: editMatch.competition || "",
        homeTeam: editMatch.homeTeam,
        awayTeam: editMatch.awayTeam,
        startTime: dateStr,
        status: editMatch.status,
        isPrimeExclusive: editMatch.isPrimeExclusive || false,
        is_pinned: editMatch.is_pinned || false,
        is_boosted: editMatch.is_boosted || false,
        bonus_multiplier: editMatch.bonus_multiplier || 1.0,
        match_type: editMatch.match_type || "2-way",
        bonus_description: editMatch.bonus_description || ""
      });
    }
  }, [editMatch]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateMatch(formData);
  };

  const updateField = (field: keyof MatchFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const previewDate = formData.startTime
    ? new Date(formData.startTime).toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "short"
      })
    : "25 nov.";

  const previewTime = formData.startTime
    ? new Date(formData.startTime).toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit"
      })
    : "21:00";

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 rounded-lg max-w-6xl w-full my-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <h2 className="text-2xl font-bold text-white">
            {editMatch ? "Modifier le match" : "Créer un match"}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-yellow-400 mb-4">INFORMATIONS DU MATCH</h3>

              <div>
                <label className="block text-white font-semibold mb-2">
                  Titre du Match <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder="ex: Nice vs Marseille"
                  value={`${formData.homeTeam}${formData.awayTeam ? ` vs ${formData.awayTeam}` : ""}`}
                  disabled
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-white font-semibold mb-2">
                    Sport <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={formData.sport}
                    onChange={(e) => updateField("sport", e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white"
                  >
                    {SPORTS.map(sport => (
                      <option key={sport} value={sport}>
                        {SPORT_ICONS[sport]} {sport}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-white font-semibold mb-2">
                    Type <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={formData.match_type}
                    onChange={(e) => updateField("match_type", e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white"
                  >
                    <option value="2-way">2-Way</option>
                    <option value="3-way">3-Way (avec Draw)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-white font-semibold mb-2">
                  Compétition
                </label>
                <input
                  type="text"
                  placeholder="ex: Ligue 1"
                  value={formData.competition}
                  onChange={(e) => updateField("competition", e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500"
                />
              </div>

              <div>
                <label className="block text-white font-semibold mb-2">
                  Choix 1 <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Équipe/Joueur 1"
                  value={formData.homeTeam}
                  onChange={(e) => updateField("homeTeam", e.target.value)}
                  required
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500"
                />
              </div>

              <div>
                <label className="block text-white font-semibold mb-2">
                  Choix 2 <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Équipe/Joueur 2"
                  value={formData.awayTeam}
                  onChange={(e) => updateField("awayTeam", e.target.value)}
                  required
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-white font-semibold mb-2">
                    Date <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.startTime}
                    onChange={(e) => updateField("startTime", e.target.value)}
                    required
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block text-white font-semibold mb-2">
                    Statut
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => updateField("status", e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white"
                  >
                    <option value="upcoming">Ouvert</option>
                    <option value="live">Live</option>
                    <option value="finished">Fermé</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3 bg-slate-800/50 rounded-lg p-4">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_pinned}
                    onChange={(e) => updateField("is_pinned", e.target.checked)}
                    className="w-5 h-5"
                  />
                  <div className="flex items-center gap-2">
                    <Flame className="text-red-500" size={18} />
                    <span className="text-white font-semibold">PIN / HOT - Afficher en haut de l'Arena</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_boosted}
                    onChange={(e) => updateField("is_boosted", e.target.checked)}
                    className="w-5 h-5"
                  />
                  <div className="flex items-center gap-2">
                    <Zap className="text-cyan-400" size={18} />
                    <span className="text-white font-semibold">VaultUp - Match Boosté</span>
                  </div>
                </label>

                {formData.is_boosted && (
                  <div className="ml-8 space-y-2">
                    <div>
                      <label className="block text-slate-300 text-sm mb-1">Multiplicateur</label>
                      <input
                        type="number"
                        step="0.1"
                        min="1.0"
                        max="5.0"
                        value={formData.bonus_multiplier}
                        onChange={(e) => updateField("bonus_multiplier", parseFloat(e.target.value))}
                        className="w-32 bg-slate-700 border border-slate-600 rounded px-3 py-1 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 text-sm mb-1">Description du bonus</label>
                      <input
                        type="text"
                        placeholder="ex: BONUS Prédiction x1.5 (7 jours)"
                        value={formData.bonus_description}
                        onChange={(e) => updateField("bonus_description", e.target.value)}
                        className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-1 text-white placeholder-slate-500 text-sm"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-bold text-cyan-400 mb-4">APERÇU LIVE</h3>

              <div className="bg-slate-950 rounded-lg p-4 border border-slate-800">
                <p className="text-slate-400 text-xs mb-4">
                  Ceci est un aperçu en temps réel de la carte que les membres verront.
                </p>

                <div className={`rounded-lg overflow-hidden ${formData.is_pinned ? "ring-2 ring-yellow-500/50" : "ring-1 ring-slate-700"}`}>
                  <div className="bg-slate-900/95 backdrop-blur-sm">
                    <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800">
                      <div className="text-xs text-slate-400 font-bold">
                        {previewDate.toUpperCase()}
                      </div>
                      {formData.is_pinned && (
                        <div className="bg-red-600 text-white text-xs px-2 py-0.5 rounded font-bold flex items-center gap-1">
                          <Flame size={12} />
                          HOT
                        </div>
                      )}
                    </div>

                    <div className="px-4 py-3">
                      <div className="flex items-center gap-2 mb-3 text-sm">
                        <div className="bg-emerald-600 px-2 py-1 rounded text-xs font-bold text-white">
                          {SPORT_ICONS[formData.sport]} {formData.sport.toUpperCase()}
                        </div>
                        <span className="text-slate-400">•</span>
                        <span className="text-white font-bold">
                          {formData.homeTeam || "Équipe 1"} Vs {formData.awayTeam || "Équipe 2"}
                          {formData.competition && ` (${formData.competition})`}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 mb-3 text-xs text-slate-400">
                        <span>{previewDate} - {previewTime}</span>
                        <span>•</span>
                        <span className="text-emerald-500 font-bold">OPEN</span>
                      </div>

                      {formData.is_boosted && formData.bonus_description && (
                        <div className="mb-3 bg-cyan-500/10 border border-cyan-500/30 rounded px-2 py-1 text-xs text-cyan-400">
                          {formData.bonus_description}
                        </div>
                      )}

                      <div className="text-xs text-slate-400 mb-2">
                        La communauté vote à <span className="text-white font-bold">47%</span> pour{" "}
                        <span className="text-white font-bold">{formData.homeTeam || "Équipe 1"}</span>
                      </div>

                      <div className={`grid ${formData.match_type === "3-way" ? "grid-cols-3" : "grid-cols-2"} gap-2`}>
                        <div className="bg-yellow-600/20 border-2 border-yellow-500/40 rounded p-2 text-center">
                          <div className="text-xs text-yellow-400 font-bold">1</div>
                          <div className="text-white text-xs font-bold truncate">{formData.homeTeam || "Équipe 1"}</div>
                          <div className="text-xl font-black text-yellow-400">47%</div>
                        </div>

                        {formData.match_type === "3-way" && (
                          <div className="bg-slate-800/50 border-2 border-slate-700 rounded p-2 text-center">
                            <div className="text-xs text-slate-400 font-bold">X</div>
                            <div className="text-white text-xs font-bold">Draw</div>
                            <div className="text-xl font-black text-slate-300">27%</div>
                          </div>
                        )}

                        <div className="bg-slate-800/50 border-2 border-slate-700 rounded p-2 text-center">
                          <div className="text-xs text-slate-400 font-bold">2</div>
                          <div className="text-white text-xs font-bold truncate">{formData.awayTeam || "Équipe 2"}</div>
                          <div className="text-xl font-black text-slate-300">{formData.match_type === "3-way" ? "26" : "53"}%</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-4 mt-6 pt-6 border-t border-slate-800">
            <Button type="button" variant="ghost" onClick={onClose} className="flex-1">
              Annuler
            </Button>
            <Button type="submit" variant="primary" className="flex-1 bg-yellow-600 hover:bg-yellow-500">
              {editMatch ? "Mettre à jour" : "Créer"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
