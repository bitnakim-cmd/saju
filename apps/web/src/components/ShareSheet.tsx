"use client";

import { useState } from "react";

/** 프로토타입의 바텀시트 공유 UI */
export function ShareSheet({ profileId, title }: { profileId: string; title: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const url = () => `${window.location.origin}/invite/${profileId}`;
  const shareText = () =>
    `나는 『${title}』에 빙의했다. 너는 누구인지, 우리 궁합은 어떤지 확인해 봐.`;

  async function copy(showToast?: string) {
    try {
      await navigator.clipboard.writeText(url());
    } catch {
      window.prompt("아래 링크를 복사하세요", url());
      return;
    }
    if (showToast) {
      setToast(showToast);
      setTimeout(() => setToast(null), 2500);
    } else {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  function openWindow(u: string) {
    window.open(u, "_blank", "noopener");
  }

  const apps = [
    {
      label: "카카오톡",
      bg: "#FEE500",
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="#191919">
          <path d="M12 4C7 4 3 7.1 3 11c0 2.4 1.6 4.6 4 5.8l-.9 3.4c-.1.3.3.6.6.4l4-2.7c.4 0 .8.1 1.3.1 5 0 9-3.1 9-7S17 4 12 4Z" />
        </svg>
      ),
      onClick: () => copy("링크를 복사했어요 — 카카오톡에 붙여넣어 공유하세요"),
    },
    {
      label: "인스타그램",
      bg: "linear-gradient(135deg,#f58529,#dd2a7b,#8134af,#515bd4)",
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="#fff" stroke="none" />
        </svg>
      ),
      onClick: () => copy("링크를 복사했어요 — 인스타그램에 붙여넣어 공유하세요"),
    },
    {
      label: "X",
      bg: "#171717",
      border: true,
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="#fff">
          <path d="M17.9 3H21l-6.8 7.8L22.2 21h-6.3l-4.9-6.4L5.4 21H2.2l7.3-8.3L2 3h6.4l4.4 5.9L17.9 3Zm-1.1 16.1h1.7L7.6 4.8H5.8l11 14.3Z" />
        </svg>
      ),
      onClick: () =>
        openWindow(
          `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText())}&url=${encodeURIComponent(url())}`,
        ),
    },
    {
      label: "문자메시지",
      bg: "#39D97F",
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2">
          <path d="M21 12a8 8 0 0 1-8 8H4l2.3-2.7A8 8 0 1 1 21 12Z" />
        </svg>
      ),
      onClick: () => {
        window.location.href = `sms:?&body=${encodeURIComponent(`${shareText()} ${url()}`)}`;
      },
    },
    {
      label: "페이스북",
      bg: "#1877F2",
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="#fff">
          <path d="M14 8.5V7c0-.8.2-1.2 1.3-1.2H17V3h-2.6C11.6 3 10.5 4.4 10.5 7v1.5H8.5V12h2V21h3.5v-9h2.6l.4-3.5H14Z" />
        </svg>
      ),
      onClick: () =>
        openWindow(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url())}`),
    },
    {
      label: "밴드",
      bg: "#3DDC97",
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2">
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v8M8 12h8" />
        </svg>
      ),
      onClick: () => copy("링크를 복사했어요 — 밴드에 붙여넣어 공유하세요"),
    },
    {
      label: "더보기",
      bg: "#2A2A2A",
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="#fff">
          <circle cx="5" cy="12" r="1.8" />
          <circle cx="12" cy="12" r="1.8" />
          <circle cx="19" cy="12" r="1.8" />
        </svg>
      ),
      onClick: async () => {
        if (navigator.share) {
          try {
            await navigator.share({ title: "N번째 나", text: shareText(), url: url() });
          } catch {
            /* 시트 닫음 */
          }
        } else {
          copy();
        }
      },
    },
  ];

  return (
    <>
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="6" cy="12" r="2.5" />
            <circle cx="17" cy="6" r="2.5" />
            <circle cx="17" cy="18" r="2.5" />
            <path d="m8.3 10.8 6.4-3.6M8.3 13.2l6.4 3.6" />
          </svg>
          친구에게 결과 공유
        </button>
      </div>

      <div
        className={`share-overlay ${open ? "open" : ""}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(false);
        }}
      >
        <div className="share-sheet" role="dialog" aria-label="공유하기">
          <div className="share-handle" />
          <div className="share-title">공유하기</div>
          <div className="share-apps">
            {apps.map((app) => (
              <button key={app.label} type="button" className="share-app" onClick={app.onClick}>
                <span
                  className="share-app-icon"
                  style={{
                    background: app.bg,
                    border: app.border ? "1px solid oklch(1 0 0 / 0.15)" : undefined,
                  }}
                >
                  {app.icon}
                </span>
                <span className="share-app-label">{app.label}</span>
              </button>
            ))}
          </div>
          {toast ? <p className="share-toast">{toast}</p> : null}
          <div className="share-divider" />
          <div className="share-copy-row">
            <svg
              className="share-copy-icon"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
              <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
            </svg>
            <p className="share-copy-url" suppressHydrationWarning>
              /invite/{profileId.slice(0, 12)}…
            </p>
            <button
              type="button"
              className={`share-copy-btn ${copied ? "copied" : ""}`}
              onClick={() => copy()}
            >
              {copied ? "복사됨" : "복사"}
            </button>
          </div>
          <button type="button" className="share-cancel" onClick={() => setOpen(false)}>
            닫기
          </button>
        </div>
      </div>
    </>
  );
}
