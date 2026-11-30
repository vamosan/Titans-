import React, { useState, useEffect } from 'react';
import {
  Play,
  X,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Scissors,
  Upload,
  Camera,
  ImagePlus,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import { GalleryCategory, MediaMoment } from '../../types/club';
import { parseYouTubeEmbedUrl, compressImageFile } from '../../utils/imageUtils';

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'Team Photos',
  'Matchday',
  'Celebrations',
  'Practice & Nets',
  'Tournaments',
  'Off-Field',
];

export const MomentsVault: React.FC = () => {
  const { data, isAdmin, addMoment, deleteMoment, openAdminModal } = useClub();
  const [filter, setFilter] = useState<'All' | GalleryCategory>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Quick Multi-Photo Upload Drawer State (Admin)
  const [showUploader, setShowUploader] = useState(false);
  const [uploadCat, setUploadCat] = useState<GalleryCategory>('Team Photos');
  const [uploadYear, setUploadYear] = useState(String(new Date().getFullYear()));
  const [uploadCaption, setUploadCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState('');

  const items =
    filter === 'All'
      ? data.moments
      : data.moments.filter((m) => m.category === filter);

  const activeLightbox =
    lightboxIdx !== null && items[lightboxIdx] ? items[lightboxIdx] : null;

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight')
        setLightboxIdx((i) => (i === null ? null : (i + 1) % items.length));
      if (e.key === 'ArrowLeft')
        setLightboxIdx((i) => (i === null ? null : (i - 1 + items.length) % items.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, items.length]);

  const handleMultiFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    setUploadSuccess('');
    try {
      let added = 0;
      for (const file of files) {
        const compressed = await compressImageFile(file, 1200, 900, 0.82);
        const cleanTitle =
          file.name
            .replace(/\.[^/.]+$/, '')
            .replace(/[-_]+/g, ' ')
            .toUpperCase()
            .slice(0, 42) || `${uploadCat.toUpperCase()} MOMENT`;

        addMoment({
          id: `mom-${Date.now()}-${added}`,
          type: 'photo',
          title: cleanTitle,
          caption: uploadCaption.trim() || `Titans ${uploadCat} · ${uploadYear}`,
          year: uploadYear || String(new Date().getFullYear()),
          category: uploadCat,
          url: compressed,
        });
        added++;
      }
      setUploadSuccess(`Added ${added} photo${added > 1 ? 's' : ''} to ${uploadCat}!`);
      setUploadCaption('');
      setFilter(uploadCat);
    } catch {
      alert('Some images could not be processed. Please upload JPG, PNG, or WebP files.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <section id="gallery" className="relative px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
      <div className="max-w-[1060px] mx-auto">
        <div className="flex items-center gap-3 mb-9">
          <Scissors className="w-5 h-5 text-[#9BA2AE] shrink-0" />
          <div className="dashed-chalk flex-1" />
        </div>

        {/* Gallery Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-7">
          <div>
            <div className="font-marker text-2xl text-[#E52534]">CLUB PHOTO &amp; VIDEO ARCHIVE</div>
            <h2 className="font-display text-[48px] sm:text-[64px] leading-[0.88] text-[#F7F3E8] mt-1">
              TITANS <span className="text-[#F4C430]">GALLERY</span>
            </h2>
            <p className="text-sm text-[#F7F3E8]/75 mt-2 max-w-xl">
              Team portraits, matchday sixes, Saturday nets, and Sunday celebrations — organized by
              album and synced live with Cloudflare KV.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {isAdmin ? (
              <button
                type="button"
                onClick={() => setShowUploader((v) => !v)}
                className="fc-pill fc-pill-gold px-5 h-11 text-base shadow-lg"
              >
                <ImagePlus className="w-4 h-4" />
                <span>{showUploader ? 'CLOSE UPLOADER' : 'UPLOAD TEAM PICS'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={openAdminModal}
                className="fc-pill fc-pill-ghost px-5 h-11 text-base"
              >
                <Lock className="w-4 h-4" />
                <span>CAPTAIN UPLOAD</span>
              </button>
            )}
          </div>
        </div>

        {/* Inline Multi-Photo Upload Panel (Admin Mode) */}
        {isAdmin && showUploader && (
          <div className="mb-7 rounded-2xl bg-[#1C1D22] border-2 border-[#F4C430]/55 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-marker text-lg text-[#F4C430]">
                <Camera className="w-4 h-4 text-[#E52534]" />
                ADD TEAM PHOTOS TO GALLERY
              </div>
              {uploadSuccess && (
                <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#F4C430]">
                  <CheckCircle2 className="w-4 h-4" />
                  {uploadSuccess}
                </span>
              )}
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-mono uppercase text-[#9BA2AE] mb-1">
                  Album Category
                </label>
                <select
                  value={uploadCat}
                  onChange={(e) => setUploadCat(e.target.value as GalleryCategory)}
                  className="w-full h-10 px-3 rounded-xl bg-[#121318] border border-white/15 text-sm text-[#F7F3E8]"
                >
                  {GALLERY_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-[#9BA2AE] mb-1">
                  Year / Season
                </label>
                <input
                  value={uploadYear}
                  onChange={(e) => setUploadYear(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#121318] border border-white/15 text-sm text-[#F7F3E8]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-[#9BA2AE] mb-1">
                  Caption (Optional)
                </label>
                <input
                  value={uploadCaption}
                  onChange={(e) => setUploadCaption(e.target.value)}
                  placeholder="e.g. Sunday win at Apex Oval"
                  className="w-full h-10 px-3 rounded-xl bg-[#121318] border border-white/15 text-sm text-[#F7F3E8] placeholder:text-[#9BA2AE]"
                />
              </div>
            </div>

            <label className="flex flex-col sm:flex-row items-center justify-center gap-3 p-5 rounded-2xl border-2 border-dashed border-[#F4C430]/45 hover:border-[#F4C430] bg-[#121318] cursor-pointer transition-colors">
              <Upload className="w-5 h-5 text-[#F4C430]" />
              <span className="text-sm font-bold text-[#F7F3E8]">
                {uploading
                  ? 'Compressing & saving to KV…'
                  : 'Click to select 1 or multiple team photos (JPG / PNG / WebP)'}
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={uploading}
                className="hidden"
                onChange={handleMultiFileUpload}
              />
            </label>
          </div>
        )}

        {/* Multi-Category Album Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 mb-7">
          {(['All', ...GALLERY_CATEGORIES] as const).map((cat) => {
            const active = filter === cat;
            const count =
              cat === 'All'
                ? data.moments.length
                : data.moments.filter((m) => m.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-marker text-sm transition-all cursor-pointer ${
                  active
                    ? 'bg-[#F4C430] text-[#111113] shadow-md -rotate-1'
                    : 'bg-[#1C1D22] text-[#F7F3E8]/80 hover:text-[#F7F3E8] border border-white/12 hover:border-white/25'
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                    active ? 'bg-[#111113]/15 text-[#111113]' : 'bg-[#121318] text-[#9BA2AE]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Gallery Grid */}
        {items.length === 0 ? (
          <div className="rounded-3xl bg-[#1C1D22] border-2 border-dashed border-white/15 p-12 text-center space-y-3">
            <Camera className="w-10 h-10 text-[#F4C430] mx-auto" />
            <div className="font-display text-3xl text-[#F7F3E8]">
              {filter.toUpperCase()} ALBUM IS READY
            </div>
            <p className="text-sm text-[#9BA2AE] max-w-md mx-auto">
              No photos in this album yet. Unlock Captain Studio to upload your real Titans team
              pics here!
            </p>
            <button
              type="button"
              onClick={() => (isAdmin ? setShowUploader(true) : openAdminModal())}
              className="fc-pill fc-pill-gold px-6 h-11 text-base mt-2"
            >
              <Upload className="w-4 h-4" />
              <span>ADD PHOTOS TO {filter.toUpperCase()}</span>
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((item, idx) => {
              const ytEmbed = item.type === 'video' ? parseYouTubeEmbedUrl(item.url) : null;
              return (
                <div
                  key={item.id}
                  onClick={() => setLightboxIdx(idx)}
                  className={`group rounded-2xl overflow-hidden bg-[#1C1D22] border-2 border-white/12 hover:border-[#F4C430] transition-all cursor-pointer flex flex-col ${
                    idx === 0 && filter === 'All' && items.length >= 4 ? 'sm:col-span-2' : ''
                  }`}
                >
                  <div className="relative h-[220px] sm:h-[245px] overflow-hidden bg-[#121318]">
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
                          e.currentTarget.src = '/art/titans-huddle.jpg';
                        }}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}

                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-lg bg-[#F4C430] text-[#111113] font-marker text-xs shadow">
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
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteMoment(item.id);
                        }}
                        title="Delete photo"
                        className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#E52534] text-white flex items-center justify-center cursor-pointer shadow"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="p-4 flex-1">
                    <h3 className="font-display text-2xl text-[#F7F3E8] leading-tight group-hover:text-[#F4C430] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#F7F3E8]/72 mt-1.5 line-clamp-2">{item.caption}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox with Prev / Next Navigation */}
      {activeLightbox && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightbox.title}
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-[110] bg-black/92 backdrop-blur-xl flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full rounded-3xl overflow-hidden bg-[#141416] border-2 border-[#F4C430]/55"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close lightbox"
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-[#F4C430] text-[#111113] hover:bg-[#E52534] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-5 h-5 stroke-[2.8]" />
            </button>

            {items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx - 1 + items.length) % items.length)}
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/70 hover:bg-[#F4C430] text-white hover:text-[#111113] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % items.length)}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/70 hover:bg-[#F4C430] text-white hover:text-[#111113] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            {activeLightbox.type === 'video' && parseYouTubeEmbedUrl(activeLightbox.url) ? (
              <iframe
                src={parseYouTubeEmbedUrl(activeLightbox.url) || ''}
                title={activeLightbox.title}
                className="w-full aspect-video"
                allowFullScreen
              />
            ) : (
              <img
                src={activeLightbox.url}
                alt={activeLightbox.title}
                className="w-full max-h-[72vh] object-contain bg-black"
              />
            )}

            <div className="p-5 border-t border-dashed border-white/15 flex items-center justify-between gap-4">
              <div>
                <div className="font-marker text-base text-[#F4C430]">
                  {activeLightbox.category} · {activeLightbox.year}
                </div>
                <h3 className="font-display text-3xl text-[#F7F3E8] mt-0.5">
                  {activeLightbox.title}
                </h3>
                <p className="text-sm text-[#F7F3E8]/75 mt-1">{activeLightbox.caption}</p>
              </div>
              <span className="font-mono text-xs text-[#9BA2AE] shrink-0">
                {lightboxIdx + 1} / {items.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

// Keep type import clean
export type { MediaMoment };
