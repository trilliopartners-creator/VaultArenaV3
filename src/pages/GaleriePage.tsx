import { useState } from "react";
import { PageLayout } from "../layout/PageLayout";
import { SignatureHeader } from "../components/SignatureHeader";
import { GlassCard } from "../components/ui/GlassCard";
import { Button } from "../components/ui/Button";
import { Chip } from "../components/ui/Chip";
import { Heart, ThumbsUp, Zap } from "lucide-react";
import { useVaultState, useVaultActions } from "../state/VaultContext";
import type { ArtworkReactionType } from "../models";

type FilterType = "all" | "mine";

export function GaleriePage() {
  const state = useVaultState();
  const actions = useVaultActions();
  const [filter, setFilter] = useState<FilterType>("all");

  const filteredArtworks = state.artworks.filter((artwork) => {
    if (filter === "mine") {
      return artwork.creatorUserId === state.currentUserId;
    }
    return true;
  });

  const getReactionsForArtwork = (artworkId: string) => {
    return state.artworkReactions.filter((r) => r.artworkId === artworkId);
  };

  const hasUserReacted = (artworkId: string) => {
    return state.artworkReactions.some(
      (r) => r.artworkId === artworkId && r.userId === state.currentUserId
    );
  };

  const getCreatorName = (userId: string) => {
    const user = state.users.find((u) => u.id === userId);
    return user?.displayName || "Inconnu";
  };

  const handleReact = (artworkId: string, type: ArtworkReactionType) => {
    if (hasUserReacted(artworkId)) {
      return;
    }
    actions.reactToArtwork(artworkId, type);
  };

  return (
    <PageLayout pageKey="galerie">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <SignatureHeader
          variant="simple"
          subtitle="Galerie d'art TRILLIO"
        />

        <div className="mb-6">
          <div className="flex gap-2">
            <Chip
              active={filter === "all"}
              onClick={() => setFilter("all")}
              variant="sport"
            >
              Toutes les œuvres
            </Chip>
            <Chip
              active={filter === "mine"}
              onClick={() => setFilter("mine")}
              variant="sport"
            >
              Mes œuvres
            </Chip>
          </div>
        </div>

        {filteredArtworks.length === 0 ? (
          <GlassCard className="p-8 text-center">
            <p className="text-slate-400">
              {filter === "mine"
                ? "Vous n'avez pas encore d'œuvres"
                : "Aucune œuvre disponible"}
            </p>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArtworks.map((artwork) => {
              const reactions = getReactionsForArtwork(artwork.id);
              const hasReacted = hasUserReacted(artwork.id);
              const repCount = reactions.filter((r) => r.type === "REP").length;
              const ggCount = reactions.filter((r) => r.type === "GG").length;
              const boostCount = reactions.filter((r) => r.type === "BOOST").length;

              return (
                <GlassCard key={artwork.id} className="overflow-hidden" hover>
                  <div className="aspect-square bg-slate-800 relative group">
                    <img
                      src={artwork.imageUrl}
                      alt={artwork.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>

                  <div className="p-4">
                    <h3 className="text-white font-bold text-lg mb-1">{artwork.title}</h3>
                    {artwork.description && (
                      <p className="text-slate-400 text-sm mb-3 line-clamp-2">
                        {artwork.description}
                      </p>
                    )}

                    <div className="flex items-center justify-between mb-4">
                      <div className="text-slate-400 text-sm">
                        Par <span className="text-emerald-400 font-semibold">
                          {getCreatorName(artwork.creatorUserId)}
                        </span>
                      </div>
                      <div className="text-slate-500 text-xs">
                        {new Date(artwork.createdAt).toLocaleDateString("fr-FR")}
                      </div>
                    </div>

                    {!hasReacted ? (
                      <div className="grid grid-cols-3 gap-2">
                        <Button
                          variant="ghost"
                          onClick={() => handleReact(artwork.id, "REP")}
                          className="flex items-center gap-1 text-xs"
                        >
                          <Heart size={14} />
                          REP
                        </Button>
                        <Button
                          variant="ghost"
                          onClick={() => handleReact(artwork.id, "GG")}
                          className="flex items-center gap-1 text-xs"
                        >
                          <ThumbsUp size={14} />
                          GG
                        </Button>
                        <Button
                          variant="ghost"
                          onClick={() => handleReact(artwork.id, "BOOST")}
                          className="flex items-center gap-1 text-xs"
                        >
                          <Zap size={14} />
                          BOOST
                        </Button>
                      </div>
                    ) : (
                      <div className="bg-emerald-500/20 border border-emerald-500/30 rounded-lg p-2 text-center">
                        <span className="text-emerald-400 text-sm font-semibold">
                          ✓ Vous avez réagi
                        </span>
                      </div>
                    )}

                    <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-800 text-xs text-slate-400">
                      <div className="flex items-center gap-1">
                        <Heart size={12} className="text-pink-400" />
                        {repCount}
                      </div>
                      <div className="flex items-center gap-1">
                        <ThumbsUp size={12} className="text-blue-400" />
                        {ggCount}
                      </div>
                      <div className="flex items-center gap-1">
                        <Zap size={12} className="text-yellow-400" />
                        {boostCount}
                      </div>
                    </div>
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
