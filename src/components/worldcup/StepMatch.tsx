import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Download, Play, RefreshCcw, Send } from "lucide-react";
import type { MatchRound, TacticProfile } from "@/utils/worldcupData";
import type { MatchEvent, MatchStats } from "@/utils/matchSim";
import { generateChatByModel } from "@/services/llmChat";
import type { MatchModelAnalysis } from "@/services/llmMatch";

export type AnalysisMode = "casual" | "pro";

export type LineupAssessment = {
  reasonable: boolean;
  score: number;
  title: string;
  summary: string;
  points: string[];
};

type FollowUpMessage = {
  id: string;
  role: "user" | "ai";
  text: string;
};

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

function ModeBadge(props: { mode: AnalysisMode }) {
  const isPro = props.mode === "pro";
  return (
    <div
      className={[
        "w-fit rounded-full px-3 py-1 text-[11px] font-black",
        isPro ? "bg-sky-50 text-sky-700 ring-1 ring-sky-100" : "bg-amber-50 text-amber-700 ring-1 ring-amber-100",
      ].join(" ")}
    >
      {isPro ? "专业分析版" : "娱乐速看版"}
    </div>
  );
}

function LineupAssessmentCard(props: { assessment: LineupAssessment; modelAnalysis: MatchModelAnalysis | null }) {
  const hasModelReview = Boolean(props.modelAnalysis?.lineupReviewTitle || props.modelAnalysis?.lineupReviewText);
  const isReasonable = hasModelReview ? props.modelAnalysis?.lineupReviewTone !== "playful" : props.assessment.reasonable;
  const title = hasModelReview ? props.modelAnalysis?.lineupReviewTitle || "阵容评价" : props.assessment.title;
  const summary = hasModelReview ? props.modelAnalysis?.lineupReviewText || "" : props.assessment.summary;
  const points = hasModelReview ? props.assessment.points.slice(0, 2) : props.assessment.points;

  return (
    <Bubble role="ai">
      <div
        className={[
          "w-fit rounded-full px-3 py-1 text-[11px] font-black",
          isReasonable ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100" : "bg-rose-50 text-rose-700 ring-1 ring-rose-100",
        ].join(" ")}
      >
        阵容评价 · {props.assessment.score}/100
      </div>
      <div className="mt-3 text-sm font-semibold text-zinc-900">{title}</div>
      <div className="mt-2 text-sm font-semibold leading-6 text-zinc-800">{summary}</div>
      <div className="mt-3 space-y-1.5">
        {points.map((point) => (
          <div key={point} className="rounded-xl bg-zinc-50 px-3 py-2 text-xs font-semibold leading-5 text-zinc-700">
            {point}
          </div>
        ))}
      </div>
    </Bubble>
  );
}

function TacticProfileCard(props: { profile: TacticProfile }) {
  return (
    <Bubble role="ai">
      <div className="w-fit rounded-full bg-sky-50 px-3 py-1 text-[11px] font-black text-sky-700 ring-1 ring-sky-100">
        当前战术 · {props.profile.name}
      </div>
      <div className="mt-3 text-sm font-semibold leading-6 text-zinc-800">{props.profile.summary}</div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {props.profile.tags.map((tag) => (
          <span key={tag} className="rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-black text-zinc-700">
            {tag}
          </span>
        ))}
      </div>
    </Bubble>
  );
}

function SourceBadge(props: { source: "gemini" | "local" | null }) {
  const isGemini = props.source === "gemini";
  return (
    <div
      className={[
        "mx-auto w-fit rounded-full px-3 py-1 text-[11px] font-black",
        isGemini ? "bg-violet-50 text-violet-700 ring-1 ring-violet-100" : "bg-zinc-100 text-zinc-600 ring-1 ring-zinc-200",
      ].join(" ")}
    >
      生成来源：{isGemini ? "Gemini" : props.source === "local" ? "本地模拟" : "等待生成"}
    </div>
  );
}

