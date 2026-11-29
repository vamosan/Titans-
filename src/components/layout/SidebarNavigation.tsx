import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  KeyRound,
  ShieldCheck,
  Instagram,
  Youtube,
  ExternalLink,
  Menu,
  X,
  Users,
  Sparkles,
  CheckCircle2,
  Cloud,
} from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import { TitansCrest } from '../common/TitansCrest';

export const SidebarNavigation: React.FC = () => {
  const { data, isAdmin, syncStatus, openAdminModal } = useClub();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const navItems = [
    { label: 'INTRO', href: '#intro' },
    { label: 'THE SQUAD', href: '#squad', badge: `${data.players.length}` },
    { label: 'JOURNEY', href: '#journey' },
    { label: 'MATCHDAY', href: '#matchday' },
    { label: 'CONTACT', href: '#contact' },
  ];

  const tickerItems = [
    'SAGAR RAJGURU · 69 OFF 29 (8 SIXES · 237.93 SR)',
    'BHARAT BANDARU · 7 WICKETS @ 4.57 ECON · 15.38 MVP',
    'SAI SAGAR · 11 CATCHES IN 4 GAMES · GOLDEN HANDS',
    'DHANANJAY SHELLIKERI · 7 WICKETS & 2 DIRECT-HIT RUN-OUTS',
    'SRIHARI NANDAMURI · 148.0 SR & 4.25 ECON ALL-ROUND IMPACT',
    'TITANS CRICKET CLUB · FRANKFURT · EST. 2022',
  ];

  return (
    <>
      {/* TOP FIXED TICKER (Exact FC88 .banner — slides up & hides once scrolling starts) */}
      <div
        className={`fixed top-0 left-0 right-0 z-50 h-10 bg-[#141414]/95 border-b border-[#73836F]/25 flex items-center overflow-hidden transition-transform duration-300 ${
          scrolled ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        <div className="shrink-0 h-full px-4 sm:px-6 bg-[#141414] border-r border-[#73836F]/25 flex items-center gap-2 z-10">
          <Sparkles className="w-3.5 h-3.5 text-[#00CF78] animate-pulse" />
          <span className="text-xs font-bold text-[#CEEEC6] whitespace-nowrap">
            Currently on the pitch…
          </span>
        </div>
        <div className="flex-1 overflow-hidden">
          <div className="fc-marquee-track">
            {[...tickerItems, ...tickerItems].map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-6 px-6 text-xs font-mono font-bold tracking-wider uppercase text-[#73836F] whitespace-nowrap"
              >
                <span className="text-[#CEEEC6]/80">{item}</span>
                <span className="text-[#00CF78]">✦</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* DESKTOP FIXED LEFT GREEN SIDEBAR (Exact FC88 290px .side rail) */}
      <aside className="hidden lg:flex fixed top-0 left-0 bottom-0 w-[290px] xl:w-[310px] bg-[#00CF78] text-[#00554B] z-40 flex-col justify-between px-7 pt-14 pb-6 select-none">
        {/* Top Crest + Main Nav */}
        <div>
          <a href="#intro" className="inline-block mb-6">
            <TitansCrest logoUrl={data.club.logoUrl} size={92} variant="sidebar" />
          </a>

          <nav className="mt-2">
            {navItems.map((item, idx) => (
              <div key={item.href}>
                {idx > 0 && <div className="dashed-sidebar my-1" />}
                <a
                  href={item.href}
                  className="group flex items-center justify-between py-2.5 text-[#00554B] transition-transform duration-200 hover:translate-x-1"
                >
                  <div className="relative flex items-start gap-1.5">
                    {item.badge && (
                      <span className="font-marker text-[11px] -rotate-12 bg-[#EB4545] text-[#CEEEC6] px-1.5 py-0.5 rounded-md leading-none -mt-1">
                        {item.badge}
                      </span>
                    )}
                    <span className="font-display text-[36px] xl:text-[40px] leading-[0.9] tracking-tight">
                      {item.label}
                    </span>
                  </div>

                  <span className="w-8 h-8 rounded-full bg-[#00554B] text-[#00CF78] flex items-center justify-center transition-transform duration-200 group-hover:scale-110 group-hover:rotate-[-10deg]">
                    {item.label === 'THE SQUAD' ? (
                      <Users className="w-4 h-4" />
                    ) : (
                      <ArrowRight className="w-4 h-4" />
                    )}
                  </span>
                </a>
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom Stacked Organic CTAs + Socials */}
        <div className="space-y-4">
          <div className="space-y-2.5">
            <button
              onClick={openAdminModal}
              className="fc-pill fc-pill-dark w-full h-12 px-4 text-[18px]"
            >
              {isAdmin ? (
                <>
                  <ShieldCheck className="w-4 h-4 text-[#00CF78]" />
                  <span>ADMIN STUDIO</span>
                  {syncStatus === 'synced' && <Cloud className="w-3.5 h-3.5 text-[#00CF78]" />}
                </>
              ) : (
                <>
                  <KeyRound className="w-4 h-4 text-[#00CF78]" />
                  <span>CAPTAIN STUDIO</span>
                </>
              )}
            </button>

            <a
              href="#join"
              className="fc-pill fc-pill-mint w-full h-12 px-4 text-[18px]"
            >
              <CheckCircle2 className="w-4 h-4 text-[#00554B]" />
              <span>JOIN THE TITANS</span>
            </a>

            <p className="text-center text-[11.5px] font-bold text-[#00554B]/85 tracking-tight">
              and chase big totals in Frankfurt!
            </p>
          </div>

          <div className="pt-2 flex items-center justify-between gap-2 text-[11px] font-semibold text-[#00554B]/85">
            <span>© Titans {new Date().getFullYear()}</span>
            <div className="flex items-center gap-1.5">
              <a
                href={data.club.instagramUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="w-7 h-7 rounded-md bg-[#00554B] text-[#00CF78] flex items-center justify-center hover:scale-110 transition-transform"
              >
                <Instagram className="w-3.5 h-3.5" />
              </a>
              <a
                href={data.club.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="w-7 h-7 rounded-md bg-[#00554B] text-[#00CF78] flex items-center justify-center hover:scale-110 transition-transform"
              >
                <Youtube className="w-3.5 h-3.5" />
              </a>
              <a
                href={data.club.cricHeroesUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="CricHeroes"
                className="w-7 h-7 rounded-md bg-[#00554B] text-[#00CF78] flex items-center justify-center hover:scale-110 transition-transform"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </aside>

      {/* MOBILE TOP BAR (Crest left + Floating Green MENU pill right, exact FC88 mobile layout) */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-40 px-4 pt-12 pb-3 flex items-center justify-between pointer-events-none">
        <a
          href="#intro"
          className="pointer-events-auto inline-flex items-center gap-2 bg-[#181818]/90 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-[#73836F]/30"
        >
          <TitansCrest logoUrl={data.club.logoUrl} size={42} variant="dark" />
          <span className="font-display text-2xl text-[#CEEEC6]">TITANS</span>
        </a>

        <button
          onClick={() => setMobileOpen(true)}
          className="pointer-events-auto fc-pill fc-pill-green px-4 h-11 text-[18px] shadow-xl"
        >
          <Menu className="w-4 h-4" />
          <span>MENU</span>
        </button>
      </header>

      {/* MOBILE FULL-SCREEN GREEN DRAWER (Exact FC88 .nav-mobile) */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-[90] bg-[#00CF78] text-[#00554B] flex flex-col justify-between p-6 overflow-y-auto">
          <div>
            <div className="flex items-center justify-between mb-8">
              <span className="font-marker text-3xl text-[#00554B]">WHERE TO?</span>
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Close Menu"
                className="w-11 h-11 rounded-full bg-[#00554B] text-[#00CF78] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="space-y-1">
              {navItems.map((item, idx) => (
                <div key={item.href}>
                  {idx > 0 && <div className="dashed-sidebar my-1" />}
                  <a
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between py-3 text-[#00554B]"
                  >
                    <span className="font-display text-[44px] leading-none">{item.label}</span>
                    <span className="w-9 h-9 rounded-full bg-[#00554B] text-[#00CF78] flex items-center justify-center">
                      <ArrowRight className="w-5 h-5" />
                    </span>
                  </a>
                </div>
              ))}
            </nav>
          </div>

          <div className="pt-8 space-y-3">
            <button
              onClick={() => {
                setMobileOpen(false);
                openAdminModal();
              }}
              className="fc-pill fc-pill-dark w-full h-12 text-xl"
            >
              <KeyRound className="w-4 h-4 text-[#00CF78]" />
              <span>{isAdmin ? 'ADMIN STUDIO' : 'CAPTAIN STUDIO'}</span>
            </button>
            <a
              href="#join"
              onClick={() => setMobileOpen(false)}
              className="fc-pill fc-pill-mint w-full h-12 text-xl"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>JOIN THE TITANS</span>
            </a>
            <div className="pt-2 flex items-center justify-between text-xs font-bold">
              <span>© Titans {new Date().getFullYear()} · titanscricket.eu</span>
              <div className="flex gap-2">
                <a href={data.club.instagramUrl} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-md bg-[#00554B] text-[#00CF78] flex items-center justify-center">
                  <Instagram className="w-4 h-4" />
                </a>
                <a href={data.club.youtubeUrl} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-md bg-[#00554B] text-[#00CF78] flex items-center justify-center">
                  <Youtube className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
