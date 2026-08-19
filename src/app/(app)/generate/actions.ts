"use server";

import { Prisma } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { isValidWmr, normalizeWmr } from "@/lib/codes/wmr";
import { assembleEcid, ECID_CHANNEL, ECID_NETWORK } from "@/lib/ecid/assemble";
import { assembleIcid, icidBase, type IcidSegments } from "@/lib/icid/assemble";
import {
  assembleLid,
  lidUniquenessKey,
  toPascalCase,
  type LidSegments,
} from "@/lib/lid/assemble";

export type GenerateState = {
  error?: string;
  code?: string;
  type?: string;
  segments?: Record<string, string>;
};

function field(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

export async function generateCode(
  _prev: GenerateState | undefined,
  formData: FormData,
): Promise<GenerateState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "You must be signed in to generate a code." };
  }

  const type = field(formData, "type");
  if (type === "ICID") return generateIcid(session.user.id, formData);
  if (type === "LID") return generateLid(session.user.id, formData);
  if (type === "ECID") return generateEcid(session.user.id, formData);
  return { error: "Unknown code type." };
}

async function generateIcid(userId: string, formData: FormData): Promise<GenerateState> {
  const segments: IcidSegments = {
    country: field(formData, "country"),
    device: field(formData, "device"),
    sourcePage: field(formData, "sourcePage"),
    location: field(formData, "location"),
    product: field(formData, "product"),
    language: field(formData, "language"),
    subProduct: field(formData, "subProduct"),
  };

  if (
    !segments.country ||
    !segments.device ||
    !segments.sourcePage ||
    !segments.location ||
    !segments.product ||
    !segments.subProduct
  ) {
    return { error: "Fill all required ICID fields before generating." };
  }

  const product = await prisma.refProduct.findUnique({
    where: { code: segments.product },
  });
  if (!product) return { error: "Unknown product." };

  const [country, device, sourcePage, location, subProduct] = await Promise.all([
    prisma.refCountry.findUnique({ where: { code: segments.country } }),
    prisma.icidDevice.findUnique({ where: { code: segments.device } }),
    prisma.icidSourcePage.findUnique({ where: { code: segments.sourcePage } }),
    prisma.icidLocation.findUnique({ where: { code: segments.location } }),
    prisma.icidSubproduct.findUnique({
      where: {
        productId_code: { productId: product.id, code: segments.subProduct },
      },
    }),
  ]);

  if (!country || !device || !sourcePage || !location || !subProduct) {
    return { error: "One or more selected values are not in the vocabulary." };
  }

  if (segments.language) {
    const language = await prisma.refLanguage.findUnique({
      where: { code: segments.language },
    });
    if (!language) return { error: "Unknown language." };
  }

  const base = icidBase(segments);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const last = await prisma.generatedCode.findFirst({
      where: { type: "ICID", base },
      orderBy: { sequence: "desc" },
    });
    const sequence = (last?.sequence ?? 0) + 1;
    if (sequence > 99) {
      return { error: "Sequence limit (99) reached for this ICID base." };
    }

    const code = assembleIcid(segments, sequence);
    const stored = { ...segments, sequence: String(sequence).padStart(2, "0") };

    try {
      await prisma.generatedCode.create({
        data: {
          type: "ICID",
          code,
          base,
          sequence,
          segments: stored,
          createdById: userId,
        },
      });
      return { code, type: "ICID", segments: stored };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        continue;
      }
      throw error;
    }
  }

  return { error: "Could not assign a unique sequence. Try again." };
}

