"""
신평사 등급표를 시공능력평가 데이터(companies_full.json)에 결합한다.

사용법:
    python merge_ratings.py companies_full.json 신평사파일1.xlsx [신평사파일2.xlsx ...]

결과:
    - companies_merged.json   : grade 필드가 채워진 전체 데이터 (앱이 읽는 파일)
    - unmatched_ratings.csv   : 매칭 실패한 등급 행 (수동 검수용)

매칭 원칙:
    1순위) 사업자번호(10자리)가 등급표에 있으면 그걸로 정확 매칭
    2순위) 없으면 상호를 정규화(괄호·"주식회사"·공백 제거)해 매칭
    정규화 매칭은 동명이인 위험이 있으므로 unmatched + 매칭로그를 꼭 확인할 것.
"""
import sys, json, re, csv
import openpyxl


def norm_name(s):
    if s is None:
        return ""
    s = str(s)
    s = re.sub(r"\(주\)|주식회사|㈜|\(유\)|유한회사|\(합\)", "", s)
    s = re.sub(r"\s+", "", s)
    return s.strip()


def norm_biz(s):
    if s is None:
        return ""
    return re.sub(r"\D", "", str(s))  # 숫자만


# 등급표 컬럼 이름 자동 탐지용 후보
NAME_HINTS = ["상호", "회사", "업체", "평정대상", "기업", "발행", "회사명", "법인명"]
GRADE_HINTS = ["등급", "평정등급", "신용등급", "rating", "grade"]
BIZ_HINTS = ["사업자", "사업자번호", "사업자등록번호"]


def find_col(headers, hints):
    for i, h in enumerate(headers):
        hs = str(h or "")
        for k in hints:
            if k in hs.lower() or k in hs:
                return i
    return None


def load_rating_file(path):
    """등급표 엑셀 한 개를 [(name, grade, biz), ...] 로 반환"""
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    ws = wb.active
    rows = list(ws.iter_rows(values_only=True))
    if not rows:
        return []
    headers = list(rows[0])
    ci_name = find_col(headers, NAME_HINTS)
    ci_grade = find_col(headers, GRADE_HINTS)
    ci_biz = find_col(headers, BIZ_HINTS)
    if ci_name is None or ci_grade is None:
        print(f"  [경고] {path}: 상호/등급 컬럼을 못 찾음. 헤더={headers}")
        return []
    out = []
    for r in rows[1:]:
        name = r[ci_name] if ci_name < len(r) else None
        grade = r[ci_grade] if ci_grade < len(r) else None
        biz = r[ci_biz] if (ci_biz is not None and ci_biz < len(r)) else None
        if name and grade:
            out.append((str(name).strip(), str(grade).strip(), norm_biz(biz)))
    return out


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    base_path = sys.argv[1]
    rating_paths = sys.argv[2:]

    companies = json.load(open(base_path, encoding="utf-8"))
    # 인덱스 구축
    by_biz = {norm_biz(c["biz"]): c for c in companies if c.get("biz")}
    by_name = {}
    for c in companies:
        by_name.setdefault(norm_name(c["name"]), []).append(c)

    matched, guessed, unmatched, review = 0, 0, [], []
    for c in companies:
        c["grade"] = None       # 초기화
        c["grade_review"] = False  # 추정매칭 검수 플래그

    for path in rating_paths:
        print(f"등급표 처리: {path}")
        for name, grade, biz in load_rating_file(path):
            target, is_guess = None, False
            if biz and biz in by_biz:
                target = by_biz[biz]            # 1순위: 사업자번호 (정확)
            else:
                cands = by_name.get(norm_name(name), [])
                if len(cands) == 1:
                    target = cands[0]           # 2순위: 상호 유일
                elif len(cands) > 1:
                    # 3순위: 동명이인 → 시공능력 가장 큰 곳으로 추정(본사 확률↑)
                    target = max(cands, key=lambda c: c.get("cap", 0) or 0)
                    is_guess = True
            if target:
                target["grade"] = grade
                if is_guess:
                    target["grade_review"] = True
                    guessed += 1
                    review.append((name, grade, target["biz"],
                                   len(by_name[norm_name(name)])))
                else:
                    matched += 1
            else:
                unmatched.append((name, grade, biz, "매칭없음"))

    json.dump(companies, open("companies_merged.json", "w", encoding="utf-8"),
              ensure_ascii=False)
    with open("unmatched_ratings.csv", "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["상호", "등급", "사업자번호", "실패사유"])
        w.writerows(unmatched)
    with open("review_ratings.csv", "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["상호", "등급", "추정매칭_사업자번호", "동명업체수"])
        w.writerows(review)

    graded = sum(1 for c in companies if c.get("grade"))
    print(f"\n결합 완료")
    print(f"  정확 매칭: {matched}건 (사업자번호/유일상호)")
    print(f"  추정 매칭: {guessed}건 (동명이인 → 최대 시공능력 업체, 검수필요)")
    print(f"  매칭 실패: {len(unmatched)}건")
    print(f"  → 등급 보유 업체 총 {graded}개")
    print(f"  출력: companies_merged.json")
    print(f"  검수 파일: review_ratings.csv (추정매칭 확인), unmatched_ratings.csv (실패)")


if __name__ == "__main__":
    main()
