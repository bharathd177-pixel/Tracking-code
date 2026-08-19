import { prisma } from "@/lib/db";
import type { GeneratorVocab } from "./types";

function options(rows: { code: string; label: string }[]) {
  return rows.map(({ code, label }) => ({ code, label }));
}

export async function loadGeneratorVocab(): Promise<GeneratorVocab> {
  const [
    countries,
    languages,
    products,
    devices,
    sourcePages,
    icidLocations,
    subproducts,
    sites,
    lidLocations,
    pageProducts,
    media,
    ecidProducts,
    promotions,
    campaigns,
  ] = await Promise.all([
    prisma.refCountry.findMany({ orderBy: { label: "asc" } }),
    prisma.refLanguage.findMany({ orderBy: { label: "asc" } }),
    prisma.refProduct.findMany({ orderBy: { label: "asc" } }),
    prisma.icidDevice.findMany({ orderBy: { label: "asc" } }),
    prisma.icidSourcePage.findMany({ orderBy: { label: "asc" } }),
    prisma.icidLocation.findMany({ orderBy: { label: "asc" } }),
    prisma.icidSubproduct.findMany({
      include: { product: true },
      orderBy: { label: "asc" },
    }),
    prisma.lidSite.findMany({ orderBy: { label: "asc" } }),
    prisma.lidLocation.findMany({ orderBy: { label: "asc" } }),
    prisma.lidPageProduct.findMany({ orderBy: { label: "asc" } }),
    prisma.ecidMedium.findMany({ orderBy: { label: "asc" } }),
    prisma.ecidProduct.findMany({ orderBy: { label: "asc" } }),
    prisma.ecidPromotion.findMany({ orderBy: { label: "asc" } }),
    prisma.ecidCampaign.findMany({ orderBy: { label: "asc" } }),
  ]);

  return {
    countries: options(countries),
    languages: options(languages),
    products: options(products),
    devices: options(devices),
    sourcePages: options(sourcePages),
    icidLocations: options(icidLocations),
    subproducts: subproducts.map((row) => ({
      code: row.code,
      label: row.label,
      productCode: row.product.code,
    })),
    sites: sites.map((row) => ({
      code: row.label,
      label: `${row.label} (${row.code})`,
    })),
    lidLocations: options(lidLocations),
    pageProducts: options(pageProducts),
    media: options(media),
    ecidProducts: options(ecidProducts),
    promotions: options(promotions),
    campaigns: options(campaigns),
  };
}
