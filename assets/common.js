/* ============================================================
   제주이음 공통 스크립트 (레이아웃 + 데이터 + 인증)
   회원·글·알림은 카페24 서버(apiUrl)에 저장됩니다.
   ============================================================ */

/* ── 사이트 설정 (여기만 고치면 사이트 전체에 반영) ──
   contactEmail : 상담·문의 메일을 받을 주소 (비워 두면 메일 버튼이 숨겨짐)
   kakaoChannel : 카카오톡 채널 주소 (예: https://pf.kakao.com/_xxxx)
   inquiryEndpoint : Formspree·구글 Apps Script 같은 폼 수신 주소.
                     비워 두면 신청서는 이 브라우저에만 저장됩니다(관리자 콘솔에서 확인). */
var SITE_CFG = {
  name: "제주이음",
  contactEmail: "help@jejuieum.com",
  kakaoChannel: "",
  inquiryEndpoint: "",
  /* samples : 화면 구성을 보여 주려고 넣어 둔 예시 게시글을 어떻게 할지
       "label" = 보여 주되 '예시' 안내를 붙임 (지금)
       "hide"  = 모두 숨김 (정식 오픈 때 이걸로 바꾸세요) */
  samples: "hide",
  /* 무료 자동 알림 (브라우저 푸시) — OneSignal 무료 요금제의 App ID 를 넣으면 켜집니다.
     비워 두면 '관심 목록'(이 브라우저에 저장, 방문할 때 바뀐 점 표시)만 동작합니다.
     사이트가 jejumong.github.io/저장소이름/ 처럼 하위 폴더에 있으면 onesignalPath 에 "/저장소이름/" 을 넣으세요.
     자체 도메인(예: jejuieum.com) 맨 앞에 두면 "/" 그대로 두면 됩니다. */
  onesignalAppId: "c7fd4d45-3d1b-4157-9230-d29e4676f659",
  onesignalPath: "/",
  /* 카카오맵 JavaScript 키 — 카카오 디벨로퍼스 '제주이음' 앱. 플랫폼 → Web 에 사이트 도메인을 등록해야 지도가 열립니다. */
  /* 카페24 서버 주소 (회원·글·동호회 가입 신청·알림) — 비워 두면 예전처럼 브라우저 저장 방식으로만 동작 */
  apiUrl: "https://andend07.mycafe24.com/jeju/api/",
  kakaoJsKey: "e8daa949540834b55af58b73b1a279ef",
  youtube: "https://www.youtube.com/@Jejumong",
  tools: {
    tide: "/tide/",
    calendar: "/calendar/",
    near: "/near/",
    home: "https://jejumong.github.io/"
  }
};

/* ── 저장소 헬퍼 ── */
/* ── 공유하기 (머리글 ↗ 공유 버튼) ──
   카카오톡: SITE_CFG.kakaoJsKey 로 카카오 공유 SDK 사용 (카카오 디벨로퍼스 '제주이음' 앱에 jejuieum.com 도메인 등록 필요)
   안 되면 휴대폰 기본 공유 창 → 그것도 안 되면 링크 복사로 대신합니다. */
