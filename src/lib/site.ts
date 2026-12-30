export const SISTER = {
  gold: "https://fatlum.gold",
  jewelry: "https://fatlum.jewelry",
  diamonds: "https://fatlum.diamonds",
} as const;

/** Legal entity (GmbH), distinct from site/brand names such as Fatlum Jewelry. */
export const LEGAL_ENTITY = "FATLUM Diamond & Gold GmbH" as const;

export const CONTACT = {
  name: LEGAL_ENTITY,
  owner: "Augusto Soto",
  street: "Maximilianstraße 2",
  city: "80539 München",
  countryDe: "Deutschland",
  countryEn: "Germany",
  phone: "+49 89 20 500 85858",
  phoneHref: "tel:+49892050085858",
  email: "info@fatlum.jewelry",
} as const;
