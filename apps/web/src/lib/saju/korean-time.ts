/**
 * 한국 출생시각(벽시계) → 사주 계산용 시각 보정.
 *
 * 두 가지를 보정한다:
 * 1. 표준시 변천 — 1912–1954·1961– 는 UTC+9, 1954–1961 은 UTC+8:30, 서머타임 기간은 +1h.
 * 2. 진태양시 — 한반도 평균 경도(동경 127.5°)의 평균태양시는 UTC+8:30 이므로,
 *    UTC+9 시기의 벽시계에서 30분을 뺀다. (균시차는 반영하지 않음 — 국내 만세력 관례)
 *
 * 알려진 한계: 절기 경계는 lunar-javascript 가 CST(UTC+8) 기준으로 계산하므로
 * 절기 시각 ±30분 이내 출생은 월주가 국내 만세력과 다를 수 있다.
 */

export const APPLY_APPARENT_SOLAR_TIME = true;

/** 한반도 평균 경도 127.5°E 의 평균태양시 오프셋(분) = 8h30m */
const KOREA_MEAN_SOLAR_OFFSET_MIN = 8 * 60 + 30;

interface Era {
  /** [year, month, day] 이상 (inclusive) */
  from: [number, number, number];
  offsetMin: number;
}

/** 한국 표준시 변천 (적용 시작일, UTC 오프셋 분) */
const STANDARD_TIME_ERAS: Era[] = [
  { from: [1, 1, 1], offsetMin: 510 }, // 1908 이전은 근사로 +8:30 취급
  { from: [1912, 1, 1], offsetMin: 540 },
  { from: [1954, 3, 21], offsetMin: 510 },
  { from: [1961, 8, 10], offsetMin: 540 },
];

/** 서머타임(일광절약시간) 시행 기간 — 날짜 단위 근사(시행일~해제 전일) */
const DST_RANGES: Array<{ from: [number, number, number]; to: [number, number, number] }> = [
  { from: [1948, 6, 1], to: [1948, 9, 12] },
  { from: [1949, 4, 3], to: [1949, 9, 10] },
  { from: [1950, 4, 1], to: [1950, 9, 9] },
  { from: [1951, 5, 6], to: [1951, 9, 8] },
  { from: [1955, 5, 5], to: [1955, 9, 8] },
  { from: [1956, 5, 20], to: [1956, 9, 29] },
  { from: [1957, 5, 5], to: [1957, 9, 21] },
  { from: [1958, 5, 4], to: [1958, 9, 20] },
  { from: [1959, 5, 3], to: [1959, 9, 19] },
  { from: [1960, 5, 1], to: [1960, 9, 17] },
  { from: [1987, 5, 10], to: [1987, 10, 10] },
  { from: [1988, 5, 8], to: [1988, 10, 8] },
];

function cmp(a: [number, number, number], b: [number, number, number]): number {
  return a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
}

export function standardOffsetMin(year: number, month: number, day: number): number {
  let offset = STANDARD_TIME_ERAS[0].offsetMin;
  for (const era of STANDARD_TIME_ERAS) {
    if (cmp([year, month, day], era.from) >= 0) offset = era.offsetMin;
  }
  return offset;
}

export function isDst(year: number, month: number, day: number): boolean {
  const d: [number, number, number] = [year, month, day];
  return DST_RANGES.some((r) => cmp(d, r.from) >= 0 && cmp(d, r.to) <= 0);
}

export interface WallClock {
  year: number;
  month: number; // 1–12
  day: number;
  hour: number;
  minute: number;
}

/** 벽시계 시각을 사주 계산용(진태양시 근사) 시각으로 변환 */
export function toCalculationTime(wall: WallClock): WallClock {
  let correction = 0;
  if (isDst(wall.year, wall.month, wall.day)) correction += 60;
  if (APPLY_APPARENT_SOLAR_TIME) {
    correction += standardOffsetMin(wall.year, wall.month, wall.day) - KOREA_MEAN_SOLAR_OFFSET_MIN;
  }
  const ms =
    Date.UTC(wall.year, wall.month - 1, wall.day, wall.hour, wall.minute) - correction * 60_000;
  const d = new Date(ms);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
  };
}