function ModelAnalysisCard(props: { analysis: MatchModelAnalysis }) {
  return (
    <Bubble role="ai">
      <div className="w-fit rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-black text-emerald-700 ring-1 ring-emerald-100">
        预测依据
      </div>
      {props.analysis.headline ? <div className="mt-3 text-base font-black leading-6 text-zinc-950">{props.analysis.headline}</div> : null}
      {props.analysis.predictionReason ? <div className="mt-2 text-sm font-semibold leading-6 text-zinc-800">{props.analysis.predictionReason}</div> : null}
      {props.analysis.mvpReason ? (
        <div className="mt-3 rounded-2xl bg-zinc-50 px-3 py-2 text-xs font-semibold leading-5 text-zinc-700">
          MVP 理由：{props.analysis.mvpReason}
        </div>
      ) : null}
      {props.analysis.keyFactors.length ? (
        <div className="mt-3 grid gap-1.5">
          {props.analysis.keyFactors.map((factor) => (
            <div key={factor} className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-black text-emerald-800">
              {factor}
            </div>
          ))}
        </div>
      ) : null}
      {props.analysis.riskNotes.length ? (
        <div className="mt-3 space-y-1.5">
          {props.analysis.riskNotes.map((risk) => (
            <div key={risk} className="text-xs font-semibold leading-5 text-zinc-500">
              风险：{risk}
            </div>
          ))}
        </div>
      ) : null}
    </Bubble>
  );
}

function CasualInsight(props: {
  homeLabel: string;
  awayLabel: string;
  result: { homeScore: number; awayScore: number; mvpName: string };
  stats: MatchStats;
}) {
  const homeWin = props.result.homeScore > props.result.awayScore;
  const draw = props.result.homeScore === props.result.awayScore;
  const shotGap = props.stats.home.shots - props.stats.away.shots;
  const tempo = props.stats.home.fouls + props.stats.away.fouls > 28 ? "身体对抗偏多" : "节奏比较流畅";
  const headline = draw ? "这场更像一局互相试探的拉锯战。" : homeWin ? `${props.homeLabel} 笑到最后。` : `${props.awayLabel} 反客为主。`;

  return (
    <Bubble role="ai">
      <ModeBadge mode="casual" />
      <div className="mt-3 text-sm font-semibold text-zinc-900">娱乐解读</div>
      <div className="mt-2 space-y-2 text-sm font-semibold leading-6 text-zinc-800">
        <p>{headline}</p>
        <p>
          全场预测是 {props.homeLabel} {props.result.homeScore}-{props.result.awayScore} {props.awayLabel}，
          {shotGap >= 2 ? "主队机会更多，临门一脚更关键。" : shotGap <= -2 ? "客队反击效率更值得关注。" : "双方机会接近，细节决定结果。"}
        </p>
        <p>
          MVP 倾向给到 {props.result.mvpName}。比赛气质：{tempo}，适合赛前聊天和生成分享图。
        </p>
      </div>
    </Bubble>
  );
}

function ProInsight(props: {
  homeLabel: string;
  awayLabel: string;
  round: MatchRound;
  result: { homeScore: number; awayScore: number; mvpName: string };
  stats: MatchStats;
}) {
  const possessionGap = props.stats.home.possession - props.stats.away.possession;
  const shotGap = props.stats.home.shots - props.stats.away.shots;
  const passGap = props.stats.home.passes - props.stats.away.passes;
  const cardTotal = props.stats.home.yellowCards + props.stats.away.yellowCards + props.stats.home.redCards + props.stats.away.redCards;
  const controlSide = possessionGap >= 4 ? props.homeLabel : possessionGap <= -4 ? props.awayLabel : "双方";
  const chanceSide = shotGap >= 2 ? props.homeLabel : shotGap <= -2 ? props.awayLabel : "双方";

  return (
    <Bubble role="ai">
      <ModeBadge mode="pro" />
      <div className="mt-3 text-sm font-semibold text-zinc-900">专业分析</div>
      <div className="mt-2 space-y-3 text-sm font-semibold leading-6 text-zinc-800">
        <p>
          本场按 {props.round.name} 强度推演，比分倾向为 {props.homeLabel} {props.result.homeScore}-{props.result.awayScore} {props.awayLabel}。
          控球侧更偏向 {controlSide}，机会创造侧更偏向 {chanceSide}。
        </p>
        <p>
          数据上，控球率为 {props.stats.home.possession}%-{props.stats.away.possession}%，传球数为 {props.stats.home.passes}-{props.stats.away.passes}。
          {Math.abs(passGap) > 60 ? "传控差距会影响比赛落点和二次进攻数量。" : "传控差距不大，比赛更可能由转换进攻和定位球决定。"}
        </p>
        <p>
          射门为 {props.stats.home.shots}-{props.stats.away.shots}，射正为 {props.stats.home.shotsOnTarget}-{props.stats.away.shotsOnTarget}。
          {Math.abs(shotGap) > 3 ? "机会数量已经形成明显倾斜，比分差距具备数据支撑。" : "机会数量接近，预测结果更依赖关键球员处理球质量。"}
        </p>
        <p>
          纪律风险方面，本场预测牌数合计 {cardTotal} 张。若比赛进入高压阶段，犯规和定位球会成为改变走势的主要变量。
          MVP 倾向为 {props.result.mvpName}，原因是其更可能在进球、助攻或关键回合中产生决定性影响。
        </p>
      </div>
    </Bubble>
  );
}

