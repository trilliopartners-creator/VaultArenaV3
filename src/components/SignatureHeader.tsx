import { GlassCard } from "./ui/GlassCard";

export type SignatureVariant =
  | "home"
  | "arena"
  | "classement"
  | "profil"
  | "prime"
  | "admin"
  | "simple";

interface SignatureStat {
  label: string;
  value: string | number;
}

interface SignatureHeaderProps {
  variant?: SignatureVariant;
  subtitle?: string;
  showStats?: boolean;
  stats?: SignatureStat[];
}

export function SignatureHeader({
  variant = "simple",
  subtitle,
  showStats = false,
  stats = [],
}: SignatureHeaderProps) {
  const isPrime = variant === "prime";
  const isAdmin = variant === "admin";

  const borderGlowClass = isPrime
    ? "border-yellow-500/50 shadow-[0_0_30px_rgba(234,179,8,0.3)]"
    : isAdmin
    ? "border-red-500/50 shadow-[0_0_30px_rgba(239,68,68,0.3)]"
    : "border-emerald-500/40 shadow-[0_0_30px_rgba(16,185,129,0.2)]";

  const logoGlowClass = isPrime
    ? "shadow-[0_0_40px_rgba(234,179,8,0.6)]"
    : isAdmin
    ? "shadow-[0_0_40px_rgba(239,68,68,0.4)]"
    : "shadow-[0_0_40px_rgba(234,179,8,0.5)]";

  return (
    <GlassCard
      className={`relative overflow-hidden mb-8 border-2 ${borderGlowClass} fade-in`}
    >
      <div className="absolute inset-0 signature-gradient-animation opacity-40" />
      <div className={`absolute inset-0 ${isPrime ? 'prime-glow' : 'vault-glow'} opacity-20`} />

      <div className="relative z-10 p-6 md:p-8">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8">
          <div className="flex-shrink-0 pulse-glow">
            <div
              className={`relative w-28 h-28 md:w-36 md:h-36 rounded-full bg-gradient-to-br from-yellow-500 via-yellow-600 to-orange-600 p-1 ${logoGlowClass} vault-glow`}
            >
              <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center overflow-hidden">
                <img
                  src="/assets/trillio-logo.png"
                  alt="TRILLIO"
                  className="w-20 h-20 md:w-28 md:h-28 object-contain"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = "none";
                    const parent = target.parentElement;
                    if (parent) {
                      parent.innerHTML = `
                        <svg class="w-16 h-16 md:w-20 md:h-20 text-yellow-400" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5zm0 18c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6zm-1-9.5v5l4-2.5-4-2.5z"/>
                        </svg>
                      `;
                    }
                  }}
                />
              </div>
            </div>
          </div>

          <div className="flex-1 text-center md:text-left">
            <div className="mb-6">
              <h1
                className={`text-5xl md:text-6xl lg:text-7xl font-black tracking-tight mb-2 ${
                  isPrime
                    ? "text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-yellow-300 to-orange-400"
                    : isAdmin
                    ? "text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-red-300 to-orange-400"
                    : "text-white drop-shadow-[0_0_20px_rgba(16,185,129,0.3)]"
                }`}
              >
                TRILLIO
              </h1>
              <div
                className={`text-base md:text-lg font-bold tracking-[0.35em] mb-3 ${
                  isPrime
                    ? "text-yellow-400 drop-shadow-[0_0_10px_rgba(234,179,8,0.5)]"
                    : isAdmin
                    ? "text-red-400 drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]"
                    : "text-emerald-400 drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                }`}
              >
                VAULT ARENA
              </div>
              <div className="text-sm md:text-base font-semibold tracking-widest text-slate-300 uppercase opacity-90">
                Patience. Discipline. Power.
              </div>
            </div>

            {subtitle && (
              <div className="text-xl md:text-2xl text-white font-bold mb-6 tracking-wide">
                {subtitle}
              </div>
            )}

            {showStats && stats.length > 0 && (
              <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                {stats.slice(0, 3).map((stat, index) => (
                  <StatPill
                    key={index}
                    label={stat.label}
                    value={stat.value}
                    variant={variant}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </GlassCard>
  );
}

interface StatPillProps {
  label: string;
  value: string | number;
  variant: SignatureVariant;
}

function StatPill({ label, value, variant }: StatPillProps) {
  const isPrime = variant === "prime";
  const isAdmin = variant === "admin";

  const pillColorClass = isPrime
    ? "bg-yellow-500/20 border-yellow-500/50 text-yellow-400 shadow-[0_0_15px_rgba(234,179,8,0.2)]"
    : isAdmin
    ? "bg-red-500/20 border-red-500/50 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.2)]"
    : "bg-emerald-500/20 border-emerald-500/50 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]";

  return (
    <div
      className={`px-5 py-3 rounded-xl border-2 backdrop-blur-sm ${pillColorClass} stat-pill-hover`}
    >
      <div className="text-xs font-semibold text-slate-300 mb-1 tracking-wide uppercase">{label}</div>
      <div className="text-xl md:text-2xl font-black">{value}</div>
    </div>
  );
}
