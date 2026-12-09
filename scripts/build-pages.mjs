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
for (const f of ["assets/guide-data.js", "assets/programs-data.js", "assets/school-housing-data.js", "assets/month-data.js"]) {
  vm.runInContext(rd(f).replace(/^(\s*)(const|let) /gm, "$1var "), ctx, { filename: f });
}
const { GUIDES, GUIDE_PATH, GUIDE_STAGES, PROGRAMS, PROGRAM_STATUS, PROGRAMS_CHECKED,
        SCHOOL_HOUSES, SCHOOL_HOUSE_STATUS, SCHOOL_HOUSE_SOURCES, SCHOOL_HOUSES_CHECKED,
        MONTHS, MONTH_WX_SRC, MONTH_WX_CHECKED } = ctx;

const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const strip = (s) => String(s || "").replace(/<[^>]+>/g, "");
const cut = (s, n) => { s = strip(s).replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
const VER = (rd("index.html").match(/style\.css\?v=([\w]+)/) || [])[1] || "1";
const stageLabel = (id) => (GUIDE_STAGES.find((s) => s.id === id) || {}).label || id;

function page({ file, title, desc, active, body, jsonld, extraScripts = "", ogType = "article" }) {
  const url = SITE + file;
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<base href="../">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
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
<meta name="theme-color" content="#1f74d0">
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
<div class="src-box"><h4>출처 · 참고</h4><ul>${(g.sources || []).map((s) => `<li><a href="${esc(s[1])}">${esc(s[0])}</a></li>`).join("")}</ul></div>`;
}
const articleTpl = rd("article.html");
const artScript = (articleTpl.match(/<script>\n\(function\(\)\{[\s\S]*?<\/script>/) || [""])[0];
for (const g of GUIDES) {
  const file = `guide/${g.id}.html`;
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
    for (const q of (await apiCall("post_list", { board: b })) || []) { const k = q.extra && q.extra.op; if (k && !q.hidden && !m.has(k)) m.set(k, q); }
  }
  SEO = (await apiCall("op_seo")) || {}; POSTED = m;
} catch (e) { POSTED = null; console.log("운영자 글 등록 상태 확인 실패 — info 페이지는 지금 있는 것만 유지:", e.message); }
const infoDir = path.join(ROOT, "info"); if (!fs.existsSync(infoDir)) fs.mkdirSync(infoDir);
const existing = new Set(fs.readdirSync(infoDir).filter((x) => x.endsWith(".html")).map((x) => x.slice(0, -5)));
const OPS = [];
for (const o of OP_ALL) {
  if (!POSTED) { if (existing.has(o.k)) OPS.push(o); continue; }
  const s = SEO[o.k], q = POSTED.get(o.k), md = s && s.m ? s.m : (q ? "both" : "");
  if (md === "search") OPS.push(s.t ? { ...o, board: s.b || o.board, head: s.h || "", title: s.t, content: s.c || o.content } : o);
  else if (md === "both" && q) OPS.push({ ...o, board: q.board || o.board, head: q.head || "", title: q.title || o.title, content: q.content || o.content, at: String(q.created_at || "").slice(0, 10) || o.at });
}
if (POSTED) { const keep = new Set(OPS.map((o) => o.k));
  for (const k of existing) if (!keep.has(k)) fs.unlinkSync(path.join(infoDir, k + ".html")); }
const linkify = (t) => esc(t).replace(/https?:\/\/[^\s<]+/g, (u) => {
  const href = u.replace(/&amp;/g, "&"); const local = href.replace(SITE, "");
  return `<a href="${href.indexOf(SITE) === 0 ? esc(local) : esc(href)}"${href.indexOf(SITE) === 0 ? "" : ' target="_blank" rel="noopener"'}>${u}</a>`;
});
// ■ 로 시작하는 줄은 소제목(h2)으로 바꿈 — 검색엔진이 글 구조를 읽을 수 있게
const opHeads = (c) => String(c || "").split("\n").filter((l) => /^■\s*/.test(l)).map((l) => l.replace(/^■\s*/, "").trim());
const opBody = (c) => { let n = 0; return String(c || "").split(/\n{2,}/).map((para) => {
  const m = para.match(/^■\s*([^\n]+)\n?([\s\S]*)$/);
  const p = (t) => (t.trim() ? `<p>${linkify(t.trim()).replace(/\n/g, "<br>")}</p>` : "");
  return m ? `<h2 id="sec${n++}">${esc(m[1].trim())}</h2>${p(m[2])}` : p(para);
}).join(""); };
const opToc = (c, OPK) => { const h = opHeads(c); return h.length >= 3 ? `<nav class="op-toc"><h4>목차</h4><ol>${h.map((t, i) => `<li><a href="info/${OPK}.html#sec${i}">${esc(t)}</a></li>`).join("")}</ol></nav>` : ""; };
const opDate = (o) => (/^\d{4}-\d{2}-\d{2}/.test(o.at || "") ? o.at.slice(0, 10) : "");
const boardHref = (b) => "community.html?board=" + encodeURIComponent(b);
for (const o of OPS) {
  const file = `info/${o.k}.html`;
  const desc = cut(o.content, 150);
  const rel = OPS.filter((x) => x.k !== o.k && x.board === o.board).slice(0, 5);
  wr(file, page({
    file, title: `${o.title} — 제주이음`, desc, active: "community",
    jsonld: { "@context": "https://schema.org", "@type": "Article", headline: o.title, description: desc, inLanguage: "ko", ...(opDate(o) ? { datePublished: opDate(o), dateModified: opDate(o) } : {}),
      author: { "@type": "Organization", name: "제주이음" }, publisher: { "@type": "Organization", name: "제주이음" }, mainEntityOfPage: SITE + file },
    body: `<main class="wrap" style="padding-top:28px;max-width:820px">
  <div class="crumb"><a href="index.html">홈</a> › <a href="community.html">동네 커뮤니티</a> › <a href="${boardHref(o.board)}">${esc(o.board)}</a></div>
  <article class="art">
    <header class="art-head"><div class="chips"><span class="chip region">${esc(o.board)}</span>${o.head ? `<span class="chip stage">${esc(o.head)}</span>` : ""}</div>
      <h1>${esc(o.title)}</h1><div class="art-meta"><span class="by">제주이음</span>${opDate(o) ? `<span>${opDate(o).replace(/-/g, ".")}</span>` : ""}</div></header>
    ${opToc(o.content, o.k)}<div class="art-body">${opBody(o.content)}</div>
  </article>
  <div class="callout" style="margin:24px 0"><span class="ci">💬</span><div><b>이 이야기, 더 나눠요</b><p>궁금한 점이나 다른 경험은 <a href="${boardHref(o.board)}">${esc(o.board)} 게시판</a>에 남겨 주세요.</p></div></div>
  ${rel.length ? `<section><h2 style="font-size:18px;margin:28px 0 10px">${esc(o.board)}의 다른 글</h2><ul class="dots">${rel.map((x) => `<li><a href="info/${x.k}.html">${esc(x.title)}</a></li>`).join("")}</ul></section>` : ""}
  <p style="margin:28px 0"><a class="btn ghost" href="${boardHref(o.board)}">← ${esc(o.board)} 게시판으로</a></p>
</main>`
  }));
}
/* ───────── 월별 날씨 (month/<slug>.html, month/index.html) ─────────
   날씨는 assets/month-data.js, 축제·풍경·먹거리는 calendar/index.html 의 E 목록(해마다 열리는 것만) */
const CAL_E = (() => { try { const m = rd("calendar/index.html").match(/const E=(\[[\s\S]*?\n\]);/); return m ? vm.runInNewContext(m[1]) : []; } catch (e) { console.log("달력 행사 읽기 실패:", e.message); return []; } })();
const CAL_CATS = { spot: "명소 적기", fest: "축제·행사", village: "마을 행사", view: "풍경·꽃", food: "제철 먹거리", tip: "여행 팁" };
const inMonth = (e, m) => (e[0] <= e[2] ? m >= e[0] && m <= e[2] : m >= e[0] || m <= e[2]);
const monthFile = (o) => `month/${o.slug}.html`;
const deg = (v) => v.toFixed(1) + "℃";
const STAY_LINKS = [["guide/stay-week.html", "제주 일주일 살기"], ["guide/stay-twoweeks.html", "제주 보름살기"], ["guide/stay-month.html", "제주 한달살기"], ["guide/stay-year.html", "제주 1년살기"], ["cost.html", "한달살기 비용 계산기"]];
for (const o of MONTHS) {
  const m = o.m, file = monthFile(o), J = o.jeju, G = o.sgp;
  const evs = CAL_E.filter((e) => !e[8] && inMonth(e, m)).sort((a, b) => (a[4] === b[4] ? 0 : a[4] < b[4] ? -1 : 1));
  const prev = MONTHS[(m + 10) % 12], next = MONTHS[m % 12];
  const title = `제주 ${m}월 날씨 · 옷차림 — ${o.one}`;
  const desc = cut(`제주 ${m}월 날씨: 제주시 평균 ${deg(J[1])}(최고 ${deg(J[0])}·최저 ${deg(J[2])}), 강수량 ${J[3]}mm, 비 온 날 ${J[4]}일. 서귀포 평균 ${deg(G[1])}. ${m}월 옷차림, 생활 팁, 축제와 물때까지 정리했어요.`, 155);
  const evHtml = evs.length ? `<div class="mw-evs">${evs.map((e) => `<div class="mw-ev"><span class="chip">${esc(CAL_CATS[e[4]] || "")}</span><b>${esc(e[5])}</b><p>${esc(e[6])}</p>${e[7] ? `<small>📍 ${esc(e[7])}</small>` : ""}</div>`).join("")}</div>`
    : `<p>이달에 해마다 열리는 행사 정보는 열두 달 달력에서 날짜별로 확인해 주세요.</p>`;
  wr(file, page({
    file, title: `${title} — 제주이음`, desc, active: "tools",
    jsonld: { "@context": "https://schema.org", "@type": "Article", headline: title, description: desc, dateModified: MONTH_WX_CHECKED, inLanguage: "ko",
      author: { "@type": "Organization", name: "제주이음" }, publisher: { "@type": "Organization", name: "제주이음" }, mainEntityOfPage: SITE + file },
    body: `<main class="wrap mw" style="padding-top:28px;max-width:900px">
  <div class="crumb"><a href="index.html">홈</a> › <a href="tools.html">생활도구</a> › <a href="month/index.html">제주 월별 날씨</a> › ${m}월</div>
  <header class="art-head"><h1>제주 ${m}월 날씨</h1><p class="lead">${esc(o.one)}</p>
  <div class="art-meta"><span class="by">제주이음</span><span>기상청 기후평년값(1991~2020) 기준</span></div></header>
  <div class="mw-stats">
    <div class="mw-card"><h3>제주시 <small>북쪽</small></h3><div class="mw-big">${deg(J[1])}<small>평균</small></div><div class="mw-hl"><span class="hi">최고 ${deg(J[0])}</span><span class="lo">최저 ${deg(J[2])}</span></div>
      <dl><div><dt>강수량</dt><dd>${J[3]}mm</dd></div><div><dt>비 온 날</dt><dd>${J[4]}일</dd></div><div><dt>습도</dt><dd>${o.hum}%</dd></div><div><dt>햇빛</dt><dd>${o.sun}시간</dd></div>${o.snow ? `<div><dt>눈 온 날</dt><dd>${o.snow}일</dd></div>` : ""}</dl></div>
    <div class="mw-card"><h3>서귀포 <small>남쪽</small></h3><div class="mw-big">${deg(G[1])}<small>평균</small></div><div class="mw-hl"><span class="hi">최고 ${deg(G[0])}</span><span class="lo">최저 ${deg(G[2])}</span></div>
      <dl><div><dt>강수량</dt><dd>${G[3]}mm</dd></div><div><dt>비 온 날</dt><dd>${G[4]}일</dd></div></dl></div>
  </div>
  <p class="mw-note">30년 동안의 평균값이에요. 그해 날씨는 다를 수 있으니, 여행·이사 직전에는 <a href="rain.html">제주 비구름·태풍 지도</a>로 예보를 꼭 확인하세요.</p>
  <div class="art-body">
    <h2>${m}월 옷차림</h2><ul class="dots">${o.wear.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
    <h2>${m}월 제주 날씨, 이렇게 느껴져요</h2>${o.feel.map((t) => `<p>${esc(t)}</p>`).join("")}
    <h2>${m}월 제주 생활 · 여행 팁</h2><ul class="dots">${o.life.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
    <h2>${m}월 축제 · 풍경 · 제철 먹거리</h2>${evHtml}
    <p><a class="btn soft" href="tool.html?t=cal">📅 제주 열두 달 달력에서 날짜별로 보기</a></p>
    <h2>${m}월 물때와 바다</h2><p>${esc(o.tide)}</p>
    <p><a class="btn soft" href="tool.html?t=tide">🌊 오늘의 물때 시간표 보기</a></p>
  </div>
  <nav class="mw-nav"><a href="${monthFile(prev)}">‹ ${prev.m}월 날씨</a><a href="month/index.html">열두 달 한눈에</a><a href="${monthFile(next)}">${next.m}월 날씨 ›</a></nav>
  <div class="mw-months">${MONTHS.map((x) => `<a href="${monthFile(x)}"${x.m === m ? ' class="on"' : ""}>${x.m}월</a>`).join("")}</div>
  <section class="mw-more"><h4>제주에서 살아 보기</h4><div>${STAY_LINKS.map((l) => `<a href="${l[0]}">${esc(l[1])}</a>`).join("")}</div></section>
  <div class="src-box"><h4>출처 · 참고</h4><ul>${MONTH_WX_SRC.map((x) => `<li><a href="${esc(x[1])}" target="_blank" rel="noopener">${esc(x[0])}</a></li>`).join("")}<li>축제·풍경 정보: 제주이음 열두 달 달력 (해마다 열리는 행사만, 날짜는 해마다 달라질 수 있어요)</li></ul></div>
</main>`
  }));
}
{
  const file = "month/index.html";
  const title = "제주 월별 날씨 — 1월부터 12월까지 기온·비·옷차림 한눈에";
  const desc = "제주 1월~12월 날씨를 한눈에. 제주시·서귀포 월평균 기온과 최고·최저, 강수량, 비 온 날을 기상청 평년값으로 정리하고 달마다 옷차림·축제·물때를 안내해요.";
  wr(file, page({
    file, title: `${title} — 제주이음`, desc, active: "tools", ogType: "website",
    jsonld: { "@context": "https://schema.org", "@type": "CollectionPage", name: title, description: desc, inLanguage: "ko", url: SITE + file },
    body: `<main class="wrap mw" style="padding-top:28px;max-width:900px">
  <div class="crumb"><a href="index.html">홈</a> › <a href="tools.html">생활도구</a> › 제주 월별 날씨</div>
  <header class="art-head"><h1>제주 월별 날씨</h1><p class="lead">1월부터 12월까지, 제주시와 서귀포의 평균 날씨를 한눈에 비교해 보세요. 달을 누르면 옷차림·생활 팁·축제·물때까지 볼 수 있어요.</p>
  <div class="art-meta"><span class="by">제주이음</span><span>기상청 기후평년값(1991~2020) 기준</span></div></header>
  <div class="mw-grid">${MONTHS.map((x) => `<a class="mw-tile" href="${monthFile(x)}"><b>${x.m}월</b><span class="t">${deg(x.jeju[1])}</span><span class="r">최고 ${x.jeju[0]}° · 최저 ${x.jeju[2]}°</span><span class="r">비 ${x.jeju[4]}일 · ${x.jeju[3]}mm</span><em>${esc(x.one.split(" — ")[0])}</em></a>`).join("")}</div>
  <div class="tbl-scroll"><table class="cmp"><thead><tr><th>달</th><th>제주시 평균</th><th>제주시 최고/최저</th><th>제주시 강수·비 온 날</th><th>서귀포 평균</th><th>서귀포 강수</th></tr></thead><tbody>${MONTHS.map((x) => `<tr><th><a href="${monthFile(x)}">${x.m}월</a></th><td>${deg(x.jeju[1])}</td><td>${x.jeju[0]}° / ${x.jeju[2]}°</td><td>${x.jeju[3]}mm · ${x.jeju[4]}일</td><td>${deg(x.sgp[1])}</td><td>${x.sgp[3]}mm</td></tr>`).join("")}</tbody></table></div>
  <p class="mw-note">제주시는 겨울에 바람이 세고 흐린 날이 많고, 서귀포는 한라산이 북서풍을 막아 겨울이 조금 더 따뜻해요. 대신 봄·여름에는 서귀포에 비가 훨씬 많이 내립니다.</p>
  <section class="mw-more"><h4>제주에서 살아 보기</h4><div>${STAY_LINKS.map((l) => `<a href="${l[0]}">${esc(l[1])}</a>`).join("")}</div></section>
  <div class="src-box"><h4>출처 · 참고</h4><ul>${MONTH_WX_SRC.map((x) => `<li><a href="${esc(x[1])}" target="_blank" rel="noopener">${esc(x[0])}</a></li>`).join("")}</ul></div>
</main>`
  }));
}

/* ───────── sitemap.xml · robots.txt ───────── */
const today = new Date().toISOString().slice(0, 10);
const urls = [
  ["", today, "1.0"], ["guide.html", today, "0.9"], ["stay.html", PROGRAMS_CHECKED, "0.9"], ["realestate.html", today, "0.8"],
  ["school.html", SCHOOL_HOUSES_CHECKED, "0.9"], ["tools.html", today, "0.6"], ["jangnal.html", today, "0.7"], ["rain.html", today, "0.6"], ["terms.html", today, "0.2"], ["privacy.html", today, "0.2"], ["trade.html", today, "0.6"],
  ["community.html", today, "0.6"], ["about.html", today, "0.4"], ["contact.html", today, "0.3"],
  ["house/index.html", SCHOOL_HOUSES_CHECKED, "0.8"], ["program/index.html", PROGRAMS_CHECKED, "0.8"],
  ...GUIDES.map((g) => [`guide/${g.id}.html`, g.updated, "0.8"]),
  ...SCHOOL_HOUSES.map((h) => [`house/${h.id}.html`, SCHOOL_HOUSES_CHECKED, "0.7"]),
  ...PROGRAMS.filter((p) => p.id).map((p) => [`program/${p.id}.html`, PROGRAMS_CHECKED, "0.7"]),
  ["festivals.html", today, "0.6"], ["contests.html", today, "0.6"], ["cost.html", today, "0.8"],
  ["month/index.html", MONTH_WX_CHECKED, "0.8"], ...MONTHS.map((o) => [monthFile(o), MONTH_WX_CHECKED, "0.8"]),
  ["calendar/", today, "0.7"], ["tide/", today, "0.7"], ["near/", today, "0.6"],
  ...OPS.map((o) => [`info/${o.k}.html`, opDate(o) || today, "0.8"])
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
    ...OPS.map((o) => ({ t: o.title, u: `info/${o.k}.html`, d: cut(o.content, 200), date: opDate(o) || today }))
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
  const NOINDEX = ["404.html", "write.html", "login.html", "signup.html", "forgot.html", "reset.html", "messages.html", "activity.html", "profile.html", "mypage.html"];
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
