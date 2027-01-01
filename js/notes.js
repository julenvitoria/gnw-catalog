// The notes of a project's latest version, in a window over the page.
//
// They are written by each project's author, so they are text that is not to
// be trusted: nothing of theirs is ever used as HTML. The little Markdown that
// release notes use is read here and built element by element, with their words
// going in as text only: headings, lists, bold, italics, code, tables, quotes
// and https links. Images, HTML and any other kind of link are left out.
import { lang, t } from "./i18n.js";

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

// ------------------------------------------------------------ Markdown
// A link, only if it is a plain https one.
function safeUrl(s) {
  try {
    const u = new URL(s);
    return u.protocol === "https:" && !u.username && !u.password ? u.href : null;
  } catch { return null; }                       // relative or broken
}
export function outLink(url, cls, text) {
  const a = el("a", cls, text);
  a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
  return a;
}

const TAG = /^<\/?(?:a|b|br|code|details|div|em|font|h[1-6]|hr|i|iframe|img|kbd|li|object|ol|p|picture|pre|s|script|source|span|strong|style|sub|summary|sup|svg|table|tbody|td|th|thead|tr|u|ul|video)\b[^<>]{0,2000}>/i;
const WORD = /[\p{L}\p{N}]/u;

// The pieces inside a line: `code`, **bold**, *italics*, ~~struck~~, [links](https://…).
function inline(s, out, depth = 0, inLink = false) {
  let text = "";
  const flush = () => { if (text) { out.append(text); text = ""; } };
  for (let i = 0; i < s.length;) {
    const c = s[i];
    if (c === "\\" && /[\\`*_{}[\]()#+\-.!~|<>]/.test(s[i + 1] || "")) { text += s[i + 1]; i += 2; continue; }
    if (c === "`") {
      const ticks = /^`+/.exec(s.slice(i, i + 9))[0];
      const end = s.indexOf(ticks, i + ticks.length);
      if (end > 0) {
        flush(); out.append(el("code", "", s.slice(i + ticks.length, end).trim()));
        i = end + ticks.length; continue;
      }
      text += ticks; i += ticks.length; continue;
    }
    if (c === "<") {
      const m = TAG.exec(s.slice(i, i + 2020));
      if (m) { i += m[0].length; continue; }                      // HTML: only the words around it
    }
    if (c === "!" && s[i + 1] === "[") {
      const m = /^!\[([^\]]{0,300})\]\([^()]{0,2000}\)/.exec(s.slice(i, i + 2400));
      if (m) { text += m[1]; i += m[0].length; continue; }        // an image: only its description
    }
    if (c === "[" && !inLink) {
      const m = /^\[((?:[^[\]]|!\[[^\]]{0,300}\]\([^()]{0,2000}\)){1,1000})\]\(\s*<?([^\s()<>]{1,2000})>?(?:\s+"[^"]{0,300}")?\s*\)/.exec(s.slice(i, i + 4000));
      if (m) {
        flush();
        const url = safeUrl(m[2]);
        const to = url ? outLink(url) : document.createDocumentFragment();
        if (url) to.title = url;
        inline(m[1], to, depth, true);
        out.append(to); i += m[0].length; continue;
      }
    }
    if ((c === "h" || c === "<") && !inLink) {
      const m = /^<?(https:\/\/[^\s<>"'`|]{1,2000})>?/.exec(s.slice(i, i + 2010));
      if (m && !WORD.test(s[i - 1] || "")) {
        let raw = m[1];
        if (c === "h") raw = raw.replace(/[.,;:!?*_~)\]]{1,20}$/, "");
        const url = safeUrl(raw);
        if (url) { flush(); out.append(outLink(url, "", raw)); i += c === "<" ? m[0].length : raw.length; continue; }
      }
    }
    if ((c === "*" || c === "_" || (c === "~" && s[i + 1] === "~")) && depth < 5) {
      const mark = s[i + 1] === c ? c + c : c;
      const open = s[i + mark.length];
      // _ inside a word (file_name) is just a letter
      // (***one* two** is a bold with italics inside)
      const nested = open === c && mark.length === 2 && s[i + 3] !== c && /\S/.test(s[i + 3] || " ");
      if (open && (open !== c || nested) && !/\s/.test(open) && !(c === "_" && WORD.test(s[i - 1] || ""))) {
        const far = i + 600;                                     // (a limit, for texts made to be slow)
        let end = s.indexOf(mark, i + mark.length + 1);
        while (end > 0 && end < far && (/\s/.test(s[end - 1]) || (mark.length === 1 && (s[end + 1] === c || s[end - 1] === c))
               || (c === "_" && WORD.test(s[end + mark.length] || "")))) end = s.indexOf(mark, end + mark.length);
        if (end > 0 && nested && s[end + 2] === c) end++;
        if (end > 0 && end < far) {
          flush();
          const e = el(c === "~" ? "s" : mark.length === 2 ? "strong" : "em");
          inline(s.slice(i + mark.length, end), e, depth + 1, inLink);
          out.append(e); i = end + mark.length; continue;
        }
      }
      text += mark; i += mark.length; continue;
    }
    text += c; i++;
  }
  flush();
}

