import fs from "node:fs";
import opentype from "opentype.js";
import { Resvg } from "@resvg/resvg-js";

const OUT = process.argv[2];
const FONTS = "node_modules/geist/dist/fonts/geist-sans";
const FONT = `${FONTS}/Geist-Medium.ttf`;
const font = opentype.loadSync(FONT);

const C = {
  ink: "#0B0B0F", stone: "#24242B", stoneLight: "#3A3A44", edge: "#4A4A55",
  ember: "#F2752B", glow: "#FFB15C", deep: "#C2410C", paper: "#F4F1EA", muted: "#8A8A93",
};

const slabPath = (x, y, w, h, seed = 11, rough = 0.018) => {
  let state = seed;
  const random = () => ((state = (state * 16807) % 2147483647) / 2147483647);
  const r = h * 0.26;
  const points = [];
  const corner = (cx, cy, start) => {
    for (let i = 0; i <= 4; i++) {
      const a = start + (i / 4) * (Math.PI / 2);
      points.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  };
  const edge = (x1, y1, x2, y2, n) => {
    for (let i = 1; i < n; i++) points.push([x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n]);
  };
  corner(x + w - r, y + r, -Math.PI / 2);
  edge(x + w, y + r, x + w, y + h - r, 3);
  corner(x + w - r, y + h - r, 0);
  edge(x + w - r, y + h, x + r, y + h, 7);
  corner(x + r, y + h - r, Math.PI / 2);
  edge(x, y + h - r, x, y + r, 3);
  corner(x + r, y + r, Math.PI);
  edge(x + r, y, x + w - r, y, 7);
  const jittered = points.map(([px, py]) => [px + (random() - 0.5) * h * rough * 2, py + (random() - 0.5) * h * rough * 2]);
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${mid(jittered.at(-1), jittered[0]).map((v) => v.toFixed(1)).join(" ")}`;
  for (let i = 0; i < jittered.length; i++) {
    const p = jittered[i], m = mid(p, jittered[(i + 1) % jittered.length]);
    d += ` Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
  }
  return d + " Z";
};

const dagaz = (cx, cy, w, h) => {
  const x1 = cx - w / 2, x2 = cx + w / 2, y1 = cy - h / 2, y2 = cy + h / 2;
  return `M${x1} ${y1} L${x2} ${y2} L${x2} ${y1} L${x1} ${y2} Z`;
};

function markFlat(size = 512) {
  const w = size * 0.88, h = size * 0.56, x = (size - w) / 2, y = (size - h) / 2;
  const sw = size * 0.045;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  <path d="${slabPath(x, y, w, h, 11, 0.008)}" fill="${C.stone}" stroke="${C.edge}" stroke-width="${size * 0.012}"/>
  <path d="${dagaz(size / 2, size / 2, w * 0.52, h * 0.56)}" fill="none" stroke="${C.ember}" stroke-width="${sw}" stroke-linejoin="round"/>
</svg>`;
}

function glyph(size = 64) {
  const sw = size * 0.15;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  <path d="${dagaz(size / 2, size / 2, size * 0.84, size * 0.7)}" fill="none" stroke="${C.ember}" stroke-width="${sw}" stroke-linejoin="round"/>
</svg>`;
}

