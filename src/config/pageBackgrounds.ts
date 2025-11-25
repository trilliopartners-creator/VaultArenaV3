export type PageKey =
  | "home"
  | "arena"
  | "classement"
  | "membres"
  | "profil"
  | "prime"
  | "regles"
  | "video"
  | "galerie"
  | "admin"
  | "creator"
  | "shop"
  | "missions";

export interface PageBackground {
  key: PageKey;
  imageUrl?: string;
  gradientClass?: string;
  overlayOpacity?: number;
}

export const pageBackgrounds: Record<PageKey, PageBackground> = {
  home: {
    key: "home",
    imageUrl: "https://images.pexels.com/photos/2170473/pexels-photo-2170473.jpeg?auto=compress&cs=tinysrgb&w=1920",
    gradientClass: "bg-gradient-to-br from-slate-950 via-emerald-950 to-slate-950",
    overlayOpacity: 0.85,
  },
  arena: {
    key: "arena",
    imageUrl: "https://images.pexels.com/photos/3886845/pexels-photo-3886845.jpeg?auto=compress&cs=tinysrgb&w=1920",
    gradientClass: "bg-gradient-to-br from-slate-950 via-green-950 to-slate-950",
    overlayOpacity: 0.88,
  },
  classement: {
    key: "classement",
    imageUrl: "https://images.pexels.com/photos/3945683/pexels-photo-3945683.jpeg?auto=compress&cs=tinysrgb&w=1920",
    gradientClass: "bg-gradient-to-br from-slate-950 via-cyan-950 to-slate-950",
    overlayOpacity: 0.87,
  },
  membres: {
    key: "membres",
    imageUrl: "https://images.pexels.com/photos/2422294/pexels-photo-2422294.jpeg?auto=compress&cs=tinysrgb&w=1920",
    gradientClass: "bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950",
    overlayOpacity: 0.86,
  },
  profil: {
    key: "profil",
    imageUrl: "https://images.pexels.com/photos/4195325/pexels-photo-4195325.jpeg?auto=compress&cs=tinysrgb&w=1920",
    gradientClass: "bg-gradient-to-br from-slate-950 via-emerald-950 to-slate-950",
    overlayOpacity: 0.85,
  },
  prime: {
    key: "prime",
    imageUrl: "https://images.pexels.com/photos/3945657/pexels-photo-3945657.jpeg?auto=compress&cs=tinysrgb&w=1920",
    gradientClass: "bg-gradient-to-br from-slate-950 via-yellow-950 to-slate-950",
    overlayOpacity: 0.82,
  },
  regles: {
    key: "regles",
    gradientClass: "bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950",
    overlayOpacity: 0.9,
  },
  video: {
    key: "video",
    imageUrl: "https://images.pexels.com/photos/1267696/pexels-photo-1267696.jpeg?auto=compress&cs=tinysrgb&w=1920",
    gradientClass: "bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950",
    overlayOpacity: 0.87,
  },
  galerie: {
    key: "galerie",
    imageUrl: "https://images.pexels.com/photos/1616403/pexels-photo-1616403.jpeg?auto=compress&cs=tinysrgb&w=1920",
    gradientClass: "bg-gradient-to-br from-slate-950 via-pink-950 to-slate-950",
    overlayOpacity: 0.84,
  },
  admin: {
    key: "admin",
    gradientClass: "bg-gradient-to-br from-slate-950 via-red-950 to-slate-950",
    overlayOpacity: 0.92,
  },
  creator: {
    key: "creator",
    imageUrl: "https://images.pexels.com/photos/2156881/pexels-photo-2156881.jpeg?auto=compress&cs=tinysrgb&w=1920",
    gradientClass: "bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950",
    overlayOpacity: 0.86,
  },
  shop: {
    key: "shop",
    imageUrl: "https://images.pexels.com/photos/3945683/pexels-photo-3945683.jpeg?auto=compress&cs=tinysrgb&w=1920",
    gradientClass: "bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950",
    overlayOpacity: 0.85,
  },
  missions: {
    key: "missions",
    imageUrl: "https://images.pexels.com/photos/3945657/pexels-photo-3945657.jpeg?auto=compress&cs=tinysrgb&w=1920",
    gradientClass: "bg-gradient-to-br from-slate-950 via-orange-950 to-slate-950",
    overlayOpacity: 0.86,
  },
};
