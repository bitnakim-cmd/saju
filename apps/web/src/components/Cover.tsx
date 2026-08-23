/** 결과 상단 커버 — 캐릭터 일러스트가 준비되면 img 로 교체한다 */
export function Cover({ hanja, name }: { hanja: string; name: string }) {
  return (
    <div className="cover" role="img" aria-label={`${name} 일러스트 준비 중`}>
      <span className="cover-hanja" aria-hidden>
        {hanja}
      </span>
      <div className="cover-fade" />
      <div className="cover-badge">
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
        일러스트 준비 중
      </div>
    </div>
  );
}
