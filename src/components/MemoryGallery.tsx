import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ImagePlus, Pencil, Check, Plus, Maximize2 } from 'lucide-react';
import { GalleryPhotoView, PhotoLightbox } from './PhotoLightbox';

interface MemoryGalleryProps {
  heading: string;
  hindiSubtitle: string;
  photos: GalleryPhotoView[];
  onUpdateCaption: (id: string, caption: string) => void;
  onUploadPhoto: (id: string, file: File) => void;
  onResetPhoto: (id: string) => void;
  onAddSlot: () => void;
  canAddMore: boolean;
}

const ASPECT_CLASSES: Record<GalleryPhotoView['aspect'], string> = {
  landscape: 'aspect-[4/3]',
  portrait: 'aspect-[3/4]',
  square: 'aspect-square',
};

interface MemoryCardProps {
  photo: GalleryPhotoView;
  isFeatured?: boolean;
  onOpen: () => void;
  onUpdateCaption: (id: string, caption: string) => void;
  onUploadPhoto: (id: string, file: File) => void;
}

const MemoryCard: React.FC<MemoryCardProps> = ({
  photo,
  isFeatured = false,
  onOpen,
  onUpdateCaption,
  onUploadPhoto,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(photo.caption);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const showPlaceholder = !photo.hasUploaded && imgFailed;

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImgFailed(false);
      onUploadPhoto(photo.id, file);
    }
    e.target.value = '';
  };

  const commitCaption = () => {
    onUpdateCaption(photo.id, draft.trim() || photo.caption);
    setEditing(false);
  };

  return (
    <motion.figure
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className={`photo-mat-shadow group relative overflow-hidden rounded-[22px] border border-[#C8A96A]/35 bg-[#FFFBF4] p-3 sm:p-3.5 ${
        isFeatured ? 'mx-auto w-full' : 'break-inside-avoid'
      }`}
    >
      <div
        className={`relative w-full overflow-hidden rounded-[15px] bg-[#FAF2E8] ${
          isFeatured ? 'aspect-[16/9] max-h-[540px]' : ASPECT_CLASSES[photo.aspect]
        }`}
      >
        {!showPlaceholder ? (
          <button
            type="button"
            onClick={onOpen}
            aria-label={`Open photograph: ${photo.caption}`}
            className="block h-full w-full cursor-zoom-in overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A66A77]"
          >
            <img
              key={photo.src}
              src={photo.src}
              alt={photo.caption}
              loading={isFeatured ? 'eager' : 'lazy'}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
            />
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#3D312E]/25 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            <span className="pointer-events-none absolute right-3 bottom-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFDF8]/90 text-[#51423F] opacity-0 shadow-sm transition-all duration-200 group-hover:opacity-100">
              <Maximize2 className="h-4 w-4" strokeWidth={1.75} />
            </span>
          </button>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center border border-dashed border-[#C98F9B]/55 bg-[radial-gradient(circle_at_top,#FBF2F4_0%,#F6EDE2_100%)] px-6 py-8 text-center">
            <span className="text-[11px] font-medium tracking-[0.22em] text-[#A66A77] uppercase tabular-nums">
              {isFeatured ? 'Featured Memory' : `Memory ${String(photo.index + 1).padStart(2, '0')}`}
            </span>
            <p className="mt-2 font-serif text-xl text-[#51423F] sm:text-2xl">
              {photo.note}
            </p>
            <p className="mt-2 text-[11px] tracking-wide text-[#76645F]">
              public/images/{photo.filename}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#C8A96A]/75 bg-[#FFFDF8] px-4 py-2 text-xs font-medium text-[#51423F] shadow-sm transition-colors hover:bg-[#F9EBEE]"
              >
                <ImagePlus className="h-3.5 w-3.5 text-[#A66A77]" />
                <span>Add Photo</span>
              </button>
              <button
                type="button"
                onClick={onOpen}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-[#76645F] transition-colors hover:text-[#51423F]"
              >
                <span>Preview Frame</span>
              </button>
            </div>
          </div>
        )}

        {/* Quick replace button for populated images on hover */}
        {!showPlaceholder && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              inputRef.current?.click();
            }}
            aria-label={`Replace photograph ${photo.filename}`}
            className="absolute top-3 right-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#FFFDF8]/92 px-3 py-1.5 text-[11px] font-medium text-[#51423F] opacity-0 shadow-sm backdrop-blur-sm transition-opacity duration-200 hover:bg-[#FFFDF8] group-hover:opacity-100 focus-visible:opacity-100"
          >
            <ImagePlus className="h-3 w-3 text-[#A66A77]" />
            <span>Replace</span>
          </button>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="sr-only"
          aria-label={`Upload image for ${photo.filename}`}
        />
      </div>

      {/* Editable caption */}
      <figcaption className="mt-3.5 flex items-start justify-between gap-3 px-1.5 pb-1">
        {editing ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              commitCaption();
            }}
            className="flex w-full items-center gap-2"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              autoFocus
              aria-label="Edit photo caption"
              className="flex-1 rounded-full border border-[#C8A96A]/70 bg-[#FFFDF8] px-3.5 py-1 text-sm text-[#51423F] focus:border-[#A66A77] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Save caption"
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#51423F] text-[#FFFDF8] hover:bg-[#614F4B]"
            >
              <Check className="h-3.5 w-3.5" />
            </button>
          </form>
        ) : (
          <>
            <div className="min-w-0">
              <p
                className={`font-serif italic text-[#51423F] ${
                  isFeatured ? 'text-xl sm:text-2xl' : 'text-lg leading-snug'
                }`}
              >
                {photo.caption}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setDraft(photo.caption);
                setEditing(true);
              }}
              aria-label="Edit caption"
              className="mt-0.5 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#76645F]/75 transition-colors hover:bg-[#F4DDE2]/60 hover:text-[#51423F]"
            >
              <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </>
        )}
      </figcaption>
    </motion.figure>
  );
};

