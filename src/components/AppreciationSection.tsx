import React from 'react';
import { motion } from 'framer-motion';

interface AppreciationItem {
  id: string;
  title: string;
  text: string;
  iconKey: string;
}

interface AppreciationSectionProps {
  heading: string;
  hindiSubtitle: string;
  items: AppreciationItem[];
  floralIcons: Record<string, string>;
}

export const AppreciationSection: React.FC<AppreciationSectionProps> = ({
  heading,
  hindiSubtitle,
  items,
  floralIcons,
}) => {
  return (
    <section
      id="special"
      className="relative px-5 py-20 sm:px-8 sm:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto mb-14 max-w-xl text-center sm:mb-16"
        >
          <p className="font-hand text-3xl text-[#A66A77] sm:text-4xl">
            {hindiSubtitle}
          </p>
          <h2 className="mt-1 font-serif text-[clamp(2rem,4vw,3.15rem)] font-medium tracking-[-0.015em] text-[#51423F]">
            {heading}
          </h2>
          <div className="editorial-divider mt-5" aria-hidden="true">
            <span className="h-1.5 w-1.5 rotate-45 border border-[#C8A96A]" />
          </div>
        </motion.div>

        <div className="grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.65,
                delay: idx * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="group flex flex-col items-center text-center"
            >
              <div className="relative mb-5 flex h-36 w-36 items-center justify-center sm:h-40 sm:w-40">
                <img
                  src={floralIcons[item.iconKey]}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>

              <div
                className="mb-4 h-px w-10 bg-[#C8A96A]/55 transition-all duration-300 group-hover:w-16"
                aria-hidden="true"
              />

              <h3 className="font-serif text-[1.6rem] font-medium leading-tight text-[#51423F]">
                {item.title}
              </h3>

              <p className="mt-2.5 max-w-[24ch] text-[15px] leading-relaxed text-[#76645F]">
                {item.text}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
