import type { VocabOption } from "@/lib/icid/types";

export function FieldSelect({
  id,
  label,
  required,
  value,
  options,
  disabled,
  placeholder,
  showCode = true,
  onChange,
}: {
  id: string;
  label: string;
  required?: boolean;
  value: string;
  options: VocabOption[];
  disabled?: boolean;
  placeholder: string;
  showCode?: boolean;
  onChange: (value: string) => void;
}) {
  const filled = Boolean(value);

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
        {required ? <span className="ml-0.5 text-red-600">*</span> : null}
      </label>
      <select
        id={id}
        name={id}
        value={value}
        disabled={disabled}
        required={required}
        onChange={(event) => onChange(event.target.value)}
        className={[
          "mt-1 block w-full rounded-md border px-3 py-2 text-sm shadow-sm transition-colors",
          disabled
            ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
            : filled
              ? "border-slate-500 bg-white text-slate-900"
              : "border-slate-300 bg-white text-slate-900",
          "focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none",
        ].join(" ")}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.code} value={option.code}>
            {showCode ? `${option.label} (${option.code})` : option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function FieldInput({
  id,
  label,
  required,
  value,
  placeholder,
  pattern,
  title,
  onChange,
}: {
  id: string;
  label: string;
  required?: boolean;
  value: string;
  placeholder: string;
  pattern?: string;
  title?: string;
  onChange: (value: string) => void;
}) {
  const filled = Boolean(value);

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
        {required ? <span className="ml-0.5 text-red-600">*</span> : null}
      </label>
      <input
        id={id}
        name={id}
        value={value}
        required={required}
        placeholder={placeholder}
        pattern={pattern}
        title={title}
        onChange={(event) => onChange(event.target.value)}
        className={[
          "mt-1 block w-full rounded-md border px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-slate-400",
          filled
            ? "border-slate-500 bg-white text-slate-900"
            : "border-slate-300 bg-white text-slate-900",
          "focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none",
        ].join(" ")}
      />
    </div>
  );
}