const FENCE = /^ {0,3}(```+|~~~+)/;
const HEAD = /^ {0,3}(#{1,6})\s+(.*)$/;
const RULE = /^ {0,3}([-*_])(?:\s*\1){2,}\s*$/;
const ITEM = /^(\s*)(?:([-*+])|(\d{1,9})[.)])\s+(.*)$/;
const TSEP = /^[\s|:-]*-[\s|:-]*$/;
const cells = (l) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split(/(?<!\\)\|/).map((x) => x.trim());

export function renderNotes(md) {
  const out = document.createDocumentFragment();
  const lines = md
    .replace(/[\u202a-\u202e\u2066-\u2069\u200b\ufeff]/g, "")       // text direction tricks and invisible characters
    .split("<!--").map((x, i) => (i ? x.slice(x.includes("-->") ? x.indexOf("-->") + 3 : x.length) : x)).join("")
    .split("\n").map((l) => l.replace(/\t/g, "    ").trimEnd());
  let para = null, lists = [];                     // open paragraph lines; open lists, [{ el, indent }]
  const endPara = () => {
    if (!para) return;
    const p = el("p");
    // authors wrap long lines by hand: join those, keep the short ones apart
    para.forEach((l, i) => { if (i) p.append(para[i - 1].length > 55 ? " " : el("br")); inline(l, p); });
    if (p.textContent.trim()) out.append(p);
    para = null;
  };
  const end = () => { endPara(); lists = []; };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    let m = FENCE.exec(l);
    if (m) {
      endPara();
      const body = [];
      for (i++; i < lines.length && !lines[i].trim().startsWith(m[1]); i++) body.push(lines[i]);
      const pre = el("pre"); pre.append(el("code", "", body.join("\n")));
      out.append(pre); lists = []; continue;
    }
    if (!l.trim()) { endPara(); continue; }
    if ((m = HEAD.exec(l))) {
      end();
      const h = el(m[1].length <= 2 ? "h3" : "h4"); inline(m[2].replace(/\s+#+$/, ""), h);
      out.append(h); continue;
    }
    if (RULE.test(l)) { end(); out.append(el("hr")); continue; }
    if ((m = ITEM.exec(l))) {
      endPara();
      const indent = m[1].length;
      while (lists.length && indent < lists[lists.length - 1].indent) lists.pop();
      const tag = m[2] ? "UL" : "OL";
      if (lists.length && indent < lists[lists.length - 1].indent + 2 && lists[lists.length - 1].el.tagName !== tag) lists.pop();
      let top = lists[lists.length - 1];
      if (!top || (indent >= top.indent + 2 && lists.length < 5)) {
        const list = el(tag);
        if (m[3] && m[3] !== "1") list.start = Number(m[3]);
        (top ? top.el.lastElementChild : out).append(list);
        lists.push(top = { el: list, indent });
      }
      const li = el("li");
      let body = m[4].replace(/^\[([ xX])\]\s+/, (_, x) => (x === " " ? "☐ " : "☑ "));
      while (i + 1 < lines.length && /^\s+\S/.test(lines[i + 1]) && !ITEM.test(lines[i + 1]) && !FENCE.test(lines[i + 1])) body += " " + lines[++i].trim();
      inline(body, li); top.el.append(li); continue;
    }
    if (l.includes("|") && TSEP.test(lines[i + 1] || "") && (lines[i + 1] || "").includes("|")) {
      end();
      const table = el("table"), head = cells(l), tr = el("tr");
      for (const x of head) { const th = el("th"); inline(x, th); tr.append(th); }
      table.append(tr);
      for (i += 2; i < lines.length && lines[i].includes("|"); i++) {
        const row = el("tr");
        for (const x of cells(lines[i]).slice(0, head.length)) { const td = el("td"); inline(x, td); row.append(td); }
        table.append(row);
      }
      i--;
      const box = el("div", "notes__table"); box.append(table); out.append(box); continue;
    }
    if (/^ {0,3}>/.test(l)) {
      end();
      const q = el("blockquote");
      inline(l.replace(/^ {0,3}>\s?/, ""), q);
      while (i + 1 < lines.length && /^ {0,3}>/.test(lines[i + 1])) { q.append(el("br")); inline(lines[++i].replace(/^ {0,3}>\s?/, ""), q); }
      out.append(q); continue;
    }
    lists = [];
    (para ||= []).push(l.trim());
  }
  endPara();
  return out;
}

// Notes written in English and in Spanish, one after the other, each under a
// line that names its language ("## English", "**Español**"…): { en, es }, each
// with whatever comes before the first. null = in one language, or unmarked.
export function byLanguage(md) {
  const names = { english: "en", "inglés": "en", ingles: "en", "español": "es", espanol: "es", castellano: "es", spanish: "es" };
  const short = { en: "en", es: "es" };             // ("## EN": only as a heading or in bold)
  const parts = { en: [], es: [] }, intro = [];
  let now = null, fence = false;
  for (const l of md.split("\n")) {
    if (FENCE.test(l)) fence = !fence;
    const word = !fence && l.length < 60 && l.normalize("NFC").replace(/[^\p{L}\s]/gu, "").trim().toLowerCase();
    const code = word && (names[word] || (/^\s*(#|\*\*)/.test(l) && short[word]));
    if (code) { now = code; continue; }
    (now ? parts[now] : intro).push(l);
  }
  const [en, es] = ["en", "es"].map((c) => parts[c].join("\n").trim());
  const first = intro.join("\n").trim();
  return en && es ? { en: `${first}\n\n${en}`, es: `${first}\n\n${es}` } : null;
}

// ------------------------------------------------------------ the window
let file = null;                                   // notes.json, asked for the first time some notes are opened
function loadNotes() {
  file ||= fetch("notes.json", { cache: "no-cache" })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .catch((e) => { file = null; throw e; });      // (so that the next click tries again)
  return file;
}

let box = null;
function dialog() {
  if (box) return box;
  box = el("dialog", "notes");
  box.setAttribute("aria-labelledby", "notes-title");
  box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
  document.body.append(box);
  return box;
}

// item: the project; rel: its latest version in versions.json; date: already written out
export async function openNotes(item, rel, date) {
  const d = dialog();
  const head = el("div", "notes__head"), names = el("div"), body = el("div", "notes__body"), foot = el("div", "notes__foot");
  const title = el("h2", "", item.name); title.id = "notes-title";
  const ver = el("p", "", `${rel.version} · ${date}`);
  const close = el("button", "notes__x", "✕");
  close.type = "button"; close.title = t("close"); close.setAttribute("aria-label", t("close"));
  close.addEventListener("click", () => d.close());
  names.append(title, ver); head.append(names, close);
  foot.append(outLink(`https://github.com/${item.repo}/releases`, "", t("notes_older")));
  body.append(el("p", "muted", t("notes_loading"))); body.tabIndex = 0;
  d.replaceChildren(head, body, foot);
  if (!d.open) d.showModal();

  let n = null;
  try { n = (await loadNotes())[item.repo]; } catch { /* said below */ }
  if (!body.isConnected) return;                   // other notes were opened meanwhile
  if (!n || typeof n.body !== "string") { body.replaceChildren(el("p", "", t("notes_error"))); return; }
  const both = byLanguage(n.body);
  const show = (code) => {
    const text = renderNotes(both ? both[code] : n.body);
    if (n.cut) text.append(el("p", "muted", t("notes_cut")));
    body.replaceChildren(text); body.scrollTop = 0;
    body.lang = both ? code : "";
    for (const b of head.querySelectorAll("[data-lang]")) b.setAttribute("aria-pressed", String(b.dataset.lang === code));
  };
  if (both) {
    const pick = el("div", "notes__langs");
    for (const [code, label] of [["es", "Español"], ["en", "English"]]) {
      const b = el("button", "", label); b.type = "button"; b.dataset.lang = code;
      b.addEventListener("click", () => show(code)); pick.append(b);
    }
    names.append(pick);
  }
  show(lang() === "es" ? "es" : "en");
}
