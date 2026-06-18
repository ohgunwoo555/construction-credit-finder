"use client";

import { useEffect, useMemo, useState } from "react";
import { Company, loadCompanies } from "@/lib/data";
import { gradeRank, gradeBucket } from "@/lib/grades";
import Filters, { FilterState } from "@/components/Filters";
import CompanyTable, { SortKey } from "@/components/CompanyTable";

type Tab = "grade" | "all";

export default function Home() {
  const [data, setData] = useState<Company[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const [tab, setTab] = useState<Tab>("grade");
  const [sortKey, setSortKey] = useState<SortKey>("grade");
  const [sortDir, setSortDir] = useState<number>(1);
  const [filters, setFilters] = useState<FilterState>({
    q: "",
    loc: "",
    grade: "",
  });

  useEffect(() => {
    loadCompanies()
      .then(setData)
      .catch((e) => setErr(String(e?.message ?? e)));
  }, []);

  // 지역 셀렉트 고유값
  const locs = useMemo(() => {
    if (!data) return [];
    return Array.from(
      new Set(data.map((d) => d.loc).filter((x): x is string => !!x))
    ).sort((a, b) => a.localeCompare(b, "ko"));
  }, [data]);

  // grade 가 하나라도 있는지 (없으면 미결합 배너)
  const hasAnyGrade = useMemo(
    () => !!data && data.some((d) => d.grade),
    [data]
  );

  function changeTab(t: Tab) {
    setTab(t);
    // 등급 탭으로 가면 등급 정렬로 초기화 (프로토타입 동작)
    if (t === "grade") {
      setSortKey("grade");
      setSortDir(1);
    }
  }

  function sortBy(k: SortKey) {
    if (sortKey === k) {
      setSortDir((d) => d * -1);
    } else {
      setSortKey(k);
      setSortDir(k === "grade" ? 1 : -1);
    }
  }

  const rows = useMemo(() => {
    if (!data) return [];
    const q = filters.q.trim();
    const fl = filters.loc;
    const fg = filters.grade;

    let out = data.slice();
    if (tab === "grade") out = out.filter((d) => d.grade);
    if (q) {
      const qb = q.replace(/-/g, "");
      out = out.filter(
        (d) => d.name.includes(q) || (d.biz || "").includes(qb)
      );
    }
    if (fl) out = out.filter((d) => d.loc === fl);
    if (fg) {
      if (fg === "none") out = out.filter((d) => !d.grade);
      else out = out.filter((d) => gradeBucket(d.grade) === fg);
    }

    out.sort((a, b) => {
      if (sortKey === "grade") {
        return (gradeRank(a.grade) - gradeRank(b.grade)) * sortDir;
      }
      if (sortKey === "name") {
        return a.name.localeCompare(b.name, "ko") * sortDir;
      }
      const av = a[sortKey] || 0;
      const bv = b[sortKey] || 0;
      return (av - bv) * sortDir;
    });

    return out;
  }, [data, tab, sortKey, sortDir, filters]);

  return (
    <div className="wrap">
      <header>
        <h1>건설사 시공순위 · 신용등급 조회</h1>
        <p>
          2024년도 종합건설업 시공능력평가 기준 · 신용등급은 신평사 데이터 결합
        </p>
      </header>

      {data && !hasAnyGrade && (
        <div className="banner">
          <b>⚠ 신용등급 데이터를 아직 결합하지 않았습니다.</b> 현재 모든 업체가
          &ldquo;미평정&rdquo;으로 표시됩니다. 신평사(한신평·한기평·NICE신용평가)
          평정현황을 받아 <b>사업자번호(10자리)</b>로 조인해 채우면 등급순
          정렬·필터가 동작합니다. 시공순위·시평액·소재지 등 나머지는 모두 실제
          데이터입니다.
        </div>
      )}

      <div className="tabs">
        <div
          className={`tab${tab === "grade" ? " on" : ""}`}
          data-tab="grade"
          onClick={() => changeTab("grade")}
        >
          등급 보유 업체 (등급순)
        </div>
        <div
          className={`tab${tab === "all" ? " on" : ""}`}
          data-tab="all"
          onClick={() => changeTab("all")}
        >
          전체 검색
        </div>
      </div>

      <Filters
        state={filters}
        locs={locs}
        count={rows.length}
        onChange={(patch) => setFilters((s) => ({ ...s, ...patch }))}
      />

      {err ? (
        <div className="card">
          <div className="empty">데이터를 불러오지 못했습니다: {err}</div>
        </div>
      ) : !data ? (
        <div className="card">
          <div className="empty">불러오는 중…</div>
        </div>
      ) : (
        <CompanyTable rows={rows} sortKey={sortKey} onSort={sortBy} />
      )}

      <div className="legend">
        <span>
          <i className="dot" style={{ background: "#0f6e56" }} />
          AA급↑
        </span>
        <span>
          <i className="dot" style={{ background: "#185fa5" }} />
          A급
        </span>
        <span>
          <i className="dot" style={{ background: "#9a6600" }} />
          BBB급
        </span>
        <span>
          <i className="dot" style={{ background: "#a32d2d" }} />
          BB급↓
        </span>
        <span>
          <i className="dot" style={{ background: "#9aa0a8" }} />
          미평정
        </span>
      </div>

      <div className="foot">
        ※ 시공순위·시평액·소재지는 2024년도 종합건설업 시공능력평가 실제
        데이터입니다. 전체 17,547개사가 <b>companies.json</b>에 들어 있습니다.
        <br />※ 신용등급 결합 방법: 신평사에서 받은 등급표를{" "}
        <b>사업자번호(10자리)</b> 기준으로 매칭. 사업자번호가 없는 등급표라면
        상호를 정규화(괄호·&ldquo;주식회사&rdquo; 제거)해 보조 매칭 후 수동 검수
        권장.
      </div>
    </div>
  );
}
