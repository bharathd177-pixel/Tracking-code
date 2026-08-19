export const ECID_CHANNEL = "EM";
export const ECID_NETWORK = "OW";

export type EcidSegments = {
  channel: typeof ECID_CHANNEL;
  network: typeof ECID_NETWORK;
  medium: string;
  country: string;
  productName: string;
  promotion: string;
  language: string;
  campaign: string;
};

export function assembleEcid(segments: EcidSegments): string {
  return [
    segments.channel,
    segments.network,
    segments.medium,
    segments.country,
    segments.productName,
    segments.promotion,
    segments.language,
    segments.campaign,
  ].join("");
}
