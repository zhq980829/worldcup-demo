type Option = { value: string; label: string; disabled?: boolean };

export default function SelectField(props: {
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <div className="mb-1.5 text-xs font-semibold text-zinc-600">{props.label}</div>
      <div className="relative">
        <select
          className="h-11 w-full appearance-none rounded-xl border border-zinc-200 bg-white px-3 pr-10 text-sm font-semibold text-zinc-900 shadow-sm outline-none transition focus:border-zinc-300"
          value={props.value}
          onChange={(e) => props.onChange(e.target.value)}
        >
          {props.options.map((opt) => (
            <option key={opt.value} value={opt.value} disabled={opt.disabled}>
              {opt.label}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-zinc-400">
          <span className="text-sm">▾</span>
        </div>
      </div>
    </label>
  );
}

