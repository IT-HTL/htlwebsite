import { SITE_LOGO_SRC, SITE_NAME } from "@/lib/constants";

/**
 * Logo raster (navbar/footer). `priority` sube `fetchPriority`/`loading` para LCP en header.
 * `suppressHydrationWarning`: extensiones (p. ej. Dark Reader) mutan attrs del `<img>` post-SSR.
 */

type BrandLogoProps = {
  className?: string;
  /** Navbar: carga prioritaria */
  priority?: boolean;
};

export function BrandLogo({
  className = "h-9 max-w-full w-auto sm:h-10",
  priority = false,
}: BrandLogoProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={SITE_LOGO_SRC}
      alt={SITE_NAME}
      width={240}
      height={64}
      className={className}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      loading={priority ? "eager" : "lazy"}
      suppressHydrationWarning
    />
  );
}
