import { RotateCcw, CheckCircle2 } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import type { Formation, Player } from "@/utils/worldcupData";

type Lineup = Record<string, string>;

function rowsForFormation(id: Formation["id"]) {
  const map: Record<Formation["id"], string[][]> = {
    "433": [["LW", "ST", "RW"], ["LCM", "CM", "RCM"], ["LB", "LCB", "RCB", "RB"], ["GK"]],
    "442": [["ST1", "ST2"], ["LM", "LCM", "RCM", "RM"], ["LB", "LCB", "RCB", "RB"], ["GK"]],
    "352": [["ST1", "ST2"], ["LWB", "LCM", "CM", "RCM", "RWB"], ["LCB", "CB", "RCB"], ["GK"]],
    "4231": [["ST"], ["LAM", "CAM", "RAM"], ["LDM", "RDM"], ["LB", "LCB", "RCB", "RB"], ["GK"]],
    "343": [["LW", "ST", "RW"], ["LM", "LCM", "RCM", "RM"], ["LCB", "CB", "RCB"], ["GK"]],
    "4141": [["ST"], ["LM", "LCM", "RCM", "RM"], ["DM"], ["LB", "LCB", "RCB", "RB"], ["GK"]],
    "451": [["ST"], ["LM", "LCM", "CM", "RCM", "RM"], ["LB", "LCB", "RCB", "RB"], ["GK"]],
    "541": [["ST"], ["LM", "LCM", "RCM", "RM"], ["LB", "LCB", "CB", "RCB", "RB"], ["GK"]],
  };
  return map[id];
}

function initials(name: string) {
  const cleaned = name.replace(/\s+/g, "");
  return cleaned.slice(0, 2);
}

function avatarTone(seed: string) {
  const s = seed.charCodeAt(0) + seed.charCodeAt(seed.length - 1);
  const tones = [
    "from-emerald-300 to-emerald-500",
    "from-sky-300 to-sky-500",
    "from-amber-300 to-amber-500",
    "from-rose-300 to-rose-500",
    "from-violet-300 to-violet-500",
    "from-lime-300 to-lime-500",
  ];
  return tones[s % tones.length];
}

function playerAvatarSrc(player: Player) {
  return player.avatarCutoutPath || player.avatarUrl || "";
}

function PlayerAvatar(props: { player: Player; size: "sm" | "md" | "lg" }) {
  const [imageFailed, setImageFailed] = useState(false);
  const src = imageFailed ? "" : playerAvatarSrc(props.player);
  const sizeClass = props.size === "lg" ? "h-10 w-10" : props.size === "md" ? "h-7 w-7" : "h-6 w-6";
  const textClass = props.size === "lg" ? "text-xs" : "text-[10px]";

  if (src) {
    return (
      <img
        src={src}
        alt={props.player.name}
        className={[sizeClass, "shrink-0 rounded-full bg-emerald-100 object-cover object-top ring-1 ring-white/20"].join(" ")}
        loading="lazy"
        onError={() => setImageFailed(true)}
      />
    );
  }

  return (
    <div className={[sizeClass, "grid shrink-0 place-items-center rounded-full bg-gradient-to-br font-black text-emerald-950 ring-1 ring-white/16", textClass, avatarTone(props.player.name)].join(" ")}>
      {initials(props.player.name)}
    </div>
  );
}

