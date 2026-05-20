import LineupPitch from "@/components/worldcup/LineupPitch";
import type { Formation, Player } from "@/utils/worldcupData";

type Lineup = Record<string, string>;

export default function StepLineup(props: {
  formation: Formation;
  players: Player[];
  lineup: Lineup;
  filledCount: number;
  onLineupChange: (next: Lineup) => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <div className="space-y-4">
      <LineupPitch formation={props.formation} players={props.players} lineup={props.lineup} onChange={props.onLineupChange} />
      <div className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-sm font-semibold text-zinc-900">进入比赛</div>
            <div className="mt-1 text-xs font-medium text-zinc-500">全部位置填满后才能开球</div>
          </div>
          <div className="text-xs font-semibold text-zinc-600">
            {props.filledCount}/{props.formation.positions.length}
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <button type="button" onClick={props.onPrev} className="rounded-full bg-zinc-100 px-5 py-2.5 text-sm font-semibold text-zinc-700 active:scale-[0.99]">
            上一步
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
  );
}

