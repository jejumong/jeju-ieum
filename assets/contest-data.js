/* 제주에서 열리는 공모전 모음 — 운영자가 확인해서 넣는 목록
   start·end = 가장 최근(또는 올해) 접수 기간 (모르면 ""), cycle = 보통 열리는 때, next = 다음 회차 안내(예상이면 '예상'이라고 적기)
   cat: 아이디어 · 디자인·미술 · 사진·영상 · 글 · 창업  /  src = 확인한 출처 */
var CONTESTS_CHECKED = "2026-12-21";
var CONTESTS = [
  { id: "jeju-city-idea", name: "제주시 정책 아이디어 공모전 (3차)", org: "제주시", cat: "아이디어",
    who: "누구나 (사는 곳 상관없이, 혼자도 가능)", prize: "최우수 70만 원 · 우수 50만 원 · 장려 20만 원",
    start: "2026-10-12", end: "2026-11-20", cycle: "1년에 3번", next: "결과는 12월 발표 · 내년 1차 공모는 공고가 나면 올려요",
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
  { id: "innovation-shorts", name: "일상 속 나의 혁신 경험 쇼츠 공모전 (#나의_혁신순간 제주)", org: "제주특별자치도", cat: "사진·영상",
    who: "일상 속 혁신에 관심 있는 누구나 (개인 또는 3명 이내 팀, 1인 1편)", prize: "대상 100만 원 · 우수 60만 원 · 장려 20만 원 (총 7편)",
    start: "2026-12-03", end: "2026-12-14", cycle: "2026년 12월에 열렸어요", next: "결과가 나오면 알려 드려요",
    what: "민원·복지·교통·안전·환경 등 일상에서 달라진 행정 서비스를 담은 30~60초 쇼츠 영상 (AI·디지털 활용 사례도 환영)",
    src: "https://www.headlinejeju.co.kr/news/articleView.html?idxno=603234" },
  { id: "tour-data", name: "2026 제주 관광 데이터 활용사례 공모전", org: "제주관광공사", cat: "아이디어",
    who: "제주관광빅데이터플랫폼 이용자 누구나 (개인·4명 이내 팀·기관)", prize: "총상금 1,000만 원 · 대상 300만 원",
    start: "2026-09-01", end: "2026-10-31", cycle: "2026년 가을에 열렸어요", next: "다음 회차 공고가 나면 올려요",
    what: "제주관광빅데이터플랫폼 데이터를 활용해 성과를 낸 사례",
    src: "https://linkareer.com/activity/347260" },
  { id: "data-ai-startup", name: "2026 제주 공공데이터·AI 활용 창업경진대회", org: "제주특별자치도", cat: "창업",
    who: "누구나 (아이디어 기획 부문) · 창업(희망)자 개인·팀 (제품·서비스 개발 부문)", prize: "총 1,600만 원 (부문별 상금은 공모 요강 확인)",
    start: "2026-06-15", end: "2026-07-16", cycle: "2026년 여름에 열렸어요", next: "다음 회차 공고가 나면 올려요",
    what: "공공데이터와 AI로 제주 사회 문제를 풀거나 제주 관련 새 비즈니스 모델 제안",
    src: "https://linkareer.com/activity/329250" },
  { id: "ai-film", name: "2026 제주 글로벌 AI 필름 공모전", org: "제주콘텐츠진흥원", cat: "사진·영상",
    who: "국적·나이 제한 없이 누구나 (팀 가능)", prize: "총상금 6,600만 원 · 대상 2,000만 원",
    start: "2026-06-15", end: "2026-07-13", cycle: "2026년 여름에 열렸어요", next: "다음 회차 공고가 나면 올려요",
    what: "생성형 AI로 만든 영상 (자유 주제 일반 부문 · 제주 4·3, '퐁당패밀리' 캐릭터를 활용한 제주 IP 특별 부문)",
    src: "https://linkareer.com/activity/334038" },
  { id: "short-064", name: "프로젝트 064 — 제주 관광 숏폼 공모전", org: "제주특별자치도", cat: "사진·영상",
    who: "제주에 살거나 일하는 19~39세 청년 (개인·팀)", prize: "상금 대신 홍보 영상 제작·디자인·마케팅 컨설팅 지원 (20팀)",
    start: "2023-11-14", end: "2023-11-24", cycle: "2023년에 열렸어요", next: "다시 열리면 올려요",
    what: "1분 안에 제주를 보여 주는 관광 숏폼 영상",
    src: "https://www.contestkorea.com/sub/view.php?int_gbn=1&Txt_bcode=031210001&str_no=202311150027" },
  { id: "odeungbong-school-name", name: "신설 초등학교(가칭 오등봉초) 교명 공모", org: "제주시교육지원청", cat: "아이디어",
    who: "제주도민 누구나 (1인 1건)", prize: "선정작 50만 원 이내 상품권",
    start: "", end: "2026-12-30", cycle: "2026년 12월에 열렸어요", next: "선정 결과는 2027년 1월 중 발표 예정",
    what: "2028년 3월 제주시 오라동에 문을 열 공립 초등학교 이름과 제안 이유 (이메일·우편·방문·QR 온라인 응모)",
    src: "https://www.fnnews.com/news/202612011551581606" }
];
/* 상태: open(접수 중) · soon(마감 임박, 7일 이내) · ready(접수 예정) · past(지난 공모전) */
function contestState(c, today) {
  today = today || new Date().toISOString().slice(0, 10);
  if (c.closed || (c.end && c.end < today)) return "past";
  if (c.start && c.start > today) return "ready";
  if (c.end) { var d = Math.round((new Date(c.end + "T00:00:00") - new Date(today + "T00:00:00")) / 864e5); return d <= 7 ? "soon" : "open"; }
  return "open";
}
