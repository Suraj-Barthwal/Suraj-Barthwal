/** Draws every card in cards/ from me.mjs and data.json. No packages needed: node draw.mjs */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fullName, me, projects, stack } from "./me.mjs";

const { github: gh, leetcode: lc } = JSON.parse(readFileSync("data.json", "utf8"));

/* ---------- shared pieces ---------- */
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const n1 = (v) => +v.toFixed(1);
const range = (n) => Array.from({ length: n }, (_, i) => i);
const nice = (iso) => new Date(`${iso}T00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const woff = (f) => `url(data:font/woff2;base64,${readFileSync(`fonts/${f}.woff2`).toString("base64")})`;
const FONTS = `@font-face{font-family:D;src:${woff("asap-condensed-800")}}@font-face{font-family:M;font-weight:400;src:${woff("geist-mono-400")}}@font-face{font-family:M;font-weight:500;src:${woff("geist-mono-500")}}`;
const INK = "#f4f3f0", SOFT = "#a9acb5", DIM = "#777b86", LINE = "#26282e", BG = "#08090b";

/** big: the condensed display face. Everything else is mono, 0.6em per letter. */
const big = (x, y, size, s, more = "") => `<text x="${x}" y="${y}" font-family="D,Impact,sans-serif" font-size="${size}" fill="${INK}" ${more}>${esc(s)}</text>`;
const mono = (x, y, size, s, fill = SOFT, more = "") => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${more}>${esc(s)}</text>`;
const right = 'text-anchor="end"';

function card(file, w, h, label, body, { css = "", defs = "", bg = BG, edge = LINE } = {}) {
  writeFileSync(`cards/${file}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="M,ui-monospace,Consolas,monospace" role="img" aria-label="${esc(label)}"><style>${FONTS}${css}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style><defs><clipPath id="k"><rect width="${w}" height="${h}" rx="10"/></clipPath><linearGradient id="chrome" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5b5e68"/><stop offset=".22" stop-color="#f7f7f5"/><stop offset=".4" stop-color="#6b6e79"/><stop offset=".62" stop-color="#fff"/><stop offset=".8" stop-color="#7d808b"/><stop offset="1" stop-color="#d9dade"/></linearGradient>${defs}</defs><g clip-path="url(#k)"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</g><rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="9.5" fill="none" stroke="${edge}"/></svg>\n`);
}

/** The outline of a ferrofluid surface: pointed spikes that flare into the pool. tips: [x, height, width]. */
function liquid(x0, x1, base, tips, up = -1) {
  const pts = [];
  for (let x = x0; x <= x1; x += 2) {
    let y = 0;
    for (const [cx, h, w] of tips) y = Math.hypot(y, h * Math.exp(-Math.abs(x - cx) / w));
    pts.push(`${x} ${n1(base + up * y)}`);
  }
  return `M${pts.join("L")}`;
}

/* ---------- 1. name, over live fluid ---------- */
function hero(m) {
  const [w, h] = m ? [412, 482] : [840, 342];
  const pool = m ? 385 : 268, mid = m ? 206 : 610, s = m ? 0.8 : 1;
  const layer = (tips, base, cls, fill, stroke, sw) => {
    const d = liquid(-20, w + 20, base, tips);
    return `<g class="${cls}"><path d="${d}L${w + 20} ${h + 40}L-20 ${h + 40}Z" fill="${fill}"/><path d="${d}" fill="none" stroke="url(#chrome)" stroke-width="${sw}" stroke-linejoin="round" opacity="${stroke}"/></g>`;
  };
  const back = range(9).map((i) => [mid + (i - 4) * 46 * s + 20, (112 - Math.abs(i - 4) * 21) * s, 13 * s]);
  const front = range(11).map((i) => [mid + (i - 5) * 38 * s, (150 - Math.abs(i - 5) * 27) * s, 10 * s]);
  const near = range(7).map((i) => [mid + (i - 3) * 62 * s - 12, (58 - Math.abs(i - 3) * 13) * s, 15 * s]);
  const name = projects.find((p) => fullName(p.repo).toLowerCase() === gh.latest.repo.toLowerCase())?.name ?? gh.latest.repo.split("/")[1];
  const latest = `Latest push: ${name.length > 26 ? `${name.slice(0, 25)}…` : name}, ${nice(gh.latest.at.slice(0, 10))}`;
  const x = m ? 26 : 40;
  card(m ? "hero-m" : "hero", w, h, `${me.first} ${me.last}. ${me.line.join(" ")} ${me.place}.`,
    `<rect width="${w}" height="${h}" fill="url(#glow)"/>${layer(back, pool - 6, "l1", "#0b0c10", 0.32, 1)}${layer(front, pool + 5, "l2", "#050607", 0.95, 1.6)}${layer(near, pool + 20, "l3", "#020203", 0.55, 1.2)}`
    + big(x, m ? 88 : 112, m ? 78 : 92, me.first.toUpperCase()) + big(x, m ? 158 : 194, m ? 78 : 92, me.last.toUpperCase())
    + me.line.map((t, i) => mono(x, (m ? 194 : 232) + i * 21, m ? 14 : 15, t, "#d5d6da")).join("")
    + (m ? mono(x, h - 36, 11.5, me.place, SOFT) + mono(x, h - 17, 11.5, latest, INK)
      : mono(x, h - 20, 12, me.place, SOFT) + mono(w - 28, h - 20, 12, latest, INK, right)),
    {
      defs: `<radialGradient id="glow" cx="${n1(mid / w)}" cy=".62" r=".55"><stop offset="0" stop-color="#2b2e37"/><stop offset="1" stop-color="${BG}"/></radialGradient>`,
      css: `.l1,.l2,.l3{transform-box:fill-box;transform-origin:50% 100%;animation:b 7s ease-in-out infinite alternate}.l1{animation-duration:9s;animation-delay:-4s}.l3{animation-duration:5.5s;animation-delay:-2s}@keyframes b{0%{transform:scaleY(.86) translateX(-5px)}50%{transform:scaleY(1.05) translateX(3px)}100%{transform:scaleY(.94) translateX(6px)}}`,
    });
}

/* ---------- 2. a year of work as spikes: GitHub above the surface, LeetCode below ---------- */
function pulse(m) {
  const [w, h] = m ? [412, 330] : [840, 300];
  const end = Date.parse(gh.date > lc.date ? gh.date : lc.date), DAY = 864e5;
  const dates = range(364).map((i) => new Date(end - (363 - i) * DAY).toISOString().slice(0, 10));
  const sum = (days, from, to) => dates.slice(from, to).reduce((a, d) => a + (days[d] ?? 0), 0);
  const weeks = (days) => range(52).map((i) => sum(days, i * 7, i * 7 + 7));
  const active = dates.map((d) => Boolean(gh.days[d] || lc.days[d]));
  let run = 0, best = 0;
  for (const a of active) best = Math.max(best, run = a ? run + 1 : 0);
  const x0 = m ? 22 : 36, x1 = w - x0, step = (x1 - x0) / 52, mid = m ? 196 : 178, tall = m ? 62 : 74;
  // Square root, so one very busy week does not flatten the rest.
  const tips = (v) => { const top = Math.max(...v, 1); return v.map((c, i) => [x0 + (i + 0.5) * step, tall * Math.sqrt(c / top), step * 0.42]).filter((t) => t[1]); };
  const up = liquid(x0, x1, mid - 1, tips(weeks(gh.days)), -1), down = liquid(x0, x1, mid + 1, tips(weeks(lc.days)), 1), shut = `L${x1} ${mid}L${x0} ${mid}Z`;
  const months = dates.map((d, i) => [d, i]).filter(([d]) => d.endsWith("-01")).filter((_, i) => !m || i % 2 === 0)
    .map(([d, i]) => mono(n1(x0 + (i / 7) * step), h - 16, 11, new Date(d).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" }), DIM)).join("");
  const facts = [[sum(gh.days, 0, 364), "GitHub contributions"], [sum(lc.days, 0, 364), "LeetCode submissions"], [active.filter(Boolean).length, "active days"], [best, "longest streak, days"]];
  const cols = m ? [22, 214, 22, 214] : [36, 236, 446, 616];
  card(m ? "pulse-m" : "pulse", w, h, "The last 52 weeks: GitHub contributions rise above the surface and LeetCode submissions hang below it.",
    facts.map(([v, t], i) => { const y = m ? 36 + (i >> 1) * 42 : 50; return big(cols[i], y, m ? 27 : 36, v) + mono(cols[i], y + (m ? 14 : 20), m ? 10 : 12, t); }).join("")
    + `<g class="u"><path d="${up}${shut}" fill="url(#rise)"/><path d="${up}" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/></g><g class="d"><path d="${down}${shut}" fill="#8fb8ff" fill-opacity=".12"/><path d="${down}" fill="none" stroke="#8fb8ff" stroke-width="1.5" stroke-linejoin="round"/></g>`
    + `<g clip-path="url(#win)"><rect class="scan" x="${x0}" y="${mid - tall - 6}" width="60" height="${tall * 2 + 12}" fill="url(#scan)"/></g>` + months
    + (m ? "" : mono(x0, mid - 12, 11, "GitHub", INK) + mono(x0, mid + 22, 11, "LeetCode", "#8fb8ff")),
    {
      defs: `<clipPath id="win"><rect x="${x0}" y="0" width="${x1 - x0}" height="${h}"/></clipPath><linearGradient id="rise" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity=".04"/></linearGradient><linearGradient id="scan"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#fff" stop-opacity=".13"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`,
      css: `.u,.d{animation:p 6s ease-in-out infinite alternate}.u{transform-origin:0 ${mid}px}.d{transform-origin:0 ${mid}px;animation-delay:-3s}@keyframes p{from{transform:scaleY(.9)}to{transform:scaleY(1.03)}}.scan{animation:s 9s linear infinite}@keyframes s{from{transform:translateX(-61px)}to{transform:translateX(${x1 - x0}px)}}`,
    });
}

/* ---------- 3. LeetCode, on an oscilloscope ---------- */
function rating() {
  const w = 412, h = 330, c = lc.contests, peak = Math.max(...c.map((x) => x.rating));
  const X0 = 24, X1 = 388, Y0 = 118, Y1 = 226;
  const all = c.map((x) => x.rating), lo = Math.floor((Math.min(...all) - 15) / 50) * 50, hi = Math.ceil((peak + 5) / 50) * 50;
  const at = (r, i) => [n1(X0 + 12 + (i * (X1 - X0 - 24)) / Math.max(c.length - 1, 1)), n1(Y1 - ((r - lo) / (hi - lo)) * (Y1 - Y0))];
  const pts = c.map((x, i) => at(x.rating, i)), top = pts[all.indexOf(peak)], G = "#7dffb2";
  const total = lc.count.easy + lc.count.medium + lc.count.hard;
  let x = X0;
  const split = [["easy", "#5fd18c"], ["medium", "#e8b84a"], ["hard", "#ef6b6b"]].map(([k, color], i) => {
    const bw = ((X1 - X0 - 8) * lc.count[k]) / total, s = `<rect x="${n1(x)}" y="262" width="${n1(bw)}" height="8" fill="${color}"/>${mono(X0 + i * 128, 292, 12, `${lc.count[k]} ${k}`, color)}`;
    x += bw + 4;
    return s;
  }).join("");
  card("leetcode", w, h, `LeetCode ${lc.badge}: contest rating, peak and problems solved by difficulty.`,
    big(24, 66, 58, lc.rating) + mono(140, 42, 13, `LeetCode ${lc.badge}`, INK, 'font-weight="500"') + mono(140, 63, 12, `peak ${peak}, top ${lc.top}%`)
    + `<rect x="${X0}" y="${Y0 - 20}" width="${X1 - X0}" height="${Y1 - Y0 + 34}" fill="#04110a"/>`
    + range(9).map((i) => `<path d="M${n1(X0 + (i * (X1 - X0)) / 8)} ${Y0 - 20}v${Y1 - Y0 + 34}" stroke="${G}" stroke-opacity=".1"/>`).join("") + range(5).map((i) => `<path d="M${X0} ${n1(Y0 - 20 + (i * (Y1 - Y0 + 34)) / 4)}H${X1}" stroke="${G}" stroke-opacity=".1"/>`).join("")
    + `<path d="M${pts.map((p) => p.join(" ")).join("L")}" fill="none" stroke="${G}" stroke-width="7" stroke-opacity=".14" stroke-linejoin="round"/><path class="t" pathLength="100" d="M${pts.map((p) => p.join(" ")).join("L")}" fill="none" stroke="${G}" stroke-width="2" stroke-linejoin="round"/>`
    + pts.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="${G}"/>`).join("") + `<circle class="ping" cx="${top[0]}" cy="${top[1]}" r="8" fill="none" stroke="${G}"/>` + mono(X1 - 6, Y1 + 8, 10.5, `${c.length} rated contests`, G, `${right} fill-opacity=".75"`)
    + split + mono(X0, 316, 11, `${lc.count.all} solved. Updated ${nice(lc.date)}`, DIM),
    { css: ".t{stroke-dasharray:100;animation:t 8s ease-out infinite}@keyframes t{0%{stroke-dashoffset:100}35%,100%{stroke-dashoffset:0}}.ping{transform-box:fill-box;transform-origin:center;animation:g 2.4s ease-out infinite}@keyframes g{from{transform:scale(.4)}to{transform:scale(1.9);opacity:0}}" });
}

/* ---------- 4. languages, stored like an LSM tree: small on top, large at the bottom ---------- */
function languages() {
  const w = 412, h = 330, TINT = { TypeScript: "#5b9cf0", JavaScript: "#e9d45a", "C++": "#ee7fa8", C: "#9aa7b8", Python: "#6fc3ef", Java: "#e59a56", CSS: "#a585e0", HTML: "#ea7350", PowerShell: "#7f9fe0", SQL: "#e0a050" };
  const all = Object.entries(gh.languages).sort((a, b) => b[1] - a[1]), total = all.reduce((a, [, v]) => a + v, 0);
  const rows = all.slice(0, 6).reverse(), max = rows.at(-1)[1];
  card("languages", w, h, "Languages in my public projects, by code size.",
    big(24, 50, 34, "What I write") + mono(24, 71, 12, "by code size in my public projects")
    + rows.map(([name, size], r) => {
      const y = 92 + r * 35, width = Math.max((226 * size) / max, 12), cells = Math.max(1, Math.round(width / 26)), cw = (width - (cells - 1) * 3) / cells, color = TINT[name] ?? INK;
      return mono(24, y + 16, 12, name, INK) + range(cells).map((i) => `<rect class="c" style="animation-delay:${n1((r * 0.5 + i * 0.12) % 6)}s" x="${n1(118 + i * (cw + 3))}" y="${y}" width="${n1(cw)}" height="24" fill="${color}" fill-opacity=".72"/>`).join("")
        + mono(n1(126 + width), y + 16, 12, `${((size / total) * 100).toFixed(0)}%`);
    }).join("") + mono(24, 316, 11, `Updated ${nice(gh.date)}`, DIM),
    { css: ".c{animation:c 6s ease-in-out infinite}@keyframes c{0%,18%,100%{opacity:1}8%{opacity:.45}}" });
}

/* ---------- 5. the stack, at a prompt ---------- */
function shell(m) {
  const w = m ? 412 : 840, size = m ? 12 : 13.5, ch = size * 0.6, x = m ? 20 : 30, col = m ? x : x + 14 * ch;
  let y = 36, out = "";
  const say = (cmd) => `${mono(x, y, size, "suraj@dehradun", "#7dffb2")}${mono(n1(x + 14 * ch), y, size, ":~$", DIM)}${mono(n1(x + 18 * ch), y, size, cmd, INK)}`;
  out += say("ls stack/");
  y += 30;
  for (const [group, items] of stack) {
    out += mono(x, y, size, `${group}/`, "#8fb8ff");
    if (m) y += 19;
    let cx = col;
    for (const it of items) {
      const len = (it.length + 2) * ch;
      if (cx + len - 2 * ch > w - x) { cx = col; y += 19; }
      out += mono(n1(cx), y, size, it, INK);
      cx += len;
    }
    y += m ? 25 : 24;
  }
  y += 6;
  out += say(" ") + `<rect class="cur" x="${n1(x + 18 * ch)}" y="${y - size + 1}" width="${n1(ch)}" height="${size + 3}" fill="${INK}"/>`;
  card(m ? "stack-m" : "stack", w, y + 22, stack.map(([g, i]) => `${g}: ${i.join(", ")}`).join(". "), out, { bg: "#050607", css: ".cur{animation:k 1.1s steps(1) infinite}@keyframes k{50%{opacity:0}}" });
}

/* ---------- 6. milestones, stamped like tickets ---------- */
const PEAK = Math.max(...lc.contests.map((x) => x.rating));
const MARKS = `Peak LeetCode rating ${PEAK}, ${lc.badge}. Team selected to represent the college at the Smart India Hackathon. More than 500 problems solved.`;
function marks(m) {
  const items = [[String(PEAK), "peak LeetCode rating,", `${lc.badge} badge`], ["SIH", "team selected to represent", "the college"], ["500+", "problems solved across", "coding platforms"]];
  const w = m ? 412 : 840, cell = m ? 92 : 112, h = m ? cell * 3 : cell;
  card(m ? "marks-m" : "marks", w, h, MARKS,
    items.map(([a, b, c], i) => {
      const x = m ? 0 : i * 280, y = m ? i * cell : 0, tx = x + (m ? 156 : 0), fold = m ? `M14 ${y}H${w - 14}` : `M${x} 14V${h - 14}`;
      return (i ? `<path d="${fold}" stroke="#4a4d57" stroke-dasharray="2 6" stroke-linecap="round"/>` : "")
        + (m ? big(24, y + 62, 52, a, 'style="fill:url(#chrome)"') + mono(tx - 14, y + 42, 12, b) + mono(tx - 14, y + 60, 12, c) : big(x + 26, 58, 50, a, 'style="fill:url(#chrome)"') + mono(x + 26, 80, 12, b) + mono(x + 26, 96, 12, c));
    }).join(""), { bg: "#0f1014" });
}

/* ---------- 7. projects: one drawing each, in the project's own colour (412 x 150 area) ---------- */
const at = (i, step = 0.15) => `style="animation-delay:${n1(-i * step)}s"`;
const arts = {
  wave: (c) => range(46).map((i) => { const v = 12 + 74 * Math.abs(Math.sin(i * 0.31) * Math.cos(i * 0.113 + 0.6)) + 14 * Math.abs(Math.sin(i * 1.7)); return `<rect class="beat" ${at(i % 11)} x="${24 + i * 8}" y="${n1(82 - v / 2)}" width="4" height="${n1(v)}" rx="2" fill="${i < 19 ? c : "#4b4f5a"}"/>`; }).join(""),
  levels: (c) => [6, 5, 3, 1].map((n, r) => { const cw = (364 - (n - 1) * 6) / n; return range(n).map((i) => `<rect class="blink" ${at(r * 3 + i, 0.5)} x="${n1(24 + i * (cw + 6))}" y="${28 + r * 29}" width="${n1(r ? cw : cw * 0.8)}" height="21" fill="${c}" fill-opacity="${n1(0.75 - r * 0.17)}"/>`).join(""); }).join(""),
  router: (c) => ["text", "vision", "code", "calc"].map((t, i) => { const y = 32 + i * 34; return `<path class="flow" ${at(i, 0.4)} d="M128 83C200 83 190 ${y} 262 ${y}" fill="none" stroke="${i === 1 ? c : "#5d616c"}" stroke-width="1.6"/><rect x="262" y="${y - 12}" width="96" height="24" rx="5" fill="${i === 1 ? c : "#15171c"}" stroke="${i === 1 ? c : "#3a3d46"}"/>${mono(276, y + 4, 12, t, i === 1 ? "#140d02" : SOFT)}`; }).join("") + `<path class="flow" d="M24 83H92" stroke="${c}" stroke-width="1.6"/><circle cx="110" cy="83" r="18" fill="none" stroke="${c}" stroke-width="1.6"/><circle class="pulse" cx="110" cy="83" r="6" fill="${c}"/>`,
  blocks: () => {
    const T = { c: "#00f0f0", g: "#00e000", y: "#ffff00", r: "#f00000", p: "#a000c0", o: "#ffa500" }, S = 18;
    const cell = (x, y, k) => `<rect x="${26 + x * S}" y="${n1(2 + y * S)}" width="16" height="16" fill="${T[k]}"/>`;
    return ["c....g..cccc....rr..", "cc.oggg.yy.pp.gg.rry", "co.oog..yypp.gg.ccyy"].flatMap((row, y) => [...row].map((k, x) => (k === "." ? "" : cell(x, y + 5, k)))).join("") + `<g class="drop">${cell(15, 1, "p")}${cell(14, 2, "p")}${cell(15, 2, "p")}${cell(16, 2, "p")}</g>`;
  },
  radar: (c) => range(5).map((i) => `<circle cx="170" cy="92" r="${22 + i * 30}" fill="none" stroke="${c}" stroke-opacity="${n1(0.5 - i * 0.09)}"/>`).join("") + `<circle class="wave" cx="170" cy="92" r="140" fill="none" stroke="${c}" stroke-width="1.5"/><path class="flow" d="M170 92L206 78L222 48L268 38" fill="none" stroke="${INK}" stroke-width="2"/>` + [[268, 38, 1], [92, 52], [300, 112], [116, 136], [352, 62]].map(([x, y, on]) => `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" transform="rotate(45 ${x} ${y})" fill="${on ? c : BG}" stroke="${on ? c : "#8b5a4d"}"/>`).join("") + `<circle cx="170" cy="92" r="6" fill="${INK}"/>`,
  bars: () => [[0.9, 0.7], [0.45, 0.8], [0.7, 0.7], [0.25, 0.6]].map(([a, b], i) => `<rect x="24" y="${30 + i * 29}" width="364" height="14" fill="#1a1c22"/><rect class="grow" ${at(i, 0.3)} x="24" y="${30 + i * 29}" width="${364 * a}" height="14" fill="${a >= b ? "#3ddc84" : a < 0.4 ? "#e25563" : "#ffc107"}"/><path d="M${24 + 364 * b} ${25 + i * 29}v24" stroke="${INK}" stroke-width="2"/>`).join(""),
  match: (c) => [[0, 1, 0], [2, 0, 3], [3, 3, 2]].map((r, i) => `<path class="flow" ${at(i, 0.5)} d="M108 ${35 + r[0] * 31}L176 ${35 + r[1] * 31}M236 ${35 + r[1] * 31}L304 ${35 + r[2] * 31}" stroke="${i === 1 ? c : "#6a5c80"}" stroke-width="1.6"/>`).join("") + [28, 176, 304].map((x, k) => range(4).map((i) => { const on = i === [2, 0, 3][k]; return `<rect x="${x}" y="${25 + i * 31}" width="${k === 1 ? 60 : 80}" height="20" rx="3" fill="${on ? c : "#14151a"}" stroke="${on ? c : "#3a3d46"}"/><path d="M${x + 9} ${35 + i * 31}h${18 + ((i * 7 + k * 11) % 20)}" stroke="${on ? "#1a1026" : "#777b86"}" stroke-width="2"/>`; }).join("")).join(""),
  board: (c) => ["FLIGHT ORGANIZATION", "ADMIN      IN C", "BUILT BY HAND"].map((row, r) => [...row.padEnd(19)].map((k, i) => `<g class="flap" ${at((r * 5 + i) % 13, 0.45)}><rect x="${n1(24 + i * 19.2)}" y="${32 + r * 36}" width="17" height="28" rx="2" fill="#17181d"/><path d="M${n1(24 + i * 19.2)} ${46 + r * 36}h17" stroke="${BG}" stroke-width="1.5"/>${k === " " ? "" : mono(n1(32.5 + i * 19.2), 51 + r * 36, 15, k, c, 'text-anchor="middle" font-weight="500"')}</g>`).join("")).join(""),
};
const MOVES = {
  wave: ".beat{transform-box:fill-box;transform-origin:center;animation:a 1.6s ease-in-out infinite alternate}@keyframes a{from{transform:scaleY(.55)}to{transform:scaleY(1.08)}}",
  levels: ".blink{animation:a 5s ease-in-out infinite}@keyframes a{0%,40%,100%{opacity:1}20%{opacity:.3}}",
  blocks: ".drop{animation:a 5s steps(5) infinite}@keyframes a{from{transform:translateY(-54px)}60%,100%{transform:none}}",
  bars: ".grow{transform-origin:24px 0;animation:a 6s ease-out infinite}@keyframes a{0%{transform:scaleX(.05)}30%,100%{transform:none}}",
  board: ".flap{animation:a 7s steps(1) infinite}@keyframes a{0%,96%{opacity:1}97%{opacity:.25}98.5%{opacity:.7}}",
  flow: ".flow{stroke-dasharray:5 5;animation:a 1.4s linear infinite}@keyframes a{to{stroke-dashoffset:-20}}.pulse{animation:q 1.8s ease-in-out infinite alternate}@keyframes q{to{opacity:.35}}.wave{transform-box:fill-box;transform-origin:center;animation:o 3.5s ease-out infinite}@keyframes o{from{transform:scale(.1)}to{transform:none;opacity:0}}",
};
/** Your own drawing from art/<name>.svg, checked so that a bad file stops here with a reason instead of breaking the card. */
function ownArt(name) {
  const file = `art/${name}.svg`, stop = (why) => { throw new Error(`${file}: ${why}`); };
  if (!existsSync(file)) stop(`not found. Add that file, or use one of: ${Object.keys(arts).join(", ")}`);
  const [, attrs, body] = readFileSync(file, "utf8").match(/<svg\b([^>]*)>([\s\S]*)<\/svg>/) ?? stop("has no <svg> in it");
  const box = attrs.match(/viewBox="([^"]+)"/)?.[1] ?? stop('needs viewBox="0 0 412 160"');
  if (/<script|<foreignObject|\son\w+=/i.test(body)) stop("GitHub blocks scripts and foreignObject; use CSS animation");
  if (/(?:href\s*=\s*["']|url\(\s*["']?|@import\s*["']?)\s*(?:https?:)?\/\//i.test(body)) stop("GitHub blocks files loaded from other sites");
  const taken = body.match(/\bid="(k|art|tint|chrome)"/);
  if (taken) stop(`id ${taken[1]} is used by the card; rename it`);
  const keep = [...attrs.matchAll(/\s(?:fill|stroke|stroke-[a-z]+|font-[a-z]+)="[^"]*"/g)].map((x) => x[0]).join("");
  return `<svg width="412" height="160" viewBox="${box}"${keep}>${body}</svg>`;
}
function project(p) {
  const w = 412, h = 290, own = !Object.hasOwn(arts, p.art);
  card(p.file, w, h, `${p.name}: ${p.about.join(" ")} ${p.tech}.`,
    `<rect width="${w}" height="160" fill="url(#tint)"/><g clip-path="url(#art)">${own ? ownArt(p.art) : arts[p.art](p.color)}</g><path d="M0 160H${w}" stroke="${LINE}"/>`
    + big(24, 197, 28, p.name) + p.about.map((t, i) => mono(24, 220 + i * 18, 12.5, t)).join("")
    + mono(24, 270, 11.5, p.tech, p.color) + (gh.pushed[p.repo] ? mono(w - 24, 270, 11, nice(gh.pushed[p.repo]), DIM, right) : ""),
    { css: own ? "" : MOVES[p.art] ?? MOVES.flow, defs: `<clipPath id="art"><rect width="412" height="160"/></clipPath><linearGradient id="tint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.color}" stop-opacity=".1"/><stop offset="1" stop-color="${p.color}" stop-opacity=".01"/></linearGradient>` });
}

/* ---------- 8. buttons ---------- */
function button(file, label) {
  const w = Math.round(label.length * 8.4 + 58);
  card(file, w, 42, label, mono(20, 26, 14, label, INK, 'font-weight="500"') + `<path d="M${w - 26} 26l8-8m-6 0h6v6" fill="none" stroke="${SOFT}" stroke-width="1.6"/>`, { bg: "#101116", edge: "#4a4d57" });
}

mkdirSync("cards", { recursive: true });
for (const m of [false, true]) { hero(m); pulse(m); shell(m); marks(m); }
rating();
languages();
projects.forEach(project);
for (const [f, l] of [["btn-portfolio", "Portfolio"], ["btn-resume", "Resume"], ["btn-linkedin", "LinkedIn"], ["btn-leetcode", "LeetCode"], ["btn-email", "Email"]]) button(f, l);

/* ---------- 9. the parts of README.md that follow me.mjs and data.json ---------- */
function fill(text, name, body) {
  const [a, b] = [`<!-- ${name}:start -->`, `<!-- ${name}:end -->`], i = text.indexOf(a), j = text.indexOf(b);
  if (i < 0 || j < i) throw new Error(`README.md: the ${a} and ${b} lines are missing`);
  return `${text.slice(0, i + a.length)}\n${body}\n${text.slice(j)}`;
}
let readme = readFileSync("README.md", "utf8").replaceAll("\r\n", "\n");
readme = fill(readme, "marks", `<picture><source media="(max-width: 600px)" srcset="cards/marks-m.svg"><img src="cards/marks.svg" width="828" alt="${esc(MARKS)}"></picture>`);
readme = fill(readme, "projects", projects.map((p) => `<a href="https://github.com/${fullName(p.repo)}"><img src="cards/${p.file}.svg" width="412" alt="${esc(`${p.name}: ${p.about.join(" ")}`)}"></a>`).join("\n"));
writeFileSync("README.md", readme);
console.log("cards drawn");
