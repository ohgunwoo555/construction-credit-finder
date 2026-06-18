export interface Company {
  no: number;
  name: string;
  ceo: string | null;
  loc: string | null;
  biz: string | null;
  cap: number | null;
  r_tg: number | null;
  r_tm: number | null;
  r_gc: number | null;
  r_ss: number | null;
  r_jg: number | null;
  grade?: string | null;
  grade_review?: boolean;
}

// companies.json 을 클라이언트에서 fetch 로 읽는다 (정적 파일, 외부 DB 없음).
export async function loadCompanies(): Promise<Company[]> {
  const res = await fetch("/data/companies.json", { cache: "force-cache" });
  if (!res.ok) throw new Error("companies.json 을 불러오지 못했습니다");
  return (await res.json()) as Company[];
}

// 5개 공종 순위 중 가장 높은(작은) 값을 대표순위로.
export function bestRank(d: Company): number | null {
  const ranks = [d.r_tg, d.r_tm, d.r_gc, d.r_ss, d.r_jg].filter(
    (x): x is number => !!x
  );
  return ranks.length ? Math.min(...ranks) : null;
}
