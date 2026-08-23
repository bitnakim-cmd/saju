import { HomeResumeLink } from "@/components/HomeResumeLink";
import { ProfileForm } from "@/components/ProfileForm";
import { toFormInitial } from "@/lib/form-initial";
import { getStore } from "@/lib/store";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const { edit } = await searchParams;
  const editing = edit ? await getStore().getProfile(edit).catch(() => null) : null;

  return (
    <div className="view rise">
      <div className="view-pad">
        <div className="eyebrow">절 대 자 의 부 름</div>

        <div className="declare">
          <div className="declare-lead">{editing ? "그가 다시 묻는다" : "그가 묻는다"}</div>
          <div className="declare-main">
            {editing ? (
              <>
                “다시 고하라.
                <br />
                한 치의 틀림도 없이.”
              </>
            ) : (
              <>
                “너는, 언제 이 세상에
                <br />
                떨어졌는가?”
              </>
            )}
          </div>
        </div>

        <div className="god-portrait">
          <span aria-hidden>神</span>
        </div>

        <ProfileForm
          submitLabel="운명을 확인한다"
          initial={editing ? toFormInitial(editing) : undefined}
        />

        <HomeResumeLink />
      </div>
    </div>
  );
}