export const MemoryGallery: React.FC<MemoryGalleryProps> = ({
  heading,
  hindiSubtitle,
  photos,
  onUpdateCaption,
  onUploadPhoto,
  onResetPhoto,
  onAddSlot,
  canAddMore,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const featured = photos[0];
  const rest = photos.slice(1);
  const activePhoto = selectedIndex !== null ? photos[selectedIndex] ?? null : null;

  const handlePrev = () => {
    setSelectedIndex((prev) =>
      prev === null ? null : (prev - 1 + photos.length) % photos.length
    );
  };

  const handleNext = () => {
    setSelectedIndex((prev) =>
      prev === null ? null : (prev + 1) % photos.length
    );
  };

  return (
    <section id="gallery" className="relative px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto mb-12 max-w-2xl text-center sm:mb-16"
        >
          <p className="font-hand text-3xl text-[#A66A77] sm:text-4xl">
            {hindiSubtitle}
          </p>
          <h2 className="mt-1 font-serif text-[clamp(2.1rem,4.2vw,3.35rem)] font-medium tracking-[-0.015em] text-[#51423F]">
            {heading}
          </h2>
          <div className="editorial-divider mt-5" aria-hidden="true">
            <span className="h-1.5 w-1.5 rotate-45 border border-[#C8A96A]" />
          </div>
          <p className="mt-5 text-sm leading-relaxed text-[#76645F]">
            Click any frame to view full-screen, add real family photographs, or edit captions directly.
          </p>
        </motion.div>

        {/* Featured Large Family Photograph */}
        {featured && (
          <div className="mb-8 sm:mb-12">
            <MemoryCard
              photo={featured}
              isFeatured
              onOpen={() => setSelectedIndex(0)}
              onUpdateCaption={onUpdateCaption}
              onUploadPhoto={onUploadPhoto}
            />
          </div>
        )}

        {/* Editorial Masonry Grid */}
        <div className="columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3 lg:gap-7 lg:space-y-7">
          {rest.map((photo) => (
            <MemoryCard
              key={photo.id}
              photo={photo}
              onOpen={() => setSelectedIndex(photo.index)}
              onUpdateCaption={onUpdateCaption}
              onUploadPhoto={onUploadPhoto}
            />
          ))}
        </div>

        {/* Option to expand up to 15 personal photographs */}
        {canAddMore && (
          <div className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={onAddSlot}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#C8A96A]/65 bg-[#FFFBF4] px-6 py-2.5 text-sm font-medium text-[#51423F] transition-all duration-200 hover:border-[#C98F9B] hover:bg-[#F9EBEE]"
            >
              <Plus className="h-4 w-4 text-[#A66A77]" />
              <span>Add Another Memory Frame ({photos.length}/15)</span>
            </button>
          </div>
        )}
      </div>

      <PhotoLightbox
        photo={activePhoto}
        totalCount={photos.length}
        onClose={() => setSelectedIndex(null)}
        onPrev={handlePrev}
        onNext={handleNext}
        onUpdateCaption={onUpdateCaption}
        onUploadPhoto={onUploadPhoto}
        onResetPhoto={onResetPhoto}
      />
    </section>
  );
};
