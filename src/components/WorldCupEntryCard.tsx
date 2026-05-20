import { Trophy, ChevronRight, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function WorldCupEntryCard() {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => navigate("/worldcup")}
      className="group relative w-full overflow-hidden rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-600 via-emerald-700 to-slate-950 p-4 text-left shadow-[0_18px_45px_-22px_rgba(16,185,129,0.9)] transition active:scale-[0.99]"
    >
      <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-emerald-300/20 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-lime-300/10 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 opacity-30 [background:radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.35)_1px,transparent_0)_0_0/12px_12px]" />

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/12 ring-1 ring-white/18">
            <Trophy className="h-6 w-6 text-white" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-black/30 px-2 py-1 text-xs font-semibold tracking-wide text-emerald-100 ring-1 ring-white/12">
                <Sparkles className="h-3.5 w-3.5" />
                世界杯特别活动
              </span>
              <span className="rounded-full bg-rose-500/85 px-2 py-1 text-[11px] font-semibold text-white shadow-sm">
                hot
              </span>
            </div>
            <div className="mt-2 truncate text-base font-semibold text-white">排兵布阵 · 选择轮次 · AI 模拟对战</div>
            <div className="mt-1 text-sm leading-5 text-emerald-50/85">
              先选阵型，再用下拉列表填满 11 个位置。文字播报全程赛况，终场生成赛果海报。
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2 self-center rounded-full bg-white/10 px-3 py-2 text-sm font-semibold text-white ring-1 ring-white/12 transition group-hover:bg-white/14">
          开始
          <ChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
        </div>
      </div>
    </button>
  );
}
