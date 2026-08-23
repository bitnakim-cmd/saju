import { describe, expect, it } from "vitest";
import { calculateSaju } from "../calculate";
import { calculateCompatibility } from "../compatibility";
import { toCalculationTime } from "../korean-time";

describe("korean-time", () => {
  it("UTC+9 시기는 진태양시 -30분", () => {
    expect(toCalculationTime({ year: 2000, month: 1, day: 1, hour: 12, minute: 0 })).toEqual({
      year: 2000,
      month: 1,
      day: 1,
      hour: 11,
      minute: 30,
    });
  });

  it("UTC+8:30 시기(1954–1961)는 보정 없음", () => {
    expect(toCalculationTime({ year: 1957, month: 3, day: 1, hour: 12, minute: 0 })).toEqual({
      year: 1957,
      month: 3,
      day: 1,
      hour: 12,
      minute: 0,
    });
  });

  it("1988 서머타임 기간은 -1h -30m", () => {
    expect(toCalculationTime({ year: 1988, month: 7, day: 7, hour: 10, minute: 0 })).toEqual({
      year: 1988,
      month: 7,
      day: 7,
      hour: 8,
      minute: 30,
    });
  });

  it("보정으로 날짜가 넘어가면 전날로", () => {
    expect(toCalculationTime({ year: 2000, month: 1, day: 1, hour: 0, minute: 10 })).toEqual({
      year: 1999,
      month: 12,
      day: 31,
      hour: 23,
      minute: 40,
    });
  });
});

describe("calculateSaju — 만세력 대조", () => {
  it("2000-01-01 12:00 → 己卯 丙子 戊午 戊午 (입춘·소한 전이라 년주 1999, 월주 자월)", () => {
    const r = calculateSaju({ year: 2000, month: 1, day: 1, hour: 12, minute: 0 });
    expect(r.pillars.year.ganzhi).toBe("己卯");
    expect(r.pillars.month.ganzhi).toBe("丙子");
    expect(r.pillars.day.ganzhi).toBe("戊午");
    expect(r.pillars.hour?.ganzhi).toBe("戊午");
    expect(r.dayMaster.ko).toBe("무");
  });

  it("2000-06-15 12:00 → 년 庚辰 월 壬午 일 甲辰", () => {
    const r = calculateSaju({ year: 2000, month: 6, day: 15, hour: 12, minute: 0 });
    expect(r.pillars.year.ganzhi).toBe("庚辰");
    expect(r.pillars.month.ganzhi).toBe("壬午");
    expect(r.pillars.day.ganzhi).toBe("甲辰");
  });

  it("1949-10-01 12:00 → 일주 甲子", () => {
    const r = calculateSaju({ year: 1949, month: 10, day: 1, hour: 12, minute: 0 });
    expect(r.pillars.day.ganzhi).toBe("甲子");
  });

  it("1988-07-07 10:00 (서머타임) → 진시(辰)로 계산", () => {
    const r = calculateSaju({ year: 1988, month: 7, day: 7, hour: 10, minute: 0 });
    expect(r.calculationTime).toMatchObject({ hour: 8, minute: 30 });
    expect(r.pillars.hour?.zhi.hanja).toBe("辰");
  });

  it("23:40 출생은 보정 후 23:10 자시(子)", () => {
    const r = calculateSaju({ year: 2000, month: 1, day: 1, hour: 23, minute: 40 });
    expect(r.pillars.hour?.zhi.hanja).toBe("子");
  });

  it("시간 모름 → 시주 없이 오행 6자 집계", () => {
    const r = calculateSaju({ year: 2000, month: 6, day: 15 });
    expect(r.timeKnown).toBe(false);
    expect(r.pillars.hour).toBeNull();
    const total = Object.values(r.elementCounts).reduce((a, b) => a + b, 0);
    expect(total).toBe(6);
  });
});

describe("calculateCompatibility", () => {
  const person = (y: number, m: number, d: number) => {
    const r = calculateSaju({ year: y, month: m, day: d, hour: 12 });
    return { dayGan: r.pillars.day.gan, dayZhi: r.pillars.day.zhi };
  };

  it("대칭이다", () => {
    const a = person(2000, 1, 1);
    const b = person(2000, 6, 15);
    expect(calculateCompatibility(a, b)).toEqual(calculateCompatibility(b, a));
  });

  it("戊午 × 甲辰: 목극토 다른? 같은 양 → tempering", () => {
    // 戊(토,양) vs 甲(목,양): 木克土, 같은 음양 → tempering
    const r = calculateCompatibility(person(2000, 1, 1), person(2000, 6, 15));
    expect(r.typeKey).toBe("tempering");
    expect(r.score).toBeGreaterThan(0);
    expect(r.score).toBeLessThanOrEqual(100);
  });

  it("일지 충이면 감점된다 (子 × 午)", () => {
    // 甲子(1949-10-01) vs 戊午(2000-01-01): 목극토 같은 양 → tempering 64, 子午충 -8
    const r = calculateCompatibility(person(1949, 10, 1), person(2000, 1, 1));
    expect(r.typeKey).toBe("tempering");
    expect(r.branchBonus).toBe("충");
    expect(r.score).toBe(56);
  });
});
