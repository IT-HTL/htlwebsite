/** Utilidades compartidas — página Nosotros (mismo easing que paletizador). */
export const aboutEase = [0.22, 1, 0.36, 1] as const;

export function AboutSectionHeading({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex items-center justify-center gap-3 sm:gap-5 ${className}`}>
      <span className="h-px max-w-[60px] flex-1 bg-[#C41E24] sm:max-w-[180px]" />
      <h2 className="max-w-[min(100%,20rem)] text-balance text-center font-display text-base font-bold uppercase tracking-[0.04em] text-[#111] sm:max-w-none sm:text-xl lg:text-2xl">
        {children}
      </h2>
      <span className="h-px max-w-[60px] flex-1 bg-[#C41E24] sm:max-w-[180px]" />
    </div>
  );
}
