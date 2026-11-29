import React, { useState, useRef } from 'react';
import { Play, X, Trash2, ChevronLeft, ChevronRight, Scissors } from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import { MediaMoment } from '../../types/club';
import { parseYouTubeEmbedUrl } from '../../utils/imageUtils';

export const MomentsVault: React.FC = () => {
  const { data, isAdmin, deleteMoment } = useClub();
  const [filter, setFilter] = useState<'All' | MediaMoment['category']>('All');
  const [lightbox, setLightbox] = useState<MediaMoment | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const categories: ('All' | MediaMoment['category'])[] = [
    'All',
    'Matchday',
    'Celebration',
    'Practice',
    'Off-Field',
  ];

  const items =
    filter === 'All'
      ? data.moments
      : data.moments.filter((m) => m.category === filter);

  const scrollTrack = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 350, behavior: 'smooth' });
  };

  return (
    <section id="moments" className="relative px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
      <div className="max-w-[1040px] mx-auto">
        <div className="flex items-center gap-3 mb-9">
          <Scissors className="w-5 h-5 text-[#8E95A0] shrink-0" />
          <div className="dashed-chalk flex-1" />
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
          <div>
            <div className="font-marker text-2xl text-[#E52534]">PHOTO &amp; VIDEO VAULT</div>
            <h2 className="font-display text-[48px] sm:text-[64px] leading-[0.88] text-[#F7F3E8] mt-1">
              TITANS <span className="text-[#F4C430]">MOMENTS</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`px-3.5 py-1.5 rounded-xl font-marker text-sm transition-all cursor-pointer ${
                    active
                      ? 'bg-[#F4C430] text-[#111113] -rotate-1'
                      : 'bg-[#1D1E22] text-[#F7F3E8]/75 hover:text-[#F7F3E8] border border-white/12'
                  }`}
                >
                  {cat}
                </button>
              );
            })}

            <div className="hidden sm:flex items-center gap-2 ml-2">
              <button
                onClick={() => scrollTrack(-1)}
                aria-label="Scroll left"
                className="w-10 h-10 rounded-full bg-[#1D1E22] text-[#F4C430] border border-white/15 hover:bg-[#F4C430] hover:text-[#111113] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => scrollTrack(1)}
                aria-label="Scroll right"
                className="w-10 h-10 rounded-full bg-[#1D1E22] text-[#F4C430] border border-white/15 hover:bg-[#F4C430] hover:text-[#111113] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        <div
          ref={trackRef}
          className="flex gap-5 overflow-x-auto no-scrollbar pb-3 snap-x snap-mandatory"
        >
          {items.map((item) => {
            const ytEmbed = item.type === 'video' ? parseYouTubeEmbedUrl(item.url) : null;
            return (
              <div
                key={item.id}
                onClick={() => setLightbox(item)}
                className="snap-start shrink-0 w-[285px] sm:w-[330px] group rounded-2xl overflow-hidden bg-[#1D1E22] border-2 border-white/12 hover:border-[#F4C430] transition-all cursor-pointer"
              >
                <div className="relative h-[215px] sm:h-[240px] overflow-hidden bg-[#121316]">
                  {ytEmbed ? (
                    <iframe
                      src={ytEmbed}
                      title={item.title}
                      className="w-full h-full pointer-events-none"
                      allowFullScreen
                    />
                  ) : (
                    <img
                      src={item.thumbnailUrl || item.url}
                      alt={item.title}
                      onError={(e) => {
                        e.currentTarget.src = '/art/titans-six.jpg';
                      }}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}

                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#F4C430] text-[#111113] font-marker text-xs">
                      {item.category}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-[#141416]/90 text-[#F7F3E8] font-mono text-[10px] font-bold">
                      {item.year}
                    </span>
                  </div>

                  {item.type === 'video' && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-[#E52534] text-white flex items-center justify-center shadow-xl">
                        <Play className="w-5 h-5 ml-0.5 fill-current" />
                      </div>
                    </div>
                  )}

                  {isAdmin && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteMoment(item.id);
                      }}
                      title="Delete moment"
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#E52534] text-white flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="p-4">
                  <h3 className="font-display text-2xl text-[#F7F3E8] leading-tight group-hover:text-[#F4C430] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#F7F3E8]/70 mt-1.5 line-clamp-2">{item.caption}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-[110] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full rounded-3xl overflow-hidden bg-[#141416] border-2 border-[#F4C430]/50"
          >
            <button
              onClick={() => setLightbox(null)}
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-[#F4C430] text-[#111113] flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5 stroke-[2.8]" />
            </button>

            {lightbox.type === 'video' && parseYouTubeEmbedUrl(lightbox.url) ? (
              <iframe
                src={parseYouTubeEmbedUrl(lightbox.url) || ''}
                title={lightbox.title}
                className="w-full aspect-video"
                allowFullScreen
              />
            ) : (
              <img
                src={lightbox.url}
                alt={lightbox.title}
                className="w-full max-h-[72vh] object-contain bg-black"
              />
            )}

            <div className="p-5 border-t border-dashed border-white/15">
              <div className="font-marker text-base text-[#F4C430]">
                {lightbox.category} · {lightbox.year}
              </div>
              <h3 className="font-display text-3xl text-[#F7F3E8] mt-0.5">{lightbox.title}</h3>
              <p className="text-sm text-[#F7F3E8]/75 mt-1">{lightbox.caption}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
