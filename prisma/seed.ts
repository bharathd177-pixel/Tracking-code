import { hash } from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const COUNTRIES = [
  { code: "AE", label: "UAE" },
  { code: "SG", label: "Singapore" },
  { code: "IPB", label: "IPB" },
  { code: "TH", label: "Thailand" },
  { code: "MY", label: "Malaysia" },
  { code: "ID", label: "Indonesia" },
  { code: "VN", label: "Vietnam" },
  { code: "PH", label: "Philippines" },
  { code: "HK", label: "Hong Kong" },
  { code: "UK", label: "United Kingdom" },
  { code: "BH", label: "Bahrain" },
];

const LANGUAGES = [
  { code: "EN", label: "English" },
  { code: "AR", label: "Arabic" },
  { code: "CN", label: "Chinese" },
  { code: "JN", label: "Japanese" },
  { code: "TH", label: "Thai" },
  { code: "BH", label: "Bahasa" },
  { code: "VN", label: "Vietnamese" },
  { code: "ZH", label: "Chinese-HK" },
];

const PRODUCTS = [
  { code: "CB", label: "Citi Blue" },
  { code: "CG", label: "Citi Gold" },
  { code: "CP", label: "Citigold Private Client" },
];

const ICID_DEVICES = [
  { code: "WM", label: "Desktop" },
  { code: "M", label: "Mobile" },
];

const ICID_SOURCE_PAGES = [{ code: "HP", label: "Home Page" }];

const ICID_LOCATIONS = [
  { code: "HE", label: "Header" },
  { code: "FR", label: "Footer" },
  { code: "MM", label: "Mega Menu" },
  { code: "LN", label: "Left Nav" },
  { code: "RN", label: "Right Nav" },
  { code: "TN", label: "Top Nav" },
  { code: "TB", label: "Top Banner" },
  { code: "FB", label: "Flyout Banner" },
  { code: "CA", label: "Content Area" },
  { code: "HB", label: "Hero Banner" },
  { code: "SB", label: "Slide Banner" },
  { code: "LM", label: "Left Menu" },
  { code: "CB", label: "Content Area Banner" },
  { code: "RM", label: "Right Menu" },
  { code: "SF", label: "Sticky Nav Footer" },
  { code: "SI", label: "Social Items" },
  { code: "BB", label: "Bottom Banner" },
];

const ICID_SUBPRODUCTS: Record<string, { code: string; label: string }[]> = {
  CB: [
    { code: "B", label: "Banking" },
    { code: "CC", label: "Credit Cards" },
    { code: "IN", label: "Insurance" },
    { code: "WM", label: "Wealth Mgmt" },
    { code: "OS", label: "Online Services" },
    { code: "CP", label: "Corporate" },
    { code: "LM", label: "Life & Money" },
  ],
  CG: [
    { code: "AY", label: "Advisory" },
    { code: "IN", label: "Insights" },
    { code: "WS", label: "Wealth Solutions" },
    { code: "YT", label: "Your Team" },
    { code: "PO", label: "Privileges & Offers" },
    { code: "RF", label: "Refer a Friend" },
  ],
  CP: [
    { code: "YT", label: "Your Team" },
    { code: "AI", label: "Advisory & Insights" },
    { code: "WS", label: "Wealth Solutions" },
    { code: "PS", label: "Privileges & Services" },
  ],
};

const LID_SITES = [
  { code: "CB", label: "Citi Blue" },
  { code: "CG", label: "Citi Gold" },
  { code: "CP", label: "CPC" },
  { code: "CB", label: "Citi Business" },
  { code: "CM", label: "Citi Mobile" },
];

const LID_LOCATIONS = [
  { code: "HE", label: "Header" },
  { code: "FO", label: "Footer" },
  { code: "MM", label: "Mega Menu" },
  { code: "MP", label: "MP" },
  { code: "LN", label: "Left Nav" },
  { code: "RN", label: "Right Nav" },
  { code: "TN", label: "Top Nav" },
  { code: "TB", label: "Top Banner" },
  { code: "CA", label: "Content Area" },
  { code: "HB", label: "Hero Banner" },
  { code: "SB", label: "Slide Banner" },
  { code: "LM", label: "Left Menu" },
  { code: "LP", label: "LP" },
  { code: "CB", label: "Content Area Banner" },
  { code: "RP", label: "RP" },
  { code: "RM", label: "Right Menu" },
  { code: "SF", label: "Sticky Nav Footer" },
  { code: "SI", label: "Social Items" },
  { code: "BB", label: "Bottom Banner" },
];

