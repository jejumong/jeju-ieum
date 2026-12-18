// 이미 올린 운영자 글(서버 DB)의 본문에서 정해진 문구만 바꿈 — 관리자 콘솔에서 고친 나머지 내용은 그대로 둠
// APPLY=yes 일 때만 실제로 반영, 아니면 바뀔 줄만 기록에 보여 줌
import fs from "fs";
const API = "https://andend07.mycafe24.com/jeju/api/";
const call = async (a, b) => { const r = await fetch(API + "?a=" + a, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(b || {}) }); const j = await r.json(); if (!j.ok) throw new Error(a + ": " + j.error); return j.data; };
// 제주살이 기간: 7·8년 → 9년 (2026-12 운영자 요청)
const RULES = [[/[78]년째/g, "9년째"], [/[78]년을 살아/g, "9년을 살아"], [/[78]년 살아/g, "9년 살아"]];
global.window = {}; eval(fs.readFileSync("assets/op-posts.js", "utf8"));
const B = (fs.readFileSync("api/index.php", "utf8").match(/\$BOARDS = \[([^\]]+)\]/) || [, ""])[1].match(/'([^']+)'/g) || [];
const boards = [...new Set([...window.OP_POSTS.map((p) => p.board), ...B.map((x) => x.slice(1, -1))])];
const posts = new Map();
for (const b of boards) for (const q of (await call("post_list", { board: b })) || []) { const k = q.extra && q.extra.op; if (k && !posts.has(k)) posts.set(k, q); }
const fix = (s) => RULES.reduce((t, [re, to]) => t.replace(re, to), String(s || ""));
const out = [];
for (const [k, q] of posts) {
  const t = fix(q.title), c = fix(q.content);
  if (t === q.title && c === q.content) continue;
  console.log("== " + k + " (#" + q.id + ", " + q.board + ") " + q.title);
  if (t !== q.title) console.log("   제목 → " + t);
  const a = String(q.content).split("\n"), b = c.split("\n");
  a.forEach((l, i) => { if (l !== b[i]) console.log("   - " + l.slice(0, 120) + "\n   + " + b[i].slice(0, 120)); });
  out.push({ k, board: q.board, head: q.head || "", title: t, content: c });
}
console.log("바뀔 글", out.length, "개");
if (process.env.APPLY === "yes" && out.length) {
  const r = await call("maint", { key: process.env.KEY, op: "op_sync", ids: out.map((p) => p.k), posts: out });
  console.log("반영:", JSON.stringify(r));
}
