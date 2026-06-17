import FormationGrid from "@/components/worldcup/FormationGrid";
import SelectField from "@/components/worldcup/SelectField";
import { describeTactics } from "@/utils/worldcupData";
import type { Country, Formation, MatchRound, TacticSettings } from "@/utils/worldcupData";
import { ChevronDown, Users } from "lucide-react";
import { useState } from "react";

function TacticSlider(props: {
  label: string;
  left: string;
  right: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="rounded-2xl bg-zinc-50 px-3 py-2 ring-1 ring-zinc-100">
      <div className="flex items-center justify-between text-[11px] font-black text-zinc-500">
        <span>{props.left}</span>
        <span className="text-zinc-900">{props.label}</span>
        <span>{props.right}</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={props.value}
        onChange={(event) => props.onChange(Number(event.target.value))}
        className="mt-1 h-2 w-full accent-emerald-600"
      />
    </div>
  );
}

export default function StepSetup(props: {
  countries: Country[];
  formations: Formation[];
  matchRounds: MatchRound[];
  home: string;
  away: string;
  roundId: MatchRound["id"];
  formationId: Formation["id"];
  tactics: TacticSettings;
  onHomeChange: (code: string) => void;
  onAwayChange: (code: string) => void;
  onRoundChange: (id: MatchRound["id"]) => void;
  onFormationPick: (id: Formation["id"]) => void;
  onTacticsChange: (tactics: TacticSettings) => void;
  onSelectPlayers: () => void;
}) {
  const [tacticsOpen, setTacticsOpen] = useState(false);
  const tacticProfile = describeTactics(props.tactics);

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="shrink-0 rounded-3xl border border-zinc-200 bg-white p-3 shadow-sm">
        <div className="text-sm font-semibold text-zinc-900">选择对战与轮次</div>
        <div className="mt-2 grid grid-cols-3 gap-2">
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

        <div className="mt-2 rounded-3xl border border-zinc-200 bg-white p-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-zinc-900">战术变量</div>
              <div className="mt-0.5 text-[11px] font-semibold text-zinc-500">{tacticProfile.name}</div>
            </div>
            <div className="flex flex-wrap justify-end gap-1">
              {tacticProfile.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-black text-emerald-700 ring-1 ring-emerald-100">
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-2 grid gap-1.5">
            <TacticSlider
              label="进攻倾向"
              left="防守"
              right="进攻"
              value={props.tactics.attack}
              onChange={(attack) => props.onTacticsChange({ ...props.tactics, attack })}
            />
            <button
              type="button"
              onClick={() => setTacticsOpen((open) => !open)}
              className="flex h-8 items-center justify-between rounded-2xl bg-white px-3 text-[11px] font-black text-zinc-600 ring-1 ring-zinc-200 active:scale-[0.99]"
            >
              <span>{tacticsOpen ? "收起战术变量" : "展开控球/站位变量"}</span>
              <ChevronDown className={["h-4 w-4 transition", tacticsOpen ? "rotate-180" : ""].join(" ")} />
            </button>
            {tacticsOpen ? (
              <div className="scrollbar-none grid max-h-[116px] gap-1.5 overflow-y-auto">
                <TacticSlider
                  label="推进方式"
                  left="反击"
                  right="控球"
                  value={props.tactics.possession}
                  onChange={(possession) => props.onTacticsChange({ ...props.tactics, possession })}
                />
                <TacticSlider
                  label="站位高度"
                  left="低位"
                  right="高位"
                  value={props.tactics.press}
                  onChange={(press) => props.onTacticsChange({ ...props.tactics, press })}
                />
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col rounded-3xl border border-zinc-200 bg-white p-3 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-sm font-semibold text-zinc-900">选择阵型</div>
            <div className="mt-0.5 text-xs font-medium text-zinc-500">下滑查看更多阵型，选好后点击底部按钮</div>
          </div>
          <div className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700 ring-1 ring-emerald-100">
            {props.formations.find((f) => f.id === props.formationId)?.name}
          </div>
        </div>
        <div className="mt-2 h-[184px] min-h-0">
          <FormationGrid formations={props.formations} value={props.formationId} onChange={props.onFormationPick} />
        </div>
      </div>

      <div className="shrink-0 rounded-3xl border border-zinc-200 bg-white/95 p-3 shadow-lg backdrop-blur">
        <button
          type="button"
          onClick={props.onSelectPlayers}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 text-sm font-semibold text-white shadow-sm active:scale-[0.99]"
        >
          <Users className="h-4 w-4" />
          选择球员
        </button>
      </div>
    </div>
  );
}