const LID_PAGE_PRODUCTS = [
  { code: "HOM", label: "Home (stub)" },
  { code: "CRD", label: "Cards (stub)" },
  { code: "ACC", label: "Accounts (stub)" },
];

const ECID_MEDIA = [{ code: "N", label: "N (stub)" }];
const ECID_PRODUCTS = [{ code: "REV", label: "Revolver (stub)" }];
const ECID_PROMOTIONS = [{ code: "E", label: "E (stub)" }];
const ECID_CAMPAIGNS = [{ code: "CO", label: "CO (stub)" }];

async function upsertByCode<T extends { code: string; label: string }>(
  items: T[],
  upsert: (item: T) => Promise<unknown>,
) {
  for (const item of items) {
    await upsert(item);
  }
}

async function seedAdmin() {
  const email = "admin@cms.local";
  const passwordHash = await hash("ChangeMe123!", 12);

  await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      passwordHash,
      name: "Admin User",
      role: "admin",
    },
  });
}

async function seedSharedRefs() {
  await upsertByCode(COUNTRIES, (item) =>
    prisma.refCountry.upsert({
      where: { code: item.code },
      update: { label: item.label },
      create: item,
    }),
  );

  await upsertByCode(LANGUAGES, (item) =>
    prisma.refLanguage.upsert({
      where: { code: item.code },
      update: { label: item.label },
      create: item,
    }),
  );

  await upsertByCode(PRODUCTS, (item) =>
    prisma.refProduct.upsert({
      where: { code: item.code },
      update: { label: item.label },
      create: item,
    }),
  );
}

async function seedIcidVocab() {
  await upsertByCode(ICID_DEVICES, (item) =>
    prisma.icidDevice.upsert({
      where: { code: item.code },
      update: { label: item.label },
      create: item,
    }),
  );

  await upsertByCode(ICID_SOURCE_PAGES, (item) =>
    prisma.icidSourcePage.upsert({
      where: { code: item.code },
      update: { label: item.label },
      create: item,
    }),
  );

  await upsertByCode(ICID_LOCATIONS, (item) =>
    prisma.icidLocation.upsert({
      where: { code: item.code },
      update: { label: item.label },
      create: item,
    }),
  );

  const products = await prisma.refProduct.findMany();
  const productByCode = new Map(products.map((product) => [product.code, product]));

  for (const [productCode, subproducts] of Object.entries(ICID_SUBPRODUCTS)) {
    const product = productByCode.get(productCode);
    if (!product) {
      throw new Error(`Missing product ${productCode} while seeding ICID sub-products`);
    }

    for (const sub of subproducts) {
      await prisma.icidSubproduct.upsert({
        where: {
          productId_code: { productId: product.id, code: sub.code },
        },
        update: { label: sub.label },
        create: {
          code: sub.code,
          label: sub.label,
          productId: product.id,
        },
      });
    }
  }
}

async function seedLidVocab() {
  for (const item of LID_SITES) {
    await prisma.lidSite.upsert({
      where: { label: item.label },
      update: { code: item.code },
      create: item,
    });
  }

  await upsertByCode(LID_LOCATIONS, (item) =>
    prisma.lidLocation.upsert({
      where: { code: item.code },
      update: { label: item.label },
      create: item,
    }),
  );

  await upsertByCode(LID_PAGE_PRODUCTS, (item) =>
    prisma.lidPageProduct.upsert({
      where: { code: item.code },
      update: { label: item.label },
      create: item,
    }),
  );
}

async function seedEcidVocab() {
  await upsertByCode(ECID_MEDIA, (item) =>
    prisma.ecidMedium.upsert({
      where: { code: item.code },
      update: { label: item.label },
      create: item,
    }),
  );
  await upsertByCode(ECID_PRODUCTS, (item) =>
    prisma.ecidProduct.upsert({
      where: { code: item.code },
      update: { label: item.label },
      create: item,
    }),
  );
  await upsertByCode(ECID_PROMOTIONS, (item) =>
    prisma.ecidPromotion.upsert({
      where: { code: item.code },
      update: { label: item.label },
      create: item,
    }),
  );
  await upsertByCode(ECID_CAMPAIGNS, (item) =>
    prisma.ecidCampaign.upsert({
      where: { code: item.code },
      update: { label: item.label },
      create: item,
    }),
  );
}

async function main() {
  await seedAdmin();
  await seedSharedRefs();
  await seedIcidVocab();
  await seedLidVocab();
  await seedEcidVocab();
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
