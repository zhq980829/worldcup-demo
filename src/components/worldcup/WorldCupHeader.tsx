import { ChevronLeft, Trophy } from "lucide-react";
import { useNavigate } from "react-router-dom";

export type Step = 1 | 2 | 3;

function StepPill(props: { idx: Step; current: Step; label: string; disabled?: boolean; onClick: (step: Step) => void }) {
  const active = props.idx === props.current;
  const done = props.idx < props.current;
  return (
    <button
      type="button"
      onClick={() => props.onClick(props.idx)}
      disabled={props.disabled}
      className={[
        "inline-flex items-center gap-2 rounded-full py-1.5 text-xs font-semibold ring-1 transition active:scale-[0.99] disabled:opacity-45",
        active
          ? "bg-emerald-600 text-white ring-emerald-600"
          : done
            ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
            : "bg-white text-zinc-500 ring-zinc-200",
        active ? "px-3" : "px-2",
      ].join(" ")}
    >
      <span
        className={[
          "grid h-5 w-5 place-items-center rounded-full text-[11px] font-black",
          active ? "bg-white/20 text-white" : done ? "bg-emerald-600 text-white" : "bg-zinc-100 text-zinc-500",
        ].join(" ")}
      >
        {props.idx}
      </span>
      {active ? props.label : null}
    </button>
  );
}

export default function WorldCupHeader(props: { step: Step; canOpenMatch: boolean; onStepClick: (step: Step) => void }) {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/92 px-4 py-4 backdrop-blur">
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => navigate("/")} className="inline-flex items-center gap-2 rounded-full px-2 py-2 text-zinc-700 active:bg-zinc-100">
          <ChevronLeft className="h-5 w-5" />
          <span className="text-sm font-semibold">返回</span>
        </button>
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200">
          <Trophy className="h-4 w-4" />
          世界杯对战模拟
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <StepPill idx={1} current={props.step} label="选择比赛" onClick={props.onStepClick} />
        <StepPill idx={2} current={props.step} label="选择球员" onClick={props.onStepClick} />
        <StepPill idx={3} current={props.step} label="比赛输出" disabled={!props.canOpenMatch} onClick={props.onStepClick} />
      </div>
    </header>
  );
}
