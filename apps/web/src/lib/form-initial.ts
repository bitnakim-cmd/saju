import type { ProfileFormInitial } from "@/components/ProfileForm";
import type { ProfileRecord } from "@/lib/store";

/** 저장된 프로필 → 폼 프리필 값 (잘못 입력했을 때 수정 재입력용) */
export function toFormInitial(p: ProfileRecord): ProfileFormInitial {
  const [year, month, day] = p.birth_date.split("-").map(Number);
  let hour: number | null = null;
  let minute: number | null = null;
  if (p.birth_time) {
    const [h, m] = p.birth_time.split(":").map(Number);
    hour = h;
    minute = m;
  }
  return { name: p.name, gender: p.gender, year, month, day, hour, minute };
}
