import React, { useState, useEffect } from 'react';
import { KeyRound, Menu, X, ShieldCheck, Sparkles, Cloud, HardDrive } from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import { TitansCrest } from '../common/TitansCrest';

const NAV_LINKS = [
  { label: 'Squad', href: '#squad' },
  { label: 'Journey', href: '#journey' },
  { label: 'Honor Roll', href: '#honor-roll' },
  { label: 'Matchday', href: '#matchday' },
  { label: 'Moments', href: '#moments' },
  { label: 'Join Us', href: '#join' },
];

export const Navbar: React.FC = () => {
  const { data, isAdmin, syncStatus, openAdminModal } = useClub();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#060913]/92 backdrop-blur-xl border-b border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.55)]'
          : 'bg-gradient-to-b from-[#060913]/90 via-[#060913]/50 to-transparent'
      }`}
    >
      <div className="max-w-[1340px] mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4">
        {/* Club Crest & Wordmark */}
        <a href="#top" className="flex items-center gap-3 group shrink-0">
          <TitansCrest
            logoUrl={data.club.logoUrl}
            size={42}
            className="transition-transform duration-300 group-hover:scale-105"
          />
          <div className="leading-none">
            <div className="font-stadium text-[24px] tracking-tight text-white flex items-center gap-2">
              {data.club.name}
              <span className="hidden sm:inline-block text-[10px] font-mono font-bold tracking-widest uppercase px-1.5 py-0.5 rounded bg-[#1d5bff]/25 text-[#60a5fa] border border-[#1d5bff]/40">
                EST. {data.club.establishedYear}
              </span>
            </div>
            <div className="text-[11px] font-mono tracking-[0.18em] uppercase text-[#f5c542]/90 mt-0.5">
              Frankfurt · Cricket Club
            </div>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1 bg-white/[0.04] border border-white/10 rounded-full px-2 py-1.5 backdrop-blur-md">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="px-3.5 py-1.5 rounded-full text-[13px] font-semibold text-white/75 hover:text-white hover:bg-white/10 transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {isAdmin && (
            <span
              title={syncStatus === 'synced' ? 'Synced to Cloudflare KV' : 'Saved locally'}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-400/30"
            >
              {syncStatus === 'synced' ? (
                <Cloud className="w-3.5 h-3.5" />
              ) : (
                <HardDrive className="w-3.5 h-3.5" />
              )}
              {syncStatus === 'syncing' ? 'Syncing…' : syncStatus === 'synced' ? 'Live KV' : 'Admin Mode'}
            </span>
          )}

          <button
            onClick={openAdminModal}
            className={`inline-flex items-center gap-2 px-3.5 sm:px-4 h-10 rounded-full text-[13px] font-bold transition-all cursor-pointer ${
              isAdmin
                ? 'bg-[#f5c542] text-[#060913] hover:bg-[#ffd566] shadow-[0_0_24px_rgba(245,197,66,0.35)]'
                : 'bg-[#1d5bff] text-white hover:bg-[#3570ff] shadow-[0_0_24px_rgba(29,91,255,0.4)]'
            }`}
          >
            {isAdmin ? (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span className="hidden sm:inline">Admin Studio</span>
                <span className="sm:hidden">Studio</span>
              </>
            ) : (
              <>
                <KeyRound className="w-4 h-4" />
                <span className="hidden sm:inline">Captain Studio</span>
                <span className="sm:hidden">Login</span>
              </>
            )}
          </button>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden w-10 h-10 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#060913]/98 backdrop-blur-xl border-b border-white/10 px-5 py-5 space-y-2">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between px-4 py-3 rounded-xl bg-white/[0.04] hover:bg-[#1d5bff]/20 text-white font-semibold text-sm border border-white/5"
            >
              <span>{item.label}</span>
              <Sparkles className="w-4 h-4 text-[#f5c542]" />
            </a>
          ))}
        </div>
      )}
    </header>
  );
};
