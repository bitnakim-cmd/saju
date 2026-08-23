"use client";

import { useEffect } from "react";

/**
 * 결과 생성 직후(?mine=1)에만 렌더되어, 이 결과를 "내 결과"로 로컬에 기억한다.
 * 남의 결과 링크를 열람할 때는 렌더되지 않으므로 덮어쓸 일이 없다.
 */
export function RememberProfile({ profileId, name }: { profileId: string; name: string }) {
  useEffect(() => {
    window.localStorage.setItem("saju.profileId", profileId);
    window.localStorage.setItem("saju.profileName", name);
  }, [profileId, name]);
  return null;
}
