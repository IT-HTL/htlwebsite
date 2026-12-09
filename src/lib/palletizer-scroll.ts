import {
  PALLETIZER_EVALUATION_HREF,
  PALLETIZER_EVALUATION_SECTION_ID,
} from "@/data/palletizer-landing-content";
import {
  PALLETIZER_CONFIGURATOR_HREF,
  PALLETIZER_CONFIGURATOR_SECTION_ID,
} from "@/data/palletizer-solution-content";

export { PALLETIZER_EVALUATION_HREF, PALLETIZER_CONFIGURATOR_HREF };

function scrollToId(id: string, href: string) {
  const scroll = () => {
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (document.getElementById(id)) {
    scroll();
    window.history.replaceState(null, "", href);
    return;
  }

  let attempts = 0;
  const timer = window.setInterval(() => {
    if (document.getElementById(id)) {
      scroll();
      window.history.replaceState(null, "", href);
      window.clearInterval(timer);
    } else if (++attempts >= 20) {
      window.clearInterval(timer);
    }
  }, 100);
}

export function scrollToPalletizerEvaluation(
  e?: { preventDefault: () => void },
) {
  e?.preventDefault();
  scrollToId(PALLETIZER_EVALUATION_SECTION_ID, PALLETIZER_EVALUATION_HREF);
}

export function scrollToPalletizerConfigurator(
  e?: { preventDefault: () => void },
) {
  e?.preventDefault();
  scrollToId(PALLETIZER_CONFIGURATOR_SECTION_ID, PALLETIZER_CONFIGURATOR_HREF);
}
