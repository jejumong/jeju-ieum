/* ============================================================
   제주이음 · 검색용 개별 페이지 만들기
   - 데이터 파일(가이드·학교 연계 집·지원 프로그램)을 읽어서
     내용이 HTML 에 미리 적힌 페이지를 만듭니다. 검색엔진(네이버·구글)이 바로 읽을 수 있어요.
       guide/<id>.html, house/<id>.html, program/<id>.html, house/index.html, program/index.html
       sitemap.xml, robots.txt
   - 사이트 주소는 CNAME 파일에서 읽습니다 (도메인을 바꾸면 CNAME 만 고치면 됨).
   - 실행: node scripts/build-pages.mjs   (GitHub Actions 가 데이터가 바뀔 때마다 자동 실행)
   ============================================================ */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const rd = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const wr = (f, s) => { const p = path.join(ROOT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };

let host = "jejuieum.com";
try { host = rd("CNAME").trim() || host; } catch (e) {}
const SITE = "https://" + host + "/";
/* 검색 사이트 소유 확인 코드 — 네이버 서치어드바이저·구글 서치 콘솔에서 받은 content 값만 넣으세요 */
const VERIFY = { naver: "3b73622b436e93a4e1a921eb9892866ec26c3c9a", google: "mo-kGsbHg_0b9emuUzXw8n43Bw42tgV9h3Ljwi1o2jc" };

/* 데이터 파일을 브라우저처럼 읽기 */
const ctx = { console };
vm.createContext(ctx);
for (const f of ["assets/guide-data.js", "assets/programs-data.js", "assets/school-housing-data.js"]) {
  vm.runInContext(rd(f).replace(/^(\s*)(const|let) /gm, "$1var "), ctx, { filename: f });
}
const { GUIDES, GUIDE_PATH, GUIDE_STAGES, PROGRAMS, PROGRAM_STATUS, PROGRAMS_CHECKED,
        SCHOOL_HOUSES, SCHOOL_HOUSE_STATUS, SCHOOL_HOUSE_SOURCES, SCHOOL_HOUSES_CHECKED } = ctx;

const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const strip = (s) => String(s || "").replace(/^!\[.*\]\(.*\)$/gm, "").replace(/<[^>]+>/g, "").replace(/\[([^\]\n]{1,80})\]\((https?:\/\/[^\s)]+)\)/g, "$1");
const cut = (s, n) => { s = strip(s).replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
const VER = (rd("index.html").match(/style\.css\?v=([\w]+)/) || [])[1] || "1";
const stageLabel = (id) => (GUIDE_STAGES.find((s) => s.id === id) || {}).label || id;

function page({ file, title, desc, active, body, jsonld, extraScripts = "", ogType = "article", canon = "" }) {
  const url = SITE + file;
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<base href="../">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canon ? SITE + canon : url}">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="제주이음">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}assets/og-image.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta property="og:locale" content="ko_KR">
<link rel="stylesheet" as="style" crossorigin href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#fcf9f2">
<link rel="apple-touch-icon" href="assets/icons/apple-touch-icon.png">
<link rel="icon" type="image/png" href="assets/icons/favicon.png?v=2">
<link rel="stylesheet" href="assets/style.css?v=${VER}">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, "\\u003c")}</script>` : ""}
</head>
<body data-active="${active}">
<!-- 이 파일은 scripts/build-pages.mjs 가 데이터에서 자동으로 만듭니다. 직접 고치지 말고 데이터 파일을 고치세요. -->
${body}
<script src="assets/common.js?v=${VER}"></script>
<script src="assets/db.js?v=${VER}"></script>
<script src="assets/notify.js?v=${VER}"></script>
${extraScripts}
</body>
</html>
`;
}

