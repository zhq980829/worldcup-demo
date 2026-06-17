import LineupPitch from "@/components/worldcup/LineupPitch";
import type { Formation, Player } from "@/utils/worldcupData";
import { Wand2 } from "lucide-react";

type Lineup = Record<string, string>;

export default function StepLineup(props: {
  formation: Formation;
  players: Player[];
  lineup: Lineup;
  filledCount: number;
  onLineupChange: (next: Lineup) => void;
  onAutoFill: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="min-h-0 flex-1 overflow-hidden">
        <LineupPitch formation={props.formation} players={props.players} lineup={props.lineup} onChange={props.onLineupChange} />
      </div>
      <div className="shrink-0 rounded-3xl border border-zinc-200 bg-white p-3 shadow-lg">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-sm font-semibold text-zinc-900">进入比赛</div>
            <div className="mt-0.5 text-xs font-medium text-zinc-500">全部位置填满后才能开球</div>
          </div>
          <div className="text-xs font-semibold text-zinc-600">
            {props.filledCount}/{props.formation.positions.length}
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <button type="button" onClick={props.onPrev} className="rounded-full bg-zinc-100 px-5 py-2.5 text-sm font-semibold text-zinc-700 active:scale-[0.99]">
            上一步
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={props.onAutoFill}
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-emerald-700 shadow-sm ring-1 ring-emerald-200 active:scale-[0.99]"
            >
              <Wand2 className="h-4 w-4" />
              一键加载阵容
            </button>
            <button
              type="button"
              onClick={props.onNext}
              disabled={props.filledCount !== props.formation.positions.length}
              className={[
                "rounded-full px-5 py-2.5 text-sm font-semibold shadow-sm transition active:scale-[0.99]",
                props.filledCount === props.formation.positions.length ? "bg-emerald-600 text-white" : "bg-zinc-200 text-zinc-500",
              ].join(" ")}
            >
              进入比赛
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
