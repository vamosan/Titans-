import React, { useState, useEffect } from 'react';
import {
  Instagram,
  Trophy,
  ArrowUpRight,
  Heart,
  MessageCircle,
  Layers,
  Play,
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import { trackEvent } from '../../utils/analytics';

interface BeholdSize {
  width: number;
  height: number;
  mediaUrl: string;
}

interface BeholdChild {
  id: string;
  mediaType: 'IMAGE' | 'VIDEO';
  mediaUrl: string;
  thumbnailUrl?: string;
  sizes?: {
    small?: BeholdSize;
    medium?: BeholdSize;
    large?: BeholdSize;
    full?: BeholdSize;
  };
}

interface BeholdPost {
  id: string;
  caption?: string;
  prunedCaption?: string;
  permalink: string;
  timestamp: string;
  likeCount?: number;
  commentsCount?: number;
  mediaType: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
  mediaUrl: string;
  thumbnailUrl?: string;
  children?: BeholdChild[];
  sizes?: {
    small?: BeholdSize;
    medium?: BeholdSize;
    large?: BeholdSize;
    full?: BeholdSize;
  };
}

interface BeholdFeedResponse {
  username?: string;
  biography?: string;
  profilePictureUrl?: string;
  followersCount?: number;
  posts?: BeholdPost[];
}

interface SocialClubhouseStripProps {
  source?: 'intro' | 'gallery';
}

const DIRECT_BEHOLD_URL = 'https://feeds.behold.so/ZIGX4oc8EbwTuZAk20yb';

function pickMediaUrl(
  item: { mediaUrl: string; thumbnailUrl?: string; sizes?: BeholdPost['sizes'] },
  preferLarge = false
): string {
  if (preferLarge) {
    return (
      item.sizes?.large?.mediaUrl ||
      item.sizes?.full?.mediaUrl ||
      item.sizes?.medium?.mediaUrl ||
      item.thumbnailUrl ||
      item.mediaUrl
    );
  }
  return (
    item.sizes?.medium?.mediaUrl ||
    item.sizes?.large?.mediaUrl ||
    item.thumbnailUrl ||
    item.mediaUrl
  );
}

function formatShortDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  } catch {
    return '';
  }
}