/* ───────── 가이드 ───────── */
function guideStatic(g) {
  const body = (g.sections || []).map((s, i) => {
    let h = `<h2 id="sec${i}">${esc(s.h)}</h2>`;
    const eb = (t) => esc(t).replace(/&lt;(\/?)b&gt;/g, '<$1b>');   // 운영자 글이라 굵은 글씨(<b>)만 허용
    (s.p || []).forEach((t) => { h += `<p>${eb(t)}</p>`; });
    if (s.table) h += `<div class="tbl-scroll"><table class="cmp${s.table.head.length <= 3 ? " two" : ""}"><thead><tr>${s.table.head.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>` +
      s.table.rows.map((r) => `<tr>${r.map((c, j) => (j === 0 ? `<th>${eb(c)}</th>` : `<td>${eb(c)}</td>`)).join("")}</tr>`).join("") + `</tbody></table></div>`;
    if (s.list) h += `<ul class="dots">${s.list.map((t) => `<li>${t}</li>`).join("")}</ul>`;
    (s.after || []).forEach((t) => { h += `<p>${eb(t)}</p>`; });
    return h;
  }).join("");
  return `<header class="art-head"><div class="chips"><span class="chip region">${esc(g.cat)}</span>${(g.stage || []).map((s) => `<span class="chip stage">${esc(stageLabel(s))}</span>`).join("")}</div>
<h1>${esc(g.title)}</h1><p class="lead">${esc(g.lead)}</p>
<div class="art-meta"><span class="by">제주이음</span><span class="upd">✓ ${g.updated.replace(/-/g, ".")} 내용 확인</span><span>${g.min}분 읽기</span></div></header>
<div class="art-sum"><h4>3줄 요약</h4><ul>${(g.summary || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>
<div class="art-body">${body}${g.tip ? `<div class="callout"><span class="ci">💡</span><div><b>운영자 메모</b><p>${esc(g.tip)}</p></div></div>` : ""}</div>
    ${g.id === "living-cost" ? `<a class="sv-banner" href="survey.html" style="margin:22px 0 0"><span class="sb-ico">📝</span><div><b>여러분의 한 달 생활비를 알려 주세요</b><p>제주 사는 분들의 실제 생활비를 모아 이 글보다 더 정확한 '제주 실제 생활비'로 공개할게요.</p></div><em>설문 참여하기 ›</em></a>` : ""}
<div class="src-box"><h4>출처 · 참고</h4><ul>${(g.sources || []).map((s) => `<li><a href="${esc(s[1])}">${esc(s[0])}</a></li>`).join("")}</ul></div>`;
}
/* ── 쓰레기 요일표 전용 화면: 화면은 scripts/waste-page.html, 내용은 guide-data.js 의 waste 글에서 ── */
function wastePage(g, file) {
  const eb = (t) => esc(t).replace(/&lt;(\/?)b&gt;/g, "<$1b>");
  const sec = (h) => g.sections.find((s) => s.h === h) || (() => { throw new Error("요일표 글에 '" + h + "' 항목이 없어요"); })();
  const W = ["월", "화", "수", "목", "금", "토", "일"], rows = sec("품목별로 보면").table.rows;
  const days = (k) => { const r = rows.find((x) => x[0].indexOf(k) === 0); if (!r) throw new Error("요일표 품목 없음: " + k); return W.filter((d) => r[1].split("·").map((x) => x.trim()).includes(d)); };
  const K = [["플라스틱", "투명 페트병 따로"], ["종이", ""], ["비닐", ""], ["불연성", "깨진 유리·도자기"]].map(([k, s]) => ({ k, s, d: days(k) }));
  const matrix = `<table class="ws-m"><thead><tr><td></td>${W.map((d) => `<th scope="col" data-d="${d}">${d}</th>`).join("")}</tr></thead><tbody>` +
    K.map((r) => `<tr><th scope="row">${r.k}${r.s ? `<small>${r.s}</small>` : ""}</th>${W.map((d) => `<td data-d="${d}">${r.d.includes(d) ? '<i></i><span class="n4-hid">버리는 날</span>' : ""}</td>`).join("")}</tr>`).join("") + "</tbody></table>";
  const txt = (s) => (s.p || []).map((t) => `<p>${eb(t)}</p>`).join("") + (s.list ? `<ul class="dots">${s.list.map((t) => `<li>${eb(t)}</li>`).join("")}</ul>` : "");
  const F = {
    TITLE: esc(g.title.split(" — ")[0]), MATRIX: matrix, WORDS: K.map((r) => `<b>${r.k}</b> ${r.d.join("·")}`).join(", "),
    DATA: JSON.stringify(Object.fromEntries(K.map((r) => [r.k, r.d.join("")]))),
    RULES: txt(sec("버리는 시간과 기본 규칙")), LATE: txt(sec("요일을 놓쳤다면")), TOWN: txt(sec("동네별로 다른 점")), SOON: txt(sec("앞으로 바뀔 수 있어요")),
    TIP: esc(g.tip || ""), DATE: g.updated.replace(/-/g, "."), GTITLE: encodeURIComponent(g.title),
    SRC: (g.sources || []).map((s) => `<li><a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a></li>`).join("")
  };
  return page({
    file, title: `${g.title} — 제주이음`, desc: cut(g.lead, 150), active: "article",
    jsonld: { "@context": "https://schema.org", "@type": "Article", headline: g.title, description: strip(g.lead), dateModified: g.updated,
      author: { "@type": "Organization", name: "제주이음" }, publisher: { "@type": "Organization", name: "제주이음" }, mainEntityOfPage: SITE + file, inLanguage: "ko" },
    body: rd("scripts/waste-page.html").replace(/\{\{([A-Z]+)\}\}/g, (m, k) => F[k]).trim(),
    extraScripts: `<script src="assets/guide-data.js?v=${VER}"></script>
<script>
(function(){
  var g = guideById("waste"), readMap = JI.get("guide_read", {}) || {}; readMap.waste = 1; JI.set("guide_read", readMap);
  var rel = GUIDES.filter(function(x){ return x.id !== g.id && (x.cat === g.cat || (x.stage||[]).some(function(s){ return (g.stage||[]).indexOf(s) > -1; })); }).slice(0,3);
  document.getElementById("related").innerHTML = '<div class="sec-title"><div><h2>함께 읽으면 좋은 가이드</h2></div><a class="more" href="guide.html">전체 가이드 →</a></div><div class="g-grid">' + rel.map(function(x){ return guideCardHtml(x); }).join("") + '</div>';
})();
</script>`
  });
}
const articleTpl = rd("article.html");
const artScript = (articleTpl.match(/<script>\n\(function\(\)\{[\s\S]*?<\/script>/) || [""])[0];
for (const g of GUIDES) {
  const file = `guide/${g.id}.html`;
  if (g.id === "waste") { wr(file, wastePage(g, file)); continue; }   // 요일표는 전용 화면 (2026-12-28)
  const html = page({
    file, title: `${g.title} — 제주이음`, desc: cut(g.lead, 150), active: "article",
    jsonld: { "@context": "https://schema.org", "@type": "Article", headline: g.title, description: strip(g.lead), dateModified: g.updated,
      author: { "@type": "Organization", name: "제주이음" }, publisher: { "@type": "Organization", name: "제주이음" }, mainEntityOfPage: SITE + file, inLanguage: "ko" },
    body: `<main class="wrap" style="padding-top:28px">
  <div class="crumb" id="crumb"><a href="index.html">홈</a> › <a href="guide.html">제주살이 가이드</a></div>
  <div class="art-wrap">
    <article class="art" id="art">${guideStatic(g)}</article>
    <aside class="art-side" id="art-side"></aside>
  </div>
  <section class="related" id="related"></section>
</main>`,
    extraScripts: `<script src="assets/guide-data.js?v=${VER}"></script>\n<script>var FORCE_ID = ${JSON.stringify(g.id)};</script>\n${artScript}`
  });
  wr(file, html);
}

/* ───────── 학교 연계 집 ───────── */
const areaText = (h) => (h.area_m2 ? h.area_m2 + "㎡" + (h.area_py ? " (약 " + h.area_py + "평)" : "") : (h.area_py ? "약 " + h.area_py + "평" : ""));
const srcList = (arr) => (arr || []).map((s) => {
  if (typeof s === "string") { const o = SCHOOL_HOUSE_SOURCES[s]; return o ? [o.label, o.url] : null; }
  return s;
}).filter(Boolean);
const srcHtml = (arr) => `<ul>${srcList(arr).map((s) => (s[1] ? `<li><a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a></li>` : `<li>${esc(s[0])}</li>`)).join("")}</ul>`;
const row = (k, v) => (v ? `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>` : "");

for (const h of SCHOOL_HOUSES) {
  const file = `house/${h.id}.html`, st = SCHOOL_HOUSE_STATUS[h.status] || ["확인 필요", "wait"];
  const addr = h.address || ("제주 " + h.village);
  const mapQ = h.lat ? `https://map.kakao.com/link/map/${encodeURIComponent(h.name)},${h.lat},${h.lng}` : `https://map.kakao.com/?q=${encodeURIComponent(addr)}`;
  const size = [h.units, areaText(h), h.built ? h.built + "년 준공" : ""].filter(Boolean).join(" · ");
  const others = SCHOOL_HOUSES.filter((x) => x.id !== h.id && x.city === h.city).slice(0, 6);
  const title = `${h.name} — ${h.school}${/초$/.test(h.school) ? "등학교" : ""} 학교 연계 주택 (${h.city} ${h.village})`;
  const desc = cut(`${h.city} ${h.village} ${h.school} 학교 연계 ${h.kind}. ${h.rule || ""} ${h.cost ? "비용: " + h.cost : ""}`, 150);
  wr(file, page({
    file, title: title + " — 제주이음", desc, active: "school",
    jsonld: { "@context": "https://schema.org", "@type": "Residence", name: h.name, description: desc,
      address: { "@type": "PostalAddress", streetAddress: addr, addressRegion: "제주특별자치도", addressCountry: "KR" },
      ...(h.lat ? { geo: { "@type": "GeoCoordinates", latitude: h.lat, longitude: h.lng } } : {}) },
    body: `<main class="wrap" style="padding-top:28px;max-width:880px">
  <div class="crumb"><a href="index.html">홈</a> › <a href="school.html">학교 연계 집</a> › <a href="house/index.html">전체 목록</a></div>
  <article class="hp">
    <div class="hr-top"><span class="hst ${st[1]}">${esc(st[0])}</span><span class="hr-sc">🏫 ${esc(h.school)}</span><span class="hr-city">${esc(h.city)} · ${esc(h.village)}</span></div>
    <h1>${esc(h.name)}</h1>
    <p class="hp-lead">${esc(h.school)} 학생 가정을 위한 ${esc(h.kind)}${h.near ? " — " + esc(h.near) : ""}</p>
    <dl class="hr-dl hp-dl">
      ${row("주소", addr)}${row("규모", size)}${row("입주 조건", h.rule)}${row("거주 기간", h.stay)}${row("비용", h.cost)}${row("문의", h.tel ? h.tel + (h.telLabel ? " (" + h.telLabel + ")" : "") : "")}
    </dl>
    ${h.note ? `<div class="callout"><span class="ci">📝</span><div><b>알아 둘 점</b><p>${esc(h.note)}</p></div></div>` : ""}
    <div class="hp-btns">
      <a class="btn primary" href="school.html?house=${h.id}">🔔 빈자리 알림 · 지도 보기</a>
      <a class="btn ghost" href="${mapQ}" target="_blank" rel="noopener">🗺️ 카카오맵</a>
      ${h.tel ? `<a class="btn ghost" href="tel:${h.tel.replace(/[^0-9]/g, "")}">📞 전화 문의</a>` : ""}
    </div>
    <p class="hp-note">현황은 마을마다 수시로 바뀝니다. 입주 전에는 꼭 리사무소에 직접 확인해 주세요. 마지막 확인: ${SCHOOL_HOUSES_CHECKED}</p>
    <div class="src-box"><h4>출처 · 참고</h4>${srcHtml(h.src)}
      <div class="fix">바뀐 내용이 있나요?<a class="btn soft" href="contact.html?type=${encodeURIComponent("정보 정정 요청")}&ref=${encodeURIComponent(h.name)}">정보 정정 요청</a></div></div>
  </article>
  ${others.length ? `<section class="hp-more"><h2>${esc(h.city)}의 다른 학교 연계 집</h2><ul>${others.map((x) => `<li><a href="house/${x.id}.html"><b>${esc(x.name)}</b><span>${esc(x.school)} · ${esc(x.village)}</span></a></li>`).join("")}</ul>
  <a class="more" href="house/index.html">전체 목록 보기 →</a></section>` : ""}
</main>`
  }));
}
wr("house/index.html", page({
  file: "house/index.html", ogType: "website",
  title: "제주 학교 연계 주택·마을 공동주택 전체 목록 — 제주이음",
  desc: `제주시·서귀포시 작은학교 살리기 마을 공동주택과 학교 연계 주택 ${SCHOOL_HOUSES.length}곳의 주소, 입주 조건, 비용, 문의처를 정리했습니다.`,
  active: "school",
  body: `<main class="wrap" style="padding-top:28px;max-width:880px">
  <div class="crumb"><a href="index.html">홈</a> › <a href="school.html">학교 연계 집</a> › 전체 목록</div>
  <h1 class="hp-h1">제주 학교 연계 주택 전체 목록</h1>
  <p class="hp-lead">작은학교를 살리려고 마을이 지은 공동주택과 학교 연계 주택 ${SCHOOL_HOUSES.length}곳이에요. 마지막 확인: ${SCHOOL_HOUSES_CHECKED}</p>
  ${["제주시", "서귀포시"].map((c) => `<section class="hp-more"><h2>${c}</h2><ul>${SCHOOL_HOUSES.filter((x) => x.city === c).map((x) => `<li><a href="house/${x.id}.html"><b>${esc(x.name)}</b><span>${esc(x.school)} · ${esc(x.village)}${x.units ? " · " + esc(x.units) : ""}</span></a></li>`).join("")}</ul></section>`).join("")}
  <p style="margin-top:20px"><a class="btn primary" href="school.html">필터·지도·빈자리 알림으로 보기 →</a></p>
</main>`
}));

/* ───────── 지원 프로그램 ───────── */
for (const p of PROGRAMS) {
  if (!p.id) continue;
  const file = `program/${p.id}.html`, st = PROGRAM_STATUS[p.status] || ["확인", "ask"];
  const same = PROGRAMS.filter((x) => x.id && x.id !== p.id && x.cat === p.cat).slice(0, 6);
  const desc = cut(`${p.org} · ${p.who || ""} · ${p.what || ""}`, 150);
  wr(file, page({
    file, title: `${p.name} — 제주 ${p.cat} 지원 프로그램 — 제주이음`, desc, active: "stay",
    jsonld: { "@context": "https://schema.org", "@type": "GovernmentService", name: p.name, description: desc,
      provider: { "@type": "Organization", name: p.org }, areaServed: "제주특별자치도", ...(p.url ? { url: p.url } : {}) },
    body: `<main class="wrap" style="padding-top:28px;max-width:880px">
  <div class="crumb"><a href="index.html">홈</a> › <a href="stay.html">한달살기·이주</a> › <a href="program/index.html">지원 프로그램</a></div>
  <article class="hp">
    <div class="hr-top"><span class="pst ${st[1]}">${esc(st[0])}</span><span class="hr-sc">${esc(p.cat)}</span>${(p.tags || []).map((t) => `<span class="chip stage">${esc(t)}</span>`).join("")}</div>
    <h1>${esc(p.name)}</h1>
    <p class="hp-lead">${esc(p.org)}</p>
    <dl class="hr-dl hp-dl">${row("대상", p.who)}${row("지원 내용", p.what)}${row("조건", p.cond)}${row("일정", p.when)}${row("문의", p.contact)}</dl>
    <div class="hp-btns">
      ${p.url ? `<a class="btn primary" href="${esc(p.url)}" target="_blank" rel="noopener">공고·안내 보기 ↗</a>` : ""}
      <a class="btn ghost" href="stay.html#programs-top">🔔 새 공고 알림 받기</a>
    </div>
    <p class="hp-note">공고 내용은 해마다 바뀝니다. 신청 전에 꼭 공식 안내를 확인해 주세요. 마지막 확인: ${PROGRAMS_CHECKED}</p>
    <div class="src-box"><h4>출처 · 참고</h4><ul>${(p.src || []).map((s) => `<li><a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a></li>`).join("")}</ul>
      <div class="fix">바뀐 내용이 있나요?<a class="btn soft" href="contact.html?type=${encodeURIComponent("정보 정정 요청")}&ref=${encodeURIComponent(p.name)}">정보 정정 요청</a></div></div>
  </article>
  ${same.length ? `<section class="hp-more"><h2>같은 분류의 다른 프로그램</h2><ul>${same.map((x) => `<li><a href="program/${x.id}.html"><b>${esc(x.name)}</b><span>${esc(x.org)}</span></a></li>`).join("")}</ul>
  <a class="more" href="program/index.html">전체 목록 보기 →</a></section>` : ""}
</main>`
  }));
}
const cats = [...new Set(PROGRAMS.map((p) => p.cat))];
wr("program/index.html", page({
  file: "program/index.html", ogType: "website",
  title: "제주 한달살기·이주·정착 지원 프로그램 전체 목록 — 제주이음",
  desc: `제주 체류 체험, 워케이션, 귀농·귀촌, 정착 지원 프로그램 ${PROGRAMS.length}개의 대상·지원 내용·일정·문의처를 정리했습니다.`,
  active: "stay",
  body: `<main class="wrap" style="padding-top:28px;max-width:880px">
  <div class="crumb"><a href="index.html">홈</a> › <a href="stay.html">한달살기·이주</a> › 지원 프로그램</div>
  <h1 class="hp-h1">제주 장기체류·정착 지원 프로그램</h1>
  <p class="hp-lead">매일 아침 새 공고를 확인해 갱신합니다. 마지막 확인: ${PROGRAMS_CHECKED}</p>
  ${cats.map((c) => `<section class="hp-more"><h2>${esc(c)}</h2><ul>${PROGRAMS.filter((x) => x.cat === c && x.id).map((x) => `<li><a href="program/${x.id}.html"><b>${esc(x.name)}</b><span>${esc((PROGRAM_STATUS[x.status] || [""])[0])} · ${esc(x.org)}</span></a></li>`).join("")}</ul></section>`).join("")}
  <p style="margin-top:20px"><a class="btn primary" href="stay.html#programs-top">필터·알림으로 보기 →</a></p>
</main>`
}));

/* ───────── 운영자 정보 글 (assets/op-posts.js) → info/<k>.html ───────── */
const octx = { window: {} }; vm.createContext(octx);
vm.runInContext(rd("assets/op-posts.js"), octx, { filename: "op-posts.js" });
// 검색용 페이지는 관리자 콘솔에서 '검색용 페이지 등록' 또는 '둘 다 등록'을 고른 운영자 글만 만듦
//  - op_seo[k].m = search → 커뮤니티에 안 올려도 만듦 (고친 내용이 있으면 그 내용으로)
//  - both → 커뮤니티에 올라간 글이 있을 때 그 글 내용으로 / community → 만들지 않음
//  - 예전에 올린 글(op_seo 기록 없음)은 both 로 봄
const OP_ALL = (octx.window.OP_POSTS || []).filter((p) => p.k && p.title && !p.hide);
const API = process.env.OP_API || "https://andend07.mycafe24.com/jeju/api/";
const apiCall = async (a, body) => {
  const r = await fetch(API + "?a=" + a, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body || {}), signal: AbortSignal.timeout(15000) });
  const j = await r.json(); if (!j.ok) throw new Error(j.error || a + " 실패"); return j.data;
};
let POSTED = null, SEO = null;   // 서버에 못 닿으면 null
try {
  const m = new Map();
  for (const b of [...new Set(OP_ALL.map((o) => o.board))]) {
    for (const q of (await apiCall("post_list", { board: b })) || []) { const k = q.extra && q.extra.op; if (k && q.author_role === "admin" && !q.hidden && !m.has(k)) m.set(k, q); }   // 운영자 표시는 관리자 글만 믿음
  }
  SEO = (await apiCall("op_seo")) || {}; POSTED = m;
} catch (e) { POSTED = null; console.log("운영자 글 등록 상태 확인 실패 — info 페이지는 지금 있는 것만 유지:", e.message); }
const infoDir = path.join(ROOT, "info"); if (!fs.existsSync(infoDir)) fs.mkdirSync(infoDir);
const existing = new Set(fs.readdirSync(infoDir).filter((x) => x.endsWith(".html")).map((x) => x.slice(0, -5)));
const OPS = [];
// 같은 주제의 가이드가 있는 운영자 글 — 검색 대표 주소를 가이드로 모음 (페이지는 그대로 두고 사이트맵·RSS에서만 뺌)
const OP_CANON = { waste: "guide/waste.html", cost: "guide/living-cost.html" };
// 검색용 페이지에서만 쓰는 제목 (커뮤니티 글 제목은 그대로) — 사람들이 실제로 검색하는 말에 맞춤
const OP_SEO_TITLE = {
  "hobby-indoor": "제주 비 오는 날 가볼만한곳 — 어른도 좋은 실내 장소",
  "edu-rainy": "제주 실내 가볼만한곳 — 아이랑 비 오는 날 가기 좋은 곳"
};
for (const o of OP_ALL) {
  if (!POSTED) { if (existing.has(o.k)) OPS.push(o); continue; }
  const s = SEO[o.k], q = POSTED.get(o.k), md = s && s.m ? s.m : (q ? "both" : "");
  if (md === "search") OPS.push(s.t ? { ...o, board: s.b || o.board, head: s.h || "", title: s.t, content: s.c || o.content } : o);
  else if (md === "both" && q) OPS.push({ ...o, board: q.board || o.board, head: q.head || "", title: q.title || o.title, content: q.content || o.content, at: String(q.created_at || "").slice(0, 10) || o.at });
}
if (POSTED) { const keep = new Set(OPS.map((o) => o.k));
  for (const k of existing) if (!keep.has(k)) fs.unlinkSync(path.join(infoDir, k + ".html")); }
