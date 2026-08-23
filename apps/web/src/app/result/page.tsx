"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";

function subscribe() {
  return () => {};
}
function getSnapshot() {
  return window.localStorage.getItem("saju.profileId");
}
function getServerSnapshot() {
  return null;
}

export default function ResultIndexPage() {
  const router = useRouter();
  const savedId = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    if (savedId) router.replace(`/result/${savedId}`);
  }, [savedId, router]);

  if (savedId) return null;

  return (
    <div className="view rise">
      <div className="empty-state">
        <div className="empty-icon">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M12 3c-4 3-4 15 0 18M12 3c4 3 4 15 0 18M3 12h18" />
            <circle cx="12" cy="12" r="9" />
          </svg>
        </div>
        <p className="desc">사주를 등록하고 결과를 확인하세요</p>
        <div className="actions">
          <Link href="/" className="btn btn-primary">
            사주 등록하기
          </Link>
        </div>
      </div>
    </div>
  );
}
