import type { CompatTypeKey } from "@/lib/saju/compatibility";

export interface CompatTypeContent {
  title: string;
  /** 한 줄 요약 */
  line: string;
  description: string;
  emoji: string;
}

export const COMPAT_TYPES: Record<CompatTypeKey, CompatTypeContent> = {
  wildfire: {
    title: "들불",
    line: "만나면 걷잡을 수 없이 번지는 사이",
    description:
      "활활 타오르는 열정의 사이예요. 같이 있으면 계획에 없던 일을 벌이게 되고, 서로에게 불꽃처럼 강렬한 영향을 주고받아요. 식지만 않게 하면 평생 가는 조합이에요.",
    emoji: "🔥",
  },
  lake: {
    title: "잔잔한 호수",
    line: "말없이 서로를 채워주는 사이",
    description:
      "잔잔하고 편안한 사이예요. 한쪽이 마르면 다른 쪽이 조용히 흘러들어 수위를 맞춰 줘요. 함께 있으면 마음이 놓이고, 오래도록 편안하게 이어져요.",
    emoji: "🌊",
  },
  mirror: {
    title: "마주 선 거울",
    line: "소름 돋게 닮은 사이",
    description:
      "소름 돋게 닮은 사이예요. 취향도 화나는 포인트도 비슷해서 설명이 필요 없어요. 단점까지 닮아서 싸우면 거울과 싸우는 기분이지만, 서로를 보며 배우면 최강의 아군이 돼요.",
    emoji: "🪞",
  },
  "deep-root": {
    title: "한 뿌리 두 가지",
    line: "다르게 자랐지만 같은 곳에서 나온 사이",
    description:
      "다르게 자랐지만 같은 곳에서 나온 사이예요. 오래 안 봐도 어색하지 않고, 결정적인 순간엔 늘 같은 편에 서 있어요. 서로 다른 가지가 그늘을 넓혀 줘요.",
    emoji: "🌿",
  },
  tempering: {
    title: "담금질",
    line: "부딪히며 서로를 단련하는 사이",
    description:
      "부딪히며 서로를 단련하는 사이예요. 만나면 논쟁이 붙고 허점을 정확히 찌르지만, 돌아보면 나를 가장 성장시킨 게 이 사람이에요. 불꽃이 튀는 건 쇠가 강해지고 있다는 뜻이에요.",
    emoji: "⚒️",
  },
  "crossed-stars": {
    title: "엇갈린 별자리",
    line: "궤도가 달라 더 애틋한 사이",
    description:
      "타이밍이 자주 어긋나는 사이예요. 서로 다르게 움직이고 가끔은 전혀 이해하지 못하지만, 궤도가 겹치는 밤의 대화는 다른 누구와도 나눌 수 없어요.",
    emoji: "✨",
  },
};
