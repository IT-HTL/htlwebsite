type Props = {
  /** Color de acento de la marca (hex), p. ej. rojo Semikron. */
  accentColor?: string;
  className?: string;
};

/**
 * Fondo del hero de fabricante TME: atmósfera, grilla y glow de marca.
 * El logo va en el contenido, sobre placa clara, para que un archivo transparente se lea en móvil y escritorio.
 */
export function ManufacturerHeroVisual({
  accentColor = "#e00814",
  className = "",
}: Props) {
  return (
    <div
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${className}`}
      aria-hidden
    >
      <div className="absolute inset-0 bg-gradient-to-br from-night via-void to-graphite" />
      <div
        className="absolute -right-24 top-10 h-[28rem] w-[28rem] rounded-full blur-[110px]"
        style={{ backgroundColor: `${accentColor}38` }}
      />
      <div className="absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-accent/[0.08] blur-[90px]" />
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      <div className="absolute inset-0 bg-gradient-to-b from-void/50 via-transparent to-void/80 lg:bg-gradient-to-r lg:from-void lg:via-void/75 lg:via-[46%] lg:to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-b from-void/25 via-transparent to-void/70" />
    </div>
  );
}
