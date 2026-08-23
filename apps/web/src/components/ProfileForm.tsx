"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { submitProfile, type FormState } from "@/app/actions";

const CURRENT_YEAR = 2026;
const MAX_BIRTH_YEAR = CURRENT_YEAR - 14; // 만 14세 미만은 목록에서 제외
const MIN_BIRTH_YEAR = 1930;
const YEARS = Array.from(
  { length: MAX_BIRTH_YEAR - MIN_BIRTH_YEAR + 1 },
  (_, i) => MAX_BIRTH_YEAR - i,
);
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

const CONSENTS = [
  { key: "consentUse", label: "입력한 정보를 캐릭터 생성에 이용하는 것에 동의합니다" },
  {
    key: "consentPrivacy",
    linkText: "개인정보 처리방침",
    href: "/privacy",
    suffix: "에 동의합니다",
  },
  { key: "consentTerms", linkText: "이용약관", href: "/terms", suffix: "에 동의합니다" },
  { key: "consentAge", label: "만 14세 이상입니다" },
] as const;

function Check({ checked }: { checked: boolean }) {
  return (
    <span className={`checkbox ${checked ? "checked" : ""}`} aria-hidden>
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" strokeWidth="3.5">
        <path d="M4 12.5 10 18.5 20 6" />
      </svg>
    </span>
  );
}

export interface ProfileFormInitial {
  name: string;
  gender: "F" | "M";
  year: number;
  month: number;
  day: number;
  hour: number | null;
  minute: number | null;
}

export function ProfileForm({
  inviterId,
  submitLabel,
  initial,
}: {
  inviterId?: string;
  submitLabel: string;
  initial?: ProfileFormInitial;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(submitProfile, {
    error: null,
  });
  const [timeUnknown, setTimeUnknown] = useState(initial ? initial.hour === null : false);
  const [gender, setGender] = useState<"F" | "M" | "">(initial?.gender ?? "");
  const [consents, setConsents] = useState<Record<string, boolean>>({});
  const allChecked = CONSENTS.every((c) => consents[c.key]);

  function toggleAll() {
    const next = !allChecked;
    setConsents(Object.fromEntries(CONSENTS.map((c) => [c.key, next])));
  }

  function toggleConsent(key: string) {
    setConsents((c) => ({ ...c, [key]: !c[key] }));
  }

  return (
    <form action={formAction} className="form">
      {inviterId ? <input type="hidden" name="inviterId" value={inviterId} /> : null}
      <input type="hidden" name="gender" value={gender} />
      {CONSENTS.map((c) =>
        consents[c.key] ? <input key={c.key} type="hidden" name={c.key} value="on" /> : null,
      )}
      {timeUnknown ? <input type="hidden" name="timeUnknown" value="on" /> : null}

      <div className="field">
        <div className="field-label">이름 또는 별명 — 관계도에 표시돼요</div>
        <input
          name="name"
          maxLength={20}
          required
          placeholder="이름을 입력하세요"
          defaultValue={initial?.name}
          className="input"
        />
      </div>

      <div className="field">
        <div className="field-label">태어난 날</div>
        <div className="field-row">
          <select name="year" defaultValue={initial?.year ?? ""} required aria-label="연도" className="input">
            <option value="" disabled>
              연도
            </option>
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}년
              </option>
            ))}
          </select>
          <select name="month" defaultValue={initial?.month ?? ""} required aria-label="월" className="input">
            <option value="" disabled>
              월
            </option>
            {MONTHS.map((m) => (
              <option key={m} value={m}>
                {m}월
              </option>
            ))}
          </select>
          <select name="day" defaultValue={initial?.day ?? ""} required aria-label="일" className="input">
            <option value="" disabled>
              일
            </option>
            {DAYS.map((d) => (
              <option key={d} value={d}>
                {d}일
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="field">
        <div className="field-label-row">
          <div className="field-label">태어난 시간</div>
          <button
            type="button"
            className="inline-check"
            style={{ appearance: "none", background: "none", border: "none", padding: 0 }}
            onClick={() => setTimeUnknown((v) => !v)}
            aria-pressed={timeUnknown}
          >
            <Check checked={timeUnknown} />
            시간 모름
          </button>
        </div>
        <div className="field-row">
          <select
            name="hour"
            defaultValue={initial?.hour ?? ""}
            aria-label="시"
            disabled={timeUnknown}
            required={!timeUnknown}
            className="input"
          >
            <option value="" disabled>
              {timeUnknown ? "모름" : "시"}
            </option>
            {HOURS.map((h) => (
              <option key={h} value={h}>
                {h}시
              </option>
            ))}
          </select>
          <select
            name="minute"
            defaultValue={initial?.minute ?? 0}
            aria-label="분"
            disabled={timeUnknown}
            className="input"
          >
            {MINUTES.map((m) => (
              <option key={m} value={m}>
                {String(m).padStart(2, "0")}분
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="field">
        <div className="field-label">성별</div>
        <div className="toggle-group" role="radiogroup" aria-label="성별">
          {(
            [
              ["F", "여성"],
              ["M", "남성"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={gender === value}
              className={`toggle ${gender === value ? "selected" : ""}`}
              onClick={() => setGender(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="consent">
        <button type="button" className="consent-all-btn consent-all" onClick={toggleAll} style={{ appearance: "none", background: "none", border: "none", padding: 0, paddingBottom: 12, width: "100%", textAlign: "left", color: "inherit", font: "inherit", cursor: "pointer" }}>
          <Check checked={allChecked} />
          전체 동의합니다
        </button>
        {CONSENTS.map((c) => (
          <div
            key={c.key}
            role="button"
            tabIndex={0}
            className="consent-row"
            onClick={() => toggleConsent(c.key)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") toggleConsent(c.key);
            }}
            aria-pressed={consents[c.key] ?? false}
          >
            <Check checked={consents[c.key] ?? false} />
            <span className="consent-label">
              <span className="consent-required">필수</span>
              {"href" in c ? (
                <>
                  <Link href={c.href} className="consent-link-text" onClick={(e) => e.stopPropagation()}>
                    {c.linkText}
                  </Link>
                  {c.suffix}
                </>
              ) : (
                c.label
              )}
            </span>
          </div>
        ))}
      </div>

      {state.error ? <p className="error-note">{state.error}</p> : null}

      <div className="actions" style={{ marginTop: 16 }}>
        <button
          type="submit"
          disabled={pending || !allChecked || gender === ""}
          className="btn btn-primary"
        >
          {pending ? "운명을 읽는 중…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
