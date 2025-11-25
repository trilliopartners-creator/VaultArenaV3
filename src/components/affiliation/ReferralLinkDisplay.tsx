import { useState } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { Button } from '../ui/Button';
import { Copy, Check, Share2, Link as LinkIcon } from 'lucide-react';

interface ReferralLinkDisplayProps {
  referralCode: string;
  compact?: boolean;
}

export function ReferralLinkDisplay({ referralCode, compact = false }: ReferralLinkDisplayProps) {
  const [copied, setCopied] = useState(false);
  const referralUrl = `${window.location.origin}?ref=${referralCode}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(referralUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Rejoins The Vault',
          text: 'Rejoins-moi sur The Vault, la meilleure plateforme de prédictions sportives !',
          url: referralUrl,
        });
      } catch (err) {
        console.error('Share failed:', err);
      }
    }
  };

  if (compact) {
    return (
      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="text-slate-400 text-xs mb-1">Ton lien de parrainage</div>
            <div className="text-white font-mono text-sm truncate">{referralUrl}</div>
          </div>
          <Button onClick={handleCopy} className="flex-shrink-0">
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? 'Copié !' : 'Copier'}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <GlassCard className="p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
          <LinkIcon className="text-white" size={24} />
        </div>
        <div>
          <h3 className="text-xl font-bold text-white">Mon Lien de Parrainage</h3>
          <p className="text-slate-400 text-sm">Partage ton lien et gagne des REP !</p>
        </div>
      </div>

      <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-4 mb-4">
        <div className="text-slate-400 text-xs mb-2">Ton lien personnel</div>
        <div className="flex items-center gap-3">
          <div className="flex-1 bg-slate-800 rounded-lg p-3 font-mono text-sm text-white truncate">
            {referralUrl}
          </div>
          <Button onClick={handleCopy} variant={copied ? 'primary' : 'secondary'}>
            {copied ? (
              <>
                <Check size={18} />
                Copié !
              </>
            ) : (
              <>
                <Copy size={18} />
                Copier
              </>
            )}
          </Button>
        </div>
      </div>

      {typeof navigator !== 'undefined' && navigator.share && (
        <Button onClick={handleShare} className="w-full bg-gradient-to-r from-blue-500 to-cyan-500">
          <Share2 size={18} />
          Partager
        </Button>
      )}

      <div className="mt-4 p-4 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/30 rounded-lg">
        <p className="text-sm text-slate-300">
          💰 Gagne <span className="text-emerald-400 font-bold">+50 REP</span> pour chaque ami qui s'inscrit via ton lien !
        </p>
      </div>
    </GlassCard>
  );
}
