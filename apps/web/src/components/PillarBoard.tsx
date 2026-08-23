import type { Element, Pillar, SajuResult } from "@/lib/saju/calculate";

const ELEMENT_COLOR: Record<Element, string> = {
  목: "#7adf9b",
  화: "#ff6b57",
  토: "#e0a45c",
  금: "#c9cdd6",
  수: "#6fb4ff",
};

function PillarColumn({
  label,
  pillar,
  highlight,
}: {
  label: string;
  pillar: Pillar | null;
  highlight?: boolean;
}) {
  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 4,
        borderRadius: 10,
        padding: "14px 0 10px",
        background: "#232323",
        border: highlight ? "1.5px solid #dcff52" : "1px solid oklch(1 0 0 / 0.08)",
      }}
    >
      {highlight ? (
        <span
          style={{
            position: "absolute",
            top: -9,
            background: "#dcff52",
            color: "#171717",
            fontSize: 10,
            fontWeight: 800,
            borderRadius: 999,
            padding: "1px 8px",
          }}
        >
          나
        </span>
      ) : null}
      <span style={{ fontSize: 10, letterSpacing: "0.2em", color: "oklch(0.6 0.01 140)" }}>
        {label}
      </span>
      {pillar ? (
        <>
          <span
            style={{
              fontFamily: "var(--font-myeongjo)",
              fontSize: 27,
              lineHeight: 1.1,
              color: ELEMENT_COLOR[pillar.gan.element],
            }}
          >
            {pillar.gan.hanja}
          </span>
          <span
            style={{
              fontFamily: "var(--font-myeongjo)",
              fontSize: 27,
              lineHeight: 1.1,
              color: ELEMENT_COLOR[pillar.zhi.element],
            }}
          >
            {pillar.zhi.hanja}
          </span>
          <span style={{ fontSize: 10.5, color: "oklch(0.62 0.01 140)", paddingTop: 2 }}>
            {pillar.ganzhiKo}
            {pillar.zhi.animal ? ` · ${pillar.zhi.animal}` : ""}
          </span>
        </>
      ) : (
        <>
          <span style={{ fontFamily: "var(--font-myeongjo)", fontSize: 27, color: "oklch(0.4 0 0)" }}>
            ?
          </span>
          <span style={{ fontFamily: "var(--font-myeongjo)", fontSize: 27, color: "oklch(0.4 0 0)" }}>
            ?
          </span>
          <span style={{ fontSize: 10.5, color: "oklch(0.5 0 0)", paddingTop: 2 }}>모름</span>
        </>
      )}
    </div>
  );
}

export function PillarBoard({ saju }: { saju: SajuResult }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, width: "100%" }}>
      <PillarColumn label="년주" pillar={saju.pillars.year} />
      <PillarColumn label="월주" pillar={saju.pillars.month} />
      <PillarColumn label="일주" pillar={saju.pillars.day} highlight />
      <PillarColumn label="시주" pillar={saju.pillars.hour} />
    </div>
  );
}
