export type IcidSegments = {
  country: string;
  device: string;
  sourcePage: string;
  location: string;
  product: string;
  language: string;
  subProduct: string;
};

export function icidBase(segments: IcidSegments): string {
  return [
    segments.country,
    segments.device,
    segments.sourcePage,
    segments.location,
    segments.product,
    segments.language,
    segments.subProduct,
  ].join("");
}

export function formatIcidSequence(sequence: number): string {
  return String(sequence).padStart(2, "0");
}

export function assembleIcid(segments: IcidSegments, sequence: number): string {
  return `${icidBase(segments)}${formatIcidSequence(sequence)}`;
}

export function icidPreview(segments: IcidSegments): string {
  const base = icidBase(segments);
  if (!base) return "";
  return `${base}__`;
}
