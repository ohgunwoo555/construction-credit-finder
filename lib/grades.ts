// 등급 우선순위 배열 (작을수록 상위)
export const GRADE_ORDER = [
  "AAA",
  "AA+",
  "AA0",
  "AA",
  "AA-",
  "A+",
  "A0",
  "A",
  "A-",
  "BBB+",
  "BBB",
  "BBB-",
  "BB+",
  "BB",
  "BB-",
  "B+",
  "B",
  "B-",
  "CCC",
  "CC",
  "C",
  "D",
] as const;

export type GradeBucket =
  | "AA급 이상"
  | "A급"
  | "BBB급"
  | "BB급 이하"
  | "none";

// 배열 인덱스. 없으면 999(맨 뒤).
export function gradeRank(g?: string | null): number {
  if (!g) return 999;
  const i = GRADE_ORDER.indexOf(g as (typeof GRADE_ORDER)[number]);
  return i < 0 ? 999 : i;
}

// 분류 버킷
export function gradeBucket(g?: string | null): GradeBucket {
  if (!g) return "none";
  if (g.startsWith("AA") || g.startsWith("AAA")) return "AA급 이상";
  if (g.startsWith("A")) return "A급";
  if (g.startsWith("BBB")) return "BBB급";
  return "BB급 이하";
}

// 배지 색상 클래스: AA계열=초록, A계열=파랑, BBB=주황, BB이하=빨강, 없음=회색
export function gradeBadgeClass(g?: string | null): string {
  if (!g) return "g-none";
  if (g.startsWith("AAA") || g.startsWith("AA")) return "g-aa";
  if (g.startsWith("A")) return "g-a";
  if (g.startsWith("BBB")) return "g-bbb";
  if (g.startsWith("BB") || g.startsWith("B")) return "g-bb";
  return "g-none";
}
