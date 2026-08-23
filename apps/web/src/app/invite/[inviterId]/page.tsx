import { notFound } from "next/navigation";
import { ProfileForm } from "@/components/ProfileForm";
import { DAY_MASTERS } from "@/lib/content/day-masters";
import { toFormInitial } from "@/lib/form-initial";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function InvitePage({
  params,
  searchParams,
}: {
  params: Promise<{ inviterId: string }>;
  searchParams: Promise<{ edit?: string }>;
}) {
  const { inviterId } = await params;
  const { edit } = await searchParams;
  const store = getStore();
  const inviter = await store.getProfile(inviterId).catch(() => null);
  if (!inviter) notFound();
  const editing = edit ? await store.getProfile(edit).catch(() => null) : null;

  const master = DAY_MASTERS[inviter.day_gan];

  return (
    <div className="view rise">
      <div className="view-pad">
        <div className="eyebrow">운 명 의 초 대</div>

        <div className="declare">
          <div className="declare-lead">
            『{master?.title}』 {inviter.name}이(가) 묻는다
          </div>
          <div className="declare-main">
            “너는 어떤 존재에
            <br />
            빙의했는가?”
          </div>
        </div>

        <div className="god-portrait">
          <span aria-hidden>{master?.hanja ?? "神"}</span>
        </div>

        <p style={{ margin: 0, fontSize: 12, color: "oklch(0.6 0.01 140)", textAlign: "center" }}>
          생시를 고하면 당신의 풀이와 {inviter.name}님과의 궁합이 함께 내려집니다
        </p>

        <ProfileForm
          inviterId={inviter.id}
          submitLabel="운명을 확인한다"
          initial={editing ? toFormInitial(editing) : undefined}
        />
      </div>
    </div>
  );
}
