"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function TabBar() {
  const pathname = usePathname();
  const isRegister = pathname === "/";
  const isResult = pathname.startsWith("/result");

  return (
    <div className="tabbar">
      <Link href="/" className={`tab ${isRegister ? "active" : ""}`}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M4 20 L15 9 a2.5 2.5 0 0 0-3.5-3.5 L2 16 v4 h4Z" />
          <path d="M13 6.5 L17.5 11" />
        </svg>
        사주 등록
      </Link>
      <Link href="/result" className={`tab ${isResult ? "active" : ""}`}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M12 3c-4 3-4 15 0 18M12 3c4 3 4 15 0 18M3 12h18" />
          <circle cx="12" cy="12" r="9" />
        </svg>
        사주 결과
      </Link>
    </div>
  );
}
