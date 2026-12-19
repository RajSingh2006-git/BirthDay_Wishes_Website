import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gift, RotateCcw } from 'lucide-react';

interface GiftSurpriseSectionProps {
  heading: string;
  subtitle: string;
  buttonLabel: string;
  salutation: string;
  lines: string[];
  englishLine: string;
  closing: string;
  onGiftOpened: () => void;
}

export const GiftSurpriseSection: React.FC<GiftSurpriseSectionProps> = ({
  heading,
  subtitle,
  buttonLabel,
  salutation,
  lines,
  englishLine,
  closing,
  onGiftOpened,
}) => {
  const [opened, setOpened] = useState(false);

  const handleOpen = () => {
    if (!opened) {
      setOpened(true);
      onGiftOpened();
    }
  };

  const handleReplay = () => {
    setOpened(false);
  };

  return (
    <section
      id="surprise"
      className="relative overflow-hidden px-5 py-24 sm:px-8 sm:py-32"
    >
      <div className="mx-auto max-w-3xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="font-hand text-3xl text-[#A66A77] sm:text-4xl">
            Just for you
          </p>
          <h2 className="mt-1 font-serif text-[clamp(2rem,4vw,3.15rem)] font-medium tracking-[-0.015em] text-[#51423F]">
            {heading}
          </h2>
          <p className="mt-3 text-sm text-[#76645F] sm:text-[15px]">
            {subtitle}
          </p>
        </motion.div>

        {/* Interactive Keepsake Gift Box Stage */}
        <div className="relative mt-14 flex min-h-[340px] flex-col items-center justify-center sm:min-h-[380px]">
          <AnimatePresence mode="wait">
            {!opened ? (
              <motion.div
                key="gift-box"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, y: 16 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-center"
              >
                <motion.button
                  type="button"
                  onClick={handleOpen}
                  aria-label="Open your birthday gift"
                  whileHover={{ y: -5, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="group relative flex cursor-pointer flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#A66A77]"
                >
                  {/* Delicate silk bow SVG */}
                  <svg
                    width="112"
                    height="50"
                    viewBox="0 0 112 50"
                    fill="none"
                    className="-mb-3 relative z-20 transition-transform duration-300 group-hover:-translate-y-1"
                    aria-hidden="true"
                  >
                    <path
                      d="M56 38C45 14 14 4 12 20C10 34 38 38 56 38Z"
                      fill="#DFB6BE"
                      stroke="#C98F9B"
                      strokeWidth="1.2"
                    />
                    <path
                      d="M56 38C67 14 98 4 100 20C102 34 74 38 56 38Z"
                      fill="#DFB6BE"
                      stroke="#C98F9B"
                      strokeWidth="1.2"
                    />
                    <path
                      d="M56 38C42 22 25 17 22 24C19 30 39 36 56 38Z"
                      fill="#F4DDE2"
                    />
                    <path
                      d="M56 38C70 22 87 17 90 24C93 30 73 36 56 38Z"
                      fill="#F4DDE2"
                    />
                    <rect
                      x="48"
                      y="28"
                      width="16"
                      height="14"
                      rx="6"
                      fill="#C98F9B"
                      stroke="#C8A96A"
                      strokeWidth="1"
                    />
                  </svg>

                  {/* Gift Box Lid */}
                  <div className="relative z-10 h-11 w-56 rounded-[10px] border border-[#C8A96A]/70 bg-gradient-to-b from-[#FFFDF8] to-[#F7ECEE] shadow-[0_8px_18px_-8px_rgba(81,66,63,0.18)] transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:-rotate-1 sm:w-64">
                    {/* Horizontal gold trim */}
                    <div className="absolute inset-x-0 bottom-0 h-[2px] bg-[#C8A96A]/45" />
                    {/* Vertical silk ribbon */}
                    <div className="absolute inset-y-0 left-1/2 w-8 -translate-x-1/2 border-x border-[#C8A96A]/50 bg-[#E6C2C9]" />
                  </div>

                  {/* Gift Box Base */}
                  <div className="relative -mt-1 h-40 w-48 overflow-hidden rounded-b-[14px] border border-t-0 border-[#C8A96A]/60 bg-gradient-to-b from-[#FAF0F2] via-[#FFFBF4] to-[#F6ECE3] shadow-[0_24px_48px_-18px_rgba(81,66,63,0.25)] sm:h-44 sm:w-56">
                    {/* Vertical silk ribbon */}
                    <div className="absolute inset-y-0 left-1/2 w-8 -translate-x-1/2 border-x border-[#C8A96A]/45 bg-[#E6C2C9]" />
                    {/* Subtle cross ribbon */}
                    <div className="absolute inset-x-0 top-1/2 h-6 -translate-y-1/2 border-y border-[#C8A96A]/40 bg-[#F4DDE2]/85" />
                    {/* Center embossed gold seal */}
                    <div className="absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#C8A96A] bg-[#FFFDF8] shadow-sm">
                      <span className="font-serif text-lg italic text-[#51423F]">
                        J
                      </span>
                    </div>
                  </div>
                </motion.button>

                <button
                  type="button"
                  onClick={handleOpen}
                  className="mt-9 inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#C8A96A] bg-[#51423F] px-7 py-3.5 text-sm font-medium tracking-wide text-[#FFFDF8] shadow-[0_14px_30px_-14px_rgba(81,66,63,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#614F4B] whitespace-nowrap shrink-0"
                >
                  <span>{buttonLabel}</span>
                  <Gift className="h-4 w-4 text-[#E5D4B1]" strokeWidth={1.75} />
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="gift-message"
                initial={{ opacity: 0, scale: 0.9, y: 24 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="paper-surface soft-stationery-shadow relative w-full max-w-xl rounded-[26px] border border-[#C8A96A]/60 p-8 text-center sm:p-12"
              >
                <div
                  className="pointer-events-none absolute inset-3 rounded-[18px] border border-[#C8A96A]/25"
                  aria-hidden="true"
                />

                <div className="relative z-10">
                  <p className="font-hand text-3xl text-[#A66A77] sm:text-4xl">
                    {salutation}
                  </p>

                  <div className="mt-5 space-y-2.5 font-serif text-[1.45rem] leading-[1.55] text-[#51423F] sm:text-[1.65rem]">
                    {lines.map((line, i) => (
                      <motion.p
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 + i * 0.14, duration: 0.55 }}
                      >
                        {line}
                      </motion.p>
                    ))}
                  </div>

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.68, duration: 0.6 }}
                  >
                    <div
                      className="mx-auto my-6 h-px w-20 bg-[#C8A96A]/60"
                      aria-hidden="true"
                    />
                    <p className="text-[15.5px] leading-relaxed text-[#76645F]">
                      {englishLine}
                    </p>
                    <p className="mt-4 font-serif text-2xl font-medium italic text-[#51423F]">
                      {closing}
                    </p>
                  </motion.div>

                  <button
                    type="button"
                    onClick={handleReplay}
                    className="mt-8 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-[#76645F] transition-colors hover:bg-[#F4DDE2]/50 hover:text-[#51423F]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Close &amp; Open Again</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
