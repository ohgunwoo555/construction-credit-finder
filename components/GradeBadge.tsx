import { gradeBadgeClass } from "@/lib/grades";

export default function GradeBadge({
  grade,
  review,
}: {
  grade?: string | null;
  review?: boolean;
}) {
  if (!grade) {
    return <span className="gbadge g-none">미평정</span>;
  }
  return (
    <>
      <span className={`gbadge ${gradeBadgeClass(grade)}`}>{grade}</span>
      {review ? <span className="review">검수</span> : null}
    </>
  );
}
