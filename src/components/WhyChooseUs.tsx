import { PRINCIPLES, PROCESS_STEPS } from '../data/siteConfig';
import { SectionHeading } from './SectionHeading';
import { Reveal } from './Reveal';

export function WhyChooseUs() {
  return (
    <section
      id="why-us"
      className="bg-[#0A1222] border-b border-slate-800/60 py-16 sm:py-24 md:py-32 overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <Reveal className="lg:col-span-5 lg:sticky lg:top-28 min-w-0">
            <SectionHeading
              eyebrow="Why Choose Us"
              title="Honest craft and straightforward guidance at every step."
              description="We focus on fundamentals that serve your business well after launch day—fast pages, coherent branding, clear messaging, and dependable communication."
            />
          </Reveal>

          <div className="lg:col-span-7 min-w-0 divide-y divide-slate-800/80 border-t border-b border-slate-800/80">
            {PRINCIPLES.map((principle, index) => (
              <Reveal key={principle.number} delay={index * 60}>
                <div className="py-6 sm:py-7 md:py-8 sm:px-3 sm:-mx-3 rounded-xl grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 hover:bg-slate-800/20 transition-colors duration-200">
                  <div className="sm:col-span-1 text-sm font-semibold text-blue-300 tabular-nums pt-0.5">
                    {principle.number}
                  </div>
                  <div className="sm:col-span-11 min-w-0">
                    <h3 className="font-display text-lg sm:text-xl font-semibold text-white tracking-tight">
                      {principle.title}
                    </h3>
                    <p className="mt-2 sm:mt-2.5 text-sm md:text-base leading-[1.68] text-slate-300 max-w-xl">
                      {principle.description}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* How We Work — crisp 4-column horizontal flow with connecting hairline */}
        <Reveal className="mt-24 pt-16 border-t border-slate-800/80">
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 mb-12">
            <h3 className="font-display text-2xl md:text-[1.75rem] font-semibold text-white tracking-tight">
              How a typical project moves forward
            </h3>
            <p className="text-sm text-slate-400">
              Four clear phases from initial call to launch
            </p>
          </div>

          <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
            {/* Desktop connecting hairline */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-[19px] left-5 right-5 h-px bg-slate-800"
            />

            {PROCESS_STEPS.map((step) => (
              <div key={step.number} className="relative flex flex-col">
                <div className="relative z-10 w-10 h-10 rounded-xl bg-[#0F192F] border border-blue-400/30 flex items-center justify-center text-xs font-semibold text-blue-300 tabular-nums shadow-[0_8px_20px_-10px_rgba(0,0,0,0.8)]">
                  {step.number}
                </div>
                <h4 className="mt-5 font-display text-lg font-semibold text-white">
                  {step.title}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
