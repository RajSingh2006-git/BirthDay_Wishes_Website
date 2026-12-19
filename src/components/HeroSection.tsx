import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ImagePlus, RotateCcw } from 'lucide-react';

interface HeroSectionProps {
  kicker: string;
  heading: string;
  greeting: string;
  hindiSubtitle: string;
  supportingText: string;
  ctaLabel: string;
  floralFrameSrc: string;
  portraitSrc: string;
  portraitFilename: string;
  portraitAlt: string;
  hasCustomPortrait: boolean;
  onUploadPortrait: (file: File) => void;
  onResetPortrait: () => void;
  onOpenSurprise: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  kicker,
  heading,
  greeting,
  hindiSubtitle,
  supportingText,
  ctaLabel,
  floralFrameSrc,
  portraitSrc,
  portraitFilename,
  portraitAlt,
  hasCustomPortrait,
  onUploadPortrait,
  onResetPortrait,
  onOpenSurprise,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const showPlaceholder = !hasCustomPortrait && imgFailed;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImgFailed(false);
      onUploadPortrait(file);
    }
    e.target.value = '';
  };

  return (
    <section
      id="hero"
      className="relative flex min-h-screen w-full items-center justify-center overflow-hidden px-5 py-14 sm:px-8 lg:px-14"
    >
      {/* Subtle organic blush halo behind focal composition */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 h-[78vh] w-[78vw] max-w-5xl -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(244,221,226,0.34)_0%,rgba(255,253,248,0)_70%)]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Left column — heartfelt editorial typography */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center text-center lg:col-span-6 lg:items-start lg:text-left"
        >
          <p className="mb-5 text-xs font-medium tracking-[0.22em] text-[#76645F] uppercase">
            {kicker}
          </p>

          <h1 className="font-serif text-[clamp(2.85rem,5.5vw,4.85rem)] leading-[1.04] font-medium tracking-[-0.015em] text-[#51423F]">
            {heading}
          </h1>

          <p className="mt-4 font-hand text-[clamp(2rem,3.4vw,2.75rem)] leading-tight text-[#A66A77]">
            {greeting} <span aria-hidden="true">❤️</span>
          </p>

          <div
            className="my-6 h-px w-24 bg-gradient-to-r from-transparent via-[#C8A96A] to-transparent lg:from-[#C8A96A] lg:to-transparent"
            aria-hidden="true"
          />

          <p className="font-serif text-xl italic leading-relaxed text-[#51423F] sm:text-2xl">
            {hindiSubtitle}
          </p>

          <p className="mt-3 max-w-lg text-[15px] leading-[1.75] text-[#76645F] sm:text-base">
            {supportingText}
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
            <button
              type="button"
              onClick={onOpenSurprise}
              className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#C8A96A] bg-[#51423F] px-7 py-3.5 text-sm font-medium tracking-wide text-[#FFFDF8] shadow-[0_14px_30px_-14px_rgba(81,66,63,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#614F4B] hover:shadow-[0_18px_36px_-14px_rgba(81,66,63,0.52)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A66A77] whitespace-nowrap shrink-0"
            >
              <span>{ctaLabel}</span>
              <Sparkles
                className="h-4 w-4 text-[#E5D4B1] transition-transform duration-200 group-hover:rotate-12"
                strokeWidth={1.75}
              />
            </button>
          </div>
        </motion.div>

        {/* Right column — Floral watercolor frame cradling Jyoti Aunty's portrait */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-auto flex w-full max-w-[490px] items-center justify-center lg:col-span-6 lg:max-w-[540px]"
        >
          <div className="relative aspect-[3/4] w-full">
            {/* Botanical watercolor wreath background blended seamlessly */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <img
                src={floralFrameSrc}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="h-full w-full scale-[1.08] object-contain mix-blend-multiply opacity-95"
              />
            </div>

            {/* Arch portrait mat nested delicately inside the floral wreath */}
            <div className="absolute top-[15%] right-[11%] bottom-[17%] left-[21%] flex items-center justify-center sm:top-[16%] sm:right-[10%] sm:bottom-[17%] sm:left-[22%]">
              <div className="photo-mat-shadow relative h-full w-full overflow-hidden rounded-t-[999px] rounded-b-[28px] border border-[#C8A96A]/65 bg-[#FFFBF4] p-2.5 sm:p-3">
                <div className="relative h-full w-full overflow-hidden rounded-t-[999px] rounded-b-[20px] border border-[#F4DDE2] bg-[#FAF3EB]">
                  {!showPlaceholder ? (
                    <>
                      <img
                        key={portraitSrc}
                        src={portraitSrc}
                        alt={portraitAlt}
                        referrerPolicy="no-referrer"
                        onError={() => setImgFailed(true)}
                        className="h-full w-full object-cover object-top transition-transform duration-500 hover:scale-[1.03]"
                      />
                      {/* Subtle hover control to replace hero portrait */}
                      <div className="absolute right-3 bottom-3 flex items-center gap-1.5 opacity-0 transition-opacity duration-200 hover:opacity-100 focus-within:opacity-100 [div:hover>&]:opacity-100">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#FFFDF8]/92 px-3 py-1.5 text-xs font-medium text-[#51423F] shadow-sm backdrop-blur-sm hover:bg-[#FFFDF8]"
                        >
                          <ImagePlus className="h-3.5 w-3.5 text-[#A66A77]" />
                          <span>Replace</span>
                        </button>
                        {hasCustomPortrait && (
                          <button
                            type="button"
                            onClick={onResetPortrait}
                            aria-label="Remove uploaded portrait"
                            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#FFFDF8]/92 text-[#76645F] shadow-sm backdrop-blur-sm hover:text-[#51423F]"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="group flex h-full w-full cursor-pointer flex-col items-center justify-center px-6 text-center transition-colors duration-200 hover:bg-[#F9EBEE]/65"
                    >
                      <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#C8A96A]/60 bg-[#FFFDF8] text-[#A66A77] transition-transform duration-200 group-hover:scale-105">
                        <ImagePlus className="h-5 w-5" strokeWidth={1.6} />
                      </span>
                      <span className="font-serif text-xl font-medium text-[#51423F]">
                        Jyoti Aunty’s Portrait
                      </span>
                      <span className="mt-1.5 font-hand text-xl text-[#A66A77]">
                        Add a favourite photograph
                      </span>
                      <span className="mt-4 text-[11px] tracking-wide text-[#76645F]">
                        public/images/{portraitFilename}
                      </span>
                      <span className="mt-3 inline-flex items-center rounded-full border border-[#C98F9B]/70 bg-[#FFFDF8] px-4 py-1.5 text-xs font-medium text-[#51423F] transition-colors group-hover:bg-[#F4DDE2]/60">
                        Upload Photo
                      </span>
                    </button>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="sr-only"
                    aria-label="Upload Jyoti Aunty portrait photograph"
                  />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
