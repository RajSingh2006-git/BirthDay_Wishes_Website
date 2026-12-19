interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  className = '',
}: SectionHeadingProps) {
  return (
    <div className={`min-w-0 ${className}`}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mb-4">
        <span aria-hidden="true" className="hidden sm:inline-block w-7 h-px bg-blue-400/70 shrink-0" />
        <p className="text-sm font-medium text-blue-300 tracking-wide">
          {eyebrow}
        </p>
      </div>
      <h2 className="font-display text-[1.75rem] sm:text-[2.35rem] md:text-[2.65rem] font-semibold tracking-[-0.025em] text-white leading-[1.14] break-words">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-base leading-relaxed text-slate-300 max-w-2xl">
          {description}
        </p>
      )}
    </div>
  );
}
