// app/components/blog/StatsBox.tsx
//
// Key figures in a white box. The hairlines between figures are the navy
// background showing through a 1px grid gap, so they stay even at any count.

const DESKTOP_COLUMNS = ["md:grid-cols-1", "md:grid-cols-2", "md:grid-cols-3", "md:grid-cols-4"];

export default function StatsBox({ items }: { items: { value: string; label: string }[] }) {
  const columns = DESKTOP_COLUMNS[Math.min(items.length, 4) - 1];

  return (
    <dl
      className={`grid grid-cols-2 ${columns} gap-px bg-[#0B3E80]/15 bg-clip-padding border border-[#0B3E80]/15`}
    >
      {items.map((item, i) => (
        <div
          key={i}
          // An odd figure out on phones takes the whole last row rather than leaving a hole.
          className="flex flex-col-reverse justify-end gap-2 bg-white p-4 sm:p-6 lg:p-8 max-md:last:odd:col-span-2"
        >
          <dt className="font-[family-name:var(--font-outfit)] text-[#0B3E80]/65 text-sm leading-snug">
            {item.label}
          </dt>
          <dd className="text-[#0B3E80] font-bold leading-none text-[1.75rem] sm:text-4xl md:text-[2rem] lg:text-5xl [overflow-wrap:anywhere]">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
