interface ProfileBannerProps {
  bannerUrl?: string | null;
  username: string;
  className?: string;
}

export function ProfileBanner({ bannerUrl, username, className = '' }: ProfileBannerProps) {
  const defaultGradient = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';

  return (
    <div
      className={`relative w-full h-48 rounded-t-xl overflow-hidden ${className}`}
      style={{
        background: bannerUrl ? `url(${bannerUrl}) center/cover` : defaultGradient
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent" />

      <div className="absolute bottom-0 left-0 right-0 p-6">
        <div className="flex items-end gap-4">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 border-4 border-slate-900 flex items-center justify-center text-white text-3xl font-bold shadow-xl">
            {username.charAt(0).toUpperCase()}
          </div>
          <div className="pb-2">
            <h2 className="text-2xl font-bold text-white drop-shadow-lg">{username}</h2>
          </div>
        </div>
      </div>
    </div>
  );
}