function splitCaption(raw: string): { headline: string; body: string } {
  const cleaned = raw
    .replace(/\s*#[\w-]+/g, '')
    .replace(/\s*@[\w.]+/g, '')
    .replace(/\bTSGN\s+/gi, '')
    .replace(/\.{3,}/g, '')
    .trim();
  if (!cleaned) {
    return { headline: 'Titans Cricket Club · Frankfurt', body: '' };
  }
  const lines = cleaned
    .split(/\r?\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length >= 2) {
    return { headline: lines[0], body: lines.slice(1).join(' ') };
  }
  const sentences = cleaned.split(/(?<=[.!?])\s+/);
  if (sentences.length >= 2 && sentences[0].length <= 68) {
    return { headline: sentences[0], body: sentences.slice(1).join(' ') };
  }
  return { headline: cleaned, body: '' };
}

export const SocialClubhouseStrip: React.FC<SocialClubhouseStripProps> = ({
  source = 'intro',
}) => {
  const { data } = useClub();
  const instagramUrl = data.club.instagramUrl || 'https://www.instagram.com/titans.tsgn/';
  const cricHeroesUrl =
    data.club.cricHeroesUrl || 'https://cricheroes.com/team-profile/4220352/tsgn-titans/members';

  const [feed, setFeed] = useState<BeholdFeedResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activePost, setActivePost] = useState<BeholdPost | null>(null);
  const [carouselSlide, setCarouselSlide] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const loadFeed = async () => {
      try {
        let res = await fetch('/api/instagram-feed', { cache: 'no-store' });
        if (!res.ok) {
          res = await fetch(DIRECT_BEHOLD_URL);
        }
        if (!res.ok) throw new Error('Feed unavailable');
        const json = (await res.json()) as BeholdFeedResponse;
        if (!cancelled && json && Array.isArray(json.posts)) {
          setFeed(json);
        }
      } catch {
        // Fallback to direct Behold fetch if worker route isn't running locally
        try {
          const direct = await fetch(DIRECT_BEHOLD_URL);
          if (direct.ok) {
            const json = (await direct.json()) as BeholdFeedResponse;
            if (!cancelled && json && Array.isArray(json.posts)) {
              setFeed(json);
            }
          }
        } catch {
          // Graceful fallback card remains visible
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadFeed();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!activePost) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivePost(null);
      if (activePost.children && activePost.children.length > 1) {
        if (e.key === 'ArrowRight') {
          setCarouselSlide((s) => (s + 1) % activePost.children!.length);
        }
        if (e.key === 'ArrowLeft') {
          setCarouselSlide(
            (s) => (s - 1 + activePost.children!.length) % activePost.children!.length
          );
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activePost]);

  const maxPosts = source === 'gallery' ? 9 : 6;
  const posts = (feed?.posts || []).slice(0, maxPosts);

  const openPost = (post: BeholdPost) => {
    setActivePost(post);
    setCarouselSlide(0);
    trackEvent('social', 'instagram', `${source}_post`);
  };

  return (
    <section
      aria-label="Live Instagram Feed and CricHeroes Hub"
      className="relative px-5 sm:px-8 lg:px-12 pt-2 pb-12"
    >
      <div className="max-w-[1060px] mx-auto space-y-5">
        {/* Live Header Row with Real @titans.tsgn Profile Avatar + Follower Count */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex items-center gap-3.5">
            {feed?.profilePictureUrl ? (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackEvent('social', 'instagram', `${source}_avatar`)}
                className="w-14 h-14 rounded-2xl p-0.5 bg-gradient-to-tr from-[#F4C430] via-[#E52534] to-[#F4C430] shrink-0 shadow-lg hover:scale-105 transition-transform"
              >
                <img
                  src={feed.profilePictureUrl}
                  alt="Titans Instagram"
                  className="w-full h-full rounded-[14px] object-cover bg-[#141416]"
                />
              </a>
            ) : (
              <span className="w-12 h-12 rounded-2xl bg-[#F4C430] text-[#111113] flex items-center justify-center shrink-0">
                <Instagram className="w-6 h-6" />
              </span>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 font-marker text-base sm:text-lg text-[#E52534]">
                  <span className="w-2 h-2 rounded-full bg-[#F4C430] animate-ping" />
                  <span>LIVE FROM INSTAGRAM</span>
                </span>
                {typeof feed?.followersCount === 'number' && (
                  <span className="px-2 py-0.5 rounded-md bg-[#1C1D24] border border-white/12 font-mono text-[10.5px] font-bold text-[#F4C430]">
                    {feed.followersCount} FOLLOWERS
                  </span>
                )}
              </div>
              <h2 className="font-display text-[34px] sm:text-[46px] leading-[0.9] text-[#F7F3E8] mt-0.5">
                @TITANS <span className="text-[#F4C430]">FEED</span>
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackEvent('social', 'instagram', `${source}_follow_btn`)}
              className="fc-pill fc-pill-gold px-4 h-10 text-sm"
            >
              <Instagram className="w-4 h-4" />
              <span>FOLLOW @TITANS</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            <a
              href={cricHeroesUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackEvent('social', 'cricheroes', `${source}_header_btn`)}
              className="fc-pill fc-pill-crimson px-4 h-10 text-sm"
            >
              <Trophy className="w-4 h-4" />
              <span>CRICHEROES LIVE</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Live Flowing Instagram Posts Grid */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="aspect-square rounded-2xl bg-[#191A22] border border-white/10 animate-pulse"
              />
            ))}
          </div>
        ) : posts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-4">
            {posts.map((post) => {
              const imgUrl = pickMediaUrl(post, false);
              const captionText = (post.prunedCaption || post.caption || '').trim();
              const childCount = post.children?.length || 0;
              return (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => openPost(post)}
                  className="group relative rounded-2xl overflow-hidden bg-[#16171E] border border-white/12 hover:border-[#F4C430] text-left transition-all duration-300 hover:-translate-y-1 shadow-[0_18px_42px_rgba(0,0,0,0.55)] cursor-pointer flex flex-col"
                >
                  {/* Square Media Thumbnail */}
                  <div className="relative aspect-square w-full overflow-hidden bg-[#0D0E12]">
                    <img
                      src={imgUrl}
                      alt={captionText.slice(0, 80) || 'Titans Instagram post'}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111217]/90 via-transparent via-45% to-transparent" />

                    {/* Top-Right Media Type Badge */}
                    {post.mediaType === 'CAROUSEL_ALBUM' && childCount > 1 && (
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#111113]/80 backdrop-blur-md border border-white/15 font-mono text-[10px] font-bold text-[#F7F3E8]">
                        <Layers className="w-3 h-3 text-[#F4C430]" />
                        <span>{childCount}</span>
                      </span>
                    )}
                    {post.mediaType === 'VIDEO' && (
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#E52534] text-white font-mono text-[10px] font-bold">
                        <Play className="w-3 h-3 fill-current" />
                        <span>REEL</span>
                      </span>
                    )}

                    {/* Bottom Engagement Stats Overlay */}
                    <div className="absolute bottom-2.5 inset-x-3 flex items-center justify-between gap-2 text-[11px] font-mono font-bold text-[#F7F3E8]">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex items-center gap-1">
                          <Heart className="w-3.5 h-3.5 text-[#E52534] fill-[#E52534]" />
                          <span>{post.likeCount ?? 0}</span>
                        </span>
                        {(post.commentsCount ?? 0) > 0 && (
                          <span className="inline-flex items-center gap-1 text-[#D4D9E2]">
                            <MessageCircle className="w-3.5 h-3.5 text-[#F4C430]" />
                            <span>{post.commentsCount}</span>
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-[#9BA2AE]">
                        {formatShortDate(post.timestamp)}
                      </span>
                    </div>
                  </div>

                  {/* Editorial Zine Caption Preview */}
                  {(() => {
                    const { headline, body } = splitCaption(captionText);
                    return (
                      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2.5">
                        <div className="space-y-1">
                          <div className="font-marker text-[17px] sm:text-[19px] leading-[1.12] text-[#F7F3E8] group-hover:text-[#F4C430] transition-colors line-clamp-2">
                            {headline}
                          </div>
                          {body && (
                            <p className="text-[11.5px] italic text-[#9BA2AE] line-clamp-2 leading-snug">
                              {body}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-dashed border-white/10 text-[10px] font-mono font-bold text-[#F4C430]">
                          <span>VIEW POST</span>
                          <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </div>
                      </div>
                    );
                  })()}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Paired CricHeroes Official Live Scorecards Banner */}
        <a
          href={cricHeroesUrl}
          target="_blank"
          rel="noreferrer"
          onClick={() => trackEvent('social', 'cricheroes', `${source}_banner`)}
          className="group relative rounded-2xl bg-gradient-to-r from-[#191A22] via-[#171820] to-[#1D1518] border border-white/12 hover:border-[#E52534] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:-translate-y-0.5"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-11 h-11 rounded-xl bg-[#E52534] text-white flex items-center justify-center shrink-0 shadow-lg">
              <Trophy className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#F4C430]">
                  OFFICIAL BALL-BY-BALL SCORECARDS
                </span>
                <Sparkles className="w-3 h-3 text-[#F4C430]" />
              </div>
              <div className="font-display text-2xl text-[#F7F3E8] leading-tight group-hover:text-[#F4C430] transition-colors">
                FOLLOW TITANS LIVE ON CRICHEROES
              </div>
              <p className="text-xs text-[#9BA2AE] truncate">
                Verified Frankfurt tournament matches, live Sunday scoring &amp; full 22-player career records.
              </p>
            </div>
          </div>

          <span className="fc-pill fc-pill-crimson px-4 h-9 text-xs shrink-0 self-start sm:self-center">
            <span>OPEN CRICHEROES</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </a>
      </div>

      {/* Native Dark-Obsidian Instagram Post & Multi-Photo Carousel Lightbox */}
      {activePost && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Titans Instagram Post"
          onClick={() => setActivePost(null)}
          className="fixed inset-0 z-[115] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl rounded-3xl overflow-hidden bg-[#14151B] border-2 border-[#F4C430]/50 shadow-2xl grid md:grid-cols-12 max-h-[90vh]"
          >
            <button
              type="button"
              onClick={() => setActivePost(null)}
              aria-label="Close post"
              className="absolute top-3.5 right-3.5 z-30 w-10 h-10 rounded-full bg-[#F4C430] text-[#111113] hover:bg-[#E52534] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-5 h-5 stroke-[2.6]" />
            </button>

            {/* Left 7 Cols: High-Res Media + Carousel Controls */}
            <div className="md:col-span-7 relative bg-[#0B0C10] flex items-center justify-center min-h-[300px] sm:min-h-[420px]">
              {(() => {
                const slides =
                  activePost.children && activePost.children.length > 0
                    ? activePost.children
                    : [activePost];
                const current = slides[carouselSlide % slides.length] || activePost;
                const mediaSrc = pickMediaUrl(current, true);

                return (
                  <>
                    {current.mediaType === 'VIDEO' ? (
                      <video
                        src={current.mediaUrl}
                        poster={current.thumbnailUrl}
                        controls
                        autoPlay
                        playsInline
                        className="w-full max-h-[68vh] object-contain"
                      />
                    ) : (
                      <img
                        src={mediaSrc}
                        alt={activePost.prunedCaption || 'Titans Instagram photo'}
                        className="w-full max-h-[68vh] object-contain"
                      />
                    )}

                    {slides.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setCarouselSlide((s) => (s - 1 + slides.length) % slides.length)
                          }
                          aria-label="Previous slide"
                          className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/75 hover:bg-[#F4C430] text-white hover:text-[#111113] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setCarouselSlide((s) => (s + 1) % slides.length)}
                          aria-label="Next slide"
                          className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/75 hover:bg-[#F4C430] text-white hover:text-[#111113] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/75 border border-white/15 font-mono text-[11px] font-bold text-[#F4C430]">
                          {(carouselSlide % slides.length) + 1} / {slides.length}
                        </div>
                      </>
                    )}
                  </>
                );
              })()}
            </div>

            {/* Right 5 Cols: Caption, Likes & Direct Link to Instagram */}
            <div className="md:col-span-5 p-5 sm:p-6 flex flex-col justify-between gap-4 overflow-y-auto">
              <div className="space-y-4">
                <div className="flex items-center gap-3 pr-10">
                  {feed?.profilePictureUrl && (
                    <img
                      src={feed.profilePictureUrl}
                      alt="Titans Instagram"
                      className="w-10 h-10 rounded-xl object-cover border border-[#F4C430]/60"
                    />
                  )}
                  <div>
                    <div className="font-mono text-sm font-extrabold text-[#F4C430]">
                      @TITANS · INSTAGRAM
                    </div>
                    <div className="font-mono text-[10.5px] text-[#9BA2AE]">
                      {formatShortDate(activePost.timestamp)} · Frankfurt
                    </div>
                  </div>
                </div>

                <p className="text-sm text-[#F7F3E8]/90 leading-relaxed whitespace-pre-line">
                  {(activePost.prunedCaption || activePost.caption || '').trim()}
                </p>
              </div>

              <div className="pt-4 border-t border-dashed border-white/15 space-y-3">
                <div className="flex items-center gap-4 text-xs font-mono font-bold text-[#D4D9E2]">
                  <span className="inline-flex items-center gap-1.5">
                    <Heart className="w-4 h-4 text-[#E52534] fill-[#E52534]" />
                    <span>{activePost.likeCount ?? 0} likes</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MessageCircle className="w-4 h-4 text-[#F4C430]" />
                    <span>{activePost.commentsCount ?? 0} comments</span>
                  </span>
                </div>

                <a
                  href={activePost.permalink}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackEvent('social', 'instagram', 'lightbox_open_ig')}
                  className="fc-pill fc-pill-gold w-full h-10 text-sm"
                >
                  <Instagram className="w-4 h-4" />
                  <span>OPEN ON INSTAGRAM</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
