import React, { useState } from 'react';
import { Camera, Play, X, Trash2, Sparkles } from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import { MediaMoment } from '../../types/club';
import { parseYouTubeEmbedUrl } from '../../utils/imageUtils';

export const MomentsVault: React.FC = () => {
  const { data, isAdmin, deleteMoment } = useClub();
  const [filter, setFilter] = useState<'All' | MediaMoment['category']>('All');
  const [lightbox, setLightbox] = useState<MediaMoment | null>(null);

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

  return (
    <section
      id="moments"
      className="relative bg-[#060913] text-white border-t-4 border-[#0b0b0f] py-20 sm:py-24 overflow-hidden"
    >
      <div className="pointer-events-none absolute top-0 right-0 w-[440px] h-[440px] rounded-full bg-[#1d5bff]/14 blur-[130px]" />

      <div className="relative max-w-[1340px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.08] border border-white/15 text-[#f5c542] text-[11px] font-mono font-bold uppercase tracking-[0.18em]">
              <Camera className="w-3.5 h-3.5" />
              Photo & Video Vault
            </div>
            <h2 className="font-stadium text-[48px] sm:text-[66px] leading-[0.88] text-white mt-3">
              TITANS <span className="text-[#60a5fa]">MOMENTS</span>
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`px-3.5 py-2 rounded-full text-xs font-mono font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#f5c542] text-[#060913]'
                      : 'bg-white/[0.06] text-white/75 hover:bg-white/[0.14]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item, idx) => {
            const ytEmbed = item.type === 'video' ? parseYouTubeEmbedUrl(item.url) : null;
            return (
              <div
                key={item.id}
                onClick={() => setLightbox(item)}
                className={`group relative rounded-2xl overflow-hidden bg-[#0c1328] border border-white/10 hover:border-[#f5c542]/60 transition-all cursor-pointer ${
                  idx === 0 && items.length >= 4 ? 'sm:col-span-2 lg:col-span-2' : ''
                }`}
              >
                <div className="relative h-[260px] sm:h-[300px] overflow-hidden">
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
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-[#060913] via-[#060913]/25 to-transparent" />

                  {/* Category + Year */}
                  <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-[#060913]/80 backdrop-blur-md border border-white/15 text-[10px] font-mono font-bold uppercase tracking-wider text-[#f5c542]">
                      {item.category}
                    </span>
                    <span className="px-2 py-1 rounded-full bg-[#1d5bff]/85 text-[10px] font-mono font-bold text-white">
                      {item.year}
                    </span>
                  </div>

                  {item.type === 'video' && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-14 h-14 rounded-full bg-[#f5c542] text-[#060913] flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                        <Play className="w-6 h-6 ml-0.5 fill-current" />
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
                      className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center hover:bg-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {/* Bottom Caption */}
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <h3 className="font-stadium text-[26px] leading-tight text-white group-hover:text-[#f5c542] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-white/70 mt-1 line-clamp-2">
                      {item.caption}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Hint for Admin */}
        <div className="mt-7 flex items-center justify-center gap-2 text-xs font-mono text-white/45">
          <Sparkles className="w-3.5 h-3.5 text-[#f5c542]" />
          Captains can upload real matchday photos & YouTube highlight links anytime in Captain Studio.
        </div>
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-[110] bg-black/92 backdrop-blur-xl flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full rounded-2xl overflow-hidden bg-[#080d1d] border border-white/15"
          >
            <button
              onClick={() => setLightbox(null)}
              className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-black/70 text-white hover:bg-rose-500 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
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

            <div className="p-5 border-t border-white/10">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#f5c542]">
                {lightbox.category} · {lightbox.year}
              </div>
              <h3 className="font-stadium text-3xl text-white mt-1">{lightbox.title}</h3>
              <p className="text-sm text-white/75 mt-1">{lightbox.caption}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
