import { ChevronRight, Sparkles, Trophy } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Cover() {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-dvh overflow-hidden bg-gradient-to-br from-emerald-600 via-emerald-700 to-slate-950">
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-300/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-40 h-[520px] w-[520px] rounded-full bg-lime-300/12 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 opacity-35 [background:radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.35)_1px,transparent_0)_0_0/14px_14px]" />

      <div className="relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col px-5 pb-6 pt-10 text-white">
        <div className="flex items-center justify-between">
          <div className="text-base font-semibold tracking-tight text-white/95">Seekee</div>
          <span className="rounded-full bg-white/12 px-3 py-1 text-xs font-semibold text-white/90 ring-1 ring-white/12">
            Special
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-center pb-10 pt-10">
          <div className="flex items-center gap-3">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/12 ring-1 ring-white/18">
              <Trophy className="h-8 w-8 text-white" />
            </div>
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 rounded-full bg-black/30 px-3 py-1.5 text-xs font-semibold tracking-wide text-emerald-100 ring-1 ring-white/12">
                <Sparkles className="h-4 w-4" />
                世界杯特别活动
                <span className="rounded-full bg-rose-500/85 px-2 py-0.5 text-[11px] font-semibold text-white shadow-sm">
                  hot
                </span>
              </div>
              <div className="mt-3 text-2xl font-semibold leading-tight text-white">排兵布阵 · 选择轮次 · AI 模拟对战</div>
            </div>
          </div>

          <div className="mt-6 space-y-3 rounded-3xl bg-white/10 p-5 ring-1 ring-white/12 backdrop-blur">
            <div className="text-sm font-semibold text-white/95">玩法</div>
            <div className="space-y-2 text-sm leading-6 text-emerald-50/90">
              <div>1. 选择主队与对手国家</div>
              <div>2. 选择比赛轮次（小组赛/淘汰赛）</div>
              <div>3. 先选阵型，再把球员放进 11 个点位</div>
              <div>4. 文字直播比赛过程，终场生成赛果海报</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/worldcup")}
            className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 py-4 text-base font-semibold text-emerald-700 shadow-[0_18px_45px_-22px_rgba(16,185,129,0.9)] transition active:scale-[0.99]"
          >
            开始排阵
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="mt-4 text-center text-xs text-white/65">打开后从选国家开始</div>
        </div>
      </div>
    </div>
  );
}

