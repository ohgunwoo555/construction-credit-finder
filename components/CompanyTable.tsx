"use client";

import { Company, bestRank } from "@/lib/data";
import GradeBadge from "./GradeBadge";

export type SortKey = "grade" | "cap" | "name";

const RANK_CAP = 300;

function rankCell(v: number | null) {
  return <span className="rank">{v ? v : "·"}</span>;
}

export default function CompanyTable({
  rows,
  sortKey,
  onSort,
}: {
  rows: Company[];
  sortKey: SortKey;
  onSort: (k: SortKey) => void;
}) {
  return (
    <div className="card">
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>구분순위</th>
              <th className="sortable" onClick={() => onSort("name")}>
                상호
              </th>
              <th>대표자</th>
              <th>소재지</th>
              <th className="sortable" onClick={() => onSort("grade")}>
                신용등급 ▾
              </th>
              <th className="sortable" onClick={() => onSort("cap")}>
                시공능력평가액(백만)
              </th>
              <th>토건</th>
              <th>토목</th>
              <th>건축</th>
              <th>산설</th>
              <th>조경</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={11} className="empty">
                  검색 결과가 없습니다
                </td>
              </tr>
            ) : (
              rows.slice(0, RANK_CAP).map((d) => {
                const best = bestRank(d);
                return (
                  <tr className="row" key={d.biz ?? d.no}>
                    <td className="num">{best !== null ? `${best}위` : "-"}</td>
                    <td className="name">{d.name}</td>
                    <td>{d.ceo || ""}</td>
                    <td>{d.loc || ""}</td>
                    <td>
                      <GradeBadge grade={d.grade} review={d.grade_review} />
                    </td>
                    <td className="num">
                      {d.cap ? d.cap.toLocaleString() : "-"}
                    </td>
                    <td>{rankCell(d.r_tg)}</td>
                    <td>{rankCell(d.r_tm)}</td>
                    <td>{rankCell(d.r_gc)}</td>
                    <td>{rankCell(d.r_ss)}</td>
                    <td>{rankCell(d.r_jg)}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
