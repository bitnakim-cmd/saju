"use client";

import { useEffect, useState } from "react";

/** 저장된 내 결과가 있으면 홈 하단에 다시보기 링크를 띄운다 */
export function HomeResumeLink() {
  const [saved, setSaved] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    const id = window.localStorage.getItem("saju.profileId");
    const name = window.localStorage.getItem("saju.profileName");
    if (id) setSaved({ id, name: name ?? "나" });
  }, []);

  if (!saved) return null;
  return (
    <a
      href={`/result/${saved.id}`}
      style={{
        display: "block",
        width: "100%",
        textAlign: "center",
        padding: "12px 0 2px",
        fontSize: 12.5,
        fontWeight: 600,
        color: "oklch(0.65 0.01 140)",
        textDecoration: "none",
      }}
    >
      {saved.name}의 지난 사주 결과 다시 보기 →
    </a>
  );
}
