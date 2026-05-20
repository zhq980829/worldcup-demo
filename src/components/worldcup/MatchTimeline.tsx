import { Clock3, Goal, ShieldAlert, ShieldCheck, Shuffle } from "lucide-react";
import type { MatchEvent } from "@/utils/matchSim";

function iconFor(type: MatchEvent["type"]) {
  if (type === "goal") return <Goal className="h-4 w-4" />;
  if (type === "save") return <ShieldCheck className="h-4 w-4" />;
  if (type === "card") return <ShieldAlert className="h-4 w-4" />;
  if (type === "sub") return <Shuffle className="h-4 w-4" />;
  return <Clock3 className="h-4 w-4" />;
}

export default function MatchTimeline(props: { events: MatchEvent[] }) {
  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm">
      <div className="mb-3 text-sm font-semibold text-zinc-900">比赛过程</div>
      <div className="max-h-[340px] space-y-3 overflow-auto pr-1">
        {props.events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50 px-4 py-6 text-center text-sm font-medium text-zinc-500">
            点击“开球”后开始文字播报
          </div>
        ) : (
          props.events.map((e, idx) => (
            <div key={`${e.minute}-${idx}`} className="flex gap-3">
              <div className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-zinc-100 text-zinc-600">
                {iconFor(e.type)}
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-bold tracking-wide text-zinc-500">
                  {e.minute}' · {e.homeScore}-{e.awayScore}
                </div>
                <div className="mt-0.5 text-sm font-semibold leading-6 text-zinc-900">{e.text}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

