import { Quote } from 'lucide-react';
import { SAMPLE_TESTIMONIALS } from '../data/siteConfig';
import { SectionHeading } from './SectionHeading';
import { Reveal } from './Reveal';

export function Testimonials() {
  return (
    <section
      id="testimonials"
      className="bg-[#0A1222] border-b border-slate-800/60 py-16 sm:py-24 md:py-32"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12 md:mb-16">
            <SectionHeading
              eyebrow="Testimonials · Sample Content Only"
              title="Client feedback section preview."
              className="max-w-2xl"
            />
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              These excerpts are clearly marked sample placeholders showing how verified
              customer quotes will appear once real engagements are completed. They do not
              represent actual customer reviews.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {SAMPLE_TESTIMONIALS.map((item, index) => (
            <Reveal
              key={item.id}
              delay={index * 70}
              className={`min-w-0 flex ${
                index === 2 ? 'md:col-span-2 lg:col-span-1' : ''
              }`}
            >
              <figure className="w-full min-w-0 flex flex-col justify-between p-6 sm:p-7 lg:p-8 rounded-2xl surface-card">
                <div>
                  <Quote
                    className="w-6 h-6 text-blue-400/55 mb-5"
                    aria-hidden="true"
                  />
                  <blockquote className="text-[0.97rem] leading-[1.72] text-slate-200">
                    “{item.quote}”
                  </blockquote>
                </div>

                <figcaption className="mt-7 sm:mt-8 pt-5 border-t border-slate-800/80">
                  <p className="text-sm font-medium text-white">
                    {item.attributionLabel}
                  </p>
                  <p className="mt-1 text-xs text-slate-400 leading-snug">
                    {item.contextLabel}
                  </p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
