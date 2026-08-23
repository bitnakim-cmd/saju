"use server";

import { redirect } from "next/navigation";
import { calculateSaju } from "@/lib/saju/calculate";
import { calculateCompatibility } from "@/lib/saju/compatibility";
import { getStore } from "@/lib/store";

export interface FormState {
  error: string | null;
}

function fail(message: string): FormState {
  return { error: message };
}

export async function submitProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  const gender = String(formData.get("gender") ?? "");
  const year = Number(formData.get("year"));
  const month = Number(formData.get("month"));
  const day = Number(formData.get("day"));
  const timeUnknown = formData.get("timeUnknown") === "on";
  const hour = Number(formData.get("hour"));
  const minute = Number(formData.get("minute"));
  const inviterId = String(formData.get("inviterId") ?? "") || null;

  if (!name || name.length > 20) return fail("이름을 1~20자로 알려줘요.");
  if (gender !== "M" && gender !== "F") return fail("성별을 선택해 줘요.");
  if (!Number.isInteger(year) || year < 1900 || year > new Date().getFullYear())
    return fail("태어난 해를 다시 확인해 줘요.");
  const daysInMonth = new Date(year, month, 0).getDate();
  if (!Number.isInteger(month) || month < 1 || month > 12) return fail("태어난 달을 다시 확인해 줘요.");
  if (!Number.isInteger(day) || day < 1 || day > daysInMonth)
    return fail("태어난 날을 다시 확인해 줘요.");
  if (!timeUnknown && (!Number.isInteger(hour) || hour < 0 || hour > 23))
    return fail("태어난 시간을 선택하거나 '모름'에 체크해 줘요.");
  const consentKeys = ["consentUse", "consentPrivacy", "consentTerms", "consentAge"];
  if (!consentKeys.every((k) => formData.get(k) === "on"))
    return fail("필수 동의 항목에 모두 체크해 줘요.");

  const saju = calculateSaju({
    year,
    month,
    day,
    ...(timeUnknown ? {} : { hour, minute: Number.isInteger(minute) ? minute : 0 }),
  });

  const store = getStore();

  const profile = await store.createProfile({
    name,
    gender,
    birth_date: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    birth_time: timeUnknown
      ? null
      : `${String(hour).padStart(2, "0")}:${String(minute || 0).padStart(2, "0")}`,
    saju,
    day_gan: saju.pillars.day.gan.hanja,
    day_zhi: saju.pillars.day.zhi.hanja,
  });

  const params = new URLSearchParams({ mine: "1" });
  if (inviterId) {
    const inviter = await store.getProfile(inviterId);
    if (inviter) {
      const compat = calculateCompatibility(
        { dayGan: inviter.saju.pillars.day.gan, dayZhi: inviter.saju.pillars.day.zhi },
        { dayGan: saju.pillars.day.gan, dayZhi: saju.pillars.day.zhi },
      );
      await store.createRelation({
        inviter_id: inviter.id,
        invitee_id: profile.id,
        compat_type: compat.typeKey,
        score: compat.score,
        branch_bonus: compat.branchBonus,
      });
      params.set("with", inviter.id);
    }
  }

  redirect(`/result/${profile.id}?${params.toString()}`);
}
