"use client";

import { useState } from "react";
import { COMPAT_TYPES } from "@/lib/content/compatibility-types";
import type { CompatTypeKey } from "@/lib/saju/compatibility";

/** 프로토타입의 궁합 유형 안내 아코디언 */
export function TypeGuide({ typeKeys }: { typeKeys: CompatTypeKey[] }) {
  const [open, setOpen] = useState(false);
  if (typeKeys.length === 0) return null;

  return (
    <div className="type-guide">
      <button type="button" className="type-header" onClick={() => setOpen((v) => !v)}>
        <span className="type-header-label">궁합 유형 안내</span>
        <svg
          className={`type-chevron ${open ? "open" : ""}`}
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {open ? (
        <div className="type-body">
          {typeKeys.map((key) => {
            const t = COMPAT_TYPES[key];
            return (
              <div key={key} className="type-entry">
                <b>{t.title}</b> — {t.line}. {t.description}
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