var SHARE_ICO = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 12v6.5A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
var JIShare = (function () {
  var KAKAO_SDK = "https://t1.kakaocdn.net/kakao_js_sdk/2.8.4/kakao.min.js";
  function isMobile() { return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform)); }
  /* 어느 화면에서 누르든 항상 제주이음 메인 주소를 공유 */
  function info() {
    return { title: "제주이음", text: "제주에 사는 우리를 잇는 생활 정보", url: "https://jejuieum.com/", image: "https://jejuieum.com/assets/og-image.png" };
  }
  function e(t) { var d = document.createElement("div"); d.textContent = t == null ? "" : String(t); return d.innerHTML.replace(/"/g, "&quot;"); }
  function close() { var w = document.getElementById("ji-share"); if (w) { w.classList.remove("on"); setTimeout(function () { w.remove(); }, 200); } document.removeEventListener("keydown", esc); }
  function esc(ev) { if (ev.key === "Escape") close(); }
  function toast(t) { var s = document.querySelector("#ji-share .js-msg"); if (s) { s.textContent = t; s.hidden = false; } }
  function copy(url) {
    var done = function () { toast("✅ 링크를 복사했어요. 원하는 곳에 붙여 넣으세요."); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(done, fallback); else fallback();
    function fallback() { var ta = document.createElement("textarea"); ta.value = url; ta.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (x) { toast(url); } ta.remove(); }
  }
  function native(i) { if (navigator.share) return navigator.share({ title: i.title, text: i.title, url: i.url }).then(close, function () {}); copy(i.url); }
  function loadKakao(cb) {
    if (window.Kakao && window.Kakao.Share) return cb();
    var s = document.createElement("script"); s.src = KAKAO_SDK; s.crossOrigin = "anonymous";
    s.onload = cb; s.onerror = function () { cb(new Error("sdk")); }; document.head.appendChild(s);
  }
  function kakao(i) {
    if (!SITE_CFG.kakaoJsKey) return native(i);
    loadKakao(function (err) {
      try {
        if (err || !window.Kakao) throw err || new Error("no sdk");
        if (!Kakao.isInitialized()) Kakao.init(SITE_CFG.kakaoJsKey);
        var link = { mobileWebUrl: i.url, webUrl: i.url };
        Kakao.Share.sendDefault({ objectType: "feed",
          content: { title: i.title === "제주이음" ? "제주이음 — 제주에 사는 우리를 잇는 생활 정보" : i.title, description: (i.text || "").slice(0, 100), imageUrl: i.image, link: link },
          buttons: [{ title: "제주이음에서 보기", link: link }] });
        close();
      } catch (x) { native(i); }
    });
  }
  function open() {
    if (document.getElementById("ji-share")) return;
    var i = info();
    var w = document.createElement("div"); w.id = "ji-share"; w.setAttribute("role", "dialog"); w.setAttribute("aria-label", "공유하기");
    w.innerHTML = '<div class="js-dim"></div><div class="js-sheet"><div class="js-grab"></div>' +
      '<div class="js-hd"><h3>공유하기</h3><button type="button" class="js-x" aria-label="닫기">✕</button></div>' +
      '<div class="js-prev"><img src="' + e(i.image) + '" alt=""><div><b>' + e(i.title) + '</b><small>' + e(i.url.replace(/^https?:\/\//, "").slice(0, 60)) + '</small></div></div>' +
      '<div class="js-btns">' +
        '<button type="button" data-k="kakao"><span style="background:#fee500">' + '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M12 4C7 4 3 7.1 3 11c0 2.5 1.7 4.7 4.2 6l-1 3.6c-.1.3.3.6.6.4l4.2-2.8c.3 0 .7.1 1 .1 5 0 9-3.1 9-7s-4-7-9-7z" fill="#3a1d1d"/></svg>' + '</span>카카오톡</button>' +
        (isMobile() ? '<a href="sms:?&body=' + encodeURIComponent((i.title === "제주이음" ? "제주이음" : "[제주이음] " + i.title) + " " + i.url) + '"><span style="background:#e8f7ec">✉️</span>문자</a>' : '') +
        '<button type="button" data-k="copy"><span style="background:var(--sea-50)">🔗</span>링크 복사</button>' +
        (navigator.share ? '<button type="button" data-k="more"><span style="background:#f1f3f6">⋯</span>다른 앱</button>' : '') +
      '</div><p class="js-msg" hidden></p></div>';
    document.body.appendChild(w);
    requestAnimationFrame(function () { w.classList.add("on"); });
    w.querySelector(".js-dim").onclick = close; w.querySelector(".js-x").onclick = close;
    w.querySelector(".js-btns").addEventListener("click", function (ev) {
      var b = ev.target.closest("button"); if (!b) return;
      if (b.dataset.k === "kakao") kakao(i); else if (b.dataset.k === "copy") copy(i.url); else if (b.dataset.k === "more") native(i);
    });
    document.addEventListener("keydown", esc);
  }
  return { open: open, close: close };
})();

/* 관리자 콘솔 안에서 연 사이트 화면인지 (콘솔이 만든 틀에만 표시가 있음, 다른 사이트에서는 만들 수 없음)
   이때는 콘솔 로그인을 그대로 써서, 휴대폰에서도 로그인된 상태로 보임 */
var JI_IN_ADM = (function () { try { return !!(window.frameElement && window.frameElement.hasAttribute("data-ji-adm")); } catch (e) { return false; } })();
/* 관리자 '휴대폰 화면 보기'의 처음 온 방문자 모드: 이 탭에서만 쓰는 빈 저장소를 써서 로그인·연속 방문 같은 내 기록이 안 보이게 */
var JI_GUEST = (function () {
  try {
    if (!(window.frameElement && window.frameElement.hasAttribute("data-ji-guest"))) return false;
    var P = "guest!", ss = window.sessionStorage;
    var keys = function () { var r = []; for (var i = 0; i < ss.length; i++) { var k = ss.key(i); if (k.indexOf(P) === 0) r.push(k.slice(P.length)); } return r; };
    var shim = { getItem: function (k) { return ss.getItem(P + k); }, setItem: function (k, v) { ss.setItem(P + k, v); }, removeItem: function (k) { ss.removeItem(P + k); },
      clear: function () { keys().forEach(function (k) { ss.removeItem(P + k); }); }, key: function (i) { var k = keys()[i]; return k === undefined ? null : k; }, get length() { return keys().length; } };
    Object.defineProperty(window, "localStorage", { configurable: true, get: function () { return shim; } });
    return true;
  } catch (e) { return false; }
})();
var JI = {
  _k: function (k) { return "ji_" + (JI_IN_ADM && (k === "session" || k === "auth") ? k + "_admin" : k); },
  get: function (k, d) {
    try { var v = localStorage.getItem(JI._k(k)); return v ? JSON.parse(v) : d; }
    catch (e) { return d; }
  },
  set: function (k, v) {
    try { localStorage.setItem(JI._k(k), JSON.stringify(v)); } catch (e) {}
  }
};

/* 콘솔 안에서는 새 창으로 나가면 로그인이 끊기므로 같은 화면에서 엶 (바깥 사이트만 새 창) */
if (JI_IN_ADM) document.addEventListener("click", function (e) {
  var a = e.target.closest && e.target.closest("a[href]"); if (!a || !/^https?:$/.test(a.protocol)) return;
  if (a.origin !== location.origin) { a.target = "_blank"; a.rel = "noopener"; }
  else if (/\/admin\//.test(a.pathname)) { e.preventDefault(); window.top.location.href = a.href; }
  else a.removeAttribute("target");
}, true);

/* ── 인증 ── */
function currentUser() { return JI.get(window.JI_AUTH_NS === "admin" ? "session_admin" : "session", null); }
function logout() {
  var done = function () { JI.set("session", null); alert("로그아웃되었습니다."); location.href = "index.html"; };
  if (window.JIDB && JIDB.enabled) JIDB.signOut().then(done, done); else done();
}
/* ── 프로필 사진 ── */
function myPhoto() {
  var u = currentUser();
  if (!u) return null;
  var photos = JI.get("photos", {});
  return photos[u.email] || null;
}
function setMyPhoto(dataUrl) {
  var u = currentUser();
  if (!u) return;
  var photos = JI.get("photos", {});
  if (dataUrl) photos[u.email] = dataUrl; else delete photos[u.email];
  JI.set("photos", photos);
}
/* 아바타 HTML (사진이 있으면 사진, 없으면 닉네임 첫 글자) */
function avatarHtml(size, cls) {
  var u = currentUser();
  if (!u) return "";
  var ph = myPhoto();
  var s = size || 24;
  var base = "width:" + s + "px;height:" + s + "px;border-radius:50%;flex-shrink:0;object-fit:cover;";
  if (ph) return '<img class="' + (cls || "") + '" src="' + ph + '" alt="" style="' + base + '">';
  return '<span class="' + (cls || "") + '" style="' + base +
    'background:linear-gradient(150deg,#4aa3f0,#1a6cc2);color:#fff;display:inline-flex;align-items:center;' +
    'justify-content:center;font-weight:800;font-size:' + Math.round(s * 0.45) + 'px">' +
    u.nick.charAt(0) + '</span>';
}

function requireLogin(msg) {
  var u = currentUser();
  if (!u) {
    if (confirm((msg || "로그인이 필요한 기능입니다.") + "\n로그인 페이지로 이동할까요?")) {
      location.href = "login.html?next=" + encodeURIComponent(location.pathname.split("/").pop() + location.search);
    }
    return null;
  }
  if (!canWrite()) return null;
  return u;
}

/* ── 활동정지: 정지 중이면 끝나는 시각 글자, 아니면 "" ── */
function suspendedText(u) {
  u = u || currentUser(); var t = u && u.suspended_until; if (!t || new Date(t) <= new Date()) return "";
  if (String(t).slice(0, 4) === "9999") return "영구 정지";
  var d = new Date(t); return d.getFullYear() + "년 " + (d.getMonth() + 1) + "월 " + d.getDate() + "일 " + ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2) + "까지";
}
/* 글·댓글 등 쓰기 전에: 정지 중이면 안내하고 false */
function canWrite() {
  var s = suspendedText(); if (!s) return true;
  alert("활동이 정지된 계정이에요 (" + s + ").\n정지 기간에는 글·댓글·쪽지·좋아요를 쓸 수 없어요.\n궁금한 점은 문의·제보로 보내 주세요.");
  return false;
}
/* 모든 화면 머리글 아래: 정지 안내 띠 */
function paintSuspend() {
  if (window.JI_AUTH_NS === "admin") return;
  var old = document.getElementById("susp-bar"), s = suspendedText();
  if (!s) { if (old) old.remove(); return; }
  var html = '<div id="susp-bar" class="susp-bar" role="status">⛔ <b>활동이 정지된 계정이에요 (' + s + ')</b><span>정지 기간에는 글·댓글·쪽지·좋아요를 쓸 수 없어요.</span><a href="contact.html">문의하기</a></div>';
  if (old) { old.outerHTML = html; return; }
  var h = document.querySelector("header.site"); if (h) h.insertAdjacentHTML("afterend", html);
}
window.addEventListener("DOMContentLoaded", function () {
  paintSuspend();
  if (window.JIDB && JIDB.ready) JIDB.ready.then(paintSuspend);
});

/* ── 기본 게시글 (커뮤니티) ── */
var SEED_POSTS = [
  { id:"s1", board:"제주동쪽", head:"질문", title:"세화 오일장 요즘 갈치 시세 어때요?", author:"바다바람", date:"2026-08-12", views:312,
    content:"이번 주말에 세화 오일장 가려고 하는데, 요즘 은갈치 시세가 어느 정도인가요? 지난달엔 중치 한 마리에 만오천 원 정도였는데 태풍 이후로 올랐다는 얘기가 있어서요. 다녀오신 분 계시면 공유 부탁드립니다." },
  { id:"s2", board:"제주남쪽", head:"정보", title:"서귀포 소아과 대기 짧은 곳 공유합니다", author:"두아이맘", date:"2026-08-12", views:287,
    content:"아이 둘 키우면서 서귀포 소아과 여러 곳 다녀본 경험 공유해요. 오전 9시 오픈런 기준으로 대기가 가장 짧았던 곳과 주차가 편한 곳을 정리했습니다. 접수 앱을 쓰는 병원은 집에서 순번 확인이 가능해서 한여름에 특히 편했어요." },
  { id:"s3", board:"자유게시판", head:"후기", title:"이주 3년차, 텃세 이렇게 풀었습니다", author:"동쪽사람", date:"2026-08-11", views:956,
    content:"이주 초반엔 마을 분위기에 적응하기 쉽지 않았는데, 마을 청소날에 꾸준히 나가고 부녀회 행사에 음료수라도 들고 참여하면서 조금씩 달라졌어요. 결국 시간과 얼굴도장이 답이더라고요. 비슷한 고민 하시는 분들께 도움이 되길 바랍니다." },
  { id:"s4", board:"제주서쪽", head:"질문", title:"애월 쪽 태풍 대비 창문 보강 어떻게 하세요?", author:"한담해변", date:"2026-08-11", views:204,
    content:"바닷가 가까운 집이라 태풍 때마다 창문이 걱정입니다. 안전필름, 테이프, 셔터 중에 실제로 효과 봤던 방법이 궁금해요. 특히 서쪽 해안 분들 경험담 부탁드립니다." },
  { id:"s5", board:"교육", head:"정보", title:"읍면 지역 중학교 방과후 프로그램 정보 나눠요", author:"함덕댁", date:"2026-08-11", views:178,
    content:"읍면 지역은 학원 선택지가 적은 대신 학교 방과후 프로그램이 알차게 운영되는 곳이 많아요. 저희 아이 학교의 2학기 프로그램 목록과 신청 팁을 정리해봤습니다. 다른 학교 정보도 댓글로 나눠주세요." },
  { id:"s6", board:"건강웰빙", head:"질문", title:"제주시에서 도수치료 잘하는 곳 추천 부탁드려요", author:"오름러버", date:"2026-08-10", views:231,
    content:"오름 다니다가 무릎이 안 좋아져서 도수치료를 받아보려고 합니다. 제주시내에서 실비 청구 가능하고 치료사 선생님이 꼼꼼한 곳 있으면 추천 부탁드려요." },
  { id:"s7", board:"생활정보", head:"정보", title:"도외 택배 추가배송비 없는 쇼핑몰 리스트 (8월 업데이트)", author:"알뜰제주", date:"2026-08-10", views:1102,
    content:"제주 배송비 3천 원 추가가 없는 쇼핑몰들을 직접 주문해보며 확인한 목록입니다. 8월 기준으로 정책이 바뀐 곳이 두 군데 있어서 업데이트했어요. 즐겨찾기 해두시면 유용합니다." },
  { id:"s8", board:"제주북쪽", head:"자유", title:"제주시 연동 저녁 배드민턴 같이 치실 분", author:"셔틀콕", date:"2026-08-10", views:98,
    content:"연동 체육관에서 평일 저녁 8시에 치고 있습니다. 실력 무관, 라켓만 있으면 됩니다. 현재 6명이고 2~3분 더 모시려고 해요. 댓글 남겨주세요." },
  { id:"s9", board:"질문하기", head:"질문", title:"아이 전학 후 적응이 느린데 비슷한 경험 있으신가요", author:"봄날의곶", date:"2026-08-09", views:344,
    content:"봄에 전학 왔는데 한 학기가 지나도 아이가 반에서 겉도는 것 같아 마음이 쓰입니다. 제주로 전학 오신 집들은 아이 적응에 보통 얼마나 걸렸는지, 도움이 됐던 활동이 있었는지 여쭙고 싶어요." },
  { id:"s10", board:"취미·여행", head:"질문", title:"비 갠 뒤 사려니숲길 상태 어떤가요?", author:"숲길산책", date:"2026-08-09", views:156,
    content:"주말에 사려니숲길 가려는데 이번 주 비가 많이 와서 길 상태가 궁금합니다. 진흙 구간이 심한지, 운동화로 가능한지 최근에 다녀오신 분 알려주세요." },
  { id:"s11", board:"최신뉴스", head:"정보", title:"제주 버스 노선 개편안 발표 — 동부권 변경 정리", author:"뉴스지기", date:"2026-08-09", views:874,
    content:"이번에 발표된 버스 노선 개편안 중 동부권(조천·구좌·성산) 관련 변경 사항만 추려서 정리했습니다. 출퇴근에 영향 있는 노선이 몇 개 있으니 해당 지역 분들은 확인해보세요." },
  { id:"s12", board:"제주동쪽", head:"나눔", title:"김녕 텃밭 애호박이 너무 많이 열렸어요 (나눔)", author:"초록손", date:"2026-08-08", views:203,
    content:"텃밭 애호박이 감당이 안 될 만큼 열려서 이웃분들께 나눔합니다. 김녕리 직접 수령 가능하신 분, 댓글 남겨주시면 순서대로 연락드릴게요." }
];

var NOTICE = { id:"n1", rev:"2026-11-14", board:"공지", head:"공지", title:"제주이음 생활도구가 한곳에 모였어요 — 매일 새로 확인하는 정보 안내", author:"제주이음", date:"2026-11-14",
  content:"안녕하세요, 제주이음입니다. 이번 주에 달라진 점을 알려 드려요.\n\n" +
    "1. 생활도구를 제주이음 안으로 옮겼어요\n열두 달 달력(jejuieum.com/calendar), 제주 물때 시간표(jejuieum.com/tide), 내 근처 찾기(jejuieum.com/near)를 이제 제주이음 주소에서 바로 쓸 수 있어요. 예전 주소로 들어와도 새 주소로 자동으로 이동해요.\n\n" +
    "2. 정보는 매일 새로 확인해요\n축제정보와 열두 달 달력의 마을 행사는 매일 오후, 장기체류·정착 지원 프로그램과 학교 연계 집은 매일 아침과 오후에 새 공고를 확인해 바로 반영해요. 각 페이지 아래에 마지막으로 확인한 날짜가 적혀 있어요.\n\n" +
    "3. 내 근처 찾기에서 가까운 버스정류장을 볼 수 있어요\n내 위치에서 가까운 정류장과 거리, 그 정류장을 지나는 버스 번호를 확인할 수 있어요. 정류장이 멀면 범위를 넓혀 찾아 드려요.\n\n" +
    "일정이나 내용은 바뀔 수 있으니 중요한 일은 출처 안내를 한 번 더 확인해 주세요. 틀린 정보나 알리고 싶은 동네 소식은 문의·제보로 알려 주시면 확인 후 반영할게요." };

/* 지난 공지 — 사이트 코드에 넣었던 공지는 바꿔 쓰지 않고 여기로 옮겨 보관합니다 (off:true = 공지 해제, 공지사항 목록에만 보임) */
var NOTICE_ARCHIVE = [
  { id:"n0", board:"공지", head:"공지", off:true, target:"커뮤니티", title:"태풍 접근 시 지역별 재난정보 확인 방법 안내", author:"제주이음", date:"2026-08-12",
    content:"태풍 북상 시 기상청 특보와 제주도 재난안전대책본부 공지를 함께 확인해주세요. 게시판에 떠도는 미확인 정보보다 공식 발표를 우선해 주시고, 정전·침수 등 피해 상황 공유 글은 '최신뉴스' 게시판을 이용해 주시기 바랍니다." }
];

/* ── 내 글 · 내 댓글 권한과 수정·삭제 ── */

/* 로그인한 사람이 쓴 글인지 (회원이 작성한 글만 수정·삭제 가능) */
/* 구인구직 급여 표시: "시급 11,000원" */
/* 구인 마감일: 남은 날 (오늘 마감이면 0, 지났으면 음수, 마감일 없으면 null) */
function jobDday(p) {
  if (!p || !p.deadline) return null;
  var t = new Date(); t.setHours(0, 0, 0, 0);
  return Math.round((new Date(p.deadline + "T00:00:00") - t) / 86400000);
}
function jobDeadlineText(p) {
  var d = jobDday(p); if (d === null) return "";
  return d < 0 ? "마감" : d === 0 ? "오늘 마감" : "마감 D-" + d;
}
/* 선 아이콘 모음 (메인 화면 아이콘과 같은 모양·굵기) — lineIco("house", 22) */
var LINE_ICO = {
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  book: '<path d="M4 5h7a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-7a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h7z"/>',
  tool: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V5h6v3M3 13h18M11 13v2h2v-2"/>',
  ask: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14M12 17.2v.1"/>',
  bag: '<rect x="5" y="7" width="14" height="13" rx="2"/><path d="M9 7V4h6v3"/>',
  box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
  house: '<path d="M4 20V9l8-5 8 5v11zM9 20v-6h6v6"/>',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  school: '<path d="M3 11l9-6 9 6M5 10v9h14v-9M10 19v-5h4v5"/>',
  job: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 12h18"/>',
  people: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c3 0 6 2 6 5.5"/>',
  wave: '<path d="M3 9c2-1.6 4-1.6 6 0s4 1.6 6 0 4-1.6 6 0M3 14c2-1.6 4-1.6 6 0s4 1.6 6 0 4-1.6 6 0M3 19c2-1.6 4-1.6 6 0s4 1.6 6 0 4-1.6 6 0"/>',
  basket: '<path d="M3 10h18l-2 10H5zM7 10l4-6M17 10l-4-6M9 14v3M15 14v3"/>',
  rain: '<path d="M7 15a4 4 0 0 1-.6-7.96A5.5 5.5 0 0 1 17 8a3.5 3.5 0 0 1 .5 7H7z"/><path d="M8 18l-1 2.5M12 18l-1 2.5M16 18l-1 2.5"/>',
  child: '<circle cx="12" cy="5.5" r="2.5"/><path d="M7 11l5-2 5 2M12 9v6M9 21l3-6 3 6"/>',
  check: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/>',
  storm: '<path d="M4 12a8 8 0 1 0 16 0 8 8 0 0 0-16 0"/><path d="M12 4c-3 2-3 6 0 8s3 6 0 8"/>',
  recycle: '<path d="M7 19H4l3-5M17 19h3l-3-5M9 5l3-2 3 5M7 14l-2-3M17 14l2-3M10 19h4"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M9 9h6M9 12h6M12 9v8"/>'
};
function lineIco(k, size) {
  return '<svg class="lico" viewBox="0 0 24 24" width="' + (size || 22) + '" height="' + (size || 22) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (LINE_ICO[k] || LINE_ICO.book) + '</svg>';
}
/* 글 본문 링크: [보여 줄 글자](https://주소) 는 글자만 링크로, 그냥 적은 https:// 주소도 링크로 (http·https 만 허용) */
/* 링크 미리보기 상자 (글쓰기·글 보기 같이 씀) */
var LINK_SVG = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/></svg>';
function linkCardInner(url, info, loading) {
  var e = function (t) { var d = document.createElement("div"); d.textContent = t || ""; return d.innerHTML.replace(/"/g, "&quot;"); };
  var host = ""; try { host = new URL(url).hostname.replace(/^www\./, ""); } catch (x) {}
  info = info || {};
  var img = info.img ? '<span class="lk-img"><img src="' + e(info.img) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.classList.add(\'none\');this.parentNode.innerHTML=LINK_SVG"></span>'
    : '<span class="lk-img none"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/></svg></span>';
  return img + '<span class="lk-txt"><b>' + e(loading ? "링크 정보를 불러오는 중…" : (info.title || host || url)) + '</b>' +
    (info.desc ? '<small>' + e(info.desc) + '</small>' : '') + '<em>' + e(host || url) + '</em></span>';
}
/* 제주이음 안쪽 링크는 미리보기 정보를 직접 채움 (서버에서 읽어 오지 않아도 제목·그림이 보이게) */
var SITE_LINKS = {
  "rain.html": ["제주 비구름·태풍 지도", "제주 주변 비구름과 태풍을 지도에서 바로 확인해요"],
  "tool.html?t=cal": ["제주 열두 달 달력", "1월부터 12월까지 축제·풍경·제철 먹거리를 날짜별로"],
  "tool.html?t=tide": ["제주 물때 시간표", "오늘의 만조·간조 시간과 바다 물때를 확인해요"],
  "tools.html": ["제주 생활도구", "물때·달력·비구름 지도 등 제주 생활에 필요한 도구 모음"],
  "school.html": ["학교 연계·체류형 집", "제주 작은학교 마을 공동주택과 농어촌유학 정보"],
  "stay.html": ["한달살기·이주 준비", "제주 한달살기와 이주 지원 프로그램 모음"],
  "festivals.html": ["제주 축제정보", "지금 열리는 제주 축제와 행사"],
  "guide/living-cost.html": ["제주 생활비, 육지와 무엇이 다를까", "제주살이 가이드"],
  "guide/region.html": ["제주 동네 고르기 — 동·서·남·북", "제주살이 가이드"],
  "guide/trial-stay.html": ["이주 전 한달살기, 여행처럼 하면 안 되는 이유", "제주살이 가이드"],
  "guide/work-money.html": ["제주에서 일과 수입 만들기", "제주살이 가이드"],
  "guide.html": ["제주살이 가이드", "상황별·주제별로 정리한 제주살이 안내"]
};
function siteLinkInfo(url) {
  var m = String(url).match(/^https?:\/\/(?:www\.)?jejuieum\.com\/?(.*)$/i); if (!m) return null;
  var path = m[1].replace(/#.*$/, ""), hit = SITE_LINKS[path];
  var t = hit ? hit[0] : /^guide\//.test(path) ? "제주살이 가이드" : /^(info|note)\//.test(path) ? "제주이음 생활 정보" : "제주이음";
  var d = hit ? hit[1] : "제주에 살고 싶은 사람들을 위한 생활 정보 채널";
  return { url: url, title: t, desc: d, img: "https://jejuieum.com/assets/icons/icon-512.png", site: "jejuieum.com" };
}
function linkCardHtml(url, info) {
  var ext = !/^https?:\/\/(www\.)?jejuieum\.com/i.test(url);
  if (!ext && (!info || !info.title || info.title === "jejuieum.com" || !info.img)) info = siteLinkInfo(url) || info;
  return '<a class="lk-card" href="' + url.replace(/"/g, "&quot;") + '"' + (ext ? ' target="_blank" rel="noopener nofollow ugc"' : '') + '>' + linkCardInner(url, info) + '</a>';
}
function contentHtml(text, links) {
  // 주소만 있는 줄은 링크 상자로, | 로 시작하는 줄 묶음은 표로, ▮ 줄 묶음은 막대그래프로
  var lines = String(text || "").split("\n"), out = "", i = 0;
  while (i < lines.length) {
    var t = lines[i].trim(), last = i === lines.length - 1;
    var kind = richKind(t);
    if (kind) {
      var blk = [];
      while (i < lines.length && richKind(lines[i].trim()) === kind) { blk.push(lines[i].trim()); i++; }
      out += kind === "tbl" ? richTable(blk, inlineLinks) : richBars(blk, inlineLinks);
      if (i < lines.length && !lines[i].trim()) i++;   // 표·그래프 바로 뒤 빈 줄 하나는 간격으로 대신
      continue;
    }
    if (/^https?:\/\/[^\s]+$/i.test(t)) { out += linkCardHtml(t, links && links[t]); i++; continue; }
    // ![설명](https://jejuieum.com/assets/op/그림) 한 줄은 본문 그림으로 (제주이음에 올려 둔 그림만)
    var im = richImg(t);
    if (im) { out += im; i++; if (i < lines.length && !lines[i].trim()) i++; continue; }
    // ■ 로 시작하는 줄은 소제목으로 (검색용 페이지와 같은 모양)
    if (/^■\s*\S/.test(t)) { out += '<span class="pv-h">' + inlineLinks(t.replace(/^■\s*/, "")) + '</span>'; i++; continue; }
    // ※ 로 시작하는 줄은 작은 글씨 출처·참고
    if (/^※\s*\S/.test(t)) { out += '<span class="op-note">' + inlineLinks(t) + '</span>'; i++; continue; }
    out += inlineLinks(lines[i]) + (last ? "" : "\n"); i++;
  }
  return out;
}
/* 본문 끝의 '함께 보면 좋은 글' (제목 줄 + 주소 줄 묶음)을 본문에서 떼어 냄 → { body, links:[[제목, 주소]] }. 다른 문장이 섞여 있으면 그대로 둠 */
function splitRelated(c) {
  c = String(c || ""); var m = c.match(/(?:^|\n)[ \t]*(?:■\s*)?함께 보면 좋은 글[ \t]*\n([\s\S]*)$/); if (!m) return { body: c, links: [] };
  var L = m[1].split("\n").map(function (x) { return x.trim(); }).filter(Boolean), out = [];
  if (!L.length || L.length % 2) return { body: c, links: [] };
  for (var i = 0; i < L.length; i += 2) { if (/^https?:/.test(L[i]) || !/^https:\/\/[^\s"'<>]+$/.test(L[i + 1])) return { body: c, links: [] }; out.push([L[i].replace(/\s+—\s+/g, ", "), L[i + 1]]); }
  return { body: c.slice(0, m.index).replace(/\s+$/, ""), links: out };
}
function richImg(t) {
  var m = String(t).match(/^!\[([^\]\n]{1,120})\]\(https:\/\/jejuieum\.com\/(assets\/op\/[a-z0-9-]+\.webp)\)$/); if (!m) return "";
  var d = document.createElement("div"); d.textContent = m[1]; var c = d.innerHTML.replace(/"/g, "&quot;");
  return '<span class="op-fig"><a href="/' + m[2] + '" aria-label="사진 크게 보기"><img src="/' + m[2] + '" alt="' + c + '" loading="lazy"></a><span>' + c + '</span></span>';
}
/* 본문 그림 누르면 화면 가득 크게, 다시 누르면(또는 바깥·Esc) 닫힘. 첨부 사진 확대 창(view.html pvZoom)과 같은 모양. 새 창으로 열지 않음 */
document.addEventListener("click", function (e) {
  var a = e.target.closest && e.target.closest(".op-fig a"); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
  e.preventDefault();
  var box = a.closest(".pv-content, .art-body") || document, L = [].slice.call(box.querySelectorAll(".op-fig a")), i = L.indexOf(a), lb = document.createElement("div");
  lb.className = "pv-lb on" + (L.length > 1 ? " many" : ""); lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "사진 크게 보기");
  lb.innerHTML = '<img alt=""><button type="button" class="pv-lb-x" aria-label="닫기">×</button><button type="button" class="pv-lb-nav l" aria-label="이전 사진">‹</button><button type="button" class="pv-lb-nav r" aria-label="다음 사진">›</button>' + (L.length > 1 ? '<span class="pv-lb-count"></span>' : '');
  function paint(d) { i = (i + d + L.length) % L.length; var im = lb.querySelector("img"), n = lb.querySelector(".pv-lb-count"); im.src = L[i].href; im.alt = L[i].querySelector("img").alt; if (n) n.textContent = (i + 1) + " / " + L.length; }
  function close() { lb.remove(); document.documentElement.classList.remove("pv-lb-open"); document.removeEventListener("keydown", key); a.focus({ preventScroll: true }); }
  function key(ev) { if (ev.key === "Escape") close(); else if (L.length > 1 && ev.key === "ArrowLeft") paint(-1); else if (L.length > 1 && ev.key === "ArrowRight") paint(1); }
  lb.addEventListener("click", function (ev) { var n = ev.target.closest(".pv-lb-nav"); if (n) paint(n.classList.contains("l") ? -1 : 1); else close(); });
  document.addEventListener("keydown", key); paint(0);
  document.body.appendChild(lb); document.documentElement.classList.add("pv-lb-open"); lb.querySelector(".pv-lb-x").focus({ preventScroll: true });
});
/* 표·막대그래프 (커뮤니티 글과 검색용 페이지가 같은 규칙) */
function richKind(t) { return /^\|.*\|$/.test(t) ? "tbl" : (/^▮\s*\S/.test(t) ? "bar" : ""); }
function richTable(rows, fmt) {
  var cells = rows.map(function (r) { return r.replace(/^\||\|$/g, "").split("|").map(function (c) { return c.trim(); }); });
  var head = cells[0], body = cells.slice(1);
  return '<div class="tbl-scroll op-tbl"><table class="cmp' + (head.length <= 2 ? ' two' : '') + '"><thead><tr>' + head.map(function (c) { return '<th>' + fmt(c) + '</th>'; }).join("") +
    '</tr></thead><tbody>' + body.map(function (r) { return '<tr>' + r.map(function (c, j) { return j ? '<td' + (c.length <= 9 ? ' class="nw"' : '') + '>' + fmt(c) + '</td>' : '<th>' + fmt(c) + '</th>'; }).join("") + '</tr>'; }).join("") + '</tbody></table></div>';
}
function richBars(rows, fmt) {
  var it = rows.map(function (r) { var a = r.replace(/^▮\s*/, "").split("|").map(function (c) { return c.trim(); }); return { l: a[0], v: parseFloat(String(a[1] || "0").replace(/,/g, "")) || 0, s: a[2] || a[1] || "" }; });
  var mx = Math.max.apply(null, it.map(function (x) { return x.v; }).concat([1]));
  return '<div class="op-bars">' + it.map(function (x) { return '<div class="ob-row"><span class="ob-l">' + fmt(x.l) + '</span><span class="ob-t"><i style="width:' + Math.max(x.v ? 2 : 0, Math.round(x.v / mx * 100)) + '%"></i></span><span class="ob-v">' + fmt(x.s) + '</span></div>'; }).join("") + '</div>';
}
function inlineLinks(text) {
  var d = document.createElement("div"); d.textContent = text || ""; var h = d.innerHTML;
  return h.replace(/\[([^\]\n]{1,80})\]\((https?:\/\/[^\s)<]+)\)|(https?:\/\/[^\s<]+)/g, function (m, label, url, bare) {
    var u = url || bare, t = label || bare;
    var ext = !/^https?:\/\/(www\.)?jejuieum\.com/i.test(u);
    return '<a class="pv-link" href="' + u.replace(/"/g, "&quot;") + '"' + (ext ? ' target="_blank" rel="noopener nofollow ugc"' : '') + '>' + t + (ext && label ? '<span class="pv-ext" aria-hidden="true">↗</span>' : '') + '</a>';
  });
}
function payText(p) {
  if (!p || !p.payType) return "";
  if (p.payType === "협의" || !p.pay) return p.payType === "협의" ? "급여 협의" : p.payType + " 협의";
  return p.payType + " " + (+p.pay).toLocaleString() + "원";
}
/* 채용완료 표시 전환 (내 구인 글) */
function toggleJobClosed(id) {
  var dp = dbPosts().filter(function (p) { return p.id === id; })[0];
  if (dp && window.JIDB && JIDB.enabled) {          // 서버 글은 서버에서 바꿈 (Promise 를 돌려줌)
    if (!isMyPost(dp)) return null;
    var closing = dp.head !== "채용완료";
    var extra = Object.assign({}, dp.extra || {}, { headPrev: closing ? (dp.head || "구인") : "" });
    return JIDB.updatePost(id, { head: closing ? "채용완료" : (dp.headPrev || "구인"), extra: extra });
  }
  var posts = JI.get("posts", []);
  for (var i = 0; i < posts.length; i++) if (posts[i].id === id) {
    if (!isMyPost(posts[i])) return null;
    if (posts[i].head === "채용완료") { posts[i].head = posts[i].headPrev || "구인"; delete posts[i].headPrev; }
    else { posts[i].headPrev = posts[i].head || "구인"; posts[i].head = "채용완료"; }
    JI.set("posts", posts); return posts[i];
  }
  return null;
}
var ROLE_LABEL = { user: "일반", realtor: "부동산 중개인", shop: "상점판매자", dealer: "공구판매자", staff: "스텝", admin: "관리자" };
/* 글쓴이 표시: 공인중개사·상점·공구판매자·운영진은 눈에 띄는 표시 */
var ROLE_BADGE = { realtor: ["🏢", "공인중개사", "rb-realtor"], shop: ["🏪", "제주상점", "rb-shop"], dealer: ["🎁", "공구판매", "rb-dealer"],
  admin: ["🍊", "운영진", "rb-staff"], staff: ["🍊", "운영진", "rb-staff"], direct: ["🏠", "직거래", "rb-direct"] };
function authorRoleOf(p) {
  if (!p) return "user";
  var r = _authorRole(p);
  // 부동산: 중개사가 아닌 회원 매물은 '직거래'
  if (p.board === "부동산" && (r === "user" || r === "shop" || r === "dealer")) return "direct";
  return r;
}
function _authorRole(p) {
  if (p.authorRole) return p.authorRole;
  if (p.db) return "user";
  // 예시 글: 게시판·이름으로 추정
  if (p.board === "제주상점") return "shop";
  if (p.board === "특가공구") return "dealer";
  if (p.board === "부동산" && /공인|부동산|중개|토지|하우스/.test(p.author || "")) return "realtor";
  return "user";
}
/* 닉네임 옆 작은 역할 표시 (상점·공구판매자·중개인·운영진) */
function roleMark(p) {
  var r = p && p.db ? (p.authorRole || "user") : authorRoleOf(p);
  var b = ROLE_BADGE[r]; if (!b || r === "direct") return "";
  return ' <span class="role-mark ' + b[2] + '" title="' + b[1] + '">' + b[0] + '</span>';
}
function roleBadgeHtml(p) {
  var b = ROLE_BADGE[authorRoleOf(p)]; if (!b) return "";
  return '<span class="role-badge ' + b[2] + '" title="' + b[1] + ' 회원">' + b[0] + ' ' + b[1] + '</span>';
}
function isMod() { var u = currentUser(); return !!(u && (u.role === "admin" || u.role === "staff")); }
function isMyPost(p) {
  var u = currentUser();
  if (p && p.db) return !!(u && u.id && p.authorId === u.id);
  return !!(u && p && p.id && p.id.charAt(0) === "u" && p.author === u.nick);
}

function deleteMyPost(id) {
  var posts = JI.get("posts", []);
  var target = null;
  for (var i = 0; i < posts.length; i++) if (posts[i].id === id) target = posts[i];
  if (!target || !isMyPost(target)) { alert("삭제 권한이 없습니다."); return false; }
  JI.set("posts", posts.filter(function (p) { return p.id !== id; }));
  // 딸린 댓글도 정리
  var cm = JI.get("comments", {});
  if (cm[id]) { delete cm[id]; JI.set("comments", cm); }
  return true;
}

/* 댓글: postId + index 로 지정 */
function isMyComment(c) {
  var u = currentUser();
  return !!(u && c && c.author === u.nick);
}
function updateMyComment(postId, idx, text) {
  var cm = JI.get("comments", {});
  var list = cm[postId];
  if (!list || !list[idx] || !isMyComment(list[idx])) { alert("수정 권한이 없습니다."); return false; }
  list[idx].text = text;
  list[idx].edited = true;
  JI.set("comments", cm);
  return true;
}
function deleteMyComment(postId, idx) {
  var cm = JI.get("comments", {});
  var list = cm[postId];
  if (!list || !list[idx] || !isMyComment(list[idx])) { alert("삭제 권한이 없습니다."); return false; }
  list.splice(idx, 1);
  if (!list.length) delete cm[postId];
  JI.set("comments", cm);
  return true;
}

/* ── 승인제 게시판 (특가공구·제주상점) ──
   관리자가 admin/ 콘솔에서 요청을 승인하면 ji_approved_sellers 에 이메일이 추가됩니다. */
var RESTRICTED_BOARDS = ["특가공구", "제주상점"];

/* 이 게시판이 승인이 필요한 게시판인지 */
function isRestrictedBoard(board) {
  return RESTRICTED_BOARDS.indexOf(board) > -1;
}

/* 내가 이 게시판에 승인된 판매자/상점 회원인지 */
function isApprovedSeller(board) {
  var u = currentUser();
  if (!u) return false;
  // 서버 역할: 제주상점은 상점판매자, 특가공구는 공구판매자 (관리자·스텝은 모두 가능)
  if (u.role === "admin" || u.role === "staff") return true;
  if (board === "제주상점" && u.role === "shop") return true;
  if (board === "특가공구" && u.role === "dealer") return true;
  var approved = JI.get("approved_sellers", {});
  return (approved[board] || []).indexOf(u.email) > -1;
}

/* 내가 이 게시판에 보낸 가장 최근 요청 (없으면 null) */
function mySellerRequest(board) {
  var u = currentUser();
  if (!u) return null;
  var reqs = JI.get("seller_requests", []);
  var mine = reqs.filter(function (r) { return r.email === u.email && r.board === board; });
  return mine.length ? mine[mine.length - 1] : null;
}

/* 관리자에게 요청 전송 (localStorage에 저장 — 실제 서비스에선 서버로 전달) */
function sendSellerRequest(board, message, details) {
  var u = currentUser();
  if (!u) return null;
  var reqs = JI.get("seller_requests", []);
  var req = {
    id: "req" + Date.now(),
    board: board, email: u.email, nick: u.nick, region: u.region,
    message: message, details: details || null, date: new Date().toISOString().slice(0, 10),
    status: "pending"
  };
  reqs.push(req);
  JI.set("seller_requests", reqs);
  return req;
}

/* ── 게시글 데이터 접근 ── */
/* 회원이 쓴 글: 서버에 저장된 글(캐시) + 예전에 이 브라우저에만 저장된 글 */
function dbPosts() { return JI.get("dbposts", []); }
function localPosts() { return dbPosts().concat(JI.get("posts", [])); }
/* 좋아요: 서버에서 받은 실제 숫자 (window._JL 에 잠깐 보관) */
function _likeCache() { if (!window._JL) window._JL = { n: JI.get("dblikes", {}), mine: JI.get("mylikes", []) }; return window._JL; }
function realLikes(id) { return _likeCache().n[id] || 0; }
function likedByMe(id) { return _likeCache().mine.indexOf(id) > -1; }
function isUserPost(p) { return !!(p && (p.db || (p.id && p.id.charAt(0) === "u"))); }
function allPosts() {
  return localPosts().concat(SEED_POSTS);
}
function findPost(id) {
  if (id === "n1") return NOTICE;
  for (var j = 0; j < NOTICE_ARCHIVE.length; j++) if (NOTICE_ARCHIVE[j].id === id) return NOTICE_ARCHIVE[j];
  var all = allPosts();
  for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
  return null;
}
/* 서버 글 조회수를 올릴지: 같은 브라우저에서 24시간 안에 이미 셌으면 안 셈, 내 글이면 안 셈 */
function shouldCountView(id, p) {
  var u = currentUser(); if (u && p && p.authorId === u.id) return false;
  var seen = JI.get("viewed", {}), now = Date.now();
  if (seen[id] && now - seen[id] < 86400000) return false;
  for (var k in seen) if (now - seen[k] > 86400000) delete seen[k];
  seen[id] = now; JI.set("viewed", seen); return true;
}
function addViews(id) {
  var v = JI.get("views", {});
  v[id] = (v[id] || 0) + 1;
  JI.set("views", v);
  return v[id];
}
/* ── 빈 게시판 안내 (첫 글 유도) ──
   그 게시판에 글이 하나도 없으면 '첫 글 올리기' 안내, 글은 있는데 필터에 안 맞으면 짧은 안내 */
function _josa(w, a, b) { var c = (w || "").charCodeAt((w || "").length - 1); return (c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? a : b; }
// 말머리별 색 — 한 게시판 안에서 겹치지 않게, 같은 이름은 어느 게시판에서나 같은 색 (공지 빨강과 겹치지 않게 분홍·빨강 제외)
var HEAD_CLS = { "c-green": ["정보","일·돈","인사","공고"],
  "c-blue": ["질문","행정","바다","일상","이주 준비"],
  "c-purple": ["후기","아이·학교","계절·날씨","방과후·학원","마음 건강"],
  "c-orange": ["맛집·카페","고민","집·이사","생활 정보","꿀팁","학교","병원·약국","날씨·재난"],
  "c-gray": ["자유","취미"],
  "c-teal": ["나눔","오름·숲길","생활","아이랑","집 관리","체험","운동"],
  "c-yellow": ["가볼 만한 곳","병원·건강","집·동네","쇼핑·택배","농어촌유학","먹거리","교통"],
  "c-indigo": ["동네소식","뉴스"],
  "done": ["해결"] };
function headCls(h) { for (var k in HEAD_CLS) if (HEAD_CLS[k].indexOf(h) > -1) return k; return "region"; }
/* 글쓰기 주소 — 승인제 게시판(제주상점·특가공구)은 승인 전이면 '상점 등록·공구 신청' 양식으로 바로 (상단 버튼과 같게) */
function writeHref(board) {
  if (board === "이웃 홍보판") return "promo.html?write=1";
  if (board && typeof isRestrictedBoard === "function" && isRestrictedBoard(board) && !isApprovedSeller(board)) return "seller-request.html?board=" + encodeURIComponent(board);
  return "write.html" + (board ? "?board=" + encodeURIComponent(board) : "");
}
/* 작은 창 (쪽지·알림 내용 보기 등) — 바깥을 눌렀다 뗄 때·Esc 로 닫힘 */
function jiModal(html) {
  jiModalClose();
  var o = document.createElement("div"); o.className = "jm-ov"; o.id = "jm-ov";
  o.innerHTML = '<div class="jm-box" role="dialog" aria-modal="true"><button type="button" class="jm-x" aria-label="닫기" onclick="jiModalClose()">✕</button>' + html + '</div>';
  var down = false;
  o.addEventListener("mousedown", function (e) { down = e.target === o; });
  o.addEventListener("click", function (e) { if (e.target === o && down) jiModalClose(); });
  document.body.appendChild(o); document.body.style.overflow = "hidden";
  return o.querySelector(".jm-box");
}
function jiModalClose() { var o = document.getElementById("jm-ov"); if (o) { o.remove(); document.body.style.overflow = ""; } }
document.addEventListener("keydown", function (e) { if (e.key === "Escape") jiModalClose(); });
function emptyInvite(board, noun) {
  noun = noun || "글";
  var has = board && allPosts().some(function (p) { return p.board === board; });
  if (has) return '<div class="ji-empty f">조건에 맞는 ' + noun + _josa(noun, "이", "가") + ' 없어요. 필터나 검색어를 바꿔 보세요.</div>';
  var href = writeHref(board);
  return '<div class="ji-empty"><img class="je-ico" src="/assets/v4/tang.webp" width="64" height="64" alt=""><b>아직 첫 ' + noun + _josa(noun, "이", "가") + ' 없어요</b>' +
    '<p>제주이음은 이제 막 문을 열었어요. 첫 ' + noun + _josa(noun, "을", "를") + ' 올려 주시면 이 자리에 가장 먼저 보여요. 등록은 무료예요.</p>' +
    '<a class="btn primary" href="' + href + '">첫 ' + noun + ' 올리기</a></div>';
}
function viewsOf(p) {
  if (p && p.db) return p.views || 0;   // 회원 글(서버): 서버가 센 숫자 그대로
  var v = JI.get("views", {});
  return (p.views || 0) + (v[p.id] || 0);
}
function fmtDate(d) { return d ? d.slice(5).replace("-", ".") : ""; }
/* 새 글: 올린 지 24시간이 안 된 글 (게시판 목록에서 제목을 진하게) */
var FRESH_HOURS = 24;
/* 글에 사진이 있는지: 첨부 사진, 또는 본문에 사진 파일로 바로 가는 주소 (서버가 본문 전체를 보고 pic 을 알려 줌) */
function hasPhoto(p) {
  return !!p && (!!(p.extra && Array.isArray(p.extra.photos) && p.extra.photos.length) || !!p.pic || /https?:\/\/[^\s<>"']+\.(?:jpe?g|png|gif|webp|avif|heic)(?![a-z0-9])/i.test(p.content || ""));
}
function photoMark(p) {
  return hasPhoto(p) ? '<span class="ph-mark" role="img" aria-label="사진 있음" title="사진이 있는 글"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="15" rx="3"/><circle cx="8.6" cy="10" r="1.6"/><path d="M4 17.5l5-4.6 3.4 3 3.2-3.4 4.6 4.6"/></svg></span>' : "";
}
function isFresh(p) {
  var t = p && (p.ts || Date.parse((p.date || "") + "T" + (p.time || "00:00") + ":00"));
  if (!t || isNaN(t)) return false;
  var age = Date.now() - t; return age < FRESH_HOURS * 3600000 && age > -3600000;
}

/* ── 레이아웃 주입 ── */
var LOGOMARK = '<svg class="logomark" viewBox="0 0 120 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M30 54.4V74H90V56.8M90 40.8V12H30V38.4" stroke="currentColor" stroke-width="4.4"/><path d="M6 64 C20 58 30 44 44 36 C52 32 56 44 60 52 C64 60 74 60 84 52 C92 46 100 47 114 54" stroke="currentColor" stroke-width="4.6" stroke-linecap="round"/><circle cx="73" cy="29" r="6" fill="#F28A2E"/></svg>';

(function () {
  if (document.body.hasAttribute("data-admin")) return; /* 관리자 콘솔은 사이트 머리·꼬리말 없이 */
  var active = document.body.dataset.active || "";
  var user = currentUser();

  /* ── 새 디자인(시안 4) 머리글·전체 메뉴·바닥글 (2026-12-24) ── */
  function bd(n) { return [n, "community.html?board=" + encodeURIComponent(n)]; }
  var MENU = [
    { k: "오늘", href: "today.html", on: ["today", "tools", "tool"], items: [["오일장 달력", "jangnal.html"], ["축제정보", "festivals.html"], ["버리는 날", "guide/waste.html"],
      ["물때 시간표", "tool.html?t=tide"], ["비구름·태풍 지도", "rain.html"], ["열두 달 달력", "tool.html?t=cal"], ["내 근처 찾기", "tool.html?t=near"], ["생활도구 모음", "tools.html"]] },
    { k: "이주", href: "guide.html", on: ["guide", "article", "stay"], items: [["상황별 가이드", "guide.html?view=stage"], ["주제별 가이드", "guide.html?view=topic"],
      ["한달살기·이주", "stay.html"], ["지원 프로그램", "stay.html#programs-top"], ["내 이주 계획", "plan.html"], bd("제주살이 기록")] },
    { k: "집", href: "school.html", on: ["school", "realestate"], items: [["학교 연계 집", "school.html"], ["농어촌유학", "school.html#sh-yuhak"], ["부동산 매물", "realestate.html"], ["매물 등록", "write.html?board=" + encodeURIComponent("부동산")], ["주거비 지원", "school.html#sh-support"]] },
    { k: "이웃", href: "community.html", on: ["community", "together", "clubs", "promo"], items: [["공지사항", "community.html?board=" + encodeURIComponent("공지")]].concat(
      ["자유게시판", "질문하기", "최신뉴스", "생활정보", "취미·여행", "교육", "건강웰빙", "제주북쪽", "제주동쪽", "제주서쪽", "제주남쪽"].map(bd), [["모임·가게 홍보", "together.html"]]) },
    { k: "장터", href: "trade.html", on: ["trade", "jobs", "market", "shops", "deals", "festivals", "contests"], items: [["전체 한눈에", "trade.html"], ["구인구직", "jobs.html"], ["중고사고팔기", "market.html"],
      ["제주상점", "shops.html"], ["특가공구", "deals.html"], ["동호회", "clubs.html"], ["이웃 홍보판", "promo.html"], ["공모전", "contests.html"]] },
    { k: "참여", href: "events.html", on: ["contact", "about"], items: [["설문·이벤트", "events.html"], ["생활비 설문", "survey.html"], ["오늘의 퀴즈", "quiz.html"], ["문의·제보", "contact.html"],
      ["정보 정정 요청", "/contact.html?type=" + encodeURIComponent("정보 정정 요청")], ["입점·제휴 문의", "/contact.html?type=" + encodeURIComponent("입점·제휴 문의")], ["운영자 소개", "about.html"]] }
  ];
  var nav = MENU.map(function (m) {
    var on = m.on.indexOf(active) > -1;
    return '<a href="' + m.href + '"' + (on ? ' class="on" aria-current="true"' : '') + '>' + m.k + '</a>';
  }).join("");
  var util = user
    ? '<a href="profile.html" class="me-link" title="내 정보' + (ROLE_BADGE[user.role] ? ' · ' + ROLE_LABEL[user.role] : '') + '"><span class="me-av">' + avatarHtml(26) + (ROLE_BADGE[user.role] ? '<i class="me-role" title="' + ROLE_LABEL[user.role] + '">' + ROLE_BADGE[user.role][0] + '</i>' : '') + '</span>' +
      '<span class="me-nick">' + user.nick + '</span><span class="me-region">' + user.region + '</span></a>' +
      '<a class="n4-t n4-pc" href="#" onclick="logout();return false">로그아웃</a>' +
      '<a class="btn primary hb-write n4-pc" href="write.html">글쓰기</a>'
    : '<a class="n4-t" href="login.html">로그인</a><a class="n4-t n4-pc" href="signup.html">회원가입</a>';
  var S_ICO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>';

  var top =
    '<header class="site n4">' +
      '<div class="header-inner">' +
        '<a href="index.html" class="logo" aria-label="제주이음 홈"><img class="logo-img" src="assets/logo-header.png?v=1" alt="제주이음" width="652" height="139"></a>' +
        '<nav class="n4-nav" aria-label="주 메뉴">' + nav + '</nav>' +
        '<div class="header-actions">' +
          '<button type="button" class="n4-i" id="n4-find" aria-label="찾기" title="찾기" aria-expanded="false">' + S_ICO + '</button>' +
          '<button type="button" class="n4-i n4-pc" onclick="JIShare.open()" aria-label="이 페이지 공유하기" title="공유하기">' + SHARE_ICO + '</button>' + util +
          '<button type="button" class="n4-m" id="n4-menu" aria-expanded="false" aria-controls="n4-all"><svg width="20" height="14" viewBox="0 0 20 14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M1.5 2H18.5M1.5 12H18.5"/></svg>전체 메뉴</button>' +
        '</div>' +
      '</div>' +
      '<div class="n4-s" id="n4-s" hidden><label class="n4-hid" for="gsearch">찾을 내용</label><input type="search" id="gsearch" placeholder="신구간, 생활비, 작은학교"><button type="button" onclick="goSearch()">찾기</button></div>' +
      '<nav class="n4-all" id="n4-all" aria-label="전체 메뉴" hidden><div class="n4-all-in">' +
        MENU.map(function (m) { return '<section><h2><a href="' + m.href + '">' + m.k + '</a></h2>' + m.items.map(function (x) { return '<a href="' + x[1] + '">' + x[0] + '</a>'; }).join("") + '</section>'; }).join("") +
        '<div class="n4-all-ft">' + (user ? '<a class="btn primary" href="write.html">글쓰기</a><a class="btn ghost" href="profile.html">내 정보</a><a class="btn ghost" href="#" onclick="logout();return false">로그아웃</a>'
          : '<a class="btn primary" href="login.html">로그인</a><a class="btn ghost" href="signup.html">회원가입</a>') +
          '<button type="button" class="btn ghost" id="n4-share">공유하기</button></div>' +
      '</div></nav>' +
    '</header>';

  /* 전체 메뉴·찾기 여닫기 */
  function n4Set(which) {
    var all = document.getElementById("n4-all"), sr = document.getElementById("n4-s"), mb = document.getElementById("n4-menu"), fb = document.getElementById("n4-find");
    var a = which === "all" && all.hidden, f = which === "find" && sr.hidden;
    all.hidden = !a; sr.hidden = !f; mb.setAttribute("aria-expanded", a); fb.setAttribute("aria-expanded", f);
    if (a) all.style.maxHeight = (window.innerHeight - all.getBoundingClientRect().top) + "px";
    if (f) document.getElementById("gsearch").focus();
  }
  document.addEventListener("click", function (e) {
    var t = e.target; if (!t.closest) return;
    if (t.closest("#n4-menu")) { n4Set("all"); return; }
    if (t.closest("#n4-find")) { var hq = document.getElementById("hsearch"); if (hq && hq.getBoundingClientRect().bottom > 80) { n4Set(""); hq.focus(); } else n4Set("find"); return; }
    if (t.closest("#n4-share")) { n4Set(""); JIShare.open(); return; }
    if (!t.closest("header.site") || t.closest("#n4-all a")) n4Set("");
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") n4Set(""); });

  var foot =
    '<footer class="n4-ft"><svg viewBox="0 0 1280 90" width="100%" fill="none" stroke="currentColor" aria-hidden="true"><path d="M0 86 C150 86 210 82 300 62 C350 50 372 48 410 58 C450 68 470 70 520 62 C640 46 690 18 760 12 C786 10 800 16 826 15 C900 14 960 56 1080 70 C1150 78 1200 86 1280 86"/><circle cx="1010" cy="24" r="11" fill="#f28a2e" stroke="none"/></svg>' +
      '<div class="n4-ft-in"><p>© 2026 제주이음 · 제주특별자치도 제주시<br>모든 가이드에 확인한 날짜와 출처를 함께 적습니다.</p>' +
      '<nav aria-label="안내"><a href="about.html">운영자 소개</a><a href="about.html#principles">정보 운영 원칙</a><a href="' + SITE_CFG.youtube + '" target="_blank" rel="noopener">유튜브 제주몽</a><a href="contact.html">문의·제보</a>' +
      '<a href="/contact.html?type=' + encodeURIComponent("입점·제휴 문의") + '">제휴문의</a><a href="terms.html">이용약관</a><a href="privacy.html"><b>개인정보처리방침</b></a></nav></div></footer>';

  document.body.insertAdjacentHTML("afterbegin", top);
  document.body.insertAdjacentHTML("beforeend", foot);
  /* '참여·문의' 묶음 페이지(설문·이벤트, 문의·제보 등) 위쪽에 같은 묶음 메뉴를 탭으로 — 휴대폰처럼 펼침 메뉴가 없을 때도 다 보이게 */
  if (active === "contact" && !/\/quiz(\.html)?$/.test(location.pathname)) {   // 퀴즈 페이지는 퀴즈만 보이게
    var here = location.pathname.split("/").pop() || "", ty = new URLSearchParams(location.search).get("type") || "";
    var SUB = [["📝", "설문·이벤트", "events.html", here === "events.html" || here === "survey.html", "설문에 참여하고 결과 보기"],
      ["🧩", "오늘의 퀴즈", "quiz.html", here === "quiz.html", "하루 한 문제, 내일 정답"],
      ["✉️", "문의·제보", "contact.html", here === "contact.html" && ty !== "정보 정정 요청", "궁금한 점·동네 소식 알리기"],
      ["✍️", "정보 정정 요청", "/contact.html?type=" + encodeURIComponent("정보 정정 요청") + "#ask", here === "contact.html" && ty === "정보 정정 요청", "틀린 정보 바로잡기"],
      ["🏪", "입점·제휴 문의", "seller-request.html?board=" + encodeURIComponent("제주상점"), here === "seller-request.html", "제주상점 입점·공구 제안"]];
    var ph = document.querySelector(".page-head .inner > div") || document.querySelector(".page-head .inner");
    if (ph) ph.insertAdjacentHTML("beforeend", '<nav class="sub-tabs" aria-label="참여·문의 메뉴">' + SUB.map(function (t) {
      return '<a href="' + t[2] + '"' + (t[3] ? ' class="on" aria-current="page"' : '') + '><span class="st-ico">' + t[0] + '</span><span class="st-txt"><b>' + t[1] + '</b><small>' + t[4] + '</small></span></a>'; }).join("") + '</nav>');
  }

  /* 일자리·장터 묶음 페이지: 헤더 아래 탭으로 서로 이동 */
  var TRADE_TABS = [["trade", "전체", "trade.html", "🧺"], ["jobs", "구인구직", "jobs.html", "💼"],
    ["market", "중고사고팔기", "market.html", "📦"], ["shops", "제주상점", "shops.html", "🏪"], ["deals", "특가공구", "deals.html", "🍊"],
    ["clubs", "동호회", "clubs.html", "🏄"], ["festivals", "축제정보", "festivals.html", "🎉"], ["contests", "공모전", "contests.html", "🏆"], ["promo", "이웃 홍보판", "promo.html", "📣"]];
  var isTrade = TRADE_TABS.some(function (t) { return t[0] === active; });
  /* '이웃' 묶음: 커뮤니티·모임·가게 홍보·동호회·이웃 홍보판이 같은 탭을 함께 씀 (이웃을 눌러도 모임·가게 홍보로 바로 갈 수 있게) */
  var club = ["together", "clubs", "promo"].indexOf(active) > -1 || /\/community(\.html)?$/.test(location.pathname);
  if (isTrade || club) {
    var sub = '<nav class="subnav' + (club ? " few" : "") + '" aria-label="' + (club ? "이웃" : "장터") + ' 게시판"><div class="subnav-inner">' +
      (club ? [["community", "커뮤니티", "community.html", ""], ["together", "모임·가게 홍보", "together.html", ""], TRADE_TABS[5], TRADE_TABS[8]] : TRADE_TABS).map(function (t) {
        var cls = [t[0] === active ? "on" : "", t[4] || ""].join(" ").trim();
        return '<a href="' + t[2] + '"' + (cls ? ' class="' + cls + '"' : "") + (t[0] === active ? ' aria-current="page"' : "") + '><span class="sn-i">' + t[3] + "</span>" + t[1] + "</a>";
      }).join("") + "</div></nav>";
    document.querySelector("header.site").insertAdjacentHTML("afterend", sub);
    var on = document.querySelector(".subnav a.on");
    if (on && window.innerWidth < 700) {   // 고른 탭이 화면 밖이면 보이게 (앞쪽 탭이면 맨 앞부터)
      var pn = on.parentNode, rel = on.getBoundingClientRect().left - pn.getBoundingClientRect().left + pn.scrollLeft;
      pn.scrollLeft = rel + on.offsetWidth > pn.clientWidth - 16 ? Math.max(0, rel - 40) : 0;
    }
    var cr = document.querySelector(".page-head .crumb");
    if (cr && active !== "trade" && active !== "community") cr.innerHTML = cr.innerHTML.replace('</a> ›', active === "clubs" || active === "promo" ? '</a> › <a href="together.html">모임·가게 홍보</a> ›' : '</a> › <a href="trade.html">장터</a> ›');
  }

  var gs = document.getElementById("gsearch");
  if (gs) gs.addEventListener("keydown", function (e) { if (e.key === "Enter") goSearch(); });

  // 스크롤 시 헤더에 그림자
  var onScroll = function () {
    var y = window.scrollY, sc = document.body.classList.contains("scrolled");   // 메뉴가 접히며 높이가 바뀌어도 떨리지 않게 간격을 둠
    if (!sc && y > 60) document.body.classList.add("scrolled"); else if (sc && y < 8) document.body.classList.remove("scrolled");
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();

/* ── 검색: 커뮤니티 통합검색으로 이동 ── */
function goSearch(id) {
  var q = (document.getElementById(id || "gsearch").value || "").trim();
  if (!q) { alert("검색어를 입력해주세요."); return; }
  /* 가이드 + 커뮤니티를 함께 보여주는 통합 검색 */
  location.href = "guide.html?q=" + encodeURIComponent(q);
}

/* ── 안내 (정적 페이지 미구현 항목) ── */
function info() {
  alert("준비 중인 페이지입니다.");
  return false;
}

/* ── 필터 칩: 단일 선택 + 카드/행 필터링 ──
   버튼에 data-filter="값", 대상에 data-tags="값1 값2" */
function chipFilter(el, scopeSel) {
  el.parentElement.querySelectorAll(".chip-btn").forEach(function (c) { c.classList.remove("on"); });
  el.classList.add("on");
  var val = el.dataset.filter || "all";
  var items = document.querySelectorAll(scopeSel + " [data-tags]");
  var shown = 0;
  items.forEach(function (it) {
    var ok = val === "all" || (" " + it.dataset.tags + " ").indexOf(" " + val + " ") > -1;
    it.style.display = ok ? "" : "none";
    if (ok) shown++;
  });
  var cnt = document.getElementById("shown-count");
  if (cnt) cnt.textContent = shown;
}

/* ── 지역 select 필터 (카드/행 공용) ── */
function selectFilter(sel, scopeSel) {
  var val = sel.value;
  document.querySelectorAll(scopeSel + " [data-region]").forEach(function (it) {
    it.style.display = (val === "all" || it.dataset.region === val) ? "" : "none";
  });
}

/* ── 동호회 가입 / 공구 참여 토글 ──
   버튼에 data-join="club-xx" data-kind="club|deal" data-on="..." data-off="..." 를 넣으면
   아래 위임 핸들러가 자동으로 처리합니다. (인라인 onclick 불필요) */
var JOIN_KEY = { club: "joined_clubs", deal: "joined_deals" };

function isJoined(kind, id) {
  return JI.get(JOIN_KEY[kind], []).indexOf(id) > -1;
}

function paintJoinBtn(btn) {
  var kind = btn.dataset.kind;
  var on = isJoined(kind, btn.dataset.join);
  btn.textContent = on ? (btn.dataset.on || "완료 ✓") : (btn.dataset.off || "신청");
  btn.classList.remove("primary", "accent", "ghost");
  btn.classList.add(on ? "ghost" : (kind === "deal" ? "accent" : "primary"));
}

/* 화면에 있는 모든 가입/참여 버튼 상태를 저장값에 맞춰 표시 */
function paintAllJoinBtns(root) {
  (root || document).querySelectorAll("[data-join][data-kind]").forEach(paintJoinBtn);
}

/* 클릭 위임: 문서 어디에 있는 버튼이든 동작 */
document.addEventListener("click", function (e) {
  var btn = e.target.closest("[data-join][data-kind]");
  if (!btn) return;
  e.preventDefault();
  e.stopPropagation();

  var kind = btn.dataset.kind;
  var id = btn.dataset.join;
  if (!requireLogin(kind === "club" ? "동호회 가입은 회원만 가능합니다." : "공구 참여는 회원만 가능합니다.")) return;

  var key = JOIN_KEY[kind];
  var list = JI.get(key, []);
  var idx = list.indexOf(id);
  if (idx > -1) list.splice(idx, 1); else list.push(id);
  JI.set(key, list);

  // 같은 항목의 버튼이 여러 곳에 있어도 함께 갱신
  document.querySelectorAll('[data-join="' + id + '"][data-kind]').forEach(paintJoinBtn);
});

/* ── 방문 기록 (관리자 콘솔 '방문 통계'용) ──
   개인정보 없이: 브라우저마다 무작위 번호 하나, 본 페이지, 들어온 곳(검색·SNS 이름), 휴대폰/PC 만 보냄.
   관리자 화면·관리자 계정·로봇·내 컴퓨터 테스트는 세지 않음 */
(function () {
  try {
    var api = (window.SITE_CFG || {}).apiUrl;
    if (!api || /\/admin\//.test(location.pathname) || /^(localhost|127\.)/.test(location.hostname)) return;
    if (navigator.webdriver || /bot|crawl|spider|slurp|headless|preview|lighthouse/i.test(navigator.userAgent)) return;
    if (JI_GUEST) return;   // 관리자가 미리 보는 화면은 방문으로 세지 않음
    var s = JI.get("session", null); if (s && s.role === "admin") return;
    var vid = "", nw = 0;
    try { vid = localStorage.getItem("ji_vid") || ""; } catch (e) {}
    if (!/^[a-z0-9]{16}$/.test(vid)) {
      vid = ""; for (var i = 0; i < 16; i++) vid += "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 36)];
      nw = 1; try { localStorage.setItem("ji_vid", vid); } catch (e) {}
    }
    // 들어온 곳: 이번 방문의 첫 페이지에서만 (사이트 안 이동은 빼고)
    var ua = navigator.userAgent;
    var os = /iPhone|iPad|iPod/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Macintosh|Mac OS X/.test(ua) ? "Mac" : "기타";
    var br = /NAVER\(inapp|NAVER/.test(ua) ? "네이버앱" : /KAKAOTALK/i.test(ua) ? "카카오톡" : /Instagram/.test(ua) ? "인스타그램" : /FBAN|FBAV/.test(ua) ? "페이스북" :
      /SamsungBrowser/.test(ua) ? "삼성인터넷" : /Whale/.test(ua) ? "웨일" : /Edg\//.test(ua) ? "엣지" : /Firefox|FxiOS/.test(ua) ? "파이어폭스" :
      /CriOS|Chrome/.test(ua) ? "크롬" : /Safari/.test(ua) ? "사파리" : "기타";
    // 홈 화면에 추가한 아이콘으로 연 경우 (아이폰은 이때 브라우저 이름이 안 붙어요)
    try { if (navigator.standalone || (window.matchMedia && matchMedia("(display-mode: standalone)").matches)) br = "홈 화면 앱"; } catch (e) {}
    var ref = "", kw = "";
    var first = true; try { first = !sessionStorage.getItem("ji_sess"); sessionStorage.setItem("ji_sess", "1"); } catch (e) {}
    if (first) {
      var h = "", RQ = null; try { if (document.referrer) { var RU = new URL(document.referrer); h = RU.hostname.replace(/^www\.|^m\./, ""); RQ = RU.searchParams; } } catch (e) {}
      var P = new URLSearchParams(location.search);
      if (RQ && /naver|google|daum|bing|zum|yahoo|nate|duckduckgo|ecosia|baidu|yandex/.test(h)) kw = RQ.get("query") || RQ.get("q") || RQ.get("p") || RQ.get("wd") || RQ.get("text") || "";
      kw = P.get("utm_term") || kw;
      if (!h && /카카오톡|인스타그램|페이스북/.test(br)) h = br;
      ref = (P.get("utm_source") === "youtube" ? "유튜브" : P.get("utm_source")) || (!h ? "직접 방문" : /^(카카오톡|인스타그램|페이스북)$/.test(h) ? h : h.indexOf("jejuieum") > -1 || h === location.hostname ? "" :
        /naver/.test(h) ? "네이버" : /gemini\.google/.test(h) ? "제미나이" : /google/.test(h) ? "구글" :
        /chatgpt|openai/.test(h) ? "ChatGPT" : /perplexity/.test(h) ? "퍼플렉시티" : /copilot/.test(h) ? "코파일럿" : /nate\.com/.test(h) ? "네이트" :
        /yahoo/.test(h) ? "야후" : /duckduckgo/.test(h) ? "덕덕고" : /ecosia/.test(h) ? "에코시아" : /baidu/.test(h) ? "바이두" : /yandex/.test(h) ? "얀덱스" : /daum/.test(h) ? "다음" : /kakao/.test(h) ? "카카오" : /zum/.test(h) ? "줌" :
        /instagram/.test(h) ? "인스타그램" : /facebook|fb\./.test(h) ? "페이스북" : /youtube|youtu\.be/.test(h) ? "유튜브" :
        /band\.us/.test(h) ? "밴드" : /bing/.test(h) ? "빙" : /threads/.test(h) ? "스레드" : h);
    }
    var path = location.pathname.replace(/\/index\.html$/, "/") || "/";
    var id = new URLSearchParams(location.search).get("id"); if (id) path += "?id=" + id.slice(0, 40);
    var body = JSON.stringify({ vid: vid, nw: nw, path: path.slice(0, 120), title: (document.title || "").replace(/\s*[—|-]\s*제주이음\s*$/, "").slice(0, 80),
      ref: ref.slice(0, 40), kw: kw.slice(0, 60), os: os, br: br, dev: /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? "m" : "p" });
    setTimeout(function () {
      fetch(api.replace(/\/?$/, "/") + "?a=hit", { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: body, keepalive: true }).catch(function () {});
    }, 600);
    // 머문 시간: 화면이 보이는 동안만 세고, 페이지를 떠나거나 다른 앱으로 갈 때 서버에 알림 (최대 30분)
    var shown = 0, since = document.visibilityState === "visible" ? Date.now() : 0, lastSent = 0;
    var apiBase = api.replace(/\/?$/, "/");
    var sendDur = function () {
      if (since) { shown += Date.now() - since; since = 0; }
      var sec = Math.round(shown / 1000); if (sec < 1 || sec === lastSent) return; lastSent = sec;
      var b = JSON.stringify({ vid: vid, path: path.slice(0, 120), sec: sec });
      try { if (!(navigator.sendBeacon && navigator.sendBeacon(apiBase + "?a=hit_dur", new Blob([b], { type: "text/plain;charset=UTF-8" }))))
        fetch(apiBase + "?a=hit_dur", { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: b, keepalive: true }).catch(function () {}); } catch (e) {}
    };
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") sendDur(); else if (!since) since = Date.now(); });
    window.addEventListener("pagehide", sendDur);
    // 사이트 안 검색어 기록 (검색 화면에서 부름)
    window.logSiteSearch = function (q, n) {
      q = String(q || "").trim(); if (!q) return;
      fetch(apiBase + "?a=search_log", { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify({ vid: vid, q: q.slice(0, 60), n: n || 0 }), keepalive: true }).catch(function () {});
    };
  } catch (e) {}
})();

/* 로그인 안 한 채 '글쓰기'를 누르면 지금 페이지에서 바로 물어보기 — 취소하면 그 자리에 그대로 */
document.addEventListener("click", function (e) {
  var a = e.target.closest && e.target.closest('a[href^="write.html"]');
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
  var u = currentUser(); if (u && u.id) return;
  e.preventDefault();
  if (confirm("글쓰기는 로그인 후 이용할 수 있어요.\n로그인 페이지로 이동할까요?"))
    location.href = "login.html?next=" + encodeURIComponent(a.getAttribute("href"));
});

/* 휴대폰 첫 방문 안내 팝업(홈 화면에 추가·알림) — 이 파일과 같은 폴더의 a2hs.js 를 불러옴 */
(function () {
  try {
    var me = document.currentScript && document.currentScript.src; if (!me || /\/admin\//.test(location.pathname)) return;
    var s = document.createElement("script"); s.src = me.replace(/common\.js(\?.*)?$/, "a2hs.js$1"); s.defer = true; document.head.appendChild(s);
  } catch (e) {}
})();

/* 게시판별 말머리 (글쓰기 화면·관리자 운영자 글 수정이 같이 씀) */
window.BOARD_HEADS = {
    "이웃 홍보판": ["가게·카페", "숙소·펜션", "체험·클래스", "농수산 직판", "생활 서비스", "앱·홈페이지"],
    "부동산": ["선택 안 함", "매매", "연세", "월세", "단기", "일년살이", "학교근처"],
    "구인구직": ["구인", "알바", "단기·계절", "재택", "구직"],
    "중고사고팔기": ["팝니다", "삽니다", "교환", "나눔", "기타"],
    "동호회": ["운동·아웃도어", "문화·취미", "육아·가족", "봉사·마을", "공부·자기계발", "기타"],
    "자유게시판": ["선택 안 함", "자유", "일상", "인사", "후기", "나눔", "고민"],
    "질문하기": ["선택 안 함", "질문", "집·이사", "아이·학교", "병원·건강", "일·돈", "생활", "해결"],
    "제주살이 기록": ["선택 안 함", "이주 준비", "생활 정보", "계절·날씨", "집·동네", "아이랑", "일·돈"],
    "최신뉴스": ["선택 안 함", "뉴스", "공고", "행정", "날씨·재난", "교통"],
    "생활정보": ["선택 안 함", "정보", "꿀팁", "행정", "쇼핑·택배", "집 관리", "후기"],
    "취미·여행": ["선택 안 함", "오름·숲길", "바다", "맛집·카페", "가볼 만한 곳", "취미", "정보", "후기"],
    "교육": ["선택 안 함", "질문", "정보", "학교", "방과후·학원", "체험", "농어촌유학"],
    "건강웰빙": ["선택 안 함", "질문", "정보", "병원·약국", "운동", "마음 건강", "먹거리"],
    "제주북쪽": ["선택 안 함", "자유", "질문", "동네소식", "정보", "맛집·카페", "나눔"], "제주동쪽": ["선택 안 함", "자유", "질문", "동네소식", "정보", "맛집·카페", "나눔"], "제주서쪽": ["선택 안 함", "자유", "질문", "동네소식", "정보", "맛집·카페", "나눔"], "제주남쪽": ["선택 안 함", "자유", "질문", "동네소식", "정보", "맛집·카페", "나눔"],
    "제주상점": ["맛집·카페", "생활·수리", "건강·의료", "교육·학원", "농수산 직판", "숙박·체험", "기타"],
    "축제정보": ["선택 안 함", "축제", "공연·음악", "전시·문화", "체험·행사", "마켓·장터", "먹거리", "자연·계절"],
    "_": ["선택 안 함", "자유", "질문", "정보", "후기", "나눔"]
  };
