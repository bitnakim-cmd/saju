import type { Element } from "@/lib/saju/calculate";

const BARS: Array<{ key: Element; hanja: string; color: string }> = [
  { key: "목", hanja: "木", color: "#7adf9b" },
  { key: "화", hanja: "火", color: "#ff6b57" },
  { key: "토", hanja: "土", color: "#e0a45c" },
  { key: "금", hanja: "金", color: "#c9cdd6" },
  { key: "수", hanja: "水", color: "#6fb4ff" },
];

export function ElementBars({ counts }: { counts: Record<Element, number> }) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%" }}>
      {BARS.map(({ key, hanja, color }) => (
        <div key={key} style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ width: 44, flexShrink: 0, fontSize: 11.5, color: "oklch(0.62 0.01 140)" }}>
            <span style={{ fontFamily: "var(--font-myeongjo)", color: "oklch(0.9 0 0)" }}>
              {hanja}
            </span>{" "}
            {key}
          </span>
          <div
            style={{
              height: 8,
              flex: 1,
              overflow: "hidden",
              borderRadius: 999,
              background: "#262626",
            }}
          >
            <div
              style={{
                height: "100%",
                borderRadius: 999,
                background: color,
                width: `${(counts[key] / total) * 100}%`,
              }}
            />
          </div>
          <span
            style={{
              width: 16,
              flexShrink: 0,
              textAlign: "right",
              fontSize: 11.5,
              color: "oklch(0.62 0.01 140)",
            }}
          >
            {counts[key]}
          </span>
        </div>
      ))}
    </div>
  );
}