function buildFollowUpAnswer(args: {
  question: string;
  homeLabel: string;
  awayLabel: string;
  result: { homeScore: number; awayScore: number; mvpName: string } | null;
  stats: MatchStats | null;
  lineupAssessment: LineupAssessment;
  tacticProfile: TacticProfile;
}) {
  const question = args.question.toLowerCase();
  const resultText = args.result
    ? `${args.homeLabel} ${args.result.homeScore}-${args.result.awayScore} ${args.awayLabel}`
    : `${args.homeLabel} vs ${args.awayLabel}`;

  if (!args.result || !args.stats) {
    return "比赛预测还没完整生成，等开球结果出来后我可以继续解释比分、MVP、数据和阵容问题。";
  }

  const shotText = `射门 ${args.stats.home.shots}-${args.stats.away.shots}，射正 ${args.stats.home.shotsOnTarget}-${args.stats.away.shotsOnTarget}`;
  const controlText = `控球率 ${args.stats.home.possession}%-${args.stats.away.possession}%，传球 ${args.stats.home.passes}-${args.stats.away.passes}`;

  if (question.includes("mvp") || question.includes("最佳") || question.includes("关键球员")) {
    return `MVP 继续倾向 ${args.result.mvpName}。主要原因是这场预测比分为 ${resultText}，他更可能参与决定性回合；结合 ${shotText}，关键球员的终结或最后一传会直接影响结果。`;
  }

  if (question.includes("比分") || question.includes("为什么赢") || question.includes("为什么输") || question.includes("结果")) {
    return `这个比分的核心依据是机会质量和比赛控制权。预测结果是 ${resultText}，数据侧显示 ${shotText}，${controlText}。如果你要更专业地看，优先看射正差和传控差，而不是只看控球率。`;
  }

  if (question.includes("阵容") || question.includes("排布") || question.includes("首发") || question.includes("合理")) {
    return `${args.lineupAssessment.reasonable ? "这套阵容整体是合理的。" : "这套阵容问题比较明显。"}当前阵容评分 ${args.lineupAssessment.score}/100。${args.lineupAssessment.summary}`;
  }

  if (question.includes("战术") || question.includes("进攻") || question.includes("防守") || question.includes("控球") || question.includes("反击") || question.includes("高位") || question.includes("低位")) {
    return `当前战术是“${args.tacticProfile.name}”。${args.tacticProfile.summary} 这会影响比赛里的传球数、射门次数和丢身后空间风险。`;
  }

  if (question.includes("数据") || question.includes("传球") || question.includes("控球") || question.includes("射门")) {
    return `本场关键数据是：${shotText}，${controlText}，犯规 ${args.stats.home.fouls}-${args.stats.away.fouls}，角球 ${args.stats.home.corners}-${args.stats.away.corners}。如果只挑一个指标，我会先看射正，因为它更接近真实威胁。`;
  }

  return `可以继续追问。基于当前预测，结果是 ${resultText}，MVP 倾向 ${args.result.mvpName}。如果你想拆得更细，可以问“为什么是这个比分”“这个阵容哪里不合理”“MVP 为什么是他”或“数据怎么看”。`;
}

