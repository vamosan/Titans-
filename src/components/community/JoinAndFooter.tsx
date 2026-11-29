import React, { useState } from 'react';
import {
  Send,
  CheckCircle2,
  ArrowUpRight,
  Mail,
  ExternalLink,
  Check,
  MessageCircle,
} from 'lucide-react';
import { useClub } from '../../context/ClubContext';

export const JoinAndFooter: React.FC = () => {
  const { data } = useClub();
  const [copiedShare, setCopiedShare] = useState(false);

  // Mad-Libs Form State
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [location, setLocation] = useState('');
  const [objective, setObjective] = useState('');
  const [contact, setContact] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // Footer Newsletter / Matchday Alert
  const [alertEmail, setAlertEmail] = useState('');
  const [alertJoined, setAlertJoined] = useState(false);

  const handleShareClick = () => {
    const shareUrl = 'https://titanscricket.eu';
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2600);
  };

  const handleMadLibsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim()) return;
    setSubmitted(true);
  };

  const handleAlertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertEmail.trim()) return;
    setAlertJoined(true);
    setAlertEmail('');
  };

  const ribbonUnits = Array.from({ length: 6 });

  return (
    <>
      {/* =====================================================================
          SECTION 7: FC88 ICONIC TILTED PALE-MINT SHARE RIBBON MARQUEE
          ===================================================================== */}
      <div className="py-10 overflow-hidden">
        <button
          onClick={handleShareClick}
          title="Click to copy https://titanscricket.eu"
          className="w-[106%] -ml-[3%] -rotate-2 bg-[#CEEEC6] text-[#00554B] py-4 sm:py-5 border-y-2 border-[#00554B] shadow-2xl cursor-pointer group overflow-hidden block text-left"
        >
          <div className="fc-marquee-slow items-center">
            {[...ribbonUnits, ...ribbonUnits].map((_, i) => (
              <div key={i} className="flex items-center gap-6 px-6 whitespace-nowrap">
                <span className="font-display text-[44px] sm:text-[58px] leading-none text-[#00554B]">
                  {copiedShare ? 'COPIED!' : 'SHARE'}
                </span>
                <span className="font-marker text-lg sm:text-2xl text-[#00554B] leading-tight">
                  {copiedShare ? (
                    <>
                      TITANSCRICKET.EU COPIED —
                      <br />
                      DROP IT IN THE TEAM CHAT!
                    </>
                  ) : (
                    <>
                      THIS PAGE WITH
                      <br />
                      YOUR CRICKET SQUAD
                    </>
                  )}
                </span>
                <span className="w-11 h-11 rounded-full bg-[#00554B] text-[#CEEEC6] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                  {copiedShare ? (
                    <Check className="w-5 h-5 text-[#00CF78]" />
                  ) : (
                    <ArrowUpRight className="w-5 h-5" />
                  )}
                </span>
              </div>
            ))}
          </div>
        </button>
      </div>

      {/* =====================================================================
          SECTION 8: RECAP + FC88 MAD-LIBS CONVERSATIONAL FORM (#join)
          ===================================================================== */}
      <section id="join" className="relative px-6 sm:px-10 lg:px-14 pt-14 pb-24">
        <div className="max-w-[960px] mx-auto">
          {/* Recap Intro */}
          <div className="text-center max-w-xl mx-auto mb-16 space-y-3">
            <h3 className="font-marker text-2xl sm:text-3xl text-[#00CF78] leading-snug">
              KUDOS FOR SCROLLING ALL THE WAY DOWN. NEED A QUICK RECAP?
            </h3>
            <p className="text-sm sm:text-base text-[#CEEEC6]/80 leading-relaxed">
              We’re <strong className="text-[#CEEEC6]">Titans</strong> — a 22-strong Frankfurt
              cricket club built on big chases, tight spells, and real brotherhood. Whether you want
              to trial at nets, challenge us to a Sunday T20, or back the squad as a sponsor, we’d
              love to hear from you.
            </p>
          </div>

          {/* Ready to Play?! Header */}
          <div className="grid md:grid-cols-12 gap-6 items-end mb-12 relative">
            {/* Curved Hand-drawn Arrow on left (Desktop) */}
            <svg
              width="52"
              height="110"
              viewBox="0 0 52 110"
              fill="none"
              className="hidden lg:block absolute -left-14 -top-10 text-[#73836F]"
            >
              <path
                d="M36 4 C14 28, 12 68, 30 98 M30 98 L16 90 M30 98 L35 82"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <div className="md:col-span-7">
              <h2 className="font-display text-[58px] sm:text-[78px] leading-[0.86] text-[#CEEEC6]">
                READY TO
                <br />
                PLAY
                <span className="font-marker text-[#00CF78] text-[72px] sm:text-[92px] ml-1 inline-block -rotate-6">
                  ?!
                </span>
              </h2>
            </div>

            <div className="md:col-span-5 space-y-2">
              <p className="font-marker text-xl sm:text-2xl text-[#00CF78] leading-tight">
                TRIALS, FRIENDLIES OR SPONSORSHIP —
              </p>
              <div className="flex items-center gap-2.5">
                <span className="font-marker text-3xl sm:text-4xl text-[#00CF78] border-b-4 border-[#73836F] pb-0.5">
                  LET’S MEET!
                </span>
                <MessageCircle className="w-6 h-6 text-[#73836F]" />
              </div>
            </div>
          </div>

          {/* Mad-Libs Conversational Form */}
          {submitted ? (
            <div className="rounded-3xl bg-[#1e211e] border-2 border-[#00CF78] p-8 sm:p-10 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-[#00CF78] mx-auto" />
              <div className="font-display text-4xl text-[#CEEEC6]">
                WELCOME TO THE HUDDLE, {name.toUpperCase()}!
              </div>
              <p className="text-sm sm:text-base text-[#CEEEC6]/80 max-w-md mx-auto">
                Captain Ankit Joshi & the Titans committee got your message. You can also drop us a
                direct email at{' '}
                <a href={`mailto:${data.club.contactEmail}`} className="text-[#00CF78] underline">
                  {data.club.contactEmail}
                </a>
                .
              </p>
              <button
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setRole('');
                  setLocation('');
                  setObjective('');
                  setContact('');
                }}
                className="fc-pill fc-pill-green px-6 h-11 text-base"
              >
                SEND ANOTHER MESSAGE
              </button>
            </div>
          ) : (
            <form onSubmit={handleMadLibsSubmit} className="space-y-7 text-base sm:text-xl text-[#CEEEC6]/90">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-4">
                <span>Hello, my name is</span>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="your name*"
                  className="madlibs-input flex-1 min-w-[180px]"
                />
                <span>I’m a</span>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="batter / bowler / club captain / sponsor*"
                  className="madlibs-input flex-1 min-w-[220px]"
                />
              </div>

              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-4">
                <span>based in</span>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Frankfurt / Rhein-Main*"
                  className="madlibs-input flex-1 min-w-[180px]"
                />
                <span>and I’d love to connect to</span>
                <input
                  type="text"
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  placeholder="join Saturday nets / book a T20 / sponsor*"
                  className="madlibs-input flex-[1.4] min-w-[240px]"
                />
              </div>

              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-4">
                <span>Please reach me at</span>
                <input
                  required
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="WhatsApp number or email*"
                  className="madlibs-input flex-1 min-w-[240px]"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button type="submit" className="fc-pill fc-pill-green px-8 h-13 text-xl shadow-xl">
                  <Send className="w-5 h-5" />
                  <span>GET INTRODUCED</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* =====================================================================
          SECTION 9: FC88 HIGH-CONTRAST PALE-MINT TEXTURED FOOTER (#contact)
          ===================================================================== */}
      <footer id="contact" className="mint-grain text-[#00554B] px-6 sm:px-10 lg:px-14 py-16 sm:py-20">
        <div className="max-w-[960px] mx-auto space-y-12">
          {/* Top Newsletter + Smiling Cricket Jersey Doodle */}
          <div className="grid md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-8 space-y-4">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#00554B]">Contact</h3>
              <p className="text-sm sm:text-base text-[#00554B]/80 max-w-md">
                Drop your email for Titans matchday fixtures, tournament updates, and Sunday squad
                news in Frankfurt.
              </p>

              {alertJoined ? (
                <div className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-[#00554B] text-[#CEEEC6] font-marker text-lg">
                  <CheckCircle2 className="w-5 h-5 text-[#00CF78]" />
                  YOU’RE ON THE TITANS MATCHDAY LIST!
                </div>
              ) : (
                <form onSubmit={handleAlertSubmit} className="flex items-center gap-3 max-w-md">
                  <input
                    required
                    type="email"
                    value={alertEmail}
                    onChange={(e) => setAlertEmail(e.target.value)}
                    placeholder="TITAN_FAN@TITANSCRICKET.EU"
                    className="flex-1 h-13 px-4 rounded-2xl bg-[#00554B]/12 text-[#00554B] placeholder:text-[#00554B]/45 font-marker text-lg outline-none focus:bg-[#00554B]/18"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe"
                    className="w-13 h-13 rounded-full bg-[#EB4545] hover:bg-[#d83838] text-[#CEEEC6] flex items-center justify-center shrink-0 transition-transform hover:scale-105 cursor-pointer"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </form>
              )}
            </div>

            {/* Hand-Drawn Smiling Cricket Jersey Doodle (Signature FC88 Footer Touch!) */}
            <div className="md:col-span-4 flex md:justify-end">
              <svg
                width="148"
                height="136"
                viewBox="0 0 150 140"
                fill="none"
                className="text-[#00554B] hover-wiggle"
                aria-hidden="true"
              >
                {/* Jersey Shape */}
                <path
                  d="M42 26 L60 18 Q74 28 88 18 L106 26 L124 52 L106 66 L98 56 L98 118 L50 118 L50 56 L42 66 L24 52 Z"
                  stroke="#00554B"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Winking Happy Face */}
                <path
                  d="M60 56 Q65 52 70 56"
                  stroke="#00554B"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <circle cx="84" cy="55" r="4" fill="#00554B" />
                <path
                  d="M62 72 Q74 84 88 71"
                  stroke="#00554B"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                />
                {/* Floating Hearts */}
                <path
                  d="M116 30 C116 30 107 24 107 17 C107 13.5 109.5 11 112.5 11 C114.5 11 115.6 12.2 116 13.5 C116.4 12.2 117.5 11 119.5 11 C122.5 11 125 13.5 125 17 C125 24 116 30 116 30 Z"
                  stroke="#00554B"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                <path
                  d="M134 45 C134 45 128 41 128 36.5 C128 34.2 129.8 32.5 131.8 32.5 C133 32.5 133.7 33.2 134 34 C134.3 33.2 135 32.5 136.2 32.5 C138.2 32.5 140 34.2 140 36.5 C140 41 134 45 134 45 Z"
                  stroke="#00554B"
                  strokeWidth="2.8"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          {/* Direct Links with Coral Wavy Underlines */}
          <div className="flex flex-wrap items-center gap-8 sm:gap-12 text-lg sm:text-xl font-extrabold">
            <a
              href={`mailto:${data.club.contactEmail}`}
              className="inline-flex items-center gap-2.5 text-[#00554B] hover:opacity-80"
            >
              <Mail className="w-5 h-5" />
              <span className="coral-wave">{data.club.contactEmail}</span>
            </a>

            <a
              href={data.club.cricHeroesUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2.5 text-[#00554B] hover:opacity-80"
            >
              <ExternalLink className="w-5 h-5" />
              <span className="coral-wave">titanscricket.eu · CricHeroes</span>
            </a>
          </div>

          {/* 3-Column Club Metadata */}
          <div className="grid sm:grid-cols-3 gap-6 text-sm pt-2">
            <div className="space-y-1">
              <div className="font-extrabold uppercase tracking-wider">HOME GROUND</div>
              <div className="text-[#00554B]/80">{data.club.homeGround}</div>
              <div className="text-[#00554B]/80">{data.club.city}</div>
            </div>

            <div className="space-y-1">
              <div className="font-extrabold uppercase tracking-wider">PRACTICE NETS</div>
              <div className="text-[#00554B]/80">Saturday Mornings · Frankfurt</div>
              <div className="text-[#00554B]/80">Open trials for committed players</div>
            </div>

            <div className="space-y-1">
              <div className="font-extrabold uppercase tracking-wider">PARTNERS & LEAGUES</div>
              {data.sponsors.map((sp) => (
                <div key={sp.id} className="text-[#00554B]/80">
                  {sp.name} — {sp.tier}
                </div>
              ))}
            </div>
          </div>

          {/* Signature FC88 Dark-Mode Eco Fact */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 pt-4">
            <span className="font-marker text-2xl text-[#00554B] shrink-0">DID YOU KNOW?</span>
            <p className="text-xs sm:text-sm text-[#00554B]/80 max-w-md">
              This page’s dark chalkboard coloring turns off OLED pixels, cutting your screen’s
              energy use by <strong>2 to 4 times</strong> while you check Sunday scorecards!
            </p>
          </div>

          {/* Bottom Wordmark Bar */}
          <div className="pt-6 border-t border-dashed border-[#00554B]/30 flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="font-display text-3xl tracking-wider text-[#00554B]">TITANS</span>
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#00554B]/75">
              <span>titanscricket.eu · Est. {data.club.establishedYear}</span>
              <span>·</span>
              <span>Auto-deployed on Cloudflare Workers</span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};
