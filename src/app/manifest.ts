import type { MetadataRoute } from "next";

import {
  SITE_LEGAL_NAME,
  SITE_NAME,
  SITE_URL,
} from "@/lib/constants";

/** PWA manifest: refuerza el nombre de marca ante buscadores y al instalar la app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_LEGAL_NAME,
    short_name: SITE_NAME,
    description:
      "Tecnologías colaborativas, intralogística autónoma y suministro industrial: AMR MiR, cobots Universal Robots, Robotiq y componentes con respaldo local.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#050508",
    theme_color: "#050508",
    lang: "es",
    icons: [
      {
        src: "/brand/htl-icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/brand/htl-icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
    id: SITE_URL,
  };
}
