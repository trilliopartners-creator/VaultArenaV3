import { ExternalLink, CheckCircle } from "lucide-react";
import { GlassCard } from "./ui/GlassCard";
import { Button } from "./ui/Button";
import type { Quest } from "../models";
import {
  MessageCircle,
  Youtube,
  Linkedin,
  Instagram,
} from "lucide-react";
import { useVaultActions } from "../state/VaultContext";

interface QuestPanelProps {
  quests: Quest[];
}

const iconMap = {
  telegram: MessageCircle,
  youtube: Youtube,
  x: () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),
  instagram: Instagram,
  linkedin: Linkedin,
};

export function QuestPanel({ quests }: QuestPanelProps) {
  const actions = useVaultActions();
  const socialQuests = quests.filter((q) => q.category === "social");

  const handleQuestClick = (quest: Quest) => {
    if (!quest.isCompleted) {
      actions.updateQuest(quest.id, { isCompleted: true });
    }
  };

  return (
    <GlassCard className="p-6">
      <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
        <div className="text-emerald-400">🎯</div>
        Missions Vault
      </h2>

      <div className="mb-6">
        <h3 className="text-lg font-bold text-white mb-3">Suivez-nous</h3>
        <div className="space-y-3">
          {socialQuests.map((quest) => {
            const IconComponent = iconMap[quest.iconType];
            const iconColor =
              quest.iconType === "telegram"
                ? "text-blue-400"
                : quest.iconType === "youtube"
                ? "text-red-400"
                : quest.iconType === "x"
                ? "text-slate-200"
                : quest.iconType === "instagram"
                ? "text-pink-400"
                : "text-blue-500";

            return (
              <div
                key={quest.id}
                className={`flex items-center justify-between gap-4 p-4 rounded-lg border transition-all ${
                  quest.isCompleted
                    ? "bg-emerald-500/10 border-emerald-500/30"
                    : "bg-slate-800/50 border-slate-700/50"
                }`}
              >
                <div className="flex items-center gap-3 flex-1">
                  <div className={quest.isCompleted ? "text-emerald-400" : iconColor}>
                    {quest.isCompleted ? (
                      <CheckCircle size={20} />
                    ) : typeof IconComponent === "function" ? (
                      <IconComponent />
                    ) : (
                      <IconComponent size={20} />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className={`font-semibold text-sm ${quest.isCompleted ? "text-emerald-400" : "text-white"}`}>
                      {quest.title}
                    </div>
                    <div className={`text-xs font-bold ${quest.isCompleted ? "text-emerald-300" : "text-emerald-400"}`}>
                      {quest.isCompleted ? "Complétée!" : `Gagne ${quest.rewardAmount} ${quest.rewardType}`}
                    </div>
                  </div>
                </div>
                {quest.isCompleted ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled
                    className="flex items-center gap-2 opacity-50 cursor-not-allowed"
                  >
                    <CheckCircle size={16} />
                    Complétée
                  </Button>
                ) : (
                  <a
                    href={quest.actionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleQuestClick(quest)}
                  >
                    <Button
                      variant="primary"
                      size="sm"
                      className="flex items-center gap-2"
                    >
                      <ExternalLink size={16} />
                      Rejoindre
                    </Button>
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </GlassCard>
  );
}
