/* 제주에서 열리는 공모전 모음 — 운영자가 확인해서 넣는 목록
   start·end = 가장 최근(또는 올해) 접수 기간 (모르면 ""), cycle = 보통 열리는 때, next = 다음 회차 안내(예상이면 '예상'이라고 적기)
   cat: 아이디어 · 디자인·미술 · 사진·영상 · 글 · 창업  /  src = 확인한 출처 */
var CONTESTS_CHECKED = "2026-12-03";
var CONTESTS = [
  { id: "jeju-city-idea", name: "제주시 정책 아이디어 공모전 (3차)", org: "제주시", cat: "아이디어",
    who: "누구나 (사는 곳 상관없이, 혼자도 가능)", prize: "대상 70만 원 · 우수 50만 원 · 장려 20만 원",
    start: "", end: "2026-11-20", cycle: "1년에 3번", next: "결과는 12월 발표 · 내년 1차 공모는 공고가 나면 올려요",
    what: "청년 정착, 버스전용차로, '모두의 식당', 통합 돌봄 등 제주시 정책 아이디어 (이메일 접수)",
    src: "https://www.the-tech.co.kr/news/article.html?no=42131" },
  { id: "council-idea", name: "제주도의회 정책 아이디어 공모전", org: "제주특별자치도의회", cat: "아이디어",
    who: "대한민국 국민 누구나", prize: "최우수 100만 원 · 우수 60만 원 · 장려 40만 원 (도민은 탐나는전)",
    start: "2026-05-01", end: "2026-07-31", cycle: "매년 봄~여름", next: "2027년 공모는 봄쯤 열릴 것으로 보여요 (예상)",
    what: "제주 발전과 도민 삶을 나아지게 할 정책·조례 아이디어 (A4 5장 이내 제안서)",
    src: "https://www.mediajeju.com/news/articleView.html?idxno=364046" },
  { id: "public-design", name: "제16회 제주 공공디자인 공모전", org: "제주특별자치도", cat: "디자인·미술",
    who: "중·고등학생, 대학(원)생, 일반인", prize: "총상금 1,500만 원 · 1위 400만 원",
    start: "2026-06-15", end: "2026-07-31", cycle: "매년 여름", next: "다음 회차는 여름쯤 열릴 것으로 보여요 (예상)",
    what: "제주 지질공원·한라수목원 공공디자인 (참가비 무료, 온라인 접수)",
    src: "https://www.contestkorea.com/sub/view.php?Txt_gbn=1&Txt_bcode=030610001&str_no=202605110001" },
  { id: "human-rights", name: "제주도 인권 작품 아이디어 공모전", org: "제주특별자치도", cat: "사진·영상",
    who: "인권에 관심 있는 누구나 (팀 참가 가능)", prize: "분야별 최우수 50만 원 · 우수 30만 원 · 장려 20만 원",
    start: "2026-08-10", end: "2026-10-16", cycle: "매년 여름~가을", next: "다음 회차는 8월쯤 열릴 것으로 보여요 (예상)",
    what: "숏폼 영상 · 카드뉴스 · 캘리그라피 · 포스터 (제주 평화인권헌장 가치)",
    src: "https://www.mediajeju.com/news/articleView.html?idxno=365577" },
  { id: "deulbul-poster", name: "제주들불축제 포스터(키비주얼) 공모전", org: "제주들불축제사무국", cat: "디자인·미술",
    who: "누구나 (학생·일반인·외국인)", prize: "총 220만 원 · 최우수 100만 원",
    start: "2026-01-07", end: "2026-01-16", cycle: "매년 1월쯤", next: "2027년 축제 포스터 공모도 1월쯤 열릴 것으로 보여요 (예상)",
    what: "제주 목축 문화와 새해 희망을 담은 축제 대표 포스터",
    src: "https://www.contestkorea.com/sub/view.php?int_gbn=1&Txt_bcode=030610001&str_no=202601080003" },
  { id: "intl-photo", name: "제18회 제주국제사진공모전", org: "제주특별자치도 · 동아일보", cat: "사진·영상",
    who: "공모 요강 확인", prize: "공모 요강 확인",
    start: "", end: "", closed: true, cycle: "해마다 열리는 국제 공모전", next: "올해 접수는 마감됐어요 · 다음 회차 공고가 나면 올려요",
    what: "제주의 경관·문화·사람을 담은 사진 (2026 제주국가유산방문의 해 기념)",
    src: "https://jejucontest.com/" },
  { id: "short-064", name: "프로젝트 064 — 제주 관광 숏폼 공모전", org: "제주특별자치도", cat: "사진·영상",
    who: "제주에 살거나 일하는 19~39세 청년 (개인·팀)", prize: "상금 대신 홍보 영상 제작·디자인·마케팅 컨설팅 지원 (20팀)",
    start: "2023-11-14", end: "2023-11-24", cycle: "2023년에 열렸어요", next: "다시 열리면 올려요",
    what: "1분 안에 제주를 보여 주는 관광 숏폼 영상",
    src: "https://www.contestkorea.com/sub/view.php?int_gbn=1&Txt_bcode=031210001&str_no=202311150027" }
];
/* 상태: open(접수 중) · soon(마감 임박, 7일 이내) · ready(접수 예정) · past(지난 공모전) */
function contestState(c, today) {
  today = today || new Date().toISOString().slice(0, 10);
  if (c.closed || (c.end && c.end < today)) return "past";
  if (c.start && c.start > today) return "ready";
  if (c.end) { var d = Math.round((new Date(c.end + "T00:00:00") - new Date(today + "T00:00:00")) / 864e5); return d <= 7 ? "soon" : "open"; }
  return "open";
}
