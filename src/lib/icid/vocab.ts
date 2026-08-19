import { prisma } from "@/lib/db";
import type { IcidVocab } from "./types";

export async function loadIcidVocab(): Promise<IcidVocab> {
  const [countries, languages, products, devices, sourcePages, locations, subproducts] =
    await Promise.all([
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
    ]);

  return {
    countries: countries.map(({ code, label }) => ({ code, label })),
    languages: languages.map(({ code, label }) => ({ code, label })),
    products: products.map(({ code, label }) => ({ code, label })),
    devices: devices.map(({ code, label }) => ({ code, label })),
    sourcePages: sourcePages.map(({ code, label }) => ({ code, label })),
    locations: locations.map(({ code, label }) => ({ code, label })),
    subproducts: subproducts.map((row) => ({
      code: row.code,
      label: row.label,
      productCode: row.product.code,
    })),
  };
}
