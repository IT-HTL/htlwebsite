import type { Locale } from "@/data/navigation";

export type TmeQuoteProcessStep = {
  readonly id: string;
  readonly short: Record<Locale, string>;
  readonly hint?: Record<Locale, string>;
  readonly note?: Record<Locale, string>;
};

export const tmeQuoteProcessCopy = {
  eyebrow: {
    es: "Proceso HTL · TME",
    en: "HTL · TME process",
  },
  title: {
    es: "Así cotizamos e importamos contigo",
    en: "How we quote and import with you",
  },
  lead: {
    es: "Un flujo claro, trazable y diseñado para importar con seguridad a México.",
    en: "A clear, traceable flow built for secure import into Mexico.",
  },
  purposeNotice: {
    es: "Este proceso existe para ofrecerte el mejor servicio: validamos cada partida antes de avanzar y así evitamos compras inconclusas de productos que no pueden importarse a México.",
    en: "This process exists to give you the best service: we validate every line item before moving forward, preventing incomplete purchases of products that cannot be imported into Mexico.",
  },
  sla: {
    es: "Todos los pasos se gestionan en un máximo de 1 día hábil (8 h) desde el primer correo, en horario laboral HTL (8:00–17:00. México).",
    en: "All steps are handled within 1 business day (8 h) from the first email, during HTL business hours (8:00–17:00. Mexico).",
  },
  footerNote: {
    es: "Este proceso garantiza la importación exitosa de productos TME junto con HTL.",
    en: "This process ensures successful TME product import together with HTL.",
  },
  continue: {
    es: "Continuar y abrir correo",
    en: "Continue and open email",
  },
  dismiss: {
    es: "Entendido, después",
    en: "Got it, later",
  },
  stepLabel: {
    es: "Paso",
    en: "Step",
  },
} as const;

/** 11 pasos del flujo de cotización / compra TME vía HTL. */
export const tmeQuoteProcessSteps: readonly TmeQuoteProcessStep[] = [
  {
    id: "generate",
    short: {
      es: "Generas tu cotización",
      en: "You generate the quote",
    },
  },
  {
    id: "receive",
    short: {
      es: "HTL recibe tu solicitud",
      en: "HTL receives your request",
    },
  },
  {
    id: "import-code",
    short: {
      es: "Verificamos el import code",
      en: "We check the import code",
    },
    note: {
      es: "Sin import code, la importación a México no es viable. Con él, el proceso continúa con seguridad.",
      en: "Without an import code, import into Mexico is not viable. With one, the process continues safely.",
    },
  },
  {
    id: "price-response",
    short: {
      es: "HTL responde con tu precio",
      en: "HTL replies with your price",
    },
    hint: {
      es: "Si el producto cuenta con import code",
      en: "If the product has an import code",
    },
  },
  {
    id: "accept",
    short: {
      es: "Aceptas la solicitud de compra",
      en: "You accept the purchase request",
    },
  },
  {
    id: "confirm",
    short: {
      es: "HTL confirma tu aceptación",
      en: "HTL confirms your acceptance",
    },
  },
  {
    id: "official-quote",
    short: {
      es: "HTL prepara la cotización oficial",
      en: "HTL prepares the official quote",
    },
  },
  {
    id: "share-quote",
    short: {
      es: "Recibes la cotización oficial",
      en: "You receive the official quote",
    },
  },
  {
    id: "payment",
    short: {
      es: "Pagas y compartes el comprobante",
      en: "You pay and share the proof",
    },
  },
  {
    id: "authorize",
    short: {
      es: "HTL autoriza con TME y genera tu guía",
      en: "HTL authorizes with TME and creates tracking",
    },
  },
  {
    id: "delivery",
    short: {
      es: "Recibes tu guía y esperas la llegada",
      en: "You get tracking and await delivery",
    },
  },
] as const;
