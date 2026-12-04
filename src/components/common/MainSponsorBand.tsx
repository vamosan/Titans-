import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { trackEvent } from '../../utils/analytics';

export const MainSponsorBand: React.FC = () => {
  return (
    <section
      aria-label="Official Main Sponsor — time:matters"
      className="relative px-5 sm:px-8 lg:px-12 py-10 sm:py-12 border-t border-white/10 overflow-hidden bg-gradient-to-b from-[#141416] via-[#111217] to-[#101115]"
    >
      {/* Subtle Ambient Gold Stadium Backlight Behind the Logo */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="w-[460px] h-[160px] rounded-full bg-[#F4C430]/10 blur-[80px]" />
      </div>

      <div className="relative max-w-[1060px] mx-auto flex flex-col items-center text-center gap-4">
        {/* Refined Micro-Eyebrow */}
        <div className="flex items-center gap-3 w-full max-w-md">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#F4C430]/40 to-[#F4C430]/60" />
          <span className="font-mono text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.24em] text-[#9BA2AE] whitespace-nowrap">
            OFFICIAL MAIN SPONSOR
          </span>
          <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#F4C430]/40 to-[#F4C430]/60" />
        </div>

        {/* Blended 2x Retina HD Transparent time:matters Wordmark */}
        <a
          href="https://www.time-matters.com"
          target="_blank"
          rel="noreferrer"
          onClick={() => trackEvent('sponsor', 'time:matters', 'bottom_band')}
          title="Visit time:matters — Official Main Sponsor of Titans Cricket Club"
          className="group inline-flex flex-col items-center gap-3 px-6 py-3 rounded-2xl transition-all duration-300 hover:-translate-y-0.5"
        >
          <img
            src="/sponsors/time-matters-dark.png"
            alt="time:matters — Official Main Sponsor of Titans Cricket Club Frankfurt"
            className="h-10 sm:h-12 md:h-14 w-auto object-contain select-none transition-all duration-300 group-hover:scale-[1.03] drop-shadow-[0_10px_28px_rgba(244,196,48,0.18)] group-hover:drop-shadow-[0_12px_34px_rgba(244,196,48,0.34)]"
          />

          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#9BA2AE] group-hover:text-[#F4C430] transition-colors">
            <span>Special Speed Logistics · Proudly Powering Titans Frankfurt</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </a>
      </div>
    </section>
  );
};