// [이름](주소) 는 이름만 보이는 링크로, 주소만 있으면 주소 그대로 링크로 (common.js inlineLinks 와 같은 규칙)
const linkify = (t) => esc(t).replace(/\[([^\]\n]{1,80})\]\((https?:\/\/[^\s)<]+)\)|https?:\/\/[^\s<]+/g, (m, label, url) => {
  const u = url || m; const href = u.replace(/&amp;/g, "&"); const local = href.replace(SITE, ""); const own = href.indexOf(SITE) === 0;
  return `<a href="${own ? esc(local) : esc(href)}"${own ? "" : ' target="_blank" rel="noopener"'}>${label || u}${label && !own ? " ↗" : ""}</a>`;
});
// ■ 로 시작하는 줄은 소제목(h2)으로 바꿈 — 검색엔진이 글 구조를 읽을 수 있게
const opHeads = (c) => String(c || "").split("\n").filter((l) => /^■\s*/.test(l)).map((l) => l.replace(/^■\s*/, "").trim());
// 표(| 줄)·막대그래프(▮ 줄)·작은 글씨(※ 줄) — 커뮤니티 글(common.js contentHtml)과 같은 규칙
const richKind = (t) => (/^\|.*\|$/.test(t) ? "tbl" : /^▮\s*\S/.test(t) ? "bar" : /^※\s*\S/.test(t) ? "note" : IMG_RE.test(t) ? "img" : "");
const IMG_RE = /^!\[([^\]\n]{1,120})\]\(https:\/\/jejuieum\.com\/(assets\/op\/[a-z0-9-]+\.webp)\)$/;   // 본문 그림 (common.js richImg 와 같은 규칙)
const richImg = (t) => { const m = t.match(IMG_RE); return `<figure class="op-fig"><a href="/${m[2]}" aria-label="사진 크게 보기"><img src="/${m[2]}" alt="${esc(m[1])}" loading="lazy"></a><figcaption>${esc(m[1])}</figcaption></figure>`; };
const richTable = (rows) => { const cells = rows.map((r) => r.replace(/^\||\|$/g, "").split("|").map((c) => c.trim())); const [head, ...body] = cells;
  return `<div class="tbl-scroll op-tbl"><table class="cmp${head.length <= 2 ? " two" : ""}"><thead><tr>${head.map((c) => `<th>${linkify(c)}</th>`).join("")}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c, j) => (j ? `<td${c.length <= 9 ? ' class="nw"' : ""}>${linkify(c)}</td>` : `<th>${linkify(c)}</th>`)).join("")}</tr>`).join("")}</tbody></table></div>`; };
const richBars = (rows) => { const it = rows.map((r) => { const a = r.replace(/^▮\s*/, "").split("|").map((c) => c.trim()); return { l: a[0], v: parseFloat(String(a[1] || "0").replace(/,/g, "")) || 0, s: a[2] || a[1] || "" }; });
  const mx = Math.max(1, ...it.map((x) => x.v));
  return `<div class="op-bars">${it.map((x) => `<div class="ob-row"><span class="ob-l">${linkify(x.l)}</span><span class="ob-t"><i style="width:${Math.max(x.v ? 2 : 0, Math.round((x.v / mx) * 100))}%"></i></span><span class="ob-v">${linkify(x.s)}</span></div>`).join("")}</div>`; };
const richText = (txt) => { const L = txt.split("\n"); let out = "", buf = [];
  const flush = () => { const t = buf.join("\n").trim(); if (t) out += `<p>${linkify(t).replace(/\n/g, "<br>")}</p>`; buf = []; };
  for (let i = 0; i < L.length;) { const k = richKind(L[i].trim());
    if (!k) { buf.push(L[i]); i++; continue; }
    flush(); const blk = []; while (i < L.length && richKind(L[i].trim()) === k) blk.push(L[i++].trim());
    out += k === "tbl" ? richTable(blk) : k === "bar" ? richBars(blk) : k === "img" ? blk.map(richImg).join("") : blk.map((t) => `<p class="op-note">${linkify(t)}</p>`).join(""); }
  flush(); return out; };
/* 본문 끝 '함께 보면 좋은 글'은 떼어서 아래 '다른 글 둘러보기' 띠로 (common.js splitRelated 와 같은 규칙) */
const splitRel = (c) => { c = String(c || ""); const m = c.match(/(?:^|\n)[ \t]*(?:■\s*)?함께 보면 좋은 글[ \t]*\n([\s\S]*)$/), no = { body: c, links: [] }; if (!m) return no;
  const L = m[1].split("\n").map((x) => x.trim()).filter(Boolean), out = []; if (!L.length || L.length % 2) return no;
  for (let i = 0; i < L.length; i += 2) { if (/^https?:/.test(L[i]) || !/^https:\/\/[^\s"'<>]+$/.test(L[i + 1])) return no; out.push([L[i].replace(/\s+—\s+/g, ", "), L[i + 1]]); }
  return { body: c.slice(0, m.index).replace(/\s+$/, ""), links: out }; };
const relBand = (board, links, posts) => { const seen = new Set(), cards = [...links.map(([t, u]) => ({ t, u: u.replace(/^https:\/\/jejuieum\.com\//, ""), b: "" })), ...posts].filter((x) => !seen.has(x.u) && seen.add(x.u)).slice(0, 6);
  return cards.length ? `<section class="pv-rel"><div class="rh"><h2>다른 글 둘러보기</h2><a href="${boardHref(board)}">${esc(board)} 전체 보기 →</a></div><div class="rg">${cards.map((x) => `<a class="rc" href="${esc(x.u)}"${/^https:/.test(x.u) ? ' target="_blank" rel="noopener"' : ""}><small>${esc(x.b || (/^https:/.test(x.u) ? "외부 사이트" : "제주이음 안내"))}</small><strong>${esc(x.t)}</strong></a>`).join("")}</div></section>` : ""; };
const opBody = (c) => { let n = 0; return String(c || "").split(/\n{2,}/).map((para) => {
  const m = para.match(/^■\s*([^\n]+)\n?([\s\S]*)$/);
  return m ? `<h2 id="sec${n++}">${esc(m[1].trim())}</h2>${richText(m[2])}` : richText(para);
}).join(""); };
const opToc = (c, FILE) => { const h = opHeads(c); return h.length >= 3 ? `<nav class="op-toc"><h4>목차</h4><ol>${h.map((t, i) => `<li><a href="${FILE}#sec${i}">${esc(t)}</a></li>`).join("")}</ol></nav>` : ""; };
const opDate = (o) => (/^\d{4}-\d{2}-\d{2}/.test(o.at || "") ? o.at.slice(0, 10) : "");
const boardHref = (b) => "community.html?board=" + encodeURIComponent(b);
for (const o0 of OPS) {
  const o = OP_SEO_TITLE[o0.k] ? { ...o0, title: OP_SEO_TITLE[o0.k] } : o0;
  const file = `info/${o.k}.html`;
  const desc = cut(o.content, 150);
  const rel = OPS.filter((x) => x.k !== o.k && x.board === o.board).slice(0, 6), sr = splitRel(o.content);
  wr(file, page({
    file, title: `${o.title} — 제주이음`, desc, active: "community", canon: OP_CANON[o.k] || "",
    jsonld: { "@context": "https://schema.org", "@type": "Article", headline: o.title, description: desc, inLanguage: "ko", ...(opDate(o) ? { datePublished: opDate(o), dateModified: opDate(o) } : {}),
      author: { "@type": "Organization", name: "제주이음" }, publisher: { "@type": "Organization", name: "제주이음" }, mainEntityOfPage: SITE + file },
    body: `<main class="wrap" style="padding-top:28px;max-width:820px">
  <div class="crumb"><a href="index.html">홈</a> › <a href="community.html">동네 커뮤니티</a> › <a href="${boardHref(o.board)}">${esc(o.board)}</a></div>
  <article class="art">
    <header class="art-head"><div class="chips"><span class="chip region">${esc(o.board)}</span>${o.head ? `<span class="chip stage">${esc(o.head)}</span>` : ""}</div>
      <h1>${esc(o.title)}</h1><div class="art-meta"><span class="by">제주이음</span>${opDate(o) ? `<span>${opDate(o).replace(/-/g, ".")}</span>` : ""}</div></header>
    ${opToc(o.content, `info/${o.k}.html`)}<div class="art-body">${opBody(sr.body)}</div>
  </article>
  <div class="callout" style="margin:24px 0"><span class="ci">💬</span><div><b>이 이야기, 더 나눠요</b><p>궁금한 점이나 다른 경험은 <a href="${boardHref(o.board)}">${esc(o.board)} 게시판</a>에 남겨 주세요.</p></div></div>
  <p style="margin:28px 0"><a class="btn ghost" href="${boardHref(o.board)}">← ${esc(o.board)} 게시판으로</a></p>
  ${relBand(o.board, sr.links, rel.map((x) => ({ t: x.title, u: `info/${x.k}.html`, b: x.board })))}
