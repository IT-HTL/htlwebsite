export function ProductThumb({
  src,
  alt,
  size = "md",
}: {
  src: string | null | undefined;
  alt: string;
  size?: "sm" | "md";
}) {
  const box = size === "sm" ? "h-12 w-12" : "h-16 w-16 sm:h-[4.5rem] sm:w-[4.5rem]";
  if (!src) {
    return (
      <span
        className={`${box} inline-block shrink-0 rounded-xl border border-onSurface/10 bg-onSurface/[0.04]`}
        aria-hidden
      />
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      className={`${box} shrink-0 rounded-xl border border-onSurface/10 bg-white object-contain p-1`}
    />
  );
}
