import { notFound } from "next/navigation";
import { CompatCard } from "@/components/CompatCard";
import { Cover } from "@/components/Cover";
import { ElementBars } from "@/components/ElementBars";
import { PillarBoard } from "@/components/PillarBoard";
import { RelationshipMap } from "@/components/RelationshipMap";
import { RememberProfile } from "@/components/RememberProfile";
import { ShareSheet } from "@/components/ShareSheet";
import { TypeGuide } from "@/components/TypeGuide";
import { COMPAT_TYPES } from "@/lib/content/compatibility-types";
import { DAY_MASTERS } from "@/lib/content/day-masters";
import { ELEMENT_HANJA, type Element } from "@/lib/saju/calculate";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ResultPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ with?: string; mine?: string }>;
}) {
  const { id } = await params;
  const { with: withId, mine } = await searchParams;

  const store = getStore();
  const profile = await store.getProfile(id).catch(() => null);
  if (!profile) notFound();

  const master = DAY_MASTERS[profile.day_gan];
  if (!master) notFound();

  const friends = await store.getFriends(profile.id);
  const inviter = withId && withId !== profile.id ? await store.getProfile(withId) : null;
  const inviterRelation = inviter ? await store.getRelationBetween(profile.id, inviter.id) : null;

  const dayPillar = profile.saju.pillars.day;
  const elementHanja = ELEMENT_HANJA[master.element as Element];
  const usedTypes = [...new Set(friends.map((f) => f.relation.compat_type))];

  // "앞으로 3개월, …" → 3개월만 강조
  const prophecyRest = master.prophecyLine.replace(/^앞으로 3개월, /, "");

  return (
    <div className="view rise">
      {mine === "1" ? <RememberProfile profileId={profile.id} name={profile.name} /> : null}

      <Cover hanja={master.hanja} name={master.characterName} />

      <div className="char-body" style={{ paddingBottom: 24 }}>
        <div className="eyebrow">너 는 지 금</div>
        <div className="declare-main" style={{ textAlign: "center" }}>
          『{master.title}』에 <mark>빙의</mark>했다
        </div>

        <div className="id-row">
          <span className="id-chip">
            {dayPillar.ganzhiKo} · {dayPillar.ganzhi}
          </span>
          <span className="id-chip">
            {master.element}({elementHanja})
          </span>
        </div>

        <div className="name">{master.characterName}</div>
        <div className="title">{master.characterIntro}</div>

        <p className="desc">{master.lore}</p>

        <div className="tag-row">
          <span className="tag lime">
            #{master.ko}
            {master.element}
            {master.hanja}
            {elementHanja}
          </span>
          {master.keywords.map((k) => (
            <span key={k} className="tag">
              {k}
            </span>
          ))}
        </div>

        <div className="divider" />

        {/* 사주 특성 */}
        <div className="traits-block">
          <div className="section-title">사 주 특 성</div>
          <div className="traits">
            <div className="trait-item">
              <div className="trait-label">핵심 성격</div>
              <div className="trait-text">{master.personality}</div>
            </div>
            <div className="trait-item">
              <div className="trait-label">장점</div>
              {master.strengths.map((s) => (
                <div key={s} className="trait-text">
                  {s}.
                </div>
              ))}
            </div>
            <div className="trait-item">
              <div className="trait-label">단점 · 주의점</div>
              {master.weaknesses.map((w) => (
                <div key={w} className="trait-text">
                  {w}.
                </div>
              ))}
            </div>
            <div className="trait-item">
              <div className="trait-label">연애 · 관계 성향</div>
              <div className="trait-text">{master.love}</div>
            </div>
          </div>
        </div>

        {/* 사주 원국 (우리 확장 섹션 — 프로토타입 카드 스타일로) */}
        <div className="traits-block" style={{ marginTop: 30 }}>
          <div className="section-title">사 주 원 국</div>
          <div className="traits" style={{ gap: 16 }}>
            <PillarBoard saju={profile.saju} />
            <ElementBars counts={profile.saju.elementCounts} />
            <p
              style={{
                margin: 0,
                fontSize: 10.5,
                textAlign: "center",
                color: "oklch(0.55 0.005 100)",
              }}
            >
              {profile.birth_date.replaceAll("-", ". ")} ·{" "}
              {profile.birth_time ? `${profile.birth_time} 출생` : "태어난 시간 모름"} · 진태양시
              보정 {String(profile.saju.calculationTime.hour).padStart(2, "0")}:
              {String(profile.saju.calculationTime.minute).padStart(2, "0")} 기준
            </p>
          </div>
        </div>

        {inviter && inviterRelation ? (
          <CompatCard me={profile} other={inviter} relation={inviterRelation} />
        ) : null}

        {/* 예언 */}
        <div className="prediction-block">
          <div className="section-title">절 대 적 존 재 의 예 언</div>
          <div className="prediction">
            <svg
              className="prediction-icon"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3.5 2" />
            </svg>
            <div className="prediction-text">
              앞으로 <b>3개월</b>, {prophecyRest}
            </div>
          </div>
          <p className="prediction-sub">{master.prophecy}</p>
        </div>

        {/* 친구 관계도 */}
        <div className="map-section">
          <div className="section-title">친 구 관 계 도</div>
          {friends.length > 0 ? (
            <RelationshipMap
              friends={friends}
              myLabel={`나 · ${master.characterName}`}
              myHanja={master.hanja}
            />
          ) : (
            <div className="map-empty">
              <span className="map-empty-lead">아직 이 운명에 얽힌 이가 없다.</span>
              <span className="map-empty-sub">
                친구를 부르면, 입력하는 순간 이곳에 인연이 맺혀요
              </span>
            </div>
          )}
        </div>

        {/* 친구 순위 */}
        {friends.length > 0 ? (
          <div className="rank-block">
            <div className="section-title">친 구 순 위</div>
            <div className="rank-list">
              {friends.map(({ relation, other }, i) => (
                <div key={relation.id} className="rank-row">
                  <div className="rank-num">{i + 1}</div>
                  <div className="rank-avatar" aria-hidden>
                    {other.name.slice(0, 1)}
                  </div>
                  <div className="rank-name">
                    {other.name}
                    <span className="rank-sub">
                      {DAY_MASTERS[other.day_gan]?.characterName} · {relation.score}점
                    </span>
                  </div>
                  <div className="rank-type">{COMPAT_TYPES[relation.compat_type].title}</div>
                </div>
              ))}
            </div>
            <TypeGuide typeKeys={usedTypes} />
          </div>
        ) : null}

        <div className="map-more" style={{ marginTop: friends.length > 0 ? 4 : 10 }}>
          + 친구 초대해서 순위 더 보기
        </div>

        <ShareSheet profileId={profile.id} title={master.title} />

        <a
          href={inviter ? `/invite/${inviter.id}?edit=${profile.id}` : `/?edit=${profile.id}`}
          style={{
            marginTop: 6,
            fontSize: 12,
            fontWeight: 600,
            color: "oklch(0.62 0.01 140)",
            textDecoration: "underline",
            textUnderlineOffset: 3,
          }}
        >
          잘못 입력했나요? 정보 수정하고 다시 보기
        </a>
      </div>
    </div>
  );
}
