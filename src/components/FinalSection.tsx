import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';

interface FinalSectionProps {
  eyebrow: string;
  name: string;
  hindiMessage: string;
  englishMessage: string;
  closingLine: string;
  backdropSrc: string;
}

export const FinalSection: React.FC<FinalSectionProps> = ({
  eyebrow,
  name,
  hindiMessage,
  englishMessage,
  closingLine,
  backdropSrc,
}) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      id="finale"
      className="relative flex min-h-[78vh] w-full items-center justify-center overflow-hidden border-t border-[#C8A96A]/30 px-5 py-24 sm:px-8"
    >
      {/* Watercolor botanical side borders blended gently into warm ivory */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src={backdropSrc}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="h-full w-full scale-[1.06] object-cover object-center opacity-90 mix-blend-multiply"
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_70%_at_50%_50%,rgba(255,253,248,0.88)_0%,rgba(255,253,248,0.35)_75%,rgba(255,253,248,0.1)_100%)]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mx-auto max-w-2xl text-center"
      >
        <p className="font-hand text-4xl text-[#A66A77] sm:text-5xl">
          {eyebrow}
        </p>

        <h2 className="mt-2 font-serif text-[clamp(2.4rem,5.2vw,4.4rem)] font-medium leading-[1.08] tracking-[-0.015em] text-[#51423F]">
          {name}
        </h2>

        <div className="editorial-divider my-7" aria-hidden="true">
          <span className="h-1.5 w-1.5 rotate-45 border border-[#C8A96A]" />
        </div>

        <p className="font-serif text-xl italic leading-relaxed text-[#51423F] sm:text-2xl">
          {hindiMessage}
        </p>

        <p className="mx-auto mt-4 max-w-lg text-[15.5px] leading-[1.8] text-[#76645F]">
          {englishMessage}
        </p>

        <p className="mt-10 font-hand text-2xl text-[#A66A77] sm:text-3xl">
          {closingLine}
        </p>

        <div className="mt-12">
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#C8A96A]/65 bg-[#FFFDF8]/90 px-5 py-2.5 text-xs font-medium tracking-wide text-[#51423F] transition-colors hover:border-[#C98F9B] hover:bg-[#F9EBEE]"
          >
            <ArrowUp className="h-3.5 w-3.5 text-[#A66A77]" />
            <span>Back to the Beginning</span>
          </button>
        </div>
      </motion.div>
    </footer>
  );
};
