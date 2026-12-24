import fs from "node:fs";
import opentype from "opentype.js";
import { Resvg } from "@resvg/resvg-js";

const ROOT = process.argv[2] ?? "branding";
const SLAB = fs.readFileSync(`${ROOT}/source/slab.png`).toString("base64");
const fonts = {
  regular: opentype.loadSync(`${ROOT}/fonts/schibsted-regular.ttf`),
  medium: opentype.loadSync(`${ROOT}/fonts/schibsted-medium.ttf`),
  mono: opentype.loadSync(`${ROOT}/fonts/fragment-regular.ttf`),
};

const ZOOM = 1.16;
const C = { paper: "#FAFAF7", ink: "#0C0C0E", gray: "#96969B", sub: "#5F6064", line: "#DCDCD8" };

const tile = (x, y, size) => {
  const radius = size * 0.22;
  const id = `clip${x}${y}${size}`.replace(/\./g, "");
  return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${radius}"/></clipPath>
  <image href="data:image/png;base64,${SLAB}" x="${x - (size * ZOOM - size) / 2}" y="${y - (size * ZOOM - size) / 2}" width="${size * ZOOM}" height="${size * ZOOM}" clip-path="url(#${id})"/>`;
};

const text = (value, x, y, size, fill, font) =>
  `<path d="${font.getPath(value, x, y, size).toPathData(2)}" fill="${fill}"/>`;

const centered = (value, y, size, fill, font, width) =>
  text(value, (width - font.getAdvanceWidth(value, size)) / 2, y, size, fill, font);

const svg = (width, height, body, background) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${background ? `<rect width="${width}" height="${height}" fill="${background}"/>` : ""}${body}</svg>`;

const icon = (size) => svg(size, size, tile(0, 0, size));

const lockup = (color) => {
  const height = 120, size = 120, fontSize = 76, gap = 26;
  const width = size + gap + fonts.medium.getAdvanceWidth("hone", fontSize) + 6;
  return svg(width, height, tile(0, 0, size) + text("hone", size + gap, height / 2 + fontSize * 0.34, fontSize, color, fonts.medium));
};

const social = () => {
  const width = 1280, height = 640, size = 128;
  const body = [
    tile((width - size) / 2, 96, size),
    centered("Your agent gets", 318, 64, C.ink, fonts.medium, width),
    centered("sharper every night.", 390, 64, C.gray, fonts.medium, width),
    centered("Hone reads your agent's traces, finds where it fails,", 462, 22, C.sub, fonts.regular, width),
    centered("proves a fix on real cases and opens a pull request.", 494, 22, C.sub, fonts.regular, width),
    centered("Open source, on your own Vercel.", 566, 18, C.gray, fonts.mono, width),
  ].join("");
  return svg(width, height, body, C.paper);
};

const render = (markup, file) => fs.writeFileSync(file, new Resvg(markup, { font: { loadSystemFonts: false } }).render().asPng());

for (const size of [16, 32, 64, 128, 180]) render(icon(size), `${ROOT}/icons/${size}.png`);
render(lockup(C.ink), `${ROOT}/icons/lockup-light.png`);
render(lockup(C.paper), `${ROOT}/icons/lockup-dark.png`);
render(social(), `${ROOT}/icons/social.png`);
console.log("ok");
