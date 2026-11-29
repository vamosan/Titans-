import React, { useState } from 'react';
import {
  Send,
  CheckCircle2,
  Users,
  Swords,
  Handshake,
  MapPin,
  Mail,
  ExternalLink,
  Instagram,
  Youtube,
  Shield,
} from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import { TitansCrest } from '../common/TitansCrest';

export const JoinAndFooter: React.FC = () => {
  const { data } = useClub();
  const [mode, setMode] = useState<'join' | 'friendly' | 'sponsor'>('join');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim()) return;
    setSubmitted(true);
    setTimeout(() => {
      setName('');
      setContact('');
      setNote('');
    }, 300);
  };

  return (
    <>
      {/* Editorial Join + Partners Band */}
      <section
        id="join"
        className="editorial-paper border-t-4 border-[#0b0b0f] py-20 sm:py-24"
      >
        <div className="max-w-[1340px] mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-8 items-start">
          {/* Left: Club Pitch + Partners */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1d5bff] text-white editorial-pill font-mono text-[11px] font-extrabold uppercase tracking-[0.16em]">
                <Users className="w-3.5 h-3.5 text-[#f5c542]" />
                Be Part of the Squad
              </span>
              <h2 className="font-stadium text-[48px] sm:text-[62px] leading-[0.88] text-[#0b0b0f] mt-3">
                PLAY, CHALLENGE OR <span className="text-[#1d5bff]">BACK THE TITANS</span>
              </h2>
              <p className="text-sm sm:text-[15px] text-[#0b0b0f]/75 mt-3 leading-relaxed">
                Whether you’re a cricketer in Frankfurt looking for weekend nets, a rival club
                wanting to book a Sunday T20 friendly, or a local brand eager to feature on the
                Titans jersey — drop us a line.
              </p>
            </div>

            <div className="editorial-card bg-white p-5 space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#1d5bff] shrink-0 mt-1" />
                <div>
                  <div className="font-bold text-[#0b0b0f]">Home Turf & Nets</div>
                  <div className="text-[#0b0b0f]/70 text-xs">{data.club.homeGround}</div>
                  <div className="text-[#0b0b0f]/60 text-xs mt-0.5">{data.club.whatsappGroupNote}</div>
                </div>
              </div>
              <div className="flex items-center gap-3 pt-2 border-t border-[#0b0b0f]/10">
                <Mail className="w-4 h-4 text-[#ff6a17] shrink-0" />
                <a
                  href={`mailto:${data.club.contactEmail}`}
                  className="font-mono text-xs font-bold text-[#1d5bff] hover:underline"
                >
                  {data.club.contactEmail}
                </a>
              </div>
            </div>

            {/* Club Partners / Sponsors */}
            <div className="space-y-3">
              <div className="text-[11px] font-mono font-extrabold uppercase tracking-[0.18em] text-[#0b0b0f]/60">
                Club Partners & Ecosystem
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {data.sponsors.map((sp) => (
                  <div key={sp.id} className="editorial-card bg-[#fffdf8] p-4">
                    <div className="text-[10px] font-mono font-extrabold uppercase tracking-wider text-[#ff6a17]">
                      {sp.tier}
                    </div>
                    <div className="font-stadium text-2xl text-[#0b0b0f] mt-0.5">{sp.name}</div>
                    <p className="text-xs text-[#0b0b0f]/70 mt-1">{sp.tagline}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Interactive Inquiry Card */}
          <div className="lg:col-span-7 editorial-card bg-white p-6 sm:p-8">
            <div className="flex flex-wrap gap-2 mb-6">
              {[
                { id: 'join', label: 'Join Squad / Nets', icon: Users },
                { id: 'friendly', label: 'Book a Friendly', icon: Swords },
                { id: 'sponsor', label: 'Partner / Sponsor', icon: Handshake },
              ].map((t) => {
                const Icon = t.icon;
                const active = mode === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setMode(t.id as 'join' | 'friendly' | 'sponsor');
                      setSubmitted(false);
                    }}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-[#0b0b0f] font-mono text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                      active
                        ? 'bg-[#0b0b0f] text-[#f5c542] shadow-[3px_3px_0px_#1d5bff]'
                        : 'bg-[#f4efe6] text-[#0b0b0f] hover:bg-[#e8e0d0]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {t.label}
                  </button>
                );
              })}
            </div>

            {submitted ? (
              <div className="rounded-2xl bg-emerald-50 border-2 border-[#0b0b0f] p-8 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h3 className="font-stadium text-3xl text-[#0b0b0f]">MESSAGE RECEIVED, TITAN!</h3>
                <p className="text-sm text-[#0b0b0f]/75 max-w-md mx-auto">
                  Captain Ankit Joshi & the Titans committee will get back to you shortly. You can
                  also email us directly at{' '}
                  <a href={`mailto:${data.club.contactEmail}`} className="underline font-bold">
                    {data.club.contactEmail}
                  </a>
                  .
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-2 px-5 py-2 rounded-full bg-[#0b0b0f] text-white text-xs font-mono font-bold cursor-pointer"
                >
                  Send Another Note
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono font-extrabold uppercase tracking-wider text-[#0b0b0f]/75 mb-1.5">
                      {mode === 'friendly'
                        ? 'Club / Captain Name'
                        : mode === 'sponsor'
                        ? 'Brand / Organization'
                        : 'Your Full Name'}
                    </label>
                    <input
                      required
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={
                        mode === 'friendly'
                          ? 'e.g. Frankfurt Strikers CC'
                          : mode === 'sponsor'
                          ? 'e.g. Rhein-Main Bistro'
                          : 'e.g. Rohan Sharma'
                      }
                      className="w-full h-11 px-3.5 rounded-xl bg-[#f4efe6] border-2 border-[#0b0b0f] text-sm font-medium text-[#0b0b0f] focus:outline-none focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono font-extrabold uppercase tracking-wider text-[#0b0b0f]/75 mb-1.5">
                      WhatsApp / Email
                    </label>
                    <input
                      required
                      type="text"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="+49 … or you@email.com"
                      className="w-full h-11 px-3.5 rounded-xl bg-[#f4efe6] border-2 border-[#0b0b0f] text-sm font-medium text-[#0b0b0f] focus:outline-none focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono font-extrabold uppercase tracking-wider text-[#0b0b0f]/75 mb-1.5">
                    {mode === 'join'
                      ? 'Your Role & Cricket Experience'
                      : mode === 'friendly'
                      ? 'Preferred Dates, Format (T20/T15) & Venue'
                      : 'How would you like to collaborate?'}
                  </label>
                  <textarea
                    rows={4}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={
                      mode === 'join'
                        ? 'e.g. Right-arm medium pacer & middle-order batter living in Frankfurt…'
                        : mode === 'friendly'
                        ? 'e.g. Looking for a Sunday morning T20 friendly in April…'
                        : 'e.g. Interested in 2027 jersey sleeve sponsorship or matchday support…'
                    }
                    className="w-full p-3.5 rounded-xl bg-[#f4efe6] border-2 border-[#0b0b0f] text-sm font-medium text-[#0b0b0f] focus:outline-none focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 h-12 rounded-full bg-[#1d5bff] hover:bg-[#0b0b0f] text-white font-mono text-xs font-extrabold uppercase tracking-wider border-2 border-[#0b0b0f] shadow-[4px_4px_0px_#0b0b0f] transition-all cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {mode === 'join'
                    ? 'Request Nets Trial'
                    : mode === 'friendly'
                    ? 'Send Match Challenge'
                    : 'Connect with Titans'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Dark Floodlight Footer */}
      <footer className="bg-[#060913] text-white border-t-4 border-[#1d5bff] py-14">
        <div className="max-w-[1340px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-3">
                <TitansCrest logoUrl={data.club.logoUrl} size={46} />
                <div>
                  <div className="font-stadium text-3xl text-white leading-none">
                    {data.club.name}
                  </div>
                  <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#f5c542] mt-1">
                    Est. {data.club.establishedYear} · {data.club.city}
                  </div>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-white/60 max-w-sm leading-relaxed">
                Official digital home of TSGN Titans Cricket Club. Built for every player in the
                huddle, every supporter on the boundary, and every run chased together.
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <div className="text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-[#f5c542]">
                Explore
              </div>
              <div className="flex flex-col gap-1.5 text-sm text-white/70">
                <a href="#squad" className="hover:text-white">3D Squad Locker Room</a>
                <a href="#journey" className="hover:text-white">Team Journey (2022–2026)</a>
                <a href="#honor-roll" className="hover:text-white">Honor Roll & Stats</a>
                <a href="#matchday" className="hover:text-white">Matchday Center</a>
                <a href="#moments" className="hover:text-white">Moments Vault</a>
              </div>
            </div>

            <div className="md:col-span-4 space-y-3">
              <div className="text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-[#f5c542]">
                Connect & Ecosystem
              </div>
              <div className="flex flex-wrap gap-2.5">
                <a
                  href={data.club.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-[#1d5bff] border border-white/10 text-xs font-bold transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                  Instagram
                </a>
                <a
                  href={data.club.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-rose-600 border border-white/10 text-xs font-bold transition-colors"
                >
                  <Youtube className="w-4 h-4" />
                  YouTube
                </a>
                <a
                  href={data.club.cricHeroesUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-[#f5c542] hover:text-[#060913] border border-white/10 text-xs font-bold transition-colors"
                >
                  CricHeroes
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
              <div className="inline-flex items-center gap-2 text-xs font-mono text-white/50 pt-1">
                <Shield className="w-3.5 h-3.5 text-[#60a5fa]" />
                Proud Participant · Ruchi Masters T20 Frankfurt
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-white/45">
            <span>© {new Date().getFullYear()} {data.club.name} ({data.club.code}). All rights reserved.</span>
            <span>Auto-Deployed via Cloudflare Pages & KV Live Sync</span>
          </div>
        </div>
      </footer>
    </>
  );
};
