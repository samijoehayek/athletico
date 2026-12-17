// app/components/blog/ScoreBox.tsx
//
// A match result on a navy band. Side by side from `sm`; on phones it reads as
// a scoreboard, one team per row, so long team names wrap instead of squeezing
// the score. The DOM order stays "home, score, score, away" for screen readers.

type Side = { team: string; score: number };

export default function ScoreBox({ home, away, label }: { home: Side; away: Side; label?: string }) {
  const homeTone = tone(home.score, away.score);
  const awayTone = tone(away.score, home.score);

  return (
    <figure className="bg-[#0B3E80] text-white px-5 py-8 sm:px-8 md:px-12 md:py-12">
      {label && (
        <figcaption className="font-[family-name:var(--font-outfit)] text-white/60 text-[11px] font-bold uppercase tracking-[0.18em] mb-5 sm:mb-7 sm:text-center">
          {label}
        </figcaption>
      )}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-3 items-center sm:grid-cols-[minmax(0,1fr)_auto_auto_auto_minmax(0,1fr)] sm:gap-x-4 md:gap-x-6">
        <div className={`${TEAM} ${homeTone} sm:text-right`}>{home.team}</div>
        <div className={`${SCORE} ${homeTone}`}>{home.score}</div>
        <span aria-hidden className={`${SCORE} hidden sm:block text-white/40`}>
          –
        </span>
        <div className={`${SCORE} ${awayTone} max-sm:order-2`}>{away.score}</div>
        <div className={`${TEAM} ${awayTone} max-sm:order-1`}>{away.team}</div>
      </div>
    </figure>
  );
}

const TEAM =
  "font-bold uppercase leading-tight text-lg sm:text-xl md:text-2xl lg:text-4xl hyphens-auto [overflow-wrap:anywhere]";
const SCORE = "font-bold leading-none text-right sm:text-center text-4xl sm:text-5xl md:text-6xl lg:text-7xl tabular-nums";

/** The winner at full white, the loser dimmed; a draw leaves both even. */
function tone(own: number, other: number): string {
  return own < other ? "text-white/55" : "text-white";
}
