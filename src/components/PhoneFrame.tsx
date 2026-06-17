import type { ReactNode } from "react";

export default function PhoneFrame(props: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-zinc-100 sm:flex sm:items-center sm:justify-center sm:p-8">
      <div className="w-full sm:w-[430px] sm:rounded-[56px] sm:bg-zinc-950 sm:p-3 sm:shadow-[0_40px_120px_-60px_rgba(0,0,0,0.75)]">
        <div className="relative w-full sm:overflow-hidden sm:rounded-[46px] sm:bg-white sm:[transform:translateZ(0)]">
          <div className="pointer-events-none absolute left-1/2 top-0 hidden h-8 w-[180px] -translate-x-1/2 rounded-b-3xl bg-zinc-950 sm:block" />
          <div className="scrollbar-none h-full w-full sm:h-[900px] sm:overflow-auto">{props.children}</div>
        </div>
      </div>
    </div>
  );
}