</main>`
  }));
}
/* ───────── 제주살이 기록 게시판 (운영자 전용) → note/<글id>.html ─────────
   운영자가 사이트 글쓰기로 바로 쓴 글을 검색용 페이지로 만듦 (운영자 글 목록으로 올린 글은 info/ 쪽에서 처리하므로 뺌) */
const NOTE_BOARD = "제주살이 기록";
let NOTES = null;
try { NOTES = ((await apiCall("post_list", { board: NOTE_BOARD })) || []).filter((q) => q && q.id && /^[0-9a-f-]{36}$/.test(q.id) && !q.hidden && !(q.extra && q.extra.op)); }
catch (e) { console.log("제주살이 기록 글 확인 실패 — note 페이지는 지금 있는 것만 유지:", e.message); }
{
  const noteDir = path.join(ROOT, "note"); if (!fs.existsSync(noteDir)) fs.mkdirSync(noteDir);
  const had = fs.readdirSync(noteDir).filter((x) => x.endsWith(".html"));
  if (NOTES) {
    const keep = new Set(NOTES.map((q) => q.id + ".html"));
    for (const f of had) if (!keep.has(f)) fs.unlinkSync(path.join(noteDir, f));
    for (const q of NOTES) {
      const file = `note/${q.id}.html`, d = String(q.created_at || "").slice(0, 10), up = String(q.updated_at || q.created_at || "").slice(0, 10);
      const desc = cut(q.content, 150), rel = NOTES.filter((x) => x.id !== q.id).slice(0, 6), sr = splitRel(q.content);
      wr(file, page({
        file, title: `${q.title} — 제주이음`, desc, active: "community",
        jsonld: { "@context": "https://schema.org", "@type": "Article", headline: q.title, description: desc, inLanguage: "ko", ...(d ? { datePublished: d, dateModified: up || d } : {}),
          author: { "@type": "Organization", name: "제주이음" }, publisher: { "@type": "Organization", name: "제주이음" }, mainEntityOfPage: SITE + file },
        body: `<main class="wrap" style="padding-top:28px;max-width:820px">
  <div class="crumb"><a href="index.html">홈</a> › <a href="community.html">동네 커뮤니티</a> › <a href="${boardHref(NOTE_BOARD)}">${esc(NOTE_BOARD)}</a></div>
  <article class="art">
    <header class="art-head"><div class="chips"><span class="chip region">${esc(NOTE_BOARD)}</span>${q.head ? `<span class="chip stage">${esc(q.head)}</span>` : ""}</div>
      <h1>${esc(q.title)}</h1><div class="art-meta"><span class="by">제주이음</span>${d ? `<span>${d.replace(/-/g, ".")}</span>` : ""}</div></header>
    ${opToc(q.content, file)}<div class="art-body">${opBody(sr.body)}</div>
  </article>
  <div class="callout" style="margin:24px 0"><span class="ci">💬</span><div><b>이 이야기, 더 나눠요</b><p>궁금한 점이나 다른 경험은 <a href="view.html?id=${q.id}">이 글의 댓글</a>로 남겨 주세요.</p></div></div>
  <p style="margin:28px 0"><a class="btn ghost" href="${boardHref(NOTE_BOARD)}">← ${esc(NOTE_BOARD)} 게시판으로</a></p>
  ${relBand(NOTE_BOARD, sr.links, rel.map((x) => ({ t: x.title, u: `note/${x.id}.html`, b: NOTE_BOARD })))}
