import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { SajuResult } from "@/lib/saju/calculate";
import type { CompatTypeKey } from "@/lib/saju/compatibility";

/**
 * 데이터 스토어.
 * Supabase 환경변수가 있으면 Supabase(service role, RLS 우회)를 쓰고,
 * 없으면 개발용 인메모리 스토어로 동작한다(재시작 시 초기화).
 */

export interface ProfileRecord {
  id: string;
  name: string;
  gender: "M" | "F";
  birth_date: string;
  birth_time: string | null;
  saju: SajuResult;
  day_gan: string;
  day_zhi: string;
  created_at: string;
}

export interface RelationRecord {
  id: string;
  inviter_id: string;
  invitee_id: string;
  compat_type: CompatTypeKey;
  score: number;
  branch_bonus: string | null;
  created_at: string;
}

export interface FriendEntry {
  relation: RelationRecord;
  other: ProfileRecord;
}

export type NewProfile = Omit<ProfileRecord, "id" | "created_at">;
export type NewRelation = Omit<RelationRecord, "id" | "created_at">;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** 외부 입력 id가 PostgREST 필터 문자열에 들어가므로 UUID 형식만 통과시킨다 */
export function isValidId(id: string): boolean {
  return UUID_RE.test(id);
}

interface Store {
  createProfile(data: NewProfile): Promise<ProfileRecord>;
  getProfile(id: string): Promise<ProfileRecord | null>;
  createRelation(data: NewRelation): Promise<void>;
  getRelationBetween(aId: string, bId: string): Promise<RelationRecord | null>;
  /** profileId 가 초대했거나 초대받은 모든 관계 + 상대 프로필 */
  getFriends(profileId: string): Promise<FriendEntry[]>;
}

// ---------- Supabase ----------

function supabaseStore(client: SupabaseClient): Store {
  return {
    async createProfile(data) {
      const { data: row, error } = await client
        .from("profiles")
        .insert(data)
        .select()
        .single();
      if (error) throw new Error(`프로필 저장 실패: ${error.message}`);
      return row as ProfileRecord;
    },
    async getProfile(id) {
      if (!isValidId(id)) return null;
      const { data: row, error } = await client
        .from("profiles")
        .select()
        .eq("id", id)
        .maybeSingle();
      if (error) throw new Error(`프로필 조회 실패: ${error.message}`);
      return (row as ProfileRecord) ?? null;
    },
    async createRelation(data) {
      const { error } = await client
        .from("relations")
        .upsert(data, { onConflict: "inviter_id,invitee_id", ignoreDuplicates: true });
      if (error) throw new Error(`관계 저장 실패: ${error.message}`);
    },
    async getRelationBetween(aId, bId) {
      if (!isValidId(aId) || !isValidId(bId)) return null;
      const { data: rows, error } = await client
        .from("relations")
        .select()
        .or(
          `and(inviter_id.eq.${aId},invitee_id.eq.${bId}),and(inviter_id.eq.${bId},invitee_id.eq.${aId})`,
        )
        .limit(1);
      if (error) throw new Error(`관계 조회 실패: ${error.message}`);
      return (rows?.[0] as RelationRecord) ?? null;
    },
    async getFriends(profileId) {
      if (!isValidId(profileId)) return [];
      const { data: rows, error } = await client
        .from("relations")
        .select()
        .or(`inviter_id.eq.${profileId},invitee_id.eq.${profileId}`)
        .order("score", { ascending: false });
      if (error) throw new Error(`관계도 조회 실패: ${error.message}`);
      const relations = (rows ?? []) as RelationRecord[];
      const otherIds = relations.map((r) =>
        r.inviter_id === profileId ? r.invitee_id : r.inviter_id,
      );
      if (otherIds.length === 0) return [];
      const { data: profiles, error: pErr } = await client
        .from("profiles")
        .select()
        .in("id", otherIds);
      if (pErr) throw new Error(`관계도 프로필 조회 실패: ${pErr.message}`);
      const byId = new Map((profiles as ProfileRecord[]).map((p) => [p.id, p]));
      return relations.flatMap((relation) => {
        const other = byId.get(
          relation.inviter_id === profileId ? relation.invitee_id : relation.inviter_id,
        );
        return other ? [{ relation, other }] : [];
      });
    },
  };
}

// ---------- 개발용 인메모리 ----------

interface MemoryDb {
  profiles: Map<string, ProfileRecord>;
  relations: Map<string, RelationRecord>;
}

function memoryStore(): Store {
  const g = globalThis as typeof globalThis & { __sajuMemoryDb?: MemoryDb };
  g.__sajuMemoryDb ??= { profiles: new Map(), relations: new Map() };
  const db = g.__sajuMemoryDb;

  return {
    async createProfile(data) {
      const row: ProfileRecord = {
        ...data,
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
      };
      db.profiles.set(row.id, row);
      return row;
    },
    async getProfile(id) {
      return db.profiles.get(id) ?? null;
    },
    async createRelation(data) {
      const dup = [...db.relations.values()].some(
        (r) => r.inviter_id === data.inviter_id && r.invitee_id === data.invitee_id,
      );
      if (dup) return;
      const row: RelationRecord = {
        ...data,
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
      };
      db.relations.set(row.id, row);
    },
    async getRelationBetween(aId, bId) {
      return (
        [...db.relations.values()].find(
          (r) =>
            (r.inviter_id === aId && r.invitee_id === bId) ||
            (r.inviter_id === bId && r.invitee_id === aId),
        ) ?? null
      );
    },
    async getFriends(profileId) {
      return [...db.relations.values()]
        .filter((r) => r.inviter_id === profileId || r.invitee_id === profileId)
        .sort((a, b) => b.score - a.score)
        .flatMap((relation) => {
          const other = db.profiles.get(
            relation.inviter_id === profileId ? relation.invitee_id : relation.inviter_id,
          );
          return other ? [{ relation, other }] : [];
        });
    },
  };
}

export function getStore(): Store {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    return supabaseStore(
      createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }),
    );
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("Supabase 환경변수(NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)가 없습니다.");
  }
  console.warn("[store] Supabase 환경변수 없음 — 개발용 인메모리 스토어 사용 (재시작 시 초기화)");
  return memoryStore();
}
