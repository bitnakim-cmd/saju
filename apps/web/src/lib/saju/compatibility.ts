import type { CharInfo, Element } from "./calculate";

/**
 * 두 사람의 일간(오행·음양)과 일지 관계로 궁합 유형·점수를 낸다.
 * 대칭 함수: compat(a, b) === compat(b, a)
 */

export type CompatTypeKey =
  | "wildfire" // 상생 + 같은 음양
  | "lake" // 상생 + 다른 음양
  | "mirror" // 비화 + 같은 음양
  | "deep-root" // 비화 + 다른 음양
  | "tempering" // 상극 + 같은 음양
  | "crossed-stars"; // 상극 + 다른 음양

export interface CompatibilityResult {
  typeKey: CompatTypeKey;
  score: number; // 0–100
  /** 일지 육합/충 보정이 있었는지 */
  branchBonus: "합" | "충" | null;
}

/** 상생: key 가 value 를 낳는다 (木生火 …) */
const GENERATES: Record<Element, Element> = {
  목: "화",
  화: "토",
  토: "금",
  금: "수",
  수: "목",
};

const LIU_HE: Array<[string, string]> = [
  ["子", "丑"],
  ["寅", "亥"],
  ["卯", "戌"],
  ["辰", "酉"],
  ["巳", "申"],
  ["午", "未"],
];

const CHONG: Array<[string, string]> = [
  ["子", "午"],
  ["丑", "未"],
  ["寅", "申"],
  ["卯", "酉"],
  ["辰", "戌"],
  ["巳", "亥"],
];

function inPairs(pairs: Array<[string, string]>, a: string, b: string): boolean {
  return pairs.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

const BASE_SCORE: Record<CompatTypeKey, number> = {
  wildfire: 90,
  lake: 86,
  mirror: 82,
  "deep-root": 78,
  tempering: 64,
  "crossed-stars": 58,
};

export function calculateCompatibility(
  a: { dayGan: CharInfo; dayZhi: CharInfo },
  b: { dayGan: CharInfo; dayZhi: CharInfo },
): CompatibilityResult {
  const ea = a.dayGan.element;
  const eb = b.dayGan.element;
  const samePolarity = a.dayGan.yinYang === b.dayGan.yinYang;

  let relation: "생" | "비화" | "극";
  if (ea === eb) relation = "비화";
  else if (GENERATES[ea] === eb || GENERATES[eb] === ea) relation = "생";
  else relation = "극";

  const typeKey: CompatTypeKey =
    relation === "생"
      ? samePolarity
        ? "wildfire"
        : "lake"
      : relation === "비화"
        ? samePolarity
          ? "mirror"
          : "deep-root"
        : samePolarity
          ? "tempering"
          : "crossed-stars";

  let score = BASE_SCORE[typeKey];
  let branchBonus: CompatibilityResult["branchBonus"] = null;
  if (inPairs(LIU_HE, a.dayZhi.hanja, b.dayZhi.hanja)) {
    score += 8;
    branchBonus = "합";
  } else if (inPairs(CHONG, a.dayZhi.hanja, b.dayZhi.hanja)) {
    score -= 8;
    branchBonus = "충";
  }

  return { typeKey, score: Math.max(0, Math.min(100, score)), branchBonus };
}
