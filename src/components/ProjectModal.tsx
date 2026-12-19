import { useEffect, useRef } from 'react';
import { X, Check, ArrowRight } from 'lucide-react';
import { DemoProject, ServiceCategory } from '../data/siteConfig';
import { SafeImage } from './SafeImage';

interface ProjectModalProps {
  project: DemoProject | null;
  onClose: () => void;
  onRequestSimilar: (service: ServiceCategory) => void;
}

export function ProjectModal({
  project,
  onClose,
  onRequestSimilar,
}: ProjectModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!project) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }

      if (event.key === 'Tab' && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#040812]/82 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        ref={panelRef}
        className="relative z-10 w-full max-w-3xl max-h-[90dvh] overflow-y-auto rounded-2xl surface-card shadow-[0_32px_90px_-20px_rgba(0,0,0,0.95)] animate-panel-enter"
      >
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 px-5 sm:px-6 py-3.5 sm:py-4 bg-[#0C162B]/95 backdrop-blur-md border-b border-slate-800/80">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 min-w-0">
            <span className="text-blue-300 font-medium">{project.projectLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{project.conceptCategory}</span>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0A1222]">
          <SafeImage
            src={project.image}
            alt={project.imageAlt}
            fallbackTitle={project.title}
            className="w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0D182F] to-transparent"
          />
        </div>

        <div className="p-5 sm:p-8 lg:p-9 space-y-6 sm:space-y-7">
          <div>
            <p className="text-xs font-medium text-slate-400">{project.sector}</p>
            <h2
              id="project-modal-title"
              className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-white tracking-[-0.02em]"
            >
              {project.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-300">
              {project.summary}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-slate-800/80">
            <div>
              <h3 className="font-display text-sm font-semibold text-white">
                Scenario Challenge
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {project.challenge}
              </p>
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold text-white">
                Concept Approach
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {project.approach}
              </p>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-800/80">
            <h3 className="font-display text-sm font-semibold text-white">
              Included Deliverables (Concept Scope)
            </h3>
            <ul className="mt-3.5 space-y-2.5">
              {project.deliverables.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm text-slate-300"
                >
                  <Check
                    className="w-4 h-4 text-blue-400 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <p className="text-xs text-slate-400 max-w-sm">
              Fictional demonstration concept created solely to illustrate agency capabilities.
            </p>
            <button
              type="button"
              onClick={() => onRequestSimilar(project.conceptCategory)}
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Discuss a Similar Project
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