export default function StepMatch(props: {
  homeLabel: string;
  awayLabel: string;
  round: MatchRound;
  analysisMode: AnalysisMode;
  canStart: boolean;
  isPlaying: boolean;
  events: MatchEvent[];
  posterUrl: string;
  posterStatus: "idle" | "generating" | "ready" | "failed";
  stats: MatchStats | null;
  result: { homeScore: number; awayScore: number; mvpName: string } | null;
  generationSource: "gemini" | "local" | null;
  modelAnalysis: MatchModelAnalysis | null;
  lineupAssessment: LineupAssessment;
  tacticProfile: TacticProfile;
  onStart: () => void;
  onReset: () => void;
  onBackEdit: () => void;
  downloadName: string;
}) {
  const [draft, setDraft] = useState("");
  const [followUps, setFollowUps] = useState<FollowUpMessage[]>([]);
  const [isAnswering, setIsAnswering] = useState(false);
  const hasResult = Boolean(props.result);

  useEffect(() => {
    if (!props.result) setFollowUps([]);
  }, [props.result]);

  async function submitFollowUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || props.isPlaying || isAnswering) return;

    const userMessage: FollowUpMessage = { id: `${Date.now()}-user`, role: "user", text };
    setFollowUps((messages) => messages.concat(userMessage));
    setDraft("");
    setIsAnswering(true);

    const modelAnswer = await generateChatByModel({
      question: text,
      context: {
        homeLabel: props.homeLabel,
        awayLabel: props.awayLabel,
        round: props.round,
        result: props.result,
        stats: props.stats,
        lineupAssessment: props.lineupAssessment,
        tacticProfile: props.tacticProfile,
      },
    });

    const aiMessage: FollowUpMessage = {
      id: `${Date.now()}-ai`,
      role: "ai",
      text: modelAnswer || buildFollowUpAnswer({
        question: text,
        homeLabel: props.homeLabel,
        awayLabel: props.awayLabel,
        result: props.result,
        stats: props.stats,
        lineupAssessment: props.lineupAssessment,
        tacticProfile: props.tacticProfile,
      }),
    };

    setFollowUps((messages) => messages.concat(aiMessage));
    setIsAnswering(false);
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm">
      <div className="flex-1 space-y-3 overflow-auto p-4">
        <Bubble role="system">
          {props.round.name}｜{props.homeLabel} vs {props.awayLabel}
        </Bubble>

        <SourceBadge source={props.generationSource} />

        <LineupAssessmentCard assessment={props.lineupAssessment} modelAnalysis={props.modelAnalysis} />

        <TacticProfileCard profile={props.tacticProfile} />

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
        ) : hasResult && props.posterStatus === "generating" ? (
          <Bubble role="ai">
            <div className="text-sm font-semibold text-zinc-900">分享图正在生成</div>
            <div className="mt-1 text-xs font-semibold leading-5 text-zinc-500">比赛预测已完成，图片会单独生成，不影响你查看结果和继续追问。</div>
          </Bubble>
        ) : hasResult && props.posterStatus === "failed" ? (
          <Bubble role="ai">
            <div className="text-sm font-semibold text-zinc-900">分享图暂时生成失败</div>
            <div className="mt-1 text-xs font-semibold leading-5 text-zinc-500">当前图片生成服务没有返回可用图片，比赛预测结果不受影响。</div>
          </Bubble>
        ) : null}

        {hasResult && props.stats ? (
          props.analysisMode === "pro" ? (
            <ProInsight homeLabel={props.homeLabel} awayLabel={props.awayLabel} round={props.round} result={props.result!} stats={props.stats} />
          ) : (
            <CasualInsight homeLabel={props.homeLabel} awayLabel={props.awayLabel} result={props.result!} stats={props.stats} />
          )
        ) : null}

        {hasResult && props.modelAnalysis ? <ModelAnalysisCard analysis={props.modelAnalysis} /> : null}

        {hasResult && props.stats ? (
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

        {followUps.length ? (
          <div className="space-y-2">
            {followUps.map((message) => (
              <Bubble key={message.id} role={message.role}>
                {message.text}
              </Bubble>
            ))}
          </div>
        ) : null}
      </div>

      <div className="shrink-0 border-t border-zinc-200 bg-white/95 p-3 backdrop-blur">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-zinc-200 bg-zinc-50 p-2">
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
          <form onSubmit={submitFollowUp} className="flex items-center gap-2">
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              disabled={props.isPlaying || !hasResult || isAnswering}
              placeholder={props.isPlaying ? "比赛播报中..." : isAnswering ? "正在回答..." : hasResult ? "继续追问比分、阵容或 MVP" : "开球后可以继续追问"}
              className="min-w-0 flex-1 rounded-full border border-zinc-200 bg-white px-3 py-2 text-sm font-semibold text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-emerald-400 disabled:bg-zinc-100 disabled:text-zinc-400"
            />
            <button
              type="submit"
              disabled={props.isPlaying || !hasResult || isAnswering || !draft.trim()}
              className={[
                "grid h-9 w-9 shrink-0 place-items-center rounded-full transition active:scale-[0.98]",
                props.isPlaying || !hasResult || isAnswering || !draft.trim() ? "bg-zinc-200 text-zinc-500" : "bg-emerald-600 text-white",
              ].join(" ")}
              aria-label="发送追问"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