</main>`
      }));
    }
  } else NOTES = had.map((f) => ({ id: f.slice(0, -5), created_at: "" }));   // 서버에 못 닿으면 있던 페이지를 사이트맵에 그대로
}

/* ───────── 오일장별 페이지 (jang/<k>.html) — "함덕오일장"처럼 장 이름으로 검색하는 사람에게 다음 장날을 바로 ─────────
   하루 3번 다시 만들 때마다 다음 장날이 바뀌고, 화면에서도 jangnal-data.js 로 오늘 날짜에 맞춰 다시 계산 */
const jctx = { window: {} }; vm.createContext(jctx);
vm.runInContext(rd("assets/jangnal-data.js"), jctx, { filename: "jangnal-data.js" });
const JANG = jctx.window.JANG_MARKETS || [], jangState = jctx.window.jangState;
{
  const jdir = path.join(ROOT, "jang"); if (!fs.existsSync(jdir)) fs.mkdirSync(jdir);
  const k0 = new Date(Date.now() + 9 * 3600e3), T0 = new Date(k0.getUTCFullYear(), k0.getUTCMonth(), k0.getUTCDate());
  const WD = ["일", "월", "화", "수", "목", "금", "토"];
  const md = (d) => `${d.getMonth() + 1}월 ${d.getDate()}일(${WD[d.getDay()]})`;
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const short = (m) => m.n.replace(/ (민속|향토)?오일장.*$/, " 오일장").replace("제주시 오일장", "제주시 민속오일장");
  const dayList = (m) => { const a = []; for (let t = 1; t <= 31; t++) if (m.d.some((x) => x % 10 === t % 10)) a.push(t); return a.filter((t) => t !== 31 || m.d.indexOf(1) < 0); };
  const upcoming = (m, n) => { const out = []; for (let i = 0; out.length < n && i < 120; i++) { const d = new Date(T0); d.setDate(d.getDate() + i); const st = jangState(m, d); if (st) out.push({ d, q: st === 2, today: i === 0 }); } return out; };
  for (const m of JANG) {
    const file = `jang/${m.k}.html`, nm = short(m), up = upcoming(m, 8), nx = up.find((x) => !x.q) || up[0];
    const label = m.d.map((x) => x % 10 === 0 ? 10 : x).join("·") + "일장";
    const nextTxt = nx.today ? `오늘 ${md(nx.d)} 장 열려요` : `다음 장날 ${md(nx.d)}`;
    const same = JANG.filter((x) => x.k !== m.k && x.d.join() === m.d.join());
    const near = JANG.filter((x) => x.k !== m.k && x.s.split(" ")[0] === m.s.split(" ")[0] && !same.includes(x));
    const desc = `${m.n}은 매달 ${dayList(m).join("·")}일에 열립니다. ${nx.today ? "오늘 장이 열려요" : "다음 장날은 " + md(nx.d) + "이에요"}. 주소·전화번호와 앞으로 열리는 장날을 한눈에 볼 수 있어요.`;
    wr(file, page({
      file, title: `${nm} 날짜 — ${nextTxt} — 제주이음`, desc, active: "",
      jsonld: { "@context": "https://schema.org", "@type": "Place", name: m.n, alternateName: m.q, address: { "@type": "PostalAddress", streetAddress: m.addr, addressRegion: "제주특별자치도", addressCountry: "KR" }, ...(m.tel ? { telephone: m.tel } : {}), url: SITE + file },
      extraScripts: `<script src="assets/jangnal-data.js?v=${VER}"></script>
