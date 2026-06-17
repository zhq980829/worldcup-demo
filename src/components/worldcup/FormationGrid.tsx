import type { Formation } from "@/utils/worldcupData";

function formationDescription(id: Formation["id"]) {
  const map: Record<Formation["id"], string> = {
    "433": "边路冲击更强",
    "442": "攻守更均衡",
    "352": "中场人数优势",
    "4231": "中路渗透更细",
    "343": "前场压迫更直接",
    "4141": "中场覆盖更稳",
    "451": "防守厚度更高",
    "541": "低位防守更强",
  };
  return map[id];
}

export default function FormationGrid(props: {
  formations: Formation[];
  value: Formation["id"] | "";
  onChange: (id: Formation["id"]) => void;
}) {
  return (
    <div className="scrollbar-none grid h-full max-h-full grid-cols-2 gap-2 overflow-y-auto">
      {props.formations.map((f) => {
        const active = props.value === f.id;
        return (
          <button
            key={f.id}
            type="button"
            onClick={() => props.onChange(f.id)}
            className={[
              "relative overflow-hidden rounded-2xl border px-3 py-3 text-left shadow-sm transition active:scale-[0.99]",
              active ? "border-emerald-500 bg-emerald-50 shadow-[0_14px_30px_-24px_rgba(16,185,129,0.9)]" : "border-zinc-200 bg-white",
            ].join(" ")}
          >
            <div className="text-sm font-semibold text-zinc-900">{f.name}</div>
            <div className="mt-1 text-xs font-medium text-zinc-500">{formationDescription(f.id)}</div>
            <div className="mt-2 h-8 rounded-xl bg-zinc-100 p-1.5">
              <div className="grid h-full grid-cols-5 gap-1">
                {Array.from({ length: 11 }).map((_, i) => (
                  <div
                    key={i}
                    className={[
                      "rounded-md",
                      active ? "bg-emerald-500/25" : "bg-zinc-300/60",
                      i % 3 === 0 ? "opacity-80" : "opacity-55",
                    ].join(" ")}
                  />
                ))}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
