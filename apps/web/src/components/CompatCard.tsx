import { COMPAT_TYPES } from "@/lib/content/compatibility-types";
import { DAY_MASTERS } from "@/lib/content/day-masters";
import type { ProfileRecord, RelationRecord } from "@/lib/store";

/** 초대 경유 결과 상단에 뜨는 두 사람의 인연 카드 */
export function CompatCard({
  me,
  other,
  relation,
}: {
  me: ProfileRecord;
  other: ProfileRecord;
  relation: RelationRecord;
}) {
  const content = COMPAT_TYPES[relation.compat_type];
  const otherChar = DAY_MASTERS[other.day_gan]?.characterName ?? "";
  const myChar = DAY_MASTERS[me.day_gan]?.characterName ?? "";

  return (
    <div className="traits-block" style={{ marginTop: 30 }}>
      <div className="section-title">
        {other.name} 와 의 인 연
      </div>
      <div className="traits" style={{ borderColor: "#dcff52" }}>
        <div className="trait-item">
          <div className="trait-label">
            {content.emoji} {content.title} · <b style={{ color: "#dcff52" }}>{relation.score}점</b>
          </div>
          <div className="trait-text">
            {myChar}({me.name}) × {otherChar}({other.name}) — {content.description}
            {relation.branch_bonus
              ? relation.branch_bonus === "합"
                ? " 일지가 육합이라 인연 점수가 더해졌어요."
                : " 일지가 충이라 인연 점수가 조금 깎였어요."
              : ""}
          </div>
        </div>
      </div>
    </div>
  );
}