async function generateLid(userId: string, formData: FormData): Promise<GenerateState> {
  const siteLabel = field(formData, "product");
  const textRaw = field(formData, "textContent");
  const pageUrl = field(formData, "pageUrl").toUpperCase();
  const wmrNumber = normalizeWmr(field(formData, "wmrNumber"));
  const globalLocal = field(formData, "globalLocal");

  const site = await prisma.lidSite.findUnique({ where: { label: siteLabel } });
  const segments: LidSegments = {
    country: field(formData, "country"),
    language: field(formData, "language"),
    site: site?.code ?? "",
    globalLocal: globalLocal === "L" ? "L" : "G",
    pageProduct: field(formData, "pageProduct"),
    location: field(formData, "lidLocation"),
    type: "TL",
    textContent: toPascalCase(textRaw),
    pageUrl,
  };

  if (
    !segments.country ||
    !segments.language ||
    !site ||
    !segments.pageProduct ||
    !segments.location ||
    !segments.textContent ||
    !segments.pageUrl ||
    !wmrNumber
  ) {
    return { error: "Fill all required LID fields before generating." };
  }

  if (!/^[A-Z0-9]{4}$/.test(segments.pageUrl)) {
    return { error: "Page URL must be exactly 4 letters or numbers." };
  }
  if (!isValidWmr(wmrNumber)) {
    return { error: "WMR/CCR must match W-YYYY-NNN (for example W-2026-183)." };
  }

  const [country, language, pageProduct, location] = await Promise.all([
    prisma.refCountry.findUnique({ where: { code: segments.country } }),
    prisma.refLanguage.findUnique({ where: { code: segments.language } }),
    prisma.lidPageProduct.findUnique({ where: { code: segments.pageProduct } }),
    prisma.lidLocation.findUnique({ where: { code: segments.location } }),
  ]);

  if (!country || !language || !pageProduct || !location) {
    return { error: "One or more selected values are not in the vocabulary." };
  }

  const uniquenessKey = lidUniquenessKey(segments.pageUrl, segments.textContent, wmrNumber);
  const code = assembleLid(segments);
  const stored = { ...segments, wmrNumber };

  try {
    await prisma.generatedCode.create({
      data: {
        type: "LID",
        code,
        segments: stored,
        wmrNumber,
        uniquenessKey,
        createdById: userId,
      },
    });
    return { code, type: "LID", segments: stored };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return {
        error: "An LID with this Page URL, Text Content, and WMR/CCR already exists.",
      };
    }
    throw error;
  }
}

async function generateEcid(userId: string, formData: FormData): Promise<GenerateState> {
  const wmrNumber = normalizeWmr(field(formData, "wmrNumber"));
  const segments = {
    channel: ECID_CHANNEL,
    network: ECID_NETWORK,
    medium: field(formData, "medium"),
    country: field(formData, "country"),
    productName: field(formData, "product"),
    promotion: field(formData, "promotion"),
    language: field(formData, "language"),
    campaign: field(formData, "campaign"),
  } as const;

  if (
    !segments.medium ||
    !segments.country ||
    !segments.productName ||
    !segments.promotion ||
    !segments.language ||
    !segments.campaign ||
    !wmrNumber
  ) {
    return { error: "Fill all required ECID fields before generating." };
  }

  if (!isValidWmr(wmrNumber)) {
    return { error: "WMR must match W-YYYY-NNN (for example W-2026-183)." };
  }

  const [medium, country, product, promotion, language, campaign] = await Promise.all([
    prisma.ecidMedium.findUnique({ where: { code: segments.medium } }),
    prisma.refCountry.findUnique({ where: { code: segments.country } }),
    prisma.ecidProduct.findUnique({ where: { code: segments.productName } }),
    prisma.ecidPromotion.findUnique({ where: { code: segments.promotion } }),
    prisma.refLanguage.findUnique({ where: { code: segments.language } }),
    prisma.ecidCampaign.findUnique({ where: { code: segments.campaign } }),
  ]);

  if (!medium || !country || !product || !promotion || !language || !campaign) {
    return { error: "One or more selected values are not in the vocabulary." };
  }

  const code = assembleEcid(segments);
  const stored = { ...segments, wmrNumber };

  try {
    await prisma.generatedCode.create({
      data: {
        type: "ECID",
        code,
        segments: stored,
        wmrNumber,
        uniquenessKey: wmrNumber,
        createdById: userId,
      },
    });
    return { code, type: "ECID", segments: stored };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "This WMR number is already used by another ECID." };
    }
    throw error;
  }
}
