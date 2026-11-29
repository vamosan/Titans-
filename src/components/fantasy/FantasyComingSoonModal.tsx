import React, { useEffect } from 'react';
import { X, Trophy, Sparkles, Flame, Users, Crown, ArrowRight } from 'lucide-react';
import { TitansCrest } from '../common/TitansCrest';

interface FantasyComingSoonModalProps {
  isOpen: boolean;
  logoUrl?: string;
  onClose: () => void;
}

export const FantasyComingSoonModal: React.FC<FantasyComingSoonModalProps> = ({
  isOpen,
  logoUrl,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Titans Fantasy League Preview"
      onClick={onClose}
      className="fixed inset-0 z-[110] bg-black/88 backdrop-blur-2xl flex items-center justify-center p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl rounded-[28px] chalk-grain border-2 border-[#F4C430]/55 p-6 sm:p-9 text-[#F7F3E8] shadow-[0_32px_90px_rgba(0,0,0,0.9)]"
      >
        <button
          onClick={onClose}
          aria-label="Close Fantasy League modal"
          className="absolute top-5 right-5 w-10 h-10 rounded-full bg-[#F4C430] text-[#111113] hover:bg-[#E52534] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5 stroke-[2.8]" />
        </button>

        <div className="flex items-center gap-3.5 mb-5">
          <TitansCrest logoUrl={logoUrl} size={62} />
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#E52534] text-white font-marker text-xs -rotate-1">
              <Sparkles className="w-3 h-3" />
              COMING SOON
            </span>
            <h3 className="font-display text-[40px] sm:text-[52px] leading-[0.88] text-[#F7F3E8] mt-1">
              TITANS <span className="text-[#F4C430]">FANTASY LEAGUE</span>
            </h3>
          </div>
        </div>

        <p className="text-sm sm:text-base text-[#F7F3E8]/82 leading-relaxed">
          Get ready to put your cricket IQ on the line! Pick your matchday XI, back your Captain for
          2× points, and battle teammates &amp; supporters all season long for bragging rights in the
          Titans dressing room.
        </p>

        <div className="grid sm:grid-cols-3 gap-3 mt-6">
          {[
            {
              icon: Users,
              title: 'Draft Your XI',
              desc: 'Build squads & predict matchday star performers before toss.',
            },
            {
              icon: Crown,
              title: '2× Captain Boost',
              desc: 'Lock in your MVP & Vice-Captain multipliers every fixture.',
            },
            {
              icon: Trophy,
              title: 'Live Leaderboard',
              desc: 'Automatic points from real scorecards & season standings.',
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-2xl bg-[#1C1D22] border border-white/12 p-4 space-y-1.5"
              >
                <Icon className="w-5 h-5 text-[#F4C430]" />
                <div className="font-display text-xl text-[#F7F3E8]">{feat.title}</div>
                <p className="text-xs text-[#9BA2AE] leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-7 pt-5 border-t border-dashed border-white/15 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-mono text-[#F4C430]">
            <Flame className="w-4 h-4 text-[#E52534]" />
            <span>In the workshop for the upcoming season</span>
          </div>

          <a
            href="#join"
            onClick={onClose}
            className="fc-pill fc-pill-gold px-5 h-10 text-base w-full sm:w-auto"
          >
            <span>GET NOTIFIED</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
};
