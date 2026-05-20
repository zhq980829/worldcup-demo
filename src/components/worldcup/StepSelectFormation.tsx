import FormationGrid from "@/components/worldcup/FormationGrid";
import type { Formation } from "@/utils/worldcupData";

export default function StepSelectFormation(props: {
  formations: Formation[];
  value: Formation["id"];
  onChange: (id: Formation["id"]) => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm">
      <div className="text-sm font-semibold text-zinc-900">先选阵型</div>
      <div className="mt-3">
        <FormationGrid formations={props.formations} value={props.value} onChange={props.onChange} />
      </div>
      <div className="mt-4 flex items-center justify-between">
        <button type="button" onClick={props.onPrev} className="rounded-full bg-zinc-100 px-5 py-2.5 text-sm font-semibold text-zinc-700 active:scale-[0.99]">
          上一步
        </button>
        <button
          type="button"
          onClick={props.onNext}
          className="rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm active:scale-[0.99]"
        >
          选球员
        </button>
      </div>
    </div>
  );
}

