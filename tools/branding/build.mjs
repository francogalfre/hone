import fs from "node:fs";
import opentype from "opentype.js";
import { Resvg } from "@resvg/resvg-js";

const ROOT = process.argv[2] ?? "branding";
const STONE_FILE = fs.readFileSync(`${ROOT}/source/stone.png`);
const STONE = STONE_FILE.toString("base64");
const STONE_RATIO = STONE_FILE.readUInt32BE(20) / STONE_FILE.readUInt32BE(16);
const fonts = {
  regular: opentype.loadSync(`${ROOT}/fonts/schibsted-regular.ttf`),
  medium: opentype.loadSync(`${ROOT}/fonts/schibsted-medium.ttf`),
  mono: opentype.loadSync(`${ROOT}/fonts/fragment-regular.ttf`),
};

const C = { paper: "#FAFAF7", ink: "#0C0C0E", gray: "#96969B", sub: "#5F6064" };

const stone = (x, y, width) =>
  `<image href="data:image/png;base64,${STONE}" x="${x}" y="${y}" width="${width}" height="${width * STONE_RATIO}"/>`;

const text = (value, x, y, size, fill, font) =>
  `<path d="${font.getPath(value, x, y, size).toPathData(2)}" fill="${fill}"/>`;

const centered = (value, y, size, fill, font, width) =>
  text(value, (width - font.getAdvanceWidth(value, size)) / 2, y, size, fill, font);

const svg = (width, height, body, background) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${background ? `<rect width="${width}" height="${height}" fill="${background}"/>` : ""}${body}</svg>`;

const icon = (size) => {
  const width = size * 0.96;
  return svg(size, size, stone((size - width) / 2, (size - width * STONE_RATIO) / 2, width));
};

const logo = (width) => svg(width, Math.round(width * STONE_RATIO), stone(0, 0, width));

const lockup = (color) => {
  const height = 120, width = height / STONE_RATIO, fontSize = 80, gap = 24;
  const total = width + gap + fonts.medium.getAdvanceWidth("hone", fontSize) + 6;
  return svg(total, height, stone(0, 0, width) + text("hone", width + gap, height / 2 + fontSize * 0.34, fontSize, color, fonts.medium));
};

const social = () => {
  const width = 1280, height = 640, stoneWidth = 190;
  const body = [
    stone((width - stoneWidth) / 2, 50, stoneWidth),
    centered("Your agent gets", 338, 64, C.ink, fonts.medium, width),
    centered("sharper every night.", 408, 64, C.gray, fonts.medium, width),
    centered("Hone reads your agent's traces, finds where it fails,", 478, 22, C.sub, fonts.regular, width),
    centered("proves a fix on real cases and opens a pull request.", 510, 22, C.sub, fonts.regular, width),
    centered("Open source, on your own Vercel.", 578, 18, C.gray, fonts.mono, width),
  ].join("");
  return svg(width, height, body, C.paper);
};

const render = (markup, file) => fs.writeFileSync(file, new Resvg(markup, { font: { loadSystemFonts: false } }).render().asPng());

for (const size of [16, 32, 48, 64, 180, 512]) render(icon(size), `${ROOT}/icons/${size}.png`);
render(logo(480), `${ROOT}/icons/logo.png`);
render(logo(960), `${ROOT}/icons/logo-large.png`);
render(lockup(C.ink), `${ROOT}/icons/lockup-light.png`);
render(lockup(C.paper), `${ROOT}/icons/lockup-dark.png`);
render(social(), `${ROOT}/icons/social.png`);
console.log("ok");
