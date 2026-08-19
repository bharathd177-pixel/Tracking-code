export type VocabOption = {
  code: string;
  label: string;
};

export type SubproductOption = VocabOption & {
  productCode: string;
};

export type IcidVocab = {
  countries: VocabOption[];
  languages: VocabOption[];
  products: VocabOption[];
  devices: VocabOption[];
  sourcePages: VocabOption[];
  locations: VocabOption[];
  subproducts: SubproductOption[];
};
