import { useState } from "react";
import { PageLayout } from "../layout/PageLayout";
import { SignatureHeader } from "../components/SignatureHeader";
import { GlassCard } from "../components/ui/GlassCard";
import { ChevronDown, ChevronUp, Trophy, Users, Zap } from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
}

const faqItems: FAQItem[] = [
  {
    question: "Comment fonctionnent les points VT ?",
    answer:
      "Les points VT (Vault Trophy) sont gagnés en faisant des pronos corrects. Chaque prono gagné rapporte +10 VT, tandis qu'un prono perdu coûte -5 VT. Des bonus de série sont accordés à 3, 5, 10 victoires consécutives (+3 VT par palier).",
  },
  {
    question: "Qu'est-ce que les points REP ?",
    answer:
      "Les points REP (Réputation) représentent votre activité sociale sur VaultArena. Vous gagnez des REP en interagissant avec la galerie d'art, en réagissant aux créations des autres membres, et en participant à la communauté.",
  },
  {
    question: "À quoi servent les points VP ?",
    answer:
      "Les points VP (VaultPoints) sont gagnés en participant à des événements spéciaux, des tournois et des contests. Ils représentent votre engagement dans les activités exclusives de VaultArena.",
  },
  {
    question: "Puis-je annuler un prono ?",
    answer:
      "Non, une fois un prono validé, il ne peut plus être modifié ou annulé. Réfléchissez bien avant de valider !",
  },
  {
    question: "Comment devenir membre PRIME ?",
    answer:
      "Le statut PRIME est réservé aux membres les plus actifs et performants. Continuez à faire de bons pronos, participez à la communauté, et vous pourriez être invité à rejoindre l'élite !",
  },
  {
    question: "Les pronos sont-ils des conseils de paris ?",
    answer:
      "Non ! VaultArena est un jeu de pronostics entre amis, purement ludique. Il ne s'agit en aucun cas de paris d'argent réel ni de conseils pour parier. Tout est virtuel et gratuit.",
  },
];

export function ReglesPage() {
  const [openItems, setOpenItems] = useState<number[]>([0]);

  const toggleItem = (index: number) => {
    setOpenItems((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  return (
    <PageLayout pageKey="regles">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <SignatureHeader
          variant="simple"
          subtitle="Règles du jeu & FAQ"
        />

        <GlassCard className="p-6 mb-8">
          <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
            <Trophy className="text-emerald-400" />
            Système de points VT
          </h2>
          <div className="space-y-3 text-slate-300">
            <div className="flex items-start gap-3">
              <div className="text-green-400 font-bold text-2xl">+10</div>
              <div>
                <div className="font-semibold text-white">Prono correct</div>
                <div className="text-sm text-slate-400">
                  Vous gagnez 10 points VT quand votre prono est exact
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="text-red-400 font-bold text-2xl">-5</div>
              <div>
                <div className="font-semibold text-white">Prono incorrect</div>
                <div className="text-sm text-slate-400">
                  Vous perdez 5 points VT quand votre prono est faux
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="text-yellow-400 font-bold text-2xl">+3</div>
              <div>
                <div className="font-semibold text-white">Bonus série</div>
                <div className="text-sm text-slate-400">
                  Bonus accordé aux paliers 3, 5, 10, 15, 20, 30, 50 victoires d'affilée
                </div>
              </div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6 mb-8">
          <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
            <Users className="text-cyan-400" />
            Points REP & VP
          </h2>
          <div className="space-y-4 text-slate-300">
            <div>
              <h3 className="text-white font-semibold mb-2">Points REP (Réputation)</h3>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Réagir à une œuvre d'art: +2 à +10 REP selon le type de réaction</li>
                <li>Activités sociales et interactions communautaires</li>
                <li>Les REP représentent votre engagement social</li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-2">Points VP (VaultPoints)</h3>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Participation aux événements spéciaux</li>
                <li>Victoires dans les contests et tournois</li>
                <li>Les VP représentent vos achievements événementiels</li>
              </ul>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6 mb-8">
          <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
            <Zap className="text-yellow-400" />
            Philosophie VaultArena
          </h2>
          <div className="space-y-3 text-slate-300">
            <p>
              VaultArena est une plateforme <strong className="text-white">100% ludique</strong> de
              pronostics sportifs entre passionnés. Notre mission est de créer une communauté
              engagée autour du sport, de la stratégie et du fun.
            </p>
            <p className="text-emerald-400 font-semibold">
              ⚠️ VaultArena ne propose pas de paris d'argent réel et ne donne aucun conseil
              de pari. Tout est virtuel, gratuit et purement divertissant.
            </p>
            <p>
              Nous valorisons la discipline, l'analyse et la progression. Chaque membre peut
              améliorer ses compétences de prédiction dans un environnement sain et positif.
            </p>
          </div>
        </GlassCard>

        <div>
          <h2 className="text-2xl font-bold text-white mb-4">Questions fréquentes</h2>
          <div className="space-y-3">
            {faqItems.map((item, index) => (
              <GlassCard key={index} className="overflow-hidden">
                <button
                  onClick={() => toggleItem(index)}
                  className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-800/30 transition-colors"
                >
                  <span className="text-white font-semibold">{item.question}</span>
                  {openItems.includes(index) ? (
                    <ChevronUp className="text-emerald-400" size={20} />
                  ) : (
                    <ChevronDown className="text-slate-400" size={20} />
                  )}
                </button>
                {openItems.includes(index) && (
                  <div className="px-4 pb-4 text-slate-300">{item.answer}</div>
                )}
              </GlassCard>
            ))}
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
