# construction-credit-finder

건설사 **시공능력순위**와 **신용등급**을 함께 조회하는 사내 도구. 신용등급 보유 업체를 등급 높은 순으로 정렬해 보여주고, 시공순위를 병기한다.

## 기술 스택

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- 외부 DB 없음 — 정적 JSON(`public/data/companies.json`)을 클라이언트에서 읽는다
- 배포: Vercel

## 실행

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # 프로덕션 빌드
```

## 주요 기능

- **등급 보유 업체 (등급순)** 탭: `grade != null` 업체만, `AAA → … → D` 순 정렬
- **전체 검색** 탭: 전체 업체 대상
- 상호/사업자번호 검색, 지역·등급(AA급 이상/A급/BBB급/BB급 이하/미평정) 필터
- 신용등급·시공능력평가액·상호 헤더 클릭 정렬
- 등급 배지 색 신호 (AA↑ 초록 / A 파랑 / BBB 주황 / BB↓ 빨강 / 미평정 회색)

## 파일 구조

```
app/            메인 페이지 · 레이아웃 · 전역 CSS
components/     CompanyTable · Filters · GradeBadge
lib/            grades.ts(정렬/분류) · data.ts(로드/타입)
public/data/    companies.json (전체 17,547개사)
merge_ratings.py  신평사 등급표를 사업자번호로 결합하는 스크립트
```

## 신용등급 결합

신평사(한신평·한기평·NICE신용평가) 평정현황 엑셀을 받아 결합한다.

```bash
python merge_ratings.py companies_full.json 등급표.xlsx [등급표2.xlsx ...]
# → companies_merged.json 생성 후 public/data/companies.json 으로 복사
```

사업자번호(10자리)로 정확 매칭하고, 없으면 정규화한 상호로 보조 매칭한다.
동명이인은 시공능력이 가장 큰 업체로 추정 매칭하며 `grade_review` 플래그와
`review_ratings.csv`에 남기므로 사람이 확인하면 된다.
