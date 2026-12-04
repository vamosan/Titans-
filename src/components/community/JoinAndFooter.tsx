import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  CheckCircle2,
  ArrowUpRight,
  Mail,
  ExternalLink,
  Instagram,
  Check,
  MessageCircle,
} from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import { TitansCrest } from '../common/TitansCrest';
import { QuickIntent } from '../hero/TitansIntroStory';
import { trackEvent } from '../../utils/analytics';

interface JoinAndFooterProps {
  quickIntent?: { type: QuickIntent; seq: number } | null;
}

export const JoinAndFooter: React.FC<JoinAndFooterProps> = ({ quickIntent }) => {
  const { data } = useClub();
  const [copiedShare, setCopiedShare] = useState(false);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [location, setLocation] = useState('');
  const [objective, setObjective] = useState('');
  const [contact, setContact] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!quickIntent) return;
    setSubmitted(false);
    if (quickIntent.type === 'trial') {
      setRole('cricketer looking for a club');
      setLocation('Frankfurt');
      setObjective('join Saturday morning nets & trial for Titans');
    } else if (quickIntent.type === 'friendly') {
      setRole('club captain / match organizer');
      setLocation('Rhein-Main');
      setObjective('book a Sunday T20 friendly match against Titans');
    } else if (quickIntent.type === 'sponsor') {
      setRole('local brand / sponsor');
      setLocation('Frankfurt');
      setObjective('explore sponsoring Titans for the upcoming season');
    }
    const el = document.getElementById('join');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => nameInputRef.current?.focus(), 450);
  }, [quickIntent]);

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
    trackEvent('inquiry', quickIntent?.type || 'general', name.trim());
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
      {/* TILTED WARM PARCHMENT SHARE RIBBON */}
      <div className="pt-24 lg:pt-14 pb-6 overflow-hidden">
        <button
          onClick={handleShareClick}
          title="Click to copy https://titanscricket.eu"
          className="w-[106%] -ml-[3%] -rotate-2 bg-[#F3E6C8] text-[#111113] py-4 sm:py-5 border-y-2 border-[#111113] shadow-2xl cursor-pointer group overflow-hidden block text-left"
        >
          <div className="fc-marquee-slow items-center">
            {[...ribbonUnits, ...ribbonUnits].map((_, i) => (
              <div key={i} className="flex items-center gap-6 px-6 whitespace-nowrap">
                <span className="font-display text-[42px] sm:text-[54px] leading-none text-[#111113]">
                  {copiedShare ? 'COPIED!' : 'SHARE'}
                </span>
                <span className="font-marker text-lg sm:text-2xl text-[#111113] leading-tight">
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
                <span className="w-11 h-11 rounded-full bg-[#E52534] text-white flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                  {copiedShare ? (
                    <Check className="w-5 h-5 text-[#F4C430]" />
                  ) : (
                    <ArrowUpRight className="w-5 h-5" />
                  )}
                </span>
              </div>
            ))}
          </div>
        </button>
      </div>

      {/* RECAP + MAD-LIBS CONVERSATIONAL FORM */}
      <section id="join" className="relative px-5 sm:px-8 lg:px-12 pt-12 pb-20">
        <div className="max-w-[960px] mx-auto">
          <div className="text-center max-w-xl mx-auto mb-12 space-y-3">
            <h3 className="font-marker text-2xl sm:text-3xl text-[#F4C430] leading-snug">
              TRIALS, FRIENDLIES, OR SPONSORSHIPS — LET’S TALK CRICKET!
            </h3>
            <p className="text-sm sm:text-base text-[#F7F3E8]/78 leading-relaxed">
              We’re <strong className="text-[#F7F3E8]">Titans</strong> — a 22-strong Frankfurt
              cricket club built on big chases, tight spells, and real brotherhood. Whether you want
              to trial at nets, challenge us to a Sunday T20, or back the squad as a sponsor, let’s
              talk.
            </p>
          </div>

          <div className="grid md:grid-cols-12 gap-6 items-center mb-10">
            <div className="md:col-span-5">
              <h2 className="font-display text-[54px] sm:text-[72px] leading-[0.86] text-[#F7F3E8]">
                READY TO
                <br />
                PLAY
                <span className="font-marker text-[#E52534] text-[68px] sm:text-[84px] ml-1 inline-block -rotate-6">
                  ?!
                </span>
              </h2>
            </div>

            <div className="md:col-span-4 space-y-2">
              <p className="font-marker text-xl sm:text-2xl text-[#F4C430] leading-tight">
                TRIALS, FRIENDLIES OR SPONSORSHIP —
              </p>
              <div className="flex items-center gap-2.5">
                <span className="font-marker text-3xl sm:text-4xl text-[#F4C430] border-b-4 border-[#E52534] pb-0.5">
                  LET’S MEET!
                </span>
                <MessageCircle className="w-6 h-6 text-[#8E95A0]" />
              </div>
            </div>

            <div className="md:col-span-3 hidden md:flex items-center justify-center">
              <img
                src="/art/titans-editorial-bow.jpg"
                alt="Titans cricketer salute editorial artwork"
                style={{
                  WebkitMaskImage:
                    'radial-gradient(circle at 50% 52%, #000 56%, transparent 94%)',
                  maskImage:
                    'radial-gradient(circle at 50% 52%, #000 56%, transparent 94%)',
                }}
                className="w-[180px] h-[180px] object-contain mix-blend-lighten select-none pointer-events-none"
              />
            </div>
          </div>

          {submitted ? (
            <div className="rounded-3xl bg-[#1D1E22] border-2 border-[#F4C430] p-8 sm:p-10 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-[#F4C430] mx-auto" />
              <div className="font-display text-4xl text-[#F7F3E8]">
                WELCOME TO THE HUDDLE, {name.toUpperCase()}!
              </div>
              <p className="text-sm sm:text-base text-[#F7F3E8]/80 max-w-md mx-auto">
                Captain Ankit Joshi &amp; the Titans committee got your message. You can also drop us a
                direct email at{' '}
                <a href={`mailto:${data.club.contactEmail}`} className="text-[#F4C430] underline">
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
                className="fc-pill fc-pill-gold px-6 h-11 text-base"
              >
                SEND ANOTHER MESSAGE
              </button>
            </div>
          ) : (
            <form onSubmit={handleMadLibsSubmit} className="space-y-6 text-base sm:text-xl text-[#F7F3E8]/90">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-4">
                <span>Hello, my name is</span>
                <input
                  ref={nameInputRef}
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="your name*"
                  className="madlibs-input flex-1 min-w-[160px]"
                />
                <span>I’m a</span>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="batter / bowler / sponsor*"
                  className="madlibs-input flex-1 min-w-[230px]"
                />
              </div>

              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-4">
                <span>based in</span>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Frankfurt*"
                  className="madlibs-input flex-1 min-w-[150px]"
                />
                <span>and I’d love to</span>
                <input
                  type="text"
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  placeholder="join nets / book a friendly*"
                  className="madlibs-input flex-[1.5] min-w-[245px]"
                />
              </div>

              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-4">
                <span>Please reach me at</span>
                <input
                  required
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="WhatsApp or email*"
                  className="madlibs-input flex-1 min-w-[220px]"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button type="submit" className="fc-pill fc-pill-gold px-8 h-12 text-xl shadow-xl">
                  <Send className="w-5 h-5" />
                  <span>GET INTRODUCED</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* HIGH-CONTRAST WARM PARCHMENT TEXTURED FOOTER */}
      <footer id="contact" className="parchment-grain text-[#111113] px-5 sm:px-8 lg:px-12 py-16 sm:py-20">
        <div className="max-w-[960px] mx-auto space-y-10">
          <div className="grid md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-8 space-y-4">
              <h3 className="font-display text-[44px] sm:text-[54px] leading-none text-[#111113]">
                CONTACT TITANS
              </h3>
              <p className="text-sm sm:text-base text-[#111113]/80 max-w-md">
                Drop your email for Titans matchday fixtures, tournament updates, and Sunday squad
                news in Frankfurt.
              </p>

              {alertJoined ? (
                <div className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-[#111113] text-[#F4C430] font-marker text-lg">
                  <CheckCircle2 className="w-5 h-5 text-[#E52534]" />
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
                    className="flex-1 h-12 px-4 rounded-2xl bg-[#111113]/12 text-[#111113] placeholder:text-[#111113]/65 font-marker text-lg outline-none focus:bg-[#111113]/18 border border-[#111113]/15"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe"
                    className="w-12 h-12 rounded-full bg-[#E52534] hover:bg-[#c81d2a] text-white flex items-center justify-center shrink-0 transition-transform hover:scale-105 cursor-pointer"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </form>
              )}
            </div>

            <div className="md:col-span-4 flex md:justify-end">
              <TitansCrest logoUrl={data.club.logoUrl} size={132} />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 sm:gap-10 text-lg sm:text-xl font-extrabold">
            <a
              href={`mailto:${data.club.contactEmail}`}
              className="inline-flex items-center gap-2.5 text-[#111113] hover:opacity-80"
            >
              <Mail className="w-5 h-5 text-[#E52534]" />
              <span className="crimson-wave">{data.club.contactEmail}</span>
            </a>

            <a
              href={data.club.instagramUrl || 'https://www.instagram.com/titans.tsgn/'}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackEvent('social', 'instagram', 'contact_footer')}
              className="inline-flex items-center gap-2.5 text-[#111113] hover:opacity-80"
            >
              <Instagram className="w-5 h-5 text-[#E52534]" />
              <span className="crimson-wave">Titans on Instagram</span>
            </a>

            <a
              href={
                data.club.cricHeroesUrl ||
                'https://cricheroes.com/team-profile/4220352/tsgn-titans/members'
              }
              target="_blank"
              rel="noreferrer"
              onClick={() => trackEvent('social', 'cricheroes', 'contact_footer')}
              className="inline-flex items-center gap-2.5 text-[#111113] hover:opacity-80"
            >
              <ExternalLink className="w-5 h-5 text-[#E52534]" />
              <span className="crimson-wave">CricHeroes Team Profile</span>
            </a>
          </div>

          <div className="grid sm:grid-cols-3 gap-6 text-sm pt-2">
            <div className="space-y-1">
              <div className="font-extrabold uppercase tracking-wider">HOME GROUND</div>
              <div className="text-[#111113]/75">{data.club.homeGround}</div>
              <div className="text-[#111113]/75">{data.club.city}</div>
            </div>

            <div className="space-y-1">
              <div className="font-extrabold uppercase tracking-wider">PRACTICE NETS</div>
              <div className="text-[#111113]/75">Saturday Mornings · Frankfurt</div>
              <div className="text-[#111113]/75">Open trials for committed players</div>
            </div>

            <div className="space-y-2">
              <div className="font-extrabold uppercase tracking-wider">MAIN SPONSOR &amp; PARTNERS</div>
              <a
                href="https://www.time-matters.com"
                target="_blank"
                rel="noreferrer"
                onClick={() => trackEvent('sponsor', 'time:matters', 'contact_footer')}
                className="inline-block py-1 transition-transform hover:scale-[1.03]"
                title="time:matters — Official Main Sponsor"
              >
                <img
                  src="/sponsors/time-matters-light.png"
                  alt="time:matters — Official Main Sponsor"
                  className="h-6 w-auto object-contain drop-shadow-[0_1px_1px_rgba(17,17,19,0.28)]"
                />
              </a>
              {data.sponsors.map((sp) => (
                <div key={sp.id} className="text-[#111113]/75">
                  {sp.name} — {sp.tier}
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 pt-3">
            <span className="font-marker text-2xl text-[#E52534] shrink-0">DID YOU KNOW?</span>
            <p className="text-xs sm:text-sm text-[#111113]/80 max-w-md">
              Titans started in <strong>2022</strong> as a chilly Saturday morning Frankfurt nets
              group — today <strong>22 players</strong> wear the black, crimson &amp; gold crest!
            </p>
          </div>

          <div className="pt-6 border-t border-dashed border-[#111113]/25 flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="font-display text-3xl tracking-wider text-[#111113]">TITANS</span>
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#111113]/70">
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
