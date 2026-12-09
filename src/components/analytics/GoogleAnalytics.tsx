import Script from "next/script";

import { GA_MEASUREMENT_ID, GOOGLE_ADS_ID } from "@/lib/constants";

/**
 * Un solo gtag.js para GA4 y Google Ads.
 * `lazyOnload` para no competir con LCP/FCP ni sumar JS en la ruta crítica.
 */
export function GoogleAnalytics() {
  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="lazyOnload"
      />
      <Script id="google-analytics-init" strategy="lazyOnload">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_MEASUREMENT_ID}');
          gtag('config', '${GOOGLE_ADS_ID}');
        `}
      </Script>
    </>
  );
}