<script>(function(){ /* 화면을 연 날짜에 맞춰 다음 장날 다시 계산 */
  var m = (window.JANG_MARKETS || []).filter(function(x){ return x.k === ${JSON.stringify(m.k)}; })[0]; if (!m) return;
  var W = ["일","월","화","수","목","금","토"], T = jangTodayKST(), out = [];
  for (var i = 0; out.length < 8 && i < 120; i++) { var d = new Date(T); d.setDate(d.getDate() + i); var s = jangState(m, d); if (s) out.push({ d: d, q: s === 2, t: i === 0 }); }
  var f = function(d){ return (d.getMonth() + 1) + "월 " + d.getDate() + "일(" + W[d.getDay()] + ")"; };
  var nx = out.filter(function(x){ return !x.q; })[0] || out[0];
  var big = document.getElementById("jg-next"); if (big) big.innerHTML = nx.t ? "<small>오늘</small>" + f(nx.d) + " <em>장이 열려요</em>" : "<small>다음 장날</small>" + f(nx.d);
  var ul = document.getElementById("jg-up"); if (ul) ul.innerHTML = out.map(function(x){ return '<li class="' + (x.t ? "t" : "") + (x.q ? " q" : "") + '">' + f(x.d) + (x.t ? " · 오늘" : "") + (x.q ? " · 확인 필요" : "") + "</li>"; }).join("");
})();</script>`,
      body: `<main class="wrap" style="padding-top:28px;max-width:860px">
  <div class="crumb"><a href="index.html">홈</a> › <a href="jangnal.html">오일장 달력</a> › ${esc(m.n)}</div>
  <article class="art jg" style="--c:${m.c}">
    <header class="art-head"><div class="chips"><span class="chip region">${esc(m.s)}</span><span class="chip stage">${label}</span></div>
      <h1>${esc(nm)} 날짜 · 장날</h1>
      <p class="lead">${esc(m.n)}은 날짜 끝자리가 ${m.d.map((x) => x % 10).join("·")}인 날, 매달 ${dayList(m).join("·")}일에 열립니다.</p></header>
    <div class="jg-next" id="jg-next">${nx.today ? `<small>오늘</small>${md(nx.d)} <em>장이 열려요</em>` : `<small>다음 장날</small>${md(nx.d)}`}</div>
    <h2>앞으로 열리는 장날</h2>
    <ul class="jg-up" id="jg-up">${up.map((x) => `<li class="${x.today ? "t" : ""}${x.q ? " q" : ""}"><time datetime="${iso(x.d)}">${md(x.d)}</time>${x.today ? " · 오늘" : ""}${x.q ? " · 확인 필요" : ""}</li>`).join("")}</ul>
    <h2>기본 정보</h2>
    <div class="tbl-scroll"><table class="cmp two"><tbody>
      <tr><th>장날</th><td>${label} — 매달 ${dayList(m).join("·")}일</td></tr>
      <tr><th>주소</th><td>${esc(m.addr)}</td></tr>
      ${m.tel ? `<tr><th>전화</th><td><a href="tel:${esc(m.tel)}">${esc(m.tel)}</a></td></tr>` : ""}
      <tr><th>지역</th><td>${esc(m.s)}</td></tr>
    </tbody></table></div>
    <div class="jg-acts"><a class="btn soft" href="https://map.kakao.com/link/search/${encodeURIComponent(m.q)}" target="_blank" rel="noopener">카카오맵에서 보기</a><a class="btn soft" href="https://map.naver.com/p/search/${encodeURIComponent(m.q)}" target="_blank" rel="noopener">네이버지도에서 보기</a></div>
    <div class="art-body jg-rel">${same.length ? `<h2>같은 날 열리는 오일장</h2><ul class="dots">${same.map((x) => `<li><a href="jang/${x.k}.html">${esc(x.n)}</a> · ${esc(x.s)}</li>`).join("")}</ul>` : ""}
    ${near.length ? `<h2>가까운 다른 오일장</h2><ul class="dots">${near.map((x) => `<li><a href="jang/${x.k}.html">${esc(x.n)}</a> · ${x.d.map((y) => y % 10 === 0 ? 10 : y).join("·")}일장</li>`).join("")}</ul>` : ""}</div>
    <div class="jn-note" style="margin-top:22px"><b>꼭 확인</b> — 명절(설·추석) 앞뒤나 태풍 때는 장날이 바뀌거나 쉴 수 있어요. ${m.d.indexOf(1) > -1 ? "31일에 열리는지는 자료마다 달라서 '확인 필요'로 표시했어요. " : ""}${m.d.indexOf(10) > -1 || m.d.indexOf(5) > -1 ? "2월처럼 30일이 없는 달의 장날도 가기 전에 확인해 주세요. " : ""}여는 시간은 시장마다 달라요.</div>
    <p style="margin:24px 0"><a class="btn ghost" href="jangnal.html">← 제주 오일장 9곳 달력 전체 보기</a></p>
  </article>
