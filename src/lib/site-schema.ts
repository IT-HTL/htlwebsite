import {
  CONTACT_EMAIL,
  CONTACT_PHONE_E164,
  SITE_LEGAL_NAME,
  SITE_LOGO_SRC,
  SITE_NAME,
  SITE_URL,
  SOCIAL_FACEBOOK_URL,
  SOCIAL_LINKEDIN_URL,
  SOCIAL_YOUTUBE_URL,
} from "@/lib/constants";

/** JSON-LD de Organization + WebSite para la home (nombre de sitio y logo en Google). */
export function buildSiteSchemaGraph() {
  const logoUrl = SITE_URL + SITE_LOGO_SRC;
  const homeUrl = SITE_URL.endsWith("/") ? SITE_URL : `${SITE_URL}/`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${homeUrl}#organization`,
        name: SITE_NAME,
        legalName: SITE_LEGAL_NAME,
        url: homeUrl,
        logo: {
          "@type": "ImageObject",
          "@id": `${homeUrl}#logo`,
          url: logoUrl,
          contentUrl: logoUrl,
        },
        image: logoUrl,
        contactPoint: [
          {
            "@type": "ContactPoint",
            telephone: CONTACT_PHONE_E164,
            contactType: "customer service",
            email: CONTACT_EMAIL,
            areaServed: "MX",
          },
        ],
        sameAs: [
          SOCIAL_LINKEDIN_URL,
          SOCIAL_FACEBOOK_URL,
          SOCIAL_YOUTUBE_URL,
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${homeUrl}#website`,
        url: homeUrl,
        name: SITE_LEGAL_NAME,
        alternateName: [SITE_NAME, "HTL", "HTL Electronics"],
        inLanguage: ["es-MX", "en"],
        publisher: { "@id": `${homeUrl}#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${homeUrl}?s={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };
}
