import React from 'react';
import { motion } from 'framer-motion';

interface LetterSectionProps {
  heading: string;
  hindiHeading: string;
  salutation: string;
  paragraphs: string[];
  closing: string;
  signature: string;
  accentFlowerSrc: string;
}

export const LetterSection: React.FC<LetterSectionProps> = ({
  heading,
  hindiHeading,
  salutation,
  paragraphs,
  closing,
  signature,
  accentFlowerSrc,
}) => {
  return (
    <section
      id="letter"
      className="relative px-5 py-20 sm:px-8 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="mb-10 text-center sm:mb-12"
        >
          <p className="font-hand text-3xl text-[#A66A77] sm:text-4xl">
            {hindiHeading}
          </p>
          <h2 className="mt-1 font-serif text-[clamp(2rem,4vw,3.1rem)] font-medium tracking-[-0.01em] text-[#51423F]">
            {heading}
          </h2>
          <div className="editorial-divider mt-5" aria-hidden="true">
            <span className="h-1.5 w-1.5 rotate-45 border border-[#C8A96A]" />
          </div>
        </motion.div>

        <motion.article
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="paper-surface soft-stationery-shadow relative overflow-hidden rounded-[24px] border border-[#C8A96A]/45 p-7 sm:p-12 md:p-14"
        >
          {/* Inner thin stationery frame */}
          <div
            className="pointer-events-none absolute inset-3 rounded-[16px] border border-[#C8A96A]/25 sm:inset-4"
            aria-hidden="true"
          />

          {/* Delicate corner floral bloom */}
          <img
            src={accentFlowerSrc}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute -right-5 -bottom-6 h-36 w-36 object-contain opacity-30 mix-blend-multiply sm:h-44 sm:w-44"
          />

          <div className="relative z-10 mx-auto max-w-[62ch]">
            <p className="font-serif text-2xl font-medium italic text-[#51423F] sm:text-[1.65rem]">
              {salutation}
            </p>

            <div className="mt-6 space-y-5 text-[16px] leading-[1.85] text-[#51423F]/92 sm:text-[17px]">
              {paragraphs.map((line, index) => (
                <p
                  key={index}
                  className={
                    index === 0 || index === 4
                      ? 'font-serif text-[1.22rem] leading-[1.8] text-[#51423F] sm:text-[1.3rem]'
                      : 'font-sans text-[15.5px] leading-[1.85] text-[#5F4F4B] sm:text-[16px]'
                  }
                >
                  {line}
                </p>
              ))}
            </div>

            <div className="mt-9 border-t border-[#C8A96A]/35 pt-6">
              <p className="font-serif text-xl font-medium text-[#51423F] sm:text-2xl">
                {closing}
              </p>
              <p className="mt-2 font-hand text-2xl text-[#A66A77] sm:text-[1.75rem]">
                — {signature}
              </p>
            </div>
          </div>
        </motion.article>
      </div>
    </section>
  );
};