</main>`
    }));
  }
}

/* ───────── 학교 연계 집: 제목·설명 속 "학교살리기 주택 N곳" 숫자를 목록 수에 맞춤 ───────── */
{
  const n = SCHOOL_HOUSES.length;
  const sh = rd("school.html");
  const nh = sh.replace(/학교살리기 주택 \d+곳/g, `학교살리기 주택 ${n}곳`);
  if (nh !== sh) { fs.writeFileSync(path.join(ROOT, "school.html"), nh); console.log("school.html 숫자 →", n); }
}

/* ───────── 축제정보: 구글 '이벤트' 검색 결과용 구조화 데이터 (festivals.html <head>) ─────────
   festivals-data.js 는 한 줄에 축제 하나(JSON) — 끝나지 않았고 화면에 보이는(시작 21일 전부터) 축제만 넣음 */
{
  const FEST = rd("assets/festivals-data.js").split("\n").map((l) => l.trim().replace(/,$/, "")).filter((l) => l.startsWith('{"id"'))
    .map((l) => { try { return JSON.parse(l); } catch (e) { return null; } }).filter(Boolean);
  const k0 = new Date(Date.now() + 9 * 3600e3), todayK = k0.toISOString().slice(0, 10);
  const lim = new Date(k0.getTime() + 21 * 864e5).toISOString().slice(0, 10);
  const evs = FEST.filter((f) => f.start && f.end && f.end >= todayK && f.start <= lim).map((f) => {
    const org = (String(f.content || "").match(/주최:\s*([^·\n]+)/) || [])[1];
    return { "@context": "https://schema.org", "@type": "Event", name: f.title, startDate: f.start, endDate: f.end,
      eventStatus: "https://schema.org/EventScheduled", eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: { "@type": "Place", name: f.loc || "제주", address: { "@type": "PostalAddress", streetAddress: f.loc || "", addressRegion: "제주특별자치도", addressCountry: "KR" },
        ...(f.lat && f.lng ? { geo: { "@type": "GeoCoordinates", latitude: f.lat, longitude: f.lng } } : {}) },
      description: cut(String(f.content || "").split(/\n\n/)[0], 200), image: [SITE + "assets/og-image.png"], url: SITE + "view.html?id=" + f.id,
      ...(org ? { organizer: { "@type": "Organization", name: org.trim() } } : {}) };
  });
  let fh = rd("festivals.html");
  const blk = `<!--ev--><script type="application/ld+json">${JSON.stringify(evs).replace(/</g, "\\u003c")}</script><!--/ev-->`;
  fh = /<!--ev-->[\s\S]*?<!--\/ev-->/.test(fh) ? fh.replace(/<!--ev-->[\s\S]*?<!--\/ev-->/, evs.length ? blk : "") : fh.replace("</head>", (evs.length ? blk + "\n" : "") + "</head>");
  fs.writeFileSync(path.join(ROOT, "festivals.html"), fh);
  console.log(`축제 이벤트 정보 ${evs.length}개`);
}

/* ───────── 이웃 홍보판: 가게·서비스마다 검색용 페이지 biz/<글 id 앞 8자리>.html ───────── */
let BIZ = [];
try {
  BIZ = ((await apiCall("post_list", { board: "이웃 홍보판" })) || []).filter((q) => !q.hidden && q.title);
  const bdir = path.join(ROOT, "biz"); if (!fs.existsSync(bdir)) fs.mkdirSync(bdir);
  const keep = new Set();
  const KN = { home: "홈페이지", insta: "인스타그램", youtube: "유튜브", app: "앱 받기", book: "예약", store: "스토어" };
  const okUrl = (u) => /^https?:\/\/[^\s"'<>]+$/i.test(String(u || ""));
  for (const q of BIZ) {
    const x = q.extra || {}, slug = String(q.id).slice(0, 8), file = `biz/${slug}.html`; keep.add(slug + ".html");
    const where = [x.area === "온라인" ? "" : "제주", q.loc || x.area || ""].filter(Boolean).join(" ");
    const desc = cut(`${q.title}${where ? " (" + where + ")" : ""} — ${q.meta || q.content}${x.benefit ? " · 제주이음 회원 혜택: " + x.benefit : ""}`, 150);
    const links = (Array.isArray(x.plinks) ? x.plinks : []).filter((l) => okUrl(l.u));
    const photos = (Array.isArray(x.photos) ? x.photos : []).filter(okUrl);
    const ld = x.area === "온라인"
      ? { "@context": "https://schema.org", "@type": q.head === "앱·홈페이지" && !(x.plinks || []).some((l) => l.k === "youtube") ? "SoftwareApplication" : "Organization", name: q.title, description: q.meta || "", url: links[0] ? links[0].u : SITE + file, ...(q.head === "앱·홈페이지" && !(x.plinks || []).some((l) => l.k === "youtube") ? { applicationCategory: "LifestyleApplication", operatingSystem: "Android, iOS, Web" } : {}) }
      : { "@context": "https://schema.org", "@type": q.head === "숙소·펜션" ? "LodgingBusiness" : q.head === "가게·카페" ? "LocalBusiness" : "LocalBusiness", name: q.title, description: q.meta || "",
          address: { "@type": "PostalAddress", streetAddress: q.loc || "", addressRegion: "제주특별자치도", addressCountry: "KR" }, ...(x.tel ? { telephone: x.tel } : {}), ...(photos[0] ? { image: photos[0] } : {}), url: SITE + file,
          ...(links.length ? { sameAs: links.map((l) => l.u) } : {}) };
    const rows = [["분류", q.head], ["지역", q.loc && q.loc.indexOf(x.area || "-") === 0 ? q.loc : [x.area, q.loc].filter(Boolean).join(" · ")], ["운영 시간", x.hours], ["전화", x.tel], ["제주이음 회원 혜택", x.benefit]].filter((r) => r[1]);
    wr(file, page({
      file, title: `${q.title} — ${where ? where + " " : ""}${q.head || ""} | 이웃 홍보판 — 제주이음`, desc, active: "promo", jsonld: ld, ogType: "website",
      body: `<main class="wrap" style="padding-top:28px;max-width:860px">
  <div class="crumb"><a href="index.html">홈</a> › <a href="promo.html">이웃 홍보판</a> › ${esc(q.title)}</div>
  <article class="art">
    <header class="art-head"><div class="chips"><span class="chip region">${esc(x.area || "제주")}</span><span class="chip stage">${esc(q.head || "")}</span>${x.ok ? '<span class="chip" style="background:#e3f6ee;color:#17a06a">✔ 운영진 확인</span>' : ""}</div>
      <h1>${esc(q.title)}</h1>
      ${q.meta ? `<p class="lead">${esc(q.meta)}</p>` : ""}</header>
    ${photos.length ? `<div class="biz-ph" style="display:flex;gap:8px;overflow-x:auto;margin:6px 0 16px">${photos.slice(0, 5).map((u) => `<img src="${esc(u)}" alt="${esc(q.title)}" loading="lazy" style="height:180px;border-radius:12px;object-fit:cover">`).join("")}</div>` : ""}
    <div class="tbl-scroll"><table class="cmp two"><tbody>${rows.map((r) => `<tr><th>${r[0]}</th><td>${r[0] === "전화" ? `<a href="tel:${esc(String(r[1]).replace(/[^0-9+]/g, ""))}">${esc(r[1])}</a>` : esc(r[1])}</td></tr>`).join("")}</tbody></table></div>
    ${links.length || (q.loc && x.area !== "온라인") ? `<div class="jg-acts">${links.map((l) => `<a class="btn soft" href="${esc(l.u)}" target="_blank" rel="noopener nofollow ugc">${esc(KN[l.k] || "링크")} ↗</a>`).join("")}${q.loc && x.area !== "온라인" ? `<a class="btn soft" href="https://map.naver.com/p/search/${encodeURIComponent(q.title + " " + q.loc)}" target="_blank" rel="noopener">네이버지도에서 보기</a>` : ""}</div>` : ""}
    <div class="art-body"><h2>소개</h2>${opBody(String(q.content || q.meta || "").replace(/^※\s*/gm, ""))}
      <p style="margin-top:22px"><a class="btn primary" href="view.html?id=${encodeURIComponent(q.id)}">👍 이웃 추천·댓글 보러 가기</a> <a class="btn ghost" href="promo.html">이웃 홍보판 전체 보기</a></p>
      <p style="font-size:13px;color:var(--ink-4)">이 소개는 운영하는 회원이 직접 올린 내용이에요. 방문 전 운영 시간과 혜택을 한 번 더 확인해 주세요.</p></div>
  </article>
