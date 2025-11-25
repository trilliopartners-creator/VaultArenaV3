
interface AvatarProps {
  src?: string;
  alt?: string;
  size?: "sm" | "md" | "lg" | "xl";
  isPrime?: boolean;
}

export function Avatar({ src, alt = "Avatar", size = "md", isPrime }: AvatarProps) {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-16 h-16",
    xl: "w-24 h-24",
  };

  const ringClass = isPrime
    ? "ring-2 ring-yellow-400 ring-offset-2 ring-offset-slate-950"
    : "";

  return (
    <div className="relative inline-block">
      <img
        src={src || "https://api.dicebear.com/7.x/avataaars/svg?seed=default"}
        alt={alt}
        className={`${sizeClasses[size]} rounded-full object-cover ${ringClass}`}
      />
      {isPrime && (
        <div className="absolute -top-1 -right-1 bg-yellow-400 text-black text-xs font-bold px-1.5 py-0.5 rounded-full">
          ★
        </div>
      )}
    </div>
  );
}
