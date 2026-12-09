/**
 * Clientes del carrusel en `/soluciones/paletizadores`.
 * Assets normalizados en `.../Customers_that_use_our_service/carousel`.
 */

export const PALLETIZER_CUSTOMERS_BASE =
  "/Resources_Videos_and_Images/Customers_that_use_our_service/carousel" as const;

export type PalletizerCustomer = {
  name: string;
  file: string;
};

export const palletizerCustomers: readonly PalletizerCustomer[] = [
  { name: "Molex", file: "molex.png" },
  { name: "Sanmina", file: "sanmina.png" },
  { name: "Jabil", file: "jabil.png" },
  { name: "Proan", file: "proan.png" },
  { name: "Flex", file: "flex.png" },
  { name: "Aumovio", file: "aumovio.png" },
  { name: "iKohm", file: "ikohm.png" },
];

export const palletizerCustomersCopy = {
  eyebrow: { es: "Clientes", en: "Customers" },
  title: {
    es: "Empresas que confían en HTL",
    en: "Companies that trust HTL",
  },
} as const;
