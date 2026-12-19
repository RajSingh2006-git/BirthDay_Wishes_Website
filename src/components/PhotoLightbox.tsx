import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Check,
  ImagePlus,
  RotateCcw,
} from 'lucide-react';

export interface GalleryPhotoView {
  id: string;
  src: string;
  filename: string;
  caption: string;
  note: string;
  featured: boolean;
  aspect: 'portrait' | 'landscape' | 'square';
  hasUploaded: boolean;
  index: number;
}

interface PhotoLightboxProps {
  photo: GalleryPhotoView | null;
  totalCount: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onUpdateCaption: (id: string, caption: string) => void;
  onUploadPhoto: (id: string, file: File) => void;
  onResetPhoto: (id: string) => void;
}

export const PhotoLightbox: React.FC<PhotoLightboxProps> = ({
  photo,
  totalCount,
  onClose,
  onPrev,
  onNext,
  onUpdateCaption,
  onUploadPhoto,
  onResetPhoto,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draftCaption, setDraftCaption] = useState('');
  const [imgFailed, setImgFailed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (photo) {
      setDraftCaption(photo.caption);
      setIsEditing(false);
      setImgFailed(false);
    }
  }, [photo?.id, photo?.src, photo?.caption]);

  useEffect(() => {
    if (!photo) return;
    const handleKey = (e: KeyboardEvent) => {
      if (isEditing && e.key !== 'Escape') return;
      if (e.key === 'Escape') {
        if (isEditing) setIsEditing(false);
        else onClose();
      } else if (e.key === 'ArrowLeft') {
        onPrev();
      } else if (e.key === 'ArrowRight') {
        onNext();
      }
    };
    window.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [photo, isEditing, onClose, onPrev, onNext]);

  const handleSave = () => {
    if (!photo) return;
    onUpdateCaption(photo.id, draftCaption.trim() || photo.caption);
    setIsEditing(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!photo) return;
    const file = e.target.files?.[0];
    if (file) {
      setImgFailed(false);
      onUploadPhoto(photo.id, file);
    }
    e.target.value = '';
  };

  return (
    <AnimatePresence>
      {photo && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Memory photograph lightbox"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#322826]/82 p-4 backdrop-blur-md sm:p-8"
        >
          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photograph viewer"
            className="absolute top-4 right-4 z-20 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#E5D4B1]/60 bg-[#FFFDF8] text-[#51423F] shadow-md transition-transform duration-150 hover:scale-105 hover:bg-[#F9EBEE] sm:top-6 sm:right-6"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>

          {/* Previous button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPrev();
            }}
            aria-label="Previous photograph"
            className="absolute top-1/2 left-3 z-20 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#E5D4B1]/60 bg-[#FFFDF8]/92 text-[#51423F] shadow-md transition-transform duration-150 hover:scale-105 hover:bg-[#FFFDF8] sm:left-6"
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={1.75} />
          </button>

          {/* Next button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNext();
            }}
            aria-label="Next photograph"
            className="absolute top-1/2 right-3 z-20 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#E5D4B1]/60 bg-[#FFFDF8]/92 text-[#51423F] shadow-md transition-transform duration-150 hover:scale-105 hover:bg-[#FFFDF8] sm:right-6"
          >
            <ChevronRight className="h-5 w-5" strokeWidth={1.75} />
          </button>

          {/* Framed photograph panel */}
          <motion.div
            key={photo.id}
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-[22px] border border-[#C8A96A]/55 bg-[#FFFDF8] p-3 shadow-2xl sm:p-5"
          >
            <div className="relative flex max-h-[66vh] min-h-[260px] w-full items-center justify-center overflow-hidden rounded-[14px] bg-[#FAF4EA]">
              {!imgFailed || photo.hasUploaded ? (
                <img
                  src={photo.src}
                  alt={photo.caption}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="max-h-[66vh] w-full object-contain"
                />
              ) : (
                <div className="flex h-[320px] w-full flex-col items-center justify-center px-6 text-center">
                  <span className="font-serif text-sm tracking-[0.2em] text-[#A66A77] tabular-nums">
                    Memory {String(photo.index + 1).padStart(2, '0')}
                  </span>
                  <p className="mt-2 font-serif text-2xl text-[#51423F]">
                    {photo.note}
                  </p>
                  <p className="mt-3 text-xs text-[#76645F]">
                    Place your photo at public/images/{photo.filename} or upload it below.
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#C8A96A] bg-[#51423F] px-5 py-2.5 text-xs font-medium text-[#FFFDF8] transition-colors hover:bg-[#614F4B]"
                  >
                    <ImagePlus className="h-4 w-4" />
                    <span>Upload Photograph</span>
                  </button>
                </div>
              )}
            </div>

            {/* Caption + actions footer */}
            <div className="mt-4 flex flex-col gap-3 px-1 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium tracking-[0.18em] text-[#76645F] uppercase tabular-nums">
                  {String(photo.index + 1).padStart(2, '0')} / {String(totalCount).padStart(2, '0')}
                  <span className="mx-2 text-[#C8A96A]">·</span>
                  <span className="normal-case tracking-normal">
                    public/images/{photo.filename}
                  </span>
                </p>

                {isEditing ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSave();
                    }}
                    className="mt-2 flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={draftCaption}
                      onChange={(e) => setDraftCaption(e.target.value)}
                      autoFocus
                      placeholder="Write a caption for this memory..."
                      className="flex-1 rounded-full border border-[#C8A96A]/70 bg-[#FFFBF4] px-4 py-1.5 text-sm text-[#51423F] focus:border-[#A66A77] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#51423F] px-3.5 py-1.5 text-xs font-medium text-[#FFFDF8] hover:bg-[#614F4B]"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Save</span>
                    </button>
                  </form>
                ) : (
                  <p className="mt-1 font-serif text-xl italic text-[#51423F] sm:text-2xl">
                    {photo.caption}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {!isEditing && (
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#C8A96A]/55 bg-[#FFFBF4] px-3.5 py-1.5 text-xs font-medium text-[#51423F] transition-colors hover:bg-[#F9EBEE]"
                  >
                    <Pencil className="h-3.5 w-3.5 text-[#A66A77]" />
                    <span>Edit Caption</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#C8A96A]/55 bg-[#FFFBF4] px-3.5 py-1.5 text-xs font-medium text-[#51423F] transition-colors hover:bg-[#F9EBEE]"
                >
                  <ImagePlus className="h-3.5 w-3.5 text-[#A66A77]" />
                  <span>{photo.hasUploaded ? 'Replace' : 'Upload'}</span>
                </button>
                {photo.hasUploaded && (
                  <button
                    type="button"
                    onClick={() => onResetPhoto(photo.id)}
                    aria-label="Reset photo to default file path"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#C8A96A]/45 bg-[#FFFBF4] text-[#76645F] transition-colors hover:text-[#51423F]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
              aria-label="Upload replacement photograph"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
