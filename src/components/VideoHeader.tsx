import React from "react";

interface VideoHeaderProps {
  videoUrl: string;
  title?: string;
  subtitle?: string;
}

export function VideoHeader({ videoUrl, title, subtitle }: VideoHeaderProps) {
  return (
    <div className="fixed inset-0 z-0">
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
        key={videoUrl}
      >
        <source src={videoUrl} type="video/mp4" />
        <source src={videoUrl.replace('.mp4', '.webm')} type="video/webm" />
      </video>

      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/70 via-slate-950/60 to-slate-950/90" />

      {(title || subtitle) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          {title && (
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 drop-shadow-2xl">
              {title}
            </h1>
          )}
          {subtitle && (
            <p className="text-xl md:text-2xl text-slate-200 drop-shadow-lg">
              {subtitle}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
