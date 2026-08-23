import { Solar } from "lunar-javascript";
import { toCalculationTime, type WallClock } from "./korean-time";

export type Element = "목" | "화" | "토" | "금" | "수";
export type YinYang = "양" | "음";

export const ELEMENT_HANJA: Record<Element, string> = {
  목: "木",
  화: "火",
  토: "土",
  금: "金",
  수: "水",
};

export interface CharInfo {
  hanja: string;
  ko: string;
  element: Element;
  yinYang: YinYang;
  animal?: string; // 지지만
}

export const GAN: Record<string, CharInfo> = {
  甲: { hanja: "甲", ko: "갑", element: "목", yinYang: "양" },
  乙: { hanja: "乙", ko: "을", element: "목", yinYang: "음" },
  丙: { hanja: "丙", ko: "병", element: "화", yinYang: "양" },
  丁: { hanja: "丁", ko: "정", element: "화", yinYang: "음" },
  戊: { hanja: "戊", ko: "무", element: "토", yinYang: "양" },
  己: { hanja: "己", ko: "기", element: "토", yinYang: "음" },
  庚: { hanja: "庚", ko: "경", element: "금", yinYang: "양" },
  辛: { hanja: "辛", ko: "신", element: "금", yinYang: "음" },
  壬: { hanja: "壬", ko: "임", element: "수", yinYang: "양" },
  癸: { hanja: "癸", ko: "계", element: "수", yinYang: "음" },
};

export const ZHI: Record<string, CharInfo> = {
  子: { hanja: "子", ko: "자", element: "수", yinYang: "양", animal: "쥐" },
  丑: { hanja: "丑", ko: "축", element: "토", yinYang: "음", animal: "소" },
  寅: { hanja: "寅", ko: "인", element: "목", yinYang: "양", animal: "호랑이" },
  卯: { hanja: "卯", ko: "묘", element: "목", yinYang: "음", animal: "토끼" },
  辰: { hanja: "辰", ko: "진", element: "토", yinYang: "양", animal: "용" },
  巳: { hanja: "巳", ko: "사", element: "화", yinYang: "음", animal: "뱀" },
  午: { hanja: "午", ko: "오", element: "화", yinYang: "양", animal: "말" },
  未: { hanja: "未", ko: "미", element: "토", yinYang: "음", animal: "양" },
  申: { hanja: "申", ko: "신", element: "금", yinYang: "양", animal: "원숭이" },
  酉: { hanja: "酉", ko: "유", element: "금", yinYang: "음", animal: "닭" },
  戌: { hanja: "戌", ko: "술", element: "토", yinYang: "양", animal: "개" },
  亥: { hanja: "亥", ko: "해", element: "수", yinYang: "음", animal: "돼지" },
};

export interface Pillar {
  gan: CharInfo;
  zhi: CharInfo;
  /** 간지 두 글자, 예: "甲辰" */
  ganzhi: string;
  /** 한글, 예: "갑진" */
  ganzhiKo: string;
}

export interface BirthInput {
  year: number;
  month: number;
  day: number;
  /** 시간 모름이면 hour/minute 생략 */
  hour?: number;
  minute?: number;
}

export interface SajuResult {
  pillars: {
    year: Pillar;
    month: Pillar;
    day: Pillar;
    hour: Pillar | null;
  };
  dayMaster: CharInfo;
  elementCounts: Record<Element, number>;
  dominantElement: Element;
  timeKnown: boolean;
  /** 실제 계산에 쓰인 보정 시각 */
  calculationTime: WallClock;
}

function toPillar(ganChar: string, zhiChar: string): Pillar {
  const gan = GAN[ganChar];
  const zhi = ZHI[zhiChar];
  if (!gan || !zhi) throw new Error(`알 수 없는 간지: ${ganChar}${zhiChar}`);
  return { gan, zhi, ganzhi: ganChar + zhiChar, ganzhiKo: gan.ko + zhi.ko };
}

export function calculateSaju(input: BirthInput): SajuResult {
  const timeKnown = input.hour !== undefined;
  // 시간 모름이면 일주 경계(자시)에서 안전한 정오로 계산하고 시주는 버린다
  const wall: WallClock = {
    year: input.year,
    month: input.month,
    day: input.day,
    hour: timeKnown ? input.hour! : 12,
    minute: timeKnown ? (input.minute ?? 0) : 0,
  };
  const calc = toCalculationTime(wall);

  const solar = Solar.fromYmdHms(calc.year, calc.month, calc.day, calc.hour, calc.minute, 0);
  const ec = solar.getLunar().getEightChar();

  const year = toPillar(ec.getYearGan(), ec.getYearZhi());
  const month = toPillar(ec.getMonthGan(), ec.getMonthZhi());
  const day = toPillar(ec.getDayGan(), ec.getDayZhi());
  const hour = timeKnown ? toPillar(ec.getTimeGan(), ec.getTimeZhi()) : null;

  const chars: CharInfo[] = [year, month, day, ...(hour ? [hour] : [])].flatMap((p) => [
    p.gan,
    p.zhi,
  ]);
  const elementCounts: Record<Element, number> = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
  for (const c of chars) elementCounts[c.element] += 1;

  const dominantElement = (Object.keys(elementCounts) as Element[]).reduce((a, b) =>
    elementCounts[b] > elementCounts[a] ? b : a,
  );

  return {
    pillars: { year, month, day, hour },
    dayMaster: day.gan,
    elementCounts,
    dominantElement,
    timeKnown,
    calculationTime: calc,
  };
}
