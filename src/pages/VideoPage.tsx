import { PageLayout } from "../layout/PageLayout";
import { SignatureHeader } from "../components/SignatureHeader";
import { GlassCard } from "../components/ui/GlassCard";
import { Play, Calendar } from "lucide-react";
import { useVaultState } from "../state/VaultContext";

export function VideoPage() {
  const state = useVaultState();

  const featuredVideo = state.videos[0];
  const otherVideos = state.videos.slice(1);

  return (
    <PageLayout pageKey="video">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <SignatureHeader
          variant="simple"
          subtitle="Vidéos du Vault"
        />

        {featuredVideo && (
          <GlassCard className="mb-8 overflow-hidden">
            <div className="aspect-video bg-slate-800 relative group">
              {featuredVideo.youtubeUrl ? (
                <iframe
                  src={featuredVideo.youtubeUrl.replace("watch?v=", "embed/")}
                  title={featuredVideo.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : featuredVideo.thumbnailUrl ? (
                <div className="relative w-full h-full">
                  <img
                    src={featuredVideo.thumbnailUrl}
                    alt={featuredVideo.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-black/60 transition-colors">
                    <div className="w-20 h-20 rounded-full bg-emerald-500/90 flex items-center justify-center">
                      <Play size={32} className="text-white ml-1" />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Play size={48} className="text-slate-600" />
                </div>
              )}
            </div>
            <div className="p-6">
              <h2 className="text-2xl font-bold text-white mb-2">{featuredVideo.title}</h2>
              {featuredVideo.description && (
                <p className="text-slate-300 mb-4">{featuredVideo.description}</p>
              )}
              <div className="flex items-center gap-2 text-slate-400 text-sm">
                <Calendar size={16} />
                {new Date(featuredVideo.createdAt).toLocaleDateString("fr-FR", {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                })}
              </div>
            </div>
          </GlassCard>
        )}

        {otherVideos.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-4">Autres vidéos</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {otherVideos.map((video) => (
                <GlassCard key={video.id} className="overflow-hidden" hover>
                  <div className="aspect-video bg-slate-800 relative group">
                    {video.thumbnailUrl ? (
                      <div className="relative w-full h-full">
                        <img
                          src={video.thumbnailUrl}
                          alt={video.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-black/60 transition-colors">
                          <div className="w-16 h-16 rounded-full bg-emerald-500/90 flex items-center justify-center">
                            <Play size={24} className="text-white ml-1" />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Play size={32} className="text-slate-600" />
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="text-white font-bold mb-2 line-clamp-2">{video.title}</h3>
                    {video.description && (
                      <p className="text-slate-400 text-sm mb-3 line-clamp-2">
                        {video.description}
                      </p>
                    )}
                    <div className="flex items-center gap-2 text-slate-500 text-xs">
                      <Calendar size={14} />
                      {new Date(video.createdAt).toLocaleDateString("fr-FR")}
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          </div>
        )}

        {state.videos.length === 0 && (
          <GlassCard className="p-8 text-center">
            <p className="text-slate-400">Aucune vidéo disponible pour le moment</p>
          </GlassCard>
        )}
      </div>
    </PageLayout>
  );
}
