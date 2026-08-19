import type { VocabOption } from "@/lib/icid/types";

export type CodeType = "ICID" | "LID" | "ECID";

export type GeneratorVocab = {
  countries: VocabOption[];
  languages: VocabOption[];
  products: VocabOption[];
  devices: VocabOption[];
  sourcePages: VocabOption[];
  icidLocations: VocabOption[];
  subproducts: { code: string; label: string; productCode: string }[];
  sites: VocabOption[];
  lidLocations: VocabOption[];
  pageProducts: VocabOption[];
  media: VocabOption[];
  ecidProducts: VocabOption[];
  promotions: VocabOption[];
  campaigns: VocabOption[];
};
