import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  KeyRound,
  ShieldCheck,
  Instagram,
  ExternalLink,
  Menu,
  X,
  Users,
  Sparkles,
  CheckCircle2,
  Cloud,
  Trophy,
  Camera,
  BarChart3,
} from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import { TitansCrest } from '../common/TitansCrest';
import { trackEvent } from '../../utils/analytics';

export type NavSection =
  | 'intro'
  | 'squad'
  | 'stats'
  | 'journey'
  | 'matchday'
  | 'gallery'
  | 'contact';

interface SidebarNavigationProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  onOpenFantasy: () => void;
}

export const SidebarNavigation: React.FC<SidebarNavigationProps> = ({
  activeSection,
  onSelectSection,
  onOpenFantasy,
}) => {
  const { data, isAdmin, syncStatus, openAdminModal } = useClub();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const navItems: {
    id: NavSection | 'fantasy';
    label: string;
    badge?: string;
    isFantasy?: boolean;
  }[] = [
    { id: 'intro', label: 'INTRO' },
    { id: 'squad', label: 'THE SQUAD', badge: `${data.players.length}` },
    { id: 'stats', label: 'STATS' },
    { id: 'journey', label: 'JOURNEY' },
    { id: 'matchday', label: 'MATCHDAY' },
    { id: 'gallery', label: 'GALLERY' },
    { id: 'fantasy', label: 'FANTASY LEAGUE', badge: 'SOON', isFantasy: true },
    { id: 'contact', label: 'CONTACT' },
  ];

  const tickerItems = [
    'SAGAR RAJGURU · 69 OFF 29 (8 SIXES · 237.93 SR)',
    'BHARAT BANDARU · 7 WICKETS @ 4.57 ECON · 15.38 MVP',
    'SAI SAGAR · 11 CATCHES IN 4 GAMES · GOLDEN HANDS',
    'DHANANJAY SHELLIKERI · 7 WICKETS & 2 DIRECT-HIT RUN-OUTS',
    'SRIHARI NANDAMURI · 148.0 SR & 4.25 ECON ALL-ROUND IMPACT',
    'TITANS CRICKET CLUB · FRANKFURT · EST. 2022',
  ];

  const handleNavClick = (section: NavSection) => {
    setMobileOpen(false);
    onSelectSection(section);
  };

  const renderIcon = (id: NavSection | 'fantasy', isFantasy?: boolean) => {
    if (id === 'squad') return <Users className="w-3.5 h-3.5" />;
    if (id === 'stats') return <BarChart3 className="w-3.5 h-3.5" />;
    if (id === 'gallery') return <Camera className="w-3.5 h-3.5" />;
    if (isFantasy) return <Trophy className="w-3.5 h-3.5" />;
    return <ArrowRight className="w-3.5 h-3.5" />;
  };

  return (
    <>
      {/* TOP FIXED TICKER */}
      <div
        className={`fixed top-0 left-0 right-0 z-50 h-9 bg-[#0e0f12]/95 border-b border-white/10 flex items-center overflow-hidden transition-transform duration-300 ${
          scrolled ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        <div className="shrink-0 h-full px-4 sm:px-5 bg-[#0e0f12] border-r border-white/10 flex items-center gap-2 z-10">
          <Sparkles className="w-3.5 h-3.5 text-[#F4C430] animate-pulse" />
          <span className="text-[11px] font-bold tracking-wide text-[#F7F3E8] whitespace-nowrap">
            Currently on the pitch…
          </span>
        </div>
        <div className="flex-1 overflow-hidden">
          <div className="fc-marquee-track">
            {[...tickerItems, ...tickerItems].map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-5 px-5 text-[11px] font-mono font-bold tracking-wider uppercase whitespace-nowrap"
              >
                <span className="text-[#F7F3E8]/85">{item}</span>
                <span className="text-[#E52534]">✦</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* DESKTOP FIXED LEFT CHAMPIONSHIP GOLD SIDEBAR */}
      <aside className="hidden lg:flex fixed top-0 left-0 bottom-0 w-[272px] xl:w-[292px] bg-[#F4C430] text-[#111113] z-40 flex-col justify-between px-6 pt-12 pb-5 overflow-y-auto no-scrollbar select-none shadow-[8px_0_32px_rgba(0,0,0,0.45)]">
        <div>
          <button
            type="button"
            onClick={() => handleNavClick('intro')}
            className="flex items-center gap-3 mb-5 group text-left cursor-pointer"
            aria-label="Titans Home"
          >
            <TitansCrest logoUrl={data.club.logoUrl} size={74} />
            <div className="leading-none">
              <div className="font-marker text-sm text-[#E52534] -rotate-2">THIS IS</div>
              <div className="font-display text-[34px] leading-[0.86] text-[#111113]">
                TITANS
              </div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#111113]/65 mt-1">
                EST. {data.club.establishedYear} · FFM
              </div>
            </div>
          </button>

          <nav className="mt-1" aria-label="Main Navigation">
            {navItems.map((item, idx) => {
              const isActive = !item.isFantasy && activeSection === item.id;
              return (
                <div key={item.id}>
                  {idx > 0 && <div className="dashed-sidebar my-0.5" />}
                  <button
                    type="button"
                    onClick={() =>
                      item.isFantasy
                        ? onOpenFantasy()
                        : handleNavClick(item.id as NavSection)
                    }
                    className={`w-full text-left group flex items-center justify-between py-1.5 text-[#111113] transition-transform duration-200 cursor-pointer ${
                      isActive ? 'translate-x-1' : 'hover:translate-x-1'
                    }`}
                  >
                    <div className="relative flex items-center gap-2 min-w-0">
                      {isActive && (
                        <span className="w-1.5 h-5 rounded-full bg-[#E52534] -ml-3 mr-0.5 shrink-0" />
                      )}
                      <span
                        className={`font-display text-[23px] xl:text-[26px] leading-[0.94] tracking-tight truncate ${
                          isActive
                            ? 'text-[#111113]'
                            : 'text-[#111113]/82 group-hover:text-[#111113]'
                        }`}
                      >
                        {item.label}
                      </span>
                      {item.badge && (
                        <span className="font-marker text-[10px] -rotate-12 bg-[#E52534] text-white px-1.5 py-0.5 rounded-md leading-none shrink-0">
                          {item.badge}
                        </span>
                      )}
                    </div>

                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 group-hover:scale-110 ${
                        isActive
                          ? 'bg-[#E52534] text-white shadow-md scale-105'
                          : 'bg-[#111113] text-[#F4C430] group-hover:bg-[#E52534] group-hover:text-white'
                      }`}
                    >
                      {renderIcon(item.id, item.isFantasy)}
                    </span>
                  </button>
                </div>
              );
            })}
          </nav>
        </div>

        {/* Bottom Stacked CTAs + Socials */}
        <div className="pt-4 space-y-3">
          <div className="space-y-2">
            <button
              onClick={openAdminModal}
              className="fc-pill fc-pill-dark w-full h-10 px-4 text-[16px]"
            >
              {isAdmin ? (
                <>
                  <ShieldCheck className="w-4 h-4 text-[#F4C430]" />
                  <span>ADMIN STUDIO</span>
                  {syncStatus === 'synced' && <Cloud className="w-3.5 h-3.5 text-[#F4C430]" />}
                </>
              ) : (
                <>
                  <KeyRound className="w-4 h-4 text-[#F4C430]" />
                  <span>CAPTAIN STUDIO</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleNavClick('contact')}
              className="fc-pill fc-pill-ivory w-full h-10 px-4 text-[16px] border border-[#111113]/15"
            >
              <CheckCircle2 className="w-4 h-4 text-[#E52534]" />
              <span>JOIN THE TITANS</span>
            </button>

            <p className="text-center text-[11px] font-bold text-[#111113]/75 tracking-tight">
              and chase big totals in Frankfurt!
            </p>
          </div>

          <div className="pt-2.5 border-t border-dashed border-[#111113]/25 space-y-2">
            <div className="grid grid-cols-2 gap-1.5">
              <a
                href={data.club.instagramUrl || 'https://www.instagram.com/titans.tsgn/'}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackEvent('social', 'instagram', 'sidebar')}
                aria-label="Instagram @titans.tsgn"
                className="h-8 px-2.5 rounded-lg bg-[#111113] text-[#F4C430] hover:bg-[#E52534] hover:text-white flex items-center justify-center gap-1.5 text-[10.5px] font-mono font-bold transition-colors"
              >
                <Instagram className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">@titans.tsgn</span>
              </a>
              <a
                href={
                  data.club.cricHeroesUrl ||
                  'https://cricheroes.com/team-profile/4220352/tsgn-titans/members'
                }
                target="_blank"
                rel="noreferrer"
                onClick={() => trackEvent('social', 'cricheroes', 'sidebar')}
                aria-label="CricHeroes Team Profile"
                className="h-8 px-2.5 rounded-lg bg-[#111113] text-[#F4C430] hover:bg-[#E52534] hover:text-white flex items-center justify-center gap-1.5 text-[10.5px] font-mono font-bold transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">CricHeroes</span>
              </a>
            </div>
            <div className="text-center text-[10.5px] font-bold text-[#111113]/70">
              © Titans {new Date().getFullYear()} · titanscricket.eu
            </div>
          </div>
        </div>
      </aside>

      {/* MOBILE TOP BAR */}
      <header
        className={`lg:hidden fixed left-0 right-0 z-40 px-4 py-2.5 flex items-center justify-between bg-[#141416]/92 backdrop-blur-md border-b border-white/10 transition-all duration-300 ${
          scrolled ? 'top-0' : 'top-9'
        }`}
      >
        <button
          type="button"
          onClick={() => handleNavClick('intro')}
          className="inline-flex items-center gap-2.5 text-left cursor-pointer"
        >
          <TitansCrest logoUrl={data.club.logoUrl} size={42} />
          <div className="leading-none">
            <span className="font-display text-2xl text-[#F7F3E8] block">TITANS</span>
            <span className="font-mono text-[9px] uppercase tracking-widest text-[#F4C430]">
              Frankfurt
            </span>
          </div>
        </button>

        <button
          onClick={() => setMobileOpen(true)}
          className="fc-pill fc-pill-gold px-4 h-10 text-[17px] shadow-lg"
        >
          <Menu className="w-4 h-4" />
          <span>MENU</span>
        </button>
      </header>

      {/* MOBILE FULL-SCREEN DRAWER */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-[90] bg-[#F4C430] text-[#111113] flex flex-col justify-between p-6 overflow-y-auto">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <TitansCrest logoUrl={data.club.logoUrl} size={52} />
                <span className="font-marker text-3xl text-[#111113]">WHERE TO?</span>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Close Menu"
                className="w-11 h-11 rounded-full bg-[#111113] text-[#F4C430] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="space-y-1">
              {navItems.map((item, idx) => {
                const isActive = !item.isFantasy && activeSection === item.id;
                return (
                  <div key={item.id}>
                    {idx > 0 && <div className="dashed-sidebar my-1" />}
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        if (item.isFantasy) onOpenFantasy();
                        else handleNavClick(item.id as NavSection);
                      }}
                      className="w-full flex items-center justify-between py-2 text-[#111113] cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        {isActive && (
                          <span className="w-2 h-7 rounded-full bg-[#E52534] shrink-0" />
                        )}
                        <span className="font-display text-[34px] leading-none">{item.label}</span>
                        {item.badge && (
                          <span className="font-marker text-xs -rotate-12 bg-[#E52534] text-white px-2 py-0.5 rounded-md">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <span
                        className={`w-9 h-9 rounded-full flex items-center justify-center ${
                          isActive
                            ? 'bg-[#E52534] text-white'
                            : 'bg-[#111113] text-[#F4C430]'
                        }`}
                      >
                        {renderIcon(item.id, item.isFantasy)}
                      </span>
                    </button>
                  </div>
                );
              })}
            </nav>
          </div>

          <div className="pt-8 space-y-2.5">
            <button
              onClick={() => {
                setMobileOpen(false);
                openAdminModal();
              }}
              className="fc-pill fc-pill-dark w-full h-12 text-xl"
            >
              <KeyRound className="w-4 h-4 text-[#F4C430]" />
              <span>{isAdmin ? 'ADMIN STUDIO' : 'CAPTAIN STUDIO'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('contact')}
              className="fc-pill fc-pill-ivory w-full h-12 text-xl"
            >
              <CheckCircle2 className="w-4 h-4 text-[#E52534]" />
              <span>JOIN THE TITANS</span>
            </button>
            <div className="pt-3 space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={data.club.instagramUrl || 'https://www.instagram.com/titans.tsgn/'}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackEvent('social', 'instagram', 'mobile_drawer')}
                  className="h-10 px-3 rounded-xl bg-[#111113] text-[#F4C430] flex items-center justify-center gap-1.5 text-xs font-mono font-bold"
                >
                  <Instagram className="w-4 h-4 shrink-0" />
                  <span>@titans.tsgn</span>
                </a>
                <a
                  href={
                    data.club.cricHeroesUrl ||
                    'https://cricheroes.com/team-profile/4220352/tsgn-titans/members'
                  }
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackEvent('social', 'cricheroes', 'mobile_drawer')}
                  className="h-10 px-3 rounded-xl bg-[#111113] text-[#F4C430] flex items-center justify-center gap-1.5 text-xs font-mono font-bold"
                >
                  <ExternalLink className="w-4 h-4 shrink-0" />
                  <span>CricHeroes</span>
                </a>
              </div>
              <div className="text-center text-xs font-bold text-[#111113]/75">
                © Titans {new Date().getFullYear()} · titanscricket.eu
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