export default function LineupPitch(props: {
  formation: Formation;
  players: Player[];
  lineup: Lineup;
  onChange: (next: Lineup) => void;
}) {
  const [activeSlot, setActiveSlot] = useState<string | null>(null);
  const [pickedPlayerId, setPickedPlayerId] = useState<string | null>(null);
  const [dropSlot, setDropSlot] = useState<string | null>(null);
  const [dragging, setDragging] = useState<{ id: string; x: number; y: number } | null>(null);
  const dragRef = useRef<{ pointerId: number; id: string; sx: number; sy: number; moved: boolean } | null>(null);

  const playersById = useMemo(() => {
    const m = new Map<string, Player>();
    for (const p of props.players) m.set(p.id, p);
    return m;
  }, [props.players]);

  const usedIds = useMemo(() => new Set(Object.values(props.lineup).filter(Boolean)), [props.lineup]);

  const completion = useMemo(() => {
    const filled = props.formation.positions.filter((pos) => Boolean(props.lineup[pos])).length;
    return { filled, total: props.formation.positions.length, done: filled === props.formation.positions.length };
  }, [props.formation.positions, props.lineup]);

  const rows = rowsForFormation(props.formation.id);

  function assignPlayerToSlot(slot: string, playerId: string) {
    const player = playersById.get(playerId);
    if (!player) return;
    const next = { ...props.lineup, [slot]: playerId };
    props.onChange(next);
    setPickedPlayerId(null);
  }

  function assignPlayerToActive(playerId: string) {
    if (!activeSlot) return;
    assignPlayerToSlot(activeSlot, playerId);
    setActiveSlot(null);
  }

  function updateDropByPoint(x: number, y: number) {
    const el = document.elementFromPoint(x, y);
    const slot = (el instanceof Element ? el.closest("[data-slot]")?.getAttribute("data-slot") : null) ?? null;
    setDropSlot(slot || null);
    return slot;
  }

  function endPointerDrag(x: number, y: number) {
    const state = dragRef.current;
    if (!state) return;
    const slot = updateDropByPoint(x, y);
    if (slot) assignPlayerToSlot(slot, state.id);
    dragRef.current = null;
    setDragging(null);
    setDropSlot(null);
  }

  return (
    <div className="flex h-full min-h-0 flex-col rounded-3xl border border-emerald-400/20 bg-gradient-to-b from-emerald-700 to-emerald-950 p-3 shadow-[0_28px_70px_-46px_rgba(5,150,105,0.95)]">
      <div className="mb-2 flex shrink-0 items-center justify-between">
        <div className="text-sm font-semibold text-emerald-50">阵容沙盘</div>
        <div className="flex items-center gap-2">
          <div className="text-xs font-semibold text-emerald-100/80">
            {completion.filled}/{completion.total}
          </div>
          <button
            type="button"
            onClick={() => {
              const next: Lineup = {};
              for (const pos of props.formation.positions) next[pos] = "";
              props.onChange(next);
            }}
            className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-emerald-50 ring-1 ring-white/10 active:scale-[0.99]"
          >
            <RotateCcw className="h-4 w-4" />
            清空
          </button>
        </div>
      </div>

      <div className="relative shrink-0 overflow-hidden rounded-2xl bg-emerald-950/35 p-3 ring-1 ring-white/10">
        <div className="pointer-events-none absolute inset-0 opacity-40 [background:radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.18)_1px,transparent_0)_0_0/14px_14px]" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/25" />

        <div className="relative space-y-2">
          {rows.map((row, idx) => (
            <div key={idx} className="flex items-center justify-center gap-1.5">
              {row.map((slot) => {
                const selected = playersById.get(props.lineup[slot] ?? "");
                const isDrop = dropSlot === slot;
                const isActive = activeSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    data-slot={slot}
                    onClick={() => {
                      if (activeSlot === slot) {
                        if (props.lineup[slot]) props.onChange({ ...props.lineup, [slot]: "" });
                        setActiveSlot(null);
                        return;
                      }
                      setActiveSlot(slot);
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDropSlot(slot);
                    }}
                    onDragLeave={() => {
                      setDropSlot((prev) => (prev === slot ? null : prev));
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDropSlot(null);
                      const pid = e.dataTransfer.getData("text/plain");
                      if (pid) assignPlayerToSlot(slot, pid);
                    }}
                    className={[
                      "relative group flex h-[40px] min-w-[50px] items-center justify-center rounded-2xl px-2 text-center shadow-sm ring-1 transition active:scale-[0.99]",
                      "bg-white/10 text-emerald-50 ring-white/12",
                      isDrop ? "ring-emerald-200 ring-offset-2 ring-offset-emerald-950" : "",
                      isActive ? "ring-emerald-200 bg-emerald-200/15" : "",
                    ].join(" ")}
                  >
                    {selected ? (
                      <div className="relative grid place-items-center">
                        <PlayerAvatar player={selected} size="md" />
                        <div className="mt-0.5 text-[9px] font-black tracking-wide text-emerald-50/90">{slot}</div>
                        <span className="sr-only">{selected.name}</span>
                      </div>
                    ) : (
                      <div className="text-[11px] font-black tracking-wide opacity-95">{slot}</div>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div className="relative mt-2 flex items-center justify-between rounded-2xl bg-white/8 px-3 py-1.5 ring-1 ring-white/10">
          <div className="text-[11px] font-semibold text-emerald-50/90">
            {activeSlot ? `已激活 ${activeSlot} · 点备战席球员上阵` : "先点位，再点备战席 / 可拖拽上阵"}
          </div>
          {completion.done ? (
            <div className="inline-flex items-center gap-1 rounded-full bg-emerald-300/20 px-2 py-1 text-[11px] font-semibold text-emerald-100 ring-1 ring-white/12">
              <CheckCircle2 className="h-4 w-4" />
              阵容已完成
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-2 flex min-h-0 flex-1 flex-col rounded-2xl bg-white/8 p-2.5 ring-1 ring-white/10">
        <div className="flex items-center justify-between gap-3">
          <div className="text-sm font-semibold text-emerald-50">备战席</div>
          <div className="text-[11px] font-semibold text-emerald-100/75">{activeSlot ? "点球员上阵" : "点选或拖动"}</div>
        </div>
        <div className="scrollbar-none mt-2 grid min-h-0 flex-1 grid-cols-3 gap-1.5 overflow-y-auto">
          {props.players.filter((p) => !usedIds.has(p.id)).map((p) => {
            const picked = pickedPlayerId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                draggable={true}
                onDragStart={(e) => {
                  e.dataTransfer.setData("text/plain", p.id);
                  e.dataTransfer.effectAllowed = "move";
                  setPickedPlayerId(p.id);
                }}
                onClick={() => {
                  if (activeSlot) {
                    assignPlayerToActive(p.id);
                    return;
                  }
                  setPickedPlayerId((prev) => (prev === p.id ? null : p.id));
                }}
                onPointerDown={(e) => {
                  if (e.pointerType === "mouse") return;
                  dragRef.current = { pointerId: e.pointerId, id: p.id, sx: e.clientX, sy: e.clientY, moved: false };
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setDragging({ id: p.id, x: e.clientX, y: e.clientY });
                  setPickedPlayerId(p.id);
                }}
                onPointerMove={(e) => {
                  const state = dragRef.current;
                  if (!state || state.pointerId !== e.pointerId) return;
                  const dx = Math.abs(e.clientX - state.sx);
                  const dy = Math.abs(e.clientY - state.sy);
                  if (dx + dy > 6) state.moved = true;
                  setDragging({ id: state.id, x: e.clientX, y: e.clientY });
                  updateDropByPoint(e.clientX, e.clientY);
                }}
                onPointerUp={(e) => {
                  const state = dragRef.current;
                  if (!state || state.pointerId !== e.pointerId) return;
                  const moved = state.moved;
                  if (!moved) {
                    if (activeSlot) assignPlayerToActive(p.id);
                    else setPickedPlayerId((prev) => (prev === p.id ? null : p.id));
                    dragRef.current = null;
                    setDragging(null);
                    setDropSlot(null);
                    return;
                  }
                  endPointerDrag(e.clientX, e.clientY);
                }}
                onPointerCancel={() => {
                  dragRef.current = null;
                  setDragging(null);
                  setDropSlot(null);
                }}
                className={[
                  "flex touch-none select-none items-center gap-1.5 rounded-2xl px-2 py-1.5 text-left text-[10px] font-semibold ring-1 transition active:scale-[0.99]",
                  "bg-white/10 text-emerald-50 ring-white/12",
                  picked ? "ring-emerald-200 bg-emerald-200/15" : "",
                ].join(" ")}
              >
                <PlayerAvatar player={p} size="md" />
                <div className="min-w-0">
                  <div className="truncate">{p.name}</div>
                  <div className="mt-0.5 truncate text-[9px] font-black tracking-wide text-emerald-100/70">
                    {p.position}
                    {p.clubName ? ` · ${p.clubName}` : ""}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {dragging ? (
        <div
          className="pointer-events-none fixed left-0 top-0 z-[60] -translate-x-1/2 -translate-y-1/2"
          style={{ transform: `translate(${dragging.x}px, ${dragging.y}px)` }}
        >
          {playersById.get(dragging.id) ? <PlayerAvatar player={playersById.get(dragging.id)!} size="lg" /> : null}
        </div>
      ) : null}
    </div>
  );
}
