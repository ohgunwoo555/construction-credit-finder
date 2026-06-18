"use client";

export interface FilterState {
  q: string;
  loc: string;
  grade: string;
}

export default function Filters({
  state,
  locs,
  count,
  onChange,
}: {
  state: FilterState;
  locs: string[];
  count: number;
  onChange: (patch: Partial<FilterState>) => void;
}) {
  return (
    <div className="controls">
      <input
        id="q"
        placeholder="상호 또는 사업자번호 검색"
        value={state.q}
        onChange={(e) => onChange({ q: e.target.value })}
      />
      <select
        id="loc"
        value={state.loc}
        onChange={(e) => onChange({ loc: e.target.value })}
      >
        <option value="">전체 지역</option>
        {locs.map((l) => (
          <option key={l} value={l}>
            {l}
          </option>
        ))}
      </select>
      <select
        id="grade"
        value={state.grade}
        onChange={(e) => onChange({ grade: e.target.value })}
      >
        <option value="">전체 등급</option>
        <option>AA급 이상</option>
        <option>A급</option>
        <option>BBB급</option>
        <option>BB급 이하</option>
        <option value="none">미평정</option>
      </select>
      <span className="count">{count.toLocaleString()}개사</span>
    </div>
  );
}
