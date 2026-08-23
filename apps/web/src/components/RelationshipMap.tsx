import { COMPAT_TYPES } from "@/lib/content/compatibility-types";
import type { FriendEntry } from "@/lib/store";

/** 프로토타입의 관계도 SVG — 나를 중심으로 친구 아바타를 배치 (일러스트 전까지는 이니셜) */

const SLOTS = [
  { x: 228, y: 42, r: 19 },
  { x: 252, y: 142, r: 17 },
  { x: 54, y: 158, r: 15 },
  { x: 76, y: 46, r: 15 },
  { x: 160, y: 188, r: 14 },
  { x: 36, y: 92, r: 13 },
];

function lineStyle(score: number) {
  if (score >= 85)
    return { stroke: "oklch(0.75 0.18 122)", strokeWidth: 2.5, strokeDasharray: undefined };
  if (score >= 70)
    return { stroke: "oklch(0.75 0.18 122 / 0.55)", strokeWidth: 2, strokeDasharray: undefined };
  return { stroke: "oklch(0.6 0.02 140 / 0.4)", strokeWidth: 1.5, strokeDasharray: "4 4" };
}

export function RelationshipMap({
  friends,
  myLabel,
  myHanja,
}: {
  friends: FriendEntry[];
  myLabel: string;
  myHanja: string;
}) {
  const shown = friends.slice(0, SLOTS.length);

  return (
    <div className="map-canvas">
      <svg viewBox="0 0 320 215" width="100%" style={{ display: "block", height: "auto" }}>
        <defs>
          <radialGradient id="mapGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="oklch(0.9 0.15 122 / 0.4)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>

        <circle cx="160" cy="95" r="105" fill="url(#mapGlow)" />

        {shown.map(({ relation }, i) => {
          const s = SLOTS[i];
          const st = lineStyle(relation.score);
          return (
            <line
              key={relation.id}
              x1="160"
              y1="95"
              x2={s.x}
              y2={s.y}
              stroke={st.stroke}
              strokeWidth={st.strokeWidth}
              strokeDasharray={st.strokeDasharray}
            />
          );
        })}

        {/* 나 */}
        <circle cx="160" cy="95" r="26" fill="#232323" />
        <text
          x="160"
          y="97"
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="22"
          fill="#dcff52"
          style={{ fontFamily: "var(--font-myeongjo)" }}
        >
          {myHanja}
        </text>
        <circle cx="160" cy="95" r="26" fill="none" stroke="#DCFF52" strokeWidth="2.5" />
        <text x="160" y="132" textAnchor="middle" fontSize="9" className="map-name">
          {myLabel}
        </text>

        {shown.map(({ relation, other }, i) => {
          const s = SLOTS[i];
          const typeTitle = COMPAT_TYPES[relation.compat_type].title;
          const pillW = typeTitle.length * 11 + 22;
          const name = other.name.length > 5 ? `${other.name.slice(0, 5)}…` : other.name;
          return (
            <g key={relation.id}>
              <circle cx={s.x} cy={s.y} r={s.r} fill="#262626" />
              <text
                x={s.x}
                y={s.y + 1}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={s.r * 0.8}
                fill="oklch(0.85 0.01 140)"
                style={{ fontFamily: "var(--font-myeongjo)" }}
              >
                {other.name.slice(0, 1)}
              </text>
              <circle cx={s.x} cy={s.y} r={s.r} fill="none" stroke="#DCFF52" strokeWidth="2.5" />
              <circle cx={s.x + s.r * 0.79} cy={s.y - s.r * 0.74} r="7.5" fill="#DCFF52" />
              <text
                x={s.x + s.r * 0.79}
                y={s.y - s.r * 0.74 + 3}
                textAnchor="middle"
                fontSize="9"
                fontWeight="800"
                fill="oklch(0.2 0.01 140)"
              >
                {i + 1}
              </text>
              <text x={s.x} y={s.y + s.r + 12} textAnchor="middle" fontSize="11" className="map-name">
                {name}
              </text>
              <rect
                x={s.x - pillW / 2}
                y={s.y + s.r + 18}
                width={pillW}
                height="16"
                rx="8"
                className="map-type-bg"
              />
              <text
                x={s.x}
                y={s.y + s.r + 29.5}
                textAnchor="middle"
                fontSize="10"
                className="map-type-text"
              >
                {typeTitle}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