</main>`
    }));
  }
  for (const f of fs.readdirSync(bdir)) if (f.endsWith(".html") && !keep.has(f)) fs.unlinkSync(path.join(bdir, f));
  console.log("이웃 홍보판", BIZ.length, "곳");
} catch (e) { BIZ = []; console.log("이웃 홍보판 확인 실패 — biz 페이지는 지금 있는 것만 유지:", e.message); }

/* ───────── sitemap.xml · robots.txt ───────── */
const today = new Date().toISOString().slice(0, 10);
const urls = [
  ["", today, "1.0"], ["guide.html", today, "0.9"], ["stay.html", PROGRAMS_CHECKED, "0.9"], ["realestate.html", today, "0.8"],
  ["school.html", SCHOOL_HOUSES_CHECKED, "0.9"], ["tools.html", today, "0.6"], ["today.html", today, "0.8"], ["together.html", today, "0.6"], ["jangnal.html", today, "0.7"], ["rain.html", today, "0.6"], ["terms.html", today, "0.2"], ["privacy.html", today, "0.2"], ["trade.html", today, "0.6"],
  ["community.html", today, "0.6"], ["about.html", today, "0.4"], ["contact.html", today, "0.3"],
  ["house/index.html", SCHOOL_HOUSES_CHECKED, "0.8"], ["program/index.html", PROGRAMS_CHECKED, "0.8"],
  ...GUIDES.map((g) => [`guide/${g.id}.html`, g.updated, "0.8"]),
  ...SCHOOL_HOUSES.map((h) => [`house/${h.id}.html`, SCHOOL_HOUSES_CHECKED, "0.7"]),
  ...PROGRAMS.filter((p) => p.id).map((p) => [`program/${p.id}.html`, PROGRAMS_CHECKED, "0.7"]),
  ["festivals.html", today, "0.6"], ["contests.html", today, "0.6"], ["events.html", today, "0.6"], ["survey.html", today, "0.7"], ["quiz.html", today, "0.7"],
  ["calendar/", today, "0.7"], ["tide/", today, "0.7"], ["near/", today, "0.6"],
  ...JANG.map((m) => [`jang/${m.k}.html`, today, "0.8"]),
  ...OPS.filter((o) => !OP_CANON[o.k]).map((o) => [`info/${o.k}.html`, opDate(o) || today, "0.8"]),
  ["promo.html", today, "0.7"], ...BIZ.map((q) => [`biz/${String(q.id).slice(0, 8)}.html`, String(q.updated_at || q.created_at || "").slice(0, 10) || today, "0.7"]),
  ...NOTES.map((q) => [`note/${q.id}.html`, String(q.updated_at || q.created_at || "").slice(0, 10) || today, "0.8"])
];
wr("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, d, pr]) => `  <url><loc>${esc(SITE + u)}</loc><lastmod>${/^\d{4}-\d{2}-\d{2}$/.test(d) ? d : today}</lastmod><priority>${pr}</priority></url>`).join("\n")}
</urlset>
`);
/* RSS (네이버 서치어드바이저 'RSS 제출'용) — 가이드·지원 프로그램·생활 정보 글 */
{
  const rfc = (d) => new Date((d || today) + "T09:00:00+09:00").toUTCString();
  const items = [
    ...GUIDES.map((g) => ({ t: g.title, u: `guide/${g.id}.html`, d: cut(g.lead, 200), date: g.updated })),
    ...PROGRAMS.filter((p) => p.id).map((p) => ({ t: p.title || p.name, u: `program/${p.id}.html`, d: cut(p.summary || p.desc || p.who || "", 200), date: PROGRAMS_CHECKED })),
    ...OPS.filter((o) => !OP_CANON[o.k]).map((o) => ({ t: o.title, u: `info/${o.k}.html`, d: cut(o.content, 200), date: opDate(o) || today }))
  ].filter((x) => x.t);
  wr("rss.xml", `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>제주이음 — 제주살이 생활 정보</title><link>${SITE}</link><description>제주에 살고 있거나 살아보려는 사람들을 위한 생활 정보</description><language>ko</language>
${items.map((x) => `<item><title>${esc(x.t)}</title><link>${esc(SITE + x.u)}</link><guid>${esc(SITE + x.u)}</guid><description>${esc(x.d)}</description><pubDate>${rfc(x.date)}</pubDate></item>`).join("\n")}
</channel></rss>
`);
}
wr("robots.txt", `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /write.html
Disallow: /profile.html
Disallow: /messages.html
Disallow: /activity.html
Disallow: /api/

Sitemap: ${SITE}sitemap.xml
`);
/* ───────── 최상위 페이지 링크 미리보기(카카오톡·문자) 태그 ───────── */
{
  const DEF = "제주에 살고 있거나 살아보려는 사람들을 위한 생활 정보와 동네 커뮤니티. 가이드·한달살기·학교 연계 집·부동산·오일장 달력.";
  const NOINDEX = ["404.html", "write.html", "login.html", "signup.html", "forgot.html", "reset.html", "messages.html", "activity.html", "profile.html", "mypage.html", "article.html", "tool.html", "seller-request.html"];   // 뒤 3개는 가이드 틀·도구 틀·신청서라 검색 결과에 나올 필요가 없음
  for (const f of fs.readdirSync(ROOT).filter((x) => x.endsWith(".html"))) {
    let h = fs.readFileSync(path.join(ROOT, f), "utf8");
    const t = (h.match(/<title>([^<]*)<\/title>/) || [])[1]; if (!t) continue;
    const d = (h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || DEF;
    const url = SITE + (f === "index.html" ? "" : f);
    const block = `<!--og--><meta property="og:type" content="website"><meta property="og:site_name" content="제주이음"><meta property="og:title" content="${t}"><meta property="og:description" content="${d}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}assets/og-image.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="ko_KR"><meta name="twitter:card" content="summary_large_image">${NOINDEX.includes(f) ? '<meta name="robots" content="noindex">' : (f === "view.html" ? "" : `<link rel="canonical" href="${url}">`)}` +
      (f === "index.html" ? (VERIFY.naver ? `<meta name="naver-site-verification" content="${esc(VERIFY.naver)}">` : "") + (VERIFY.google ? `<meta name="google-site-verification" content="${esc(VERIFY.google)}">` : "") +
        `<link rel="alternate" type="application/rss+xml" title="제주이음" href="${SITE}rss.xml">` +
        `<script type="application/ld+json">${JSON.stringify([{ "@context": "https://schema.org", "@type": "WebSite", name: "제주이음", alternateName: "Jeju Ieum", url: SITE,
          potentialAction: { "@type": "SearchAction", target: SITE + "guide.html?q={search_term_string}", "query-input": "required name=search_term_string" } },
          { "@context": "https://schema.org", "@type": "Organization", name: "제주이음", url: SITE, logo: SITE + "assets/icons/icon-512.png", email: "help@jejuieum.com" }])}</script>` : "") + `<!--/og-->`;
    h = /<!--og-->[\s\S]*?<!--\/og-->/.test(h) ? h.replace(/<!--og-->[\s\S]*?<!--\/og-->/, block) : h.replace(/(<title>[^<]*<\/title>)/, `$1\n${block}`);
    fs.writeFileSync(path.join(ROOT, f), h);
  }
}
console.log(`생활 정보 ${OPS.length}편, `);
console.log(`만든 페이지: 가이드 ${GUIDES.length}, 학교 연계 집 ${SCHOOL_HOUSES.length}, 지원 프로그램 ${PROGRAMS.filter((p) => p.id).length}, 사이트맵 주소 ${urls.length}개 (${SITE})`);
