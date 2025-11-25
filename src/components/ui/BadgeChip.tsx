import React from "react";

interface BadgeChipProps {
  badgeKey: string;
  displayName: string;
  icon?: string;
  colorHex: string;
  size?: "sm" | "md";
  showTooltip?: boolean;
}

export function BadgeChip({
  badgeKey,
  displayName,
  icon,
  colorHex,
  size = "sm",
  showTooltip = true,
}: BadgeChipProps) {
  const isLevelBadge = badgeKey.startsWith("LVL_");

  const sizeClasses = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-3 py-1 text-sm",
  };

  const getBadgeStyle = () => {
    switch (badgeKey) {
      case "FOUNDER":
        return "bg-gradient-to-r from-yellow-500 to-yellow-600 text-black font-bold shadow-lg shadow-yellow-500/50";
      case "ADMIN":
        return "bg-gradient-to-r from-red-500 to-red-600 text-white font-bold shadow-lg shadow-red-500/50";
      case "PRIME":
        return "bg-gradient-to-r from-yellow-400 to-yellow-500 text-black font-bold shadow-lg shadow-yellow-400/50";
      case "VIPCLUB":
        return "bg-gradient-to-r from-purple-600 to-purple-700 text-white font-bold shadow-lg shadow-purple-600/50";
      case "BETA":
        return "bg-gradient-to-r from-cyan-500 to-cyan-600 text-white font-semibold shadow-lg shadow-cyan-500/50";
      case "CREATOR":
        return "bg-gradient-to-r from-purple-500 to-purple-600 text-white font-semibold shadow-lg shadow-purple-500/50";
      case "PARTNER":
        return "bg-gradient-to-r from-cyan-400 to-cyan-500 text-black font-semibold shadow-lg shadow-cyan-400/50";
      case "AMBASSADEUR":
        return "bg-gradient-to-r from-red-400 to-pink-500 text-white font-semibold shadow-lg shadow-red-400/50";
      default:
        if (isLevelBadge) {
          return "bg-red-600/90 border border-red-400 text-white font-bold shadow-md";
        }
        return `text-white font-medium border shadow-sm`;
    }
  };

  const getShortName = () => {
    switch (badgeKey) {
      case "FOUNDER":
        return "FOUNDER";
      case "ADMIN":
        return "ADMIN";
      case "PRIME":
        return "PRIME";
      case "VIPCLUB":
        return "VIP";
      case "BETA":
        return "BETA";
      case "CREATOR":
        return "CREATOR";
      case "PARTNER":
        return "PARTNER";
      case "AMBASSADEUR":
        return "AMBASSADOR";
      default:
        if (isLevelBadge) {
          const level = badgeKey.replace("LVL_", "");
          return `LVL ${level}`;
        }
        return displayName.toUpperCase();
    }
  };

  const badgeContent = (
    <span
      className={`inline-flex items-center gap-1 rounded ${sizeClasses[size]} ${getBadgeStyle()} transition-all hover:scale-105 cursor-default`}
      style={
        !isLevelBadge && !["FOUNDER", "ADMIN", "PRIME", "VIPCLUB", "BETA", "CREATOR", "PARTNER", "AMBASSADEUR"].includes(badgeKey)
          ? { borderColor: colorHex, backgroundColor: `${colorHex}20` }
          : undefined
      }
      title={showTooltip ? displayName : undefined}
    >
      {icon && <span className="text-[0.9em]">{icon}</span>}
      <span className="whitespace-nowrap">{getShortName()}</span>
    </span>
  );

  return badgeContent;
}
