import { CodeGenerator } from "@/components/code-generator";
import { loadGeneratorVocab } from "@/lib/generator/vocab";

export default async function HomePage() {
  const vocab = await loadGeneratorVocab();

  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          Campaign Tracking Code Generator
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Generate a unique ICID, LID, or ECID. Sequence and uniqueness are assigned on save.
        </p>
      </div>
      <CodeGenerator vocab={vocab} />
    </section>
  );
}
