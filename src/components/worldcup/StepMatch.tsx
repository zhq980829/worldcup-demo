import type { ReactNode } from "react";
import { Download, Play, RefreshCcw } from "lucide-react";
import type { MatchRound } from "@/utils/worldcupData";
import type { MatchEvent, MatchStats } from "@/utils/matchSim";

function Bubble(props: { role: "user" | "ai" | "system"; children: ReactNode }) {
  if (props.role === "system") {
    return (
      <div className="mx-auto w-fit max-w-[92%] rounded-full bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-700">
        {props.children}
      </div>
    );
  }
  const isUser = props.role === "user";
  return (
    <div className={["flex", isUser ? "justify-end" : "justify-start"].join(" ")}>
      <div
        className={[
          "max-w-[92%] rounded-2xl px-4 py-3 text-sm font-semibold leading-6 shadow-sm",
          isUser ? "bg-emerald-600 text-white" : "bg-white text-zinc-900 ring-1 ring-zinc-200",
        ].join(" ")}
      >
        {props.children}
      </div>
    </div>
  );
}

function StatRow(props: { label: string; home: string | number; away: string | number }) {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-xl bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-800">
      <div className="text-left text-zinc-900">{props.home}</div>
      <div className="text-center text-[11px] font-black tracking-wide text-zinc-500">{props.label}</div>
      <div className="text-right text-zinc-900">{props.away}</div>
    </div>
  );
}

export default function StepMatch(props: {
  homeLabel: string;
  awayLabel: string;
  round: MatchRound;
  canStart: boolean;
  isPlaying: boolean;
  events: MatchEvent[];
  posterUrl: string;
  stats: MatchStats | null;
  result: { homeScore: number; awayScore: number; mvpName: string } | null;
  onStart: () => void;
  onReset: () => void;
  onBackEdit: () => void;
  downloadName: string;
}) {
  const hasResult = Boolean(props.result);
  return (
    <div className="flex max-h-[70dvh] flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm">
      <div className="flex-1 space-y-3 overflow-auto p-4">
        <Bubble role="system">
          {props.round.name}｜{props.homeLabel} vs {props.awayLabel}
        </Bubble>

        {props.events.length ? (
          <div className="space-y-2">
            {props.events.map((e, idx) => (
              <Bubble key={`${e.minute}-${idx}`} role="ai">
                <div className="text-[11px] font-black tracking-wide text-zinc-500">
                  {e.minute}' · {e.homeScore}-{e.awayScore}
                </div>
                <div className="mt-1">{e.text}</div>
              </Bubble>
            ))}
          </div>
        ) : null}

        {props.posterUrl ? (
          <Bubble role="ai">
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50">
              <img src={props.posterUrl} alt="match poster" className="w-full" />
            </div>
            <div className="mt-3 flex justify-end">
              <a
                href={props.posterUrl}
                download={props.downloadName}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white active:scale-[0.99]"
              >
                <Download className="h-4 w-4" />
                下载图片
              </a>
            </div>
          </Bubble>
        ) : null}

        {props.posterUrl && hasResult && props.stats ? (
          <Bubble role="ai">
            <div className="text-sm font-semibold text-zinc-900">比赛数据</div>
            <div className="mt-3 space-y-2">
              <StatRow label="比分" home={props.result?.homeScore ?? 0} away={props.result?.awayScore ?? 0} />
              <StatRow label="射门(射正)" home={`${props.stats.home.shots}(${props.stats.home.shotsOnTarget})`} away={`${props.stats.away.shots}(${props.stats.away.shotsOnTarget})`} />
              <StatRow label="犯规" home={props.stats.home.fouls} away={props.stats.away.fouls} />
              <StatRow label="黄牌" home={props.stats.home.yellowCards} away={props.stats.away.yellowCards} />
              <StatRow label="红牌" home={props.stats.home.redCards} away={props.stats.away.redCards} />
              <StatRow label="角球" home={props.stats.home.corners} away={props.stats.away.corners} />
              <StatRow label="越位" home={props.stats.home.offsides} away={props.stats.away.offsides} />
              <StatRow label="控球率" home={`${props.stats.home.possession}%`} away={`${props.stats.away.possession}%`} />
              <StatRow label="传球(成功率)" home={`${props.stats.home.passes}(${props.stats.home.passAccuracy}%)`} away={`${props.stats.away.passes}(${props.stats.away.passAccuracy}%)`} />
            </div>
          </Bubble>
        ) : null}
      </div>

      <div className="border-t border-zinc-200 bg-white/92 p-3 backdrop-blur">
        <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-3">
          <div className="mb-2 text-xs font-semibold text-zinc-600">开球</div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={props.onStart}
              disabled={!props.canStart}
              className={[
                "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold shadow-sm transition active:scale-[0.99]",
                props.canStart ? "bg-emerald-600 text-white" : "bg-zinc-200 text-zinc-500",
              ].join(" ")}
            >
              <Play className="h-4 w-4" />
              开球
            </button>
            <button
              type="button"
              onClick={props.onReset}
              disabled={props.isPlaying}
              className={[
                "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold shadow-sm transition active:scale-[0.99]",
                props.isPlaying ? "bg-zinc-200 text-zinc-500" : "bg-white text-zinc-700 ring-1 ring-zinc-200",
              ].join(" ")}
            >
              <RefreshCcw className="h-4 w-4" />
              重新播报
            </button>
            <button
              type="button"
              onClick={props.onBackEdit}
              disabled={props.isPlaying}
              className={[
                "rounded-full px-4 py-2 text-xs font-semibold shadow-sm transition active:scale-[0.99]",
                props.isPlaying ? "bg-zinc-200 text-zinc-500" : "bg-white text-zinc-700 ring-1 ring-zinc-200",
              ].join(" ")}
            >
              返回改阵
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
