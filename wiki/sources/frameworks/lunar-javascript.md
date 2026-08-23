---
title: "lunar-javascript — 음력·팔자·절기 계산 라이브러리 (MIT)"
type: source
category: frameworks
url: "https://github.com/6tail/lunar-javascript"
author: "6tail"
created: 2026-08-23
tags: [만세력, 팔자, 절기, MIT]
domains: [saju-engine]
status: active
---

## 왜 중요한가

사주 계산 엔진을 자체 구현하지 않고도 AGPL 오염 없이(MIT) 팔자·절기 계산을 해결해 주는 유일한 현실적 후보였다. [[pages/decisions/dec-0001-saju-engine-lunar-javascript]]의 직접 근거.

## 발췌 / 스냅샷

- 패키지: `lunar-javascript@1.7.7`, license `MIT` (node_modules package.json 에서 2026-08-23 확인)
- 기능: 양력↔음력 변환, 팔자(八字, `EightChar` — 년·월·일·시 간지), 절기(節氣) 시각, 대운(運), 신살 등 중국 전통 역법 전반
- API 예: `Solar.fromYmdHms(y,m,d,h,i,s).getLunar().getEightChar()` → `getYearGan()/getYearZhi()/…/getTimeZhi()`
- Java `lunar` 라이브러리의 JS 포팅. 중국권 만세력 앱에서 널리 사용

## 핵심 주장

- 절기 기반 월주 전환, 입춘 기준 년주 전환 등 명리 규칙을 내장해 검증 부담이 작다
- 중국 표준시(CST, UTC+8) 중심 설계 — 한국 시간대·서머타임·진태양시 보정은 호출 전에 자체 처리 필요
- 절기 시각이 CST 기준이므로 절기 경계 ±30분 이내 출생은 한국 만세력과 월주가 어긋날 수 있다

## 인용한 곳 (Cited by)

- [[pages/decisions/dec-0001-saju-engine-lunar-javascript]]
- [[pages/decisions/dec-0002-interpretation-rule-table]]
