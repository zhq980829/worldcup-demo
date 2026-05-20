import SelectField from "@/components/worldcup/SelectField";
import type { Country, MatchRound } from "@/utils/worldcupData";

export default function StepSelectMatch(props: {
  countries: Country[];
  matchRounds: MatchRound[];
  home: string;
  away: string;
  roundId: MatchRound["id"];
  onHomeChange: (code: string) => void;
  onAwayChange: (code: string) => void;
  onRoundChange: (id: MatchRound["id"]) => void;
  onNext: () => void;
}) {
  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm">
      <div className="text-sm font-semibold text-zinc-900">选择对战与轮次</div>
      <div className="mt-3 grid grid-cols-1 gap-3">
        <SelectField
          label="主队"
          value={props.home}
          onChange={props.onHomeChange}
          options={props.countries.map((c) => ({ value: c.code, label: `${c.flagEmoji} ${c.name}` }))}
        />
        <SelectField
          label="对手"
          value={props.away}
          onChange={props.onAwayChange}
          options={props.countries.filter((c) => c.code !== props.home).map((c) => ({ value: c.code, label: `${c.flagEmoji} ${c.name}` }))}
        />
        <SelectField
          label="比赛轮次"
          value={props.roundId}
          onChange={(v) => props.onRoundChange(v as MatchRound["id"])}
          options={props.matchRounds.map((r) => ({ value: r.id, label: r.name }))}
        />
      </div>
      <div className="mt-4 flex items-center justify-end">
        <button
          type="button"
          onClick={props.onNext}
          className="rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm active:scale-[0.99]"
        >
          下一步
        </button>
      </div>
    </div>
  );
}