function stone(size = 1024, inner = "") {
  const w = size * 0.86, h = size * 0.55, x = (size - w) / 2, y = (size - h) / 2;
  const gw = w * 0.5, gh = h * 0.56;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  <defs>
    <radialGradient id="face" cx="40%" cy="30%" r="80%">
      <stop offset="0" stop-color="${C.stoneLight}"/><stop offset="1" stop-color="#16161B"/>
    </radialGradient>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="7"/>
      <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.16 0"/>
      <feComposite in2="SourceGraphic" operator="in"/>
    </filter>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="${size * 0.02}" result="b1"/>
      <feGaussianBlur stdDeviation="${size * 0.006}" in="SourceGraphic" result="b2"/>
      <feMerge><feMergeNode in="b1"/><feMergeNode in="b2"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  ${inner}
  <path d="${slabPath(x, y, w, h)}" fill="url(#face)" stroke="${C.edge}" stroke-width="${size * 0.006}"/>
  <path d="${slabPath(x, y, w, h)}" fill="#ffffff" filter="url(#grain)"/>
  <path d="${slabPath(x, y, w, h)}" fill="none" stroke="#ffffff" stroke-opacity="0.08" stroke-width="${size * 0.012}" transform="translate(0 ${size * 0.006})"/>
  <path d="${dagaz(size / 2, size / 2, gw, gh)}" fill="none" stroke="${C.deep}" stroke-width="${size * 0.05}" stroke-linejoin="round" filter="url(#glow)"/>
  <path d="${dagaz(size / 2, size / 2, gw, gh)}" fill="none" stroke="${C.ember}" stroke-width="${size * 0.03}" stroke-linejoin="round"/>
  <path d="${dagaz(size / 2, size / 2, gw, gh)}" fill="none" stroke="${C.glow}" stroke-width="${size * 0.01}" stroke-linejoin="round"/>
</svg>`;
}

function textPath(text, x, y, size, fill, f = font) {
  return `<path d="${f.getPath(text, x, y, size).toPathData(2)}" fill="${fill}"/>`;
}
function textWidth(text, size, f = font) { return f.getAdvanceWidth(text, size); }

function lockup(theme = "dark") {
  const H = 160, mark = 160, fs_ = 96;
  const tw = textWidth("hone", fs_);
  const W = mark + 28 + tw + 8;
  const color = theme === "dark" ? C.paper : C.ink;
  const m = markFlat(512).replace(/<svg[^>]*>/, "").replace("</svg>", "");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <g transform="scale(${mark / 512})">${m}</g>
  ${textPath("hone", mark + 28, H / 2 + fs_ * 0.36, fs_, color)}
</svg>`;
}

function social() {
  const W = 1280, H = 640;
  const bold = opentype.loadSync(`${FONTS}/Geist-SemiBold.ttf`);
  const st = stone(560).replace(/<svg[^>]*>/, "").replace("</svg>", "");
  const title = "Your agent gets sharper every night.";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="${C.ink}"/>
  <g transform="translate(700 40)">${st}</g>
  ${textPath("hone", 80, 150, 64, C.paper, bold)}
  ${textPath("Your agent gets", 80, 300, 62, C.paper, bold)}
  ${textPath("sharper every night.", 80, 372, 62, C.ember, bold)}
  ${textPath("Hone reads your agent's traces, finds where it fails,", 80, 452, 23, C.muted)}
  ${textPath("proves a fix on real cases and opens a pull request.", 80, 486, 23, C.muted)}
  ${textPath("Open source, on your own Vercel.", 80, 520, 23, C.muted)}
</svg>`;
}

const files = {
  "mark.svg": markFlat(512),
  "glyph.svg": glyph(64),
  "stone.svg": stone(1024),
  "lockup-dark.svg": lockup("dark"),
  "lockup-light.svg": lockup("light"),
  "social.svg": social(),
};
fs.mkdirSync(`${OUT}/icons`, { recursive: true });
for (const [name, svg] of Object.entries(files)) fs.writeFileSync(`${OUT}/${name}`, svg + "\n");

const png = (svg, width, file, bg) => {
  const r = new Resvg(svg, { fitTo: { mode: "width", value: width }, background: bg, font: { loadSystemFonts: false } });
  fs.writeFileSync(file, r.render().asPng());
};
png(glyph(64), 16, `${OUT}/icons/16.png`);
png(glyph(64), 32, `${OUT}/icons/32.png`);
png(markFlat(512), 180, `${OUT}/icons/180.png`, C.ink);
png(markFlat(512), 512, `${OUT}/icons/512.png`);
png(stone(1024), 1024, `${OUT}/icons/stone.png`);
png(lockup("dark"), 960, `${OUT}/icons/lockup-dark.png`);
png(social(), 1280, `${OUT}/icons/social.png`);
console.log("ok");
