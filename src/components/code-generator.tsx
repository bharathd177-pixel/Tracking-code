"use client";

import { useActionState, useMemo, useState } from "react";
import { generateCode, type GenerateState } from "@/app/(app)/generate/actions";
import { FieldInput, FieldSelect } from "@/components/field-select";
import { assembleEcid, ECID_CHANNEL, ECID_NETWORK } from "@/lib/ecid/assemble";
import type { CodeType, GeneratorVocab } from "@/lib/generator/types";
import { icidPreview } from "@/lib/icid/assemble";
import { assembleLid, toPascalCase } from "@/lib/lid/assemble";

const TYPES: CodeType[] = ["ICID", "LID", "ECID"];

export function CodeGenerator({ vocab }: { vocab: GeneratorVocab }) {
  const [type, setType] = useState<CodeType>("ICID");
  const [country, setCountry] = useState("");
  const [language, setLanguage] = useState("");
  const [product, setProduct] = useState("");
  const [device, setDevice] = useState("");
  const [sourcePage, setSourcePage] = useState("");
  const [location, setLocation] = useState("");
  const [subProduct, setSubProduct] = useState("");
  const [globalLocal, setGlobalLocal] = useState("G");
  const [pageProduct, setPageProduct] = useState("");
  const [lidLocation, setLidLocation] = useState("");
  const [textContent, setTextContent] = useState("");
  const [pageUrl, setPageUrl] = useState("");
  const [wmrNumber, setWmrNumber] = useState("");
  const [medium, setMedium] = useState("");
  const [promotion, setPromotion] = useState("");
  const [campaign, setCampaign] = useState("");
  const [copied, setCopied] = useState(false);

  const [result, formAction, pending] = useActionState(
    generateCode,
    undefined as GenerateState | undefined,
  );

  const subproductOptions = useMemo(
    () => vocab.subproducts.filter((item) => item.productCode === product),
    [product, vocab.subproducts],
  );

  const productOptions =
    type === "LID" ? vocab.sites : type === "ECID" ? vocab.ecidProducts : vocab.products;

  const pascalText = toPascalCase(textContent);
  const siteCode = vocab.sites.find((item) => item.code === product)?.label.match(/\(([^)]+)\)$/)?.[1] ?? "";

  const livePreview = (() => {
    if (result?.code && result.type === type) return result.code;
    if (type === "ICID") {
      return icidPreview({
        country,
        device,
        sourcePage,
        location,
        product,
        language,
        subProduct,
      });
    }
    if (type === "LID") {
      if (!country || !language || !siteCode || !pageProduct || !lidLocation || !pascalText || !pageUrl) {
        return "";
      }
      return assembleLid({
        country,
        language,
        site: siteCode,
        globalLocal: globalLocal === "L" ? "L" : "G",
        pageProduct,
        location: lidLocation,
        type: "TL",
        textContent: pascalText,
        pageUrl: pageUrl.toUpperCase(),
      });
    }
    if (!medium || !country || !product || !promotion || !language || !campaign) return "";
    return assembleEcid({
      channel: ECID_CHANNEL,
      network: ECID_NETWORK,
      medium,
      country,
      productName: product,
      promotion,
      language,
      campaign,
    });
  })();

  const canGenerate = (() => {
    if (pending) return false;
    if (type === "ICID") {
      return Boolean(country && device && sourcePage && location && product && subProduct);
    }
    if (type === "LID") {
      return Boolean(
        country && language && product && pageProduct && lidLocation && pascalText && pageUrl && wmrNumber,
      );
    }
    return Boolean(medium && country && product && promotion && language && campaign && wmrNumber);
  })();

  const breakdown =
    type === "ICID"
      ? [
          { label: "Country", value: country },
          { label: "Device", value: device },
          { label: "Source page", value: sourcePage },
          { label: "Location", value: location },
          { label: "Product", value: product },
          { label: "Language", value: language || "—" },
          { label: "Sub-product", value: subProduct },
          { label: "Sequence", value: result?.type === "ICID" ? (result.segments?.sequence ?? "__") : "__" },
        ]
      : type === "LID"
        ? [
            { label: "Country", value: country },
            { label: "Language", value: language },
            { label: "Product / Site", value: siteCode },
            { label: "Global/Local", value: globalLocal },
            { label: "Page product", value: pageProduct },
            { label: "Location", value: lidLocation },
            { label: "Type", value: "TL" },
            { label: "Text content", value: pascalText },
            { label: "Page URL", value: pageUrl.toUpperCase() },
            { label: "WMR/CCR", value: wmrNumber },
          ]
        : [
            { label: "Channel", value: ECID_CHANNEL },
            { label: "Network", value: ECID_NETWORK },
            { label: "Medium", value: medium },
            { label: "Country", value: country },
            { label: "Product", value: product },
            { label: "Promotion", value: promotion },
            { label: "Language", value: language },
            { label: "Campaign", value: campaign },
            { label: "WMR", value: wmrNumber },
          ];

  function switchType(next: CodeType) {
    setType(next);
    setProduct("");
    setSubProduct("");
    setCopied(false);
  }

  async function copyCode() {
    if (!result?.code) return;
    await navigator.clipboard.writeText(result.code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <form action={formAction} className="space-y-5 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <input type="hidden" name="type" value={type} />

        <div className="flex flex-wrap gap-2">
          {TYPES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => switchType(item)}
              className={
                type === item
                  ? "rounded-md bg-accent px-3 py-1.5 text-sm font-semibold text-white"
                  : "rounded-md border border-slate-200 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
              }
            >
              {item}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <FieldSelect
            id="country"
            label="Country"
            required
            value={country}
            options={vocab.countries}
            placeholder="Select country"
            onChange={setCountry}
          />
          <FieldSelect
            id="language"
            label="Language"
            required={type !== "ICID"}
            value={language}
            options={vocab.languages}
            placeholder={type === "ICID" ? "Optional" : "Select language"}
            onChange={setLanguage}
          />
          <FieldSelect
            id="product"
            label="Product"
            required
            value={product}
            options={productOptions}
            showCode={type !== "LID"}
            placeholder="Select product"
            onChange={(value) => {
              setProduct(value);
              setSubProduct("");
            }}
          />
        </div>

        {type === "ICID" ? (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <FieldSelect
                id="device"
                label="Device"
                required
                value={device}
                options={vocab.devices}
                placeholder="Select device"
                onChange={setDevice}
              />
              <FieldSelect
                id="sourcePage"
                label="Source page"
                required
                value={sourcePage}
                options={vocab.sourcePages}
                placeholder="Select source page"
                onChange={setSourcePage}
              />
              <FieldSelect
                id="location"
                label="Location"
                required
                value={location}
                options={vocab.icidLocations}
                placeholder="Select location"
                onChange={setLocation}
              />
            </div>
            <FieldSelect
              id="subProduct"
              label="Sub-product"
              required
              value={subProduct}
              options={subproductOptions}
              disabled={!product}
              placeholder={product ? "Select sub-product" : "Select a product first"}
              onChange={setSubProduct}
            />
          </>
        ) : null}

        {type === "LID" ? (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <FieldSelect
                id="globalLocal"
                label="Global / Local"
                required
                value={globalLocal}
                options={[
                  { code: "G", label: "Global" },
                  { code: "L", label: "Local" },
                ]}
                placeholder="Select"
                onChange={setGlobalLocal}
              />
              <FieldSelect
                id="pageProduct"
                label="Page product"
                required
                value={pageProduct}
                options={vocab.pageProducts}
                placeholder="Select page product"
                onChange={setPageProduct}
              />
              <FieldSelect
                id="lidLocation"
                label="Location"
                required
                value={lidLocation}
                options={vocab.lidLocations}
                placeholder="Select location"
                onChange={setLidLocation}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <FieldInput
                id="textContent"
                label="Text content"
                required
                value={textContent}
                placeholder="Home page banner"
                onChange={setTextContent}
              />
              <FieldInput
                id="pageUrl"
                label="Page URL"
                required
                value={pageUrl}
                placeholder="ABCD"
                pattern="[A-Za-z0-9]{4}"
                title="Exactly 4 letters or numbers"
                onChange={setPageUrl}
              />
              <FieldInput
                id="wmrNumber"
                label="WMR / CCR"
                required
                value={wmrNumber}
                placeholder="W-2026-183"
                pattern="W-\d{4}-\d{3}"
                title="W-YYYY-NNN"
                onChange={setWmrNumber}
              />
            </div>
            <p className="text-xs text-slate-500">Type is fixed as TL. Text content is stored as PascalCase.</p>
          </>
        ) : null}

        {type === "ECID" ? (
          <div className="grid gap-4 sm:grid-cols-3">
            <FieldSelect
              id="medium"
              label="Medium"
              required
              value={medium}
              options={vocab.media}
              placeholder="Select medium"
              onChange={setMedium}
            />
            <FieldSelect
              id="promotion"
              label="Promotion"
              required
              value={promotion}
              options={vocab.promotions}
              placeholder="Select promotion"
              onChange={setPromotion}
            />
            <FieldSelect
              id="campaign"
              label="Campaign"
              required
              value={campaign}
              options={vocab.campaigns}
              placeholder="Select campaign"
              onChange={setCampaign}
            />
            <FieldInput
              id="wmrNumber"
              label="WMR number"
              required
              value={wmrNumber}
              placeholder="W-2026-183"
              pattern="W-\d{4}-\d{3}"
              title="W-YYYY-NNN"
              onChange={setWmrNumber}
            />
          </div>
        ) : null}

        {result?.error ? (
          <p className="text-sm text-red-600" role="alert">
            {result.error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={!canGenerate}
          className="rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-accent-hover focus:ring-2 focus:ring-accent/40 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {pending ? "Generating…" : "Generate"}
        </button>
      </form>

      <aside className="h-fit rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-900">Live preview</h2>
        <p className="mt-3 break-all font-mono text-lg text-slate-900">
          {livePreview || "Fill the form to preview"}
        </p>
        <dl className="mt-4 space-y-1 text-sm">
          {breakdown.map((row) => (
            <div key={row.label} className="flex justify-between gap-3">
              <dt className="text-slate-500">{row.label}</dt>
              <dd className="font-mono text-slate-900">{row.value || "—"}</dd>
            </div>
          ))}
        </dl>
        <button
          type="button"
          disabled={!result?.code}
          onClick={copyCode}
          className="mt-4 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:ring-2 focus:ring-accent/30 focus:outline-none disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </aside>
    </div>
  );
}
