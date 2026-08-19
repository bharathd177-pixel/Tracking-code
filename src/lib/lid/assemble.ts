export type LidSegments = {
  country: string;
  language: string;
  site: string;
  globalLocal: "G" | "L";
  pageProduct: string;
  location: string;
  type: "TL";
  textContent: string;
  pageUrl: string;
};

export function toPascalCase(value: string): string {
  return value
    .trim()
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join("");
}

export function assembleLid(segments: LidSegments): string {
  return [
    segments.country,
    segments.language,
    segments.site,
    segments.globalLocal,
    segments.pageProduct,
    segments.location,
    segments.type,
    segments.textContent,
    segments.pageUrl,
  ].join("");
}

export function lidUniquenessKey(pageUrl: string, textContent: string, wmr: string): string {
  return `${pageUrl}|${textContent}|${wmr}`;
}
