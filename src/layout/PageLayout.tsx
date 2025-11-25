import React, { useEffect, useState } from "react";
import { pageBackgrounds, PageKey } from "../config/pageBackgrounds";
import { VideoHeader } from "../components/VideoHeader";
import { getPageHeader, PageHeader } from "../lib/supabase";

interface PageLayoutProps {
  pageKey: PageKey;
  children: React.ReactNode;
}

export function PageLayout({ pageKey, children }: PageLayoutProps) {
  const background = pageBackgrounds[pageKey];
  const [pageHeader, setPageHeader] = useState<PageHeader | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPageHeader() {
      setLoading(true);
      const header = await getPageHeader(pageKey);
      setPageHeader(header);
      setLoading(false);
    }
    loadPageHeader();
  }, [pageKey]);

  const hasActiveVideo = pageHeader?.is_video_active && pageHeader?.video_url;

  return (
    <div className="min-h-screen relative">
      {!loading && hasActiveVideo ? (
        <VideoHeader videoUrl={pageHeader.video_url!} />
      ) : (
        <>
          {background.imageUrl && (
            <div
              className="fixed inset-0 z-0"
              style={{
                backgroundImage: `url(${background.imageUrl})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
              }}
            />
          )}
          <div
            className={`fixed inset-0 z-0 ${background.gradientClass || "bg-slate-950"}`}
            style={{ opacity: background.overlayOpacity || 0.9 }}
          />
        </>
      )}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}
