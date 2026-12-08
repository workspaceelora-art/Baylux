// Generates the placeholder catalogue artwork (monochrome watch renders) into public/images/watches.
// Replace them with real photography from the admin dashboard whenever you like.
// Usage: node scripts/generate-watch-images.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "images", "watches");
mkdirSync(OUT, { recursive: true });

let uid = 0;
const id = (p) => `${p}${++uid}`;

const metal = {
  steel: ["#FBFBFB", "#B9B9B9", "#EDEDED", "#7C7C7C", "#D9D9D9"],
  black: ["#5A5A5A", "#151515", "#3A3A3A", "#050505", "#2A2A2A"],
  grey: ["#E6E6E6", "#8E8E8E", "#C8C8C8", "#5E5E5E", "#B0B0B0"],
};

function metalGrad(gid, tone, angle = 35) {
  const c = metal[tone];
  return `<linearGradient id="${gid}" gradientTransform="rotate(${angle} .5 .5)">
    <stop offset="0" stop-color="${c[0]}"/><stop offset=".28" stop-color="${c[1]}"/>
    <stop offset=".52" stop-color="${c[2]}"/><stop offset=".78" stop-color="${c[3]}"/>
    <stop offset="1" stop-color="${c[4]}"/></linearGradient>`;
}

function dialGrad(gid, dial) {
  const map = {
    black: ["#2B2B2B", "#0A0A0A"],
    white: ["#FFFFFF", "#ECECEC"],
    silver: ["#F3F3F3", "#C9C9C9"],
    grey: ["#7A7A7A", "#3C3C3C"],
    pearl: ["#FFFFFF", "#E4E4E4"],
  };
  const [a, b] = map[dial];
  return `<radialGradient id="${gid}" cx=".42" cy=".38" r=".75"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
}

const ROMAN = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];

function polar(cx, cy, r, deg) {
  const a = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

function strap(o, cx, cy, w, top, bottom) {
  const { strap: type, strapTone = "black" } = o;
  const defs = [];
  let body = "";
  const x = cx - w / 2;
  if (type === "leather" || type === "rubber") {
    const g = id("st");
    const base = type === "rubber" ? ["#1C1C1C", "#0B0B0B"] : strapTone === "grey" ? ["#8A8A8A", "#5B5B5B"] : strapTone === "white" ? ["#F4F4F4", "#DADADA"] : ["#2A2A2A", "#0E0E0E"];
    defs.push(`<linearGradient id="${g}"><stop offset="0" stop-color="${base[1]}"/><stop offset=".5" stop-color="${base[0]}"/><stop offset="1" stop-color="${base[1]}"/></linearGradient>`);
    const stitch = strapTone === "white" ? "#BDBDBD" : "#6E6E6E";
    body += `<path d="M${x} ${top[1]} L${x + w * 0.04} ${top[0]} Q${cx} ${top[0] - 18} ${x + w * 0.96} ${top[0]} L${x + w} ${top[1]} Z" fill="url(#${g})"/>`;
    body += `<path d="M${x} ${bottom[0]} L${x + w} ${bottom[0]} L${x + w * 0.96} ${bottom[1]} Q${cx} ${bottom[1] + 18} ${x + w * 0.04} ${bottom[1]} Z" fill="url(#${g})"/>`;
    if (type === "leather") {
      body += `<path d="M${x + 12} ${top[1]} L${x + 14 + w * 0.03} ${top[0] + 14} M${x + w - 12} ${top[1]} L${x + w - 14 - w * 0.03} ${top[0] + 14}" stroke="${stitch}" stroke-width="2" stroke-dasharray="7 6"/>`;
      body += `<path d="M${x + 12} ${bottom[0]} L${x + 14 + w * 0.03} ${bottom[1] - 14} M${x + w - 12} ${bottom[0]} L${x + w - 14 - w * 0.03} ${bottom[1] - 14}" stroke="${stitch}" stroke-width="2" stroke-dasharray="7 6"/>`;
    } else {
      for (let yy = top[0] + 40; yy < top[1] - 20; yy += 46) body += `<rect x="${cx - w * 0.28}" y="${yy}" width="${w * 0.56}" height="14" rx="7" fill="#000" opacity=".55"/>`;
      for (let yy = bottom[0] + 30; yy < bottom[1] - 30; yy += 46) body += `<rect x="${cx - w * 0.28}" y="${yy}" width="${w * 0.56}" height="14" rx="7" fill="#000" opacity=".55"/>`;
    }
  } else if (type === "bracelet") {
    const g = id("br");
    defs.push(metalGrad(g, o.metal, 0));
    const linkH = 52;
    const draw = (y0, y1) => {
      let s = "";
      for (let y = y0; y < y1; y += linkH) {
        const h = Math.min(linkH - 4, y1 - y);
        s += `<rect x="${x}" y="${y}" width="${w * 0.3}" height="${h}" rx="6" fill="url(#${g})"/>`;
        s += `<rect x="${x + w * 0.32}" y="${y}" width="${w * 0.36}" height="${h}" rx="6" fill="url(#${g})" opacity=".92"/>`;
        s += `<rect x="${x + w * 0.7}" y="${y}" width="${w * 0.3}" height="${h}" rx="6" fill="url(#${g})"/>`;
      }
      return s;
    };
    body += draw(top[0], top[1]) + draw(bottom[0], bottom[1]);
  } else if (type === "mesh") {
    const g = id("me");
    const p = id("mp");
    defs.push(metalGrad(g, o.metal, 0));
    defs.push(`<pattern id="${p}" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 8 L8 0" stroke="#000" stroke-opacity=".18" stroke-width="1.4"/><path d="M0 0 L8 8" stroke="#fff" stroke-opacity=".18" stroke-width="1"/></pattern>`);
    for (const [a, b] of [top, bottom]) {
      body += `<rect x="${x}" y="${a}" width="${w}" height="${b - a}" fill="url(#${g})"/><rect x="${x}" y="${a}" width="${w}" height="${b - a}" fill="url(#${p})"/>`;
    }
  }
  return { defs: defs.join(""), body };
}

function watch(o, cx, cy, scale = 1) {
  const R = (o.size ?? 230) * scale;
  const defs = [];
  let g = "";
  const caseG = id("case");
  const bezG = id("bez");
  const dialG = id("dial");
  const shadow = id("sh");
  defs.push(metalGrad(caseG, o.metal), metalGrad(bezG, o.metal, 210), dialGrad(dialG, o.dial));
  defs.push(`<filter id="${shadow}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${28 * scale}"/></filter>`);

  const strapW = R * (o.rect ? 0.92 : 0.86);
  const top = [cy - R * 3.2, cy - R * 0.82];
  const bottom = [cy + R * 0.82, cy + R * 3.2];
  const s = strap(o, cx, cy, strapW, top, bottom);
  defs.push(s.defs);

  // soft drop shadow
  g += `<ellipse cx="${cx + R * 0.12}" cy="${cy + R * 0.2}" rx="${R * 1.05}" ry="${R * 1.1}" fill="#000" opacity="${o.darkBg ? 0.55 : 0.22}" filter="url(#${shadow})"/>`;
  g += s.body;

  // lugs
  const lw = R * 0.2;
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const lx = cx + sx * strapW / 2 - (sx > 0 ? lw : 0);
    const ly = sy < 0 ? cy - R * 1.08 : cy + R * 0.72;
    g += `<rect x="${lx}" y="${ly}" width="${lw}" height="${R * 0.36}" rx="${lw * 0.35}" fill="url(#${caseG})"/>`;
  }

  // crown
  g += `<rect x="${cx + R * (o.rect ? 0.78 : 0.98)}" y="${cy - R * 0.1}" width="${R * 0.14}" height="${R * 0.2}" rx="${R * 0.04}" fill="url(#${bezG})"/>`;

  if (o.rect) {
    const w = R * 1.6, h = R * 2.0;
    g += `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${R * 0.22}" fill="url(#${caseG})"/>`;
    g += `<rect x="${cx - w / 2 + R * 0.12}" y="${cy - h / 2 + R * 0.12}" width="${w - R * 0.24}" height="${h - R * 0.24}" rx="${R * 0.14}" fill="url(#${dialG})"/>`;
    const ink = ["black", "grey"].includes(o.dial) ? "#F2F2F2" : "#111";
    // roman markers along a rounded rectangle
    const rx = w / 2 - R * 0.3, ry = h / 2 - R * 0.3;
    ROMAN.forEach((n, i) => {
      const a = ((i * 30 - 90) * Math.PI) / 180;
      const k = 1 / Math.max(Math.abs(Math.cos(a)) / rx, Math.abs(Math.sin(a)) / ry);
      const px = cx + Math.cos(a) * k, py = cy + Math.sin(a) * k;
      g += `<text x="${px}" y="${py + R * 0.06}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${R * 0.17}" fill="${ink}" letter-spacing="1">${n}</text>`;
    });
    g += `<text x="${cx}" y="${cy - R * 0.38}" text-anchor="middle" font-family="Georgia, serif" font-size="${R * 0.1}" letter-spacing="${R * 0.03}" fill="${ink}">BAYLUX</text>`;
    g += hands(o, cx, cy, R * 0.62, ink);
    g += `<rect x="${cx - w / 2 + R * 0.12}" y="${cy - h / 2 + R * 0.12}" width="${w - R * 0.24}" height="${(h - R * 0.24) * 0.45}" rx="${R * 0.14}" fill="#fff" opacity=".07"/>`;
    return { defs: defs.join(""), body: g };
  }

  // case + bezel
  g += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#${caseG})"/>`;
  g += `<circle cx="${cx}" cy="${cy}" r="${R * 0.93}" fill="url(#${bezG})"/>`;
  if (o.diver) {
    g += `<circle cx="${cx}" cy="${cy}" r="${R * 0.92}" fill="#0D0D0D"/>`;
    for (let i = 0; i < 60; i += 5) {
      const [x1, y1] = polar(cx, cy, R * 0.86, i * 6);
      if (i % 15 === 0 && i !== 0) {
        g += `<text x="${x1}" y="${y1 + R * 0.035}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="600" font-size="${R * 0.09}" fill="#EDEDED">${i}</text>`;
      } else if (i === 0) {
        g += `<path d="M${cx} ${cy - R * 0.9} l${R * 0.05} ${R * 0.08} h-${R * 0.1} z" fill="#EDEDED"/>`;
      } else {
        g += `<circle cx="${x1}" cy="${y1}" r="${R * 0.018}" fill="#EDEDED"/>`;
      }
    }
  }
  if (o.diamonds) {
    for (let i = 0; i < 48; i++) {
      const [x1, y1] = polar(cx, cy, R * 0.875, i * 7.5);
      g += `<circle cx="${x1}" cy="${y1}" r="${R * 0.042}" fill="#FFFFFF" stroke="#BDBDBD" stroke-width="1"/>`;
    }
  }
  const dialR = R * (o.diver || o.diamonds ? 0.78 : 0.86);
  g += `<circle cx="${cx}" cy="${cy}" r="${dialR}" fill="url(#${dialG})"/>`;
  const ink = ["black", "grey"].includes(o.dial) ? "#F2F2F2" : "#111111";
  const sub = ["black", "grey"].includes(o.dial) ? "#9A9A9A" : "#7A7A7A";

  // minute track
  if (o.track) {
    for (let i = 0; i < 60; i++) {
      if (i % 5 === 0) continue;
      const [x1, y1] = polar(cx, cy, dialR * 0.95, i * 6);
      const [x2, y2] = polar(cx, cy, dialR * 0.9, i * 6);
      g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${sub}" stroke-width="${R * 0.008}"/>`;
    }
  }

  // indices
  for (let i = 0; i < 12; i++) {
    const deg = i * 30;
    if (o.date && i === 3) continue;
    if (o.indices === "roman") {
      const [x, y] = polar(cx, cy, dialR * 0.76, deg);
      g += `<text x="${x}" y="${y + R * 0.055}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${R * 0.15}" fill="${ink}">${ROMAN[i]}</text>`;
    } else if (o.indices === "dots") {
      const [x, y] = polar(cx, cy, dialR * 0.84, deg);
      g += `<circle cx="${x}" cy="${y}" r="${R * (i % 3 === 0 ? 0.045 : 0.03)}" fill="${o.dial === "black" ? "#FFFFFF" : "#FFFFFF"}" stroke="${ink}" stroke-opacity=".35" stroke-width="1.5"/>`;
    } else if (o.indices === "minimal") {
      if (i % 3 !== 0) continue;
      const [x1, y1] = polar(cx, cy, dialR * 0.9, deg);
      const [x2, y2] = polar(cx, cy, dialR * 0.74, deg);
      g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${ink}" stroke-width="${R * 0.018}" stroke-linecap="round"/>`;
    } else if (o.indices === "sport") {
      const [x1, y1] = polar(cx, cy, dialR * 0.9, deg);
      if (i % 3 === 0) {
        const [x2, y2] = polar(cx, cy, dialR * 0.7, deg);
        g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#FFFFFF" stroke-width="${R * 0.06}" stroke-linecap="square"/>`;
      } else {
        const [x2, y2] = polar(cx, cy, dialR * 0.82, deg);
        g += `<circle cx="${(x1 + x2) / 2}" cy="${(y1 + y2) / 2}" r="${R * 0.04}" fill="#FFFFFF"/>`;
      }
    } else {
      // baton
      const [x1, y1] = polar(cx, cy, dialR * 0.9, deg);
      const [x2, y2] = polar(cx, cy, dialR * (i % 3 === 0 ? 0.7 : 0.76), deg);
      g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${ink}" stroke-width="${R * (i % 3 === 0 ? 0.03 : 0.018)}"/>`;
    }
  }

  // wordmark
  g += `<text x="${cx}" y="${cy - dialR * 0.36}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${R * 0.1}" letter-spacing="${R * 0.035}" fill="${ink}">BAYLUX</text>`;
  if (o.caption) g += `<text x="${cx}" y="${cy + dialR * 0.5}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="${R * 0.045}" letter-spacing="${R * 0.02}" fill="${sub}">${o.caption}</text>`;

  if (o.subseconds) {
    const sy = cy + dialR * 0.42;
    g += `<circle cx="${cx}" cy="${sy}" r="${dialR * 0.2}" fill="none" stroke="${sub}" stroke-width="1.5"/>`;
    for (let i = 0; i < 12; i++) {
      const [x1, y1] = polar(cx, sy, dialR * 0.2, i * 30);
      const [x2, y2] = polar(cx, sy, dialR * 0.16, i * 30);
      g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${sub}" stroke-width="1.5"/>`;
    }
    const [hx, hy] = polar(cx, sy, dialR * 0.17, 140);
    g += `<line x1="${cx}" y1="${sy}" x2="${hx}" y2="${hy}" stroke="${ink}" stroke-width="2"/>`;
  }
  if (o.date) {
    const dx = cx + dialR * 0.68;
    g += `<rect x="${dx - R * 0.08}" y="${cy - R * 0.065}" width="${R * 0.16}" height="${R * 0.13}" fill="#FFFFFF" stroke="${sub}" stroke-width="1.5"/>`;
    g += `<text x="${dx}" y="${cy + R * 0.04}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="${R * 0.09}" fill="#111">18</text>`;
  }
  g += hands(o, cx, cy, dialR, o.diver || o.indices === "sport" ? "#FFFFFF" : ink);

  // crystal reflection
  g += `<path d="M${cx - dialR * 0.85} ${cy - dialR * 0.2} A ${dialR} ${dialR} 0 0 1 ${cx + dialR * 0.5} ${cy - dialR * 0.86} A ${dialR * 1.4} ${dialR * 1.4} 0 0 0 ${cx - dialR * 0.85} ${cy - dialR * 0.2} Z" fill="#FFFFFF" opacity=".10"/>`;
  return { defs: defs.join(""), body: g };
}

function hands(o, cx, cy, r, ink) {
  let s = "";
  const hand = (deg, len, wid, tail) => {
    const [tx, ty] = polar(cx, cy, len, deg);
    const [bx, by] = polar(cx, cy, tail, deg + 180);
    const [lx, ly] = polar(cx, cy, wid, deg - 90);
    const [rx, ry] = polar(cx, cy, wid, deg + 90);
    return `<path d="M${tx} ${ty} L${lx} ${ly} L${bx} ${by} L${rx} ${ry} Z" fill="${ink}"/>`;
  };
  s += hand(305, r * 0.5, r * 0.045, r * 0.08); // hour (10)
  s += hand(60, r * 0.78, r * 0.035, r * 0.1); // minute (10 past)
  if (!o.subseconds) {
    const [sx, sy] = polar(cx, cy, r * 0.86, 200);
    const [ex, ey] = polar(cx, cy, r * 0.18, 20);
    s += `<line x1="${ex}" y1="${ey}" x2="${sx}" y2="${sy}" stroke="${o.dial === "black" || o.dial === "grey" ? "#BFBFBF" : "#333"}" stroke-width="${Math.max(1.5, r * 0.008)}"/>`;
  }
  s += `<circle cx="${cx}" cy="${cy}" r="${r * 0.035}" fill="${ink}"/>`;
  return s;
}

function background(w, h, dark) {
  const g = id("bg");
  const defs = dark
    ? `<radialGradient id="${g}" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#2A2A2A"/><stop offset="1" stop-color="#050505"/></radialGradient>`
    : `<radialGradient id="${g}" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#FAFAFA"/><stop offset="1" stop-color="#DCDCDC"/></radialGradient>`;
  return { defs, body: `<rect width="${w}" height="${h}" fill="url(#${g})"/>` };
}

function svg(w, h, parts) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs>${parts.map((p) => p.defs).join("")}</defs>${parts.map((p) => p.body).join("")}</svg>`;
}

function product(file, o) {
  uid = 0;
  const W = 1000, H = 1250;
  const bg = background(W, H, o.darkBg);
  const w = watch(o, W / 2, H / 2, 1.25);
  writeFileSync(join(OUT, file), svg(W, H, [bg, w]));
}

const catalogue = {
  // MEN
  "monaco-classic.svg": { metal: "steel", dial: "white", strap: "leather", indices: "roman", subseconds: true, track: true, caption: "AUTOMATIQUE" },
  "monaco-classic-2.svg": { metal: "steel", dial: "white", strap: "leather", indices: "roman", subseconds: true, track: true, caption: "AUTOMATIQUE", darkBg: true },
  "imperial-chrono.svg": { metal: "black", dial: "black", strap: "bracelet", indices: "baton", date: true, track: true, caption: "CHRONOMÈTRE", darkBg: true },
  "imperial-chrono-2.svg": { metal: "steel", dial: "black", strap: "bracelet", indices: "baton", date: true, track: true, caption: "CHRONOMÈTRE" },
  "abyss-diver.svg": { metal: "steel", dial: "black", strap: "rubber", indices: "sport", diver: true, date: true, caption: "300 M" },
  "abyss-diver-2.svg": { metal: "black", dial: "black", strap: "rubber", indices: "sport", diver: true, date: true, caption: "300 M", darkBg: true },
  "nordic-slim.svg": { metal: "steel", dial: "silver", strap: "mesh", indices: "minimal", size: 220 },
  "nordic-slim-2.svg": { metal: "black", dial: "black", strap: "mesh", indices: "minimal", size: 220, darkBg: true },
  "vector-steel.svg": { metal: "grey", dial: "grey", strap: "bracelet", indices: "baton", date: true, track: true, caption: "AUTOMATIC" },
  "heritage-roman.svg": { metal: "steel", dial: "silver", strap: "leather", strapTone: "black", indices: "roman", track: true, caption: "1952", darkBg: true },
  // WOMEN
  "celeste-pearl.svg": { metal: "steel", dial: "pearl", strap: "bracelet", indices: "dots", diamonds: true, size: 190 },
  "celeste-pearl-2.svg": { metal: "steel", dial: "black", strap: "bracelet", indices: "dots", diamonds: true, size: 190, darkBg: true },
  "reine-diamond.svg": { metal: "steel", dial: "black", strap: "leather", indices: "dots", diamonds: true, size: 185, darkBg: true },
  "lumiere-mini.svg": { metal: "steel", dial: "white", strap: "mesh", indices: "minimal", size: 175 },
  "lumiere-mini-2.svg": { metal: "grey", dial: "grey", strap: "mesh", indices: "minimal", size: 175 },
  "elle-carree.svg": { metal: "steel", dial: "white", strap: "leather", strapTone: "black", rect: true, size: 165 },
  "elle-carree-2.svg": { metal: "black", dial: "black", strap: "leather", strapTone: "black", rect: true, size: 165, darkBg: true },
  "solene-classic.svg": { metal: "steel", dial: "silver", strap: "leather", strapTone: "white", indices: "roman", size: 185, track: true },
  "aurore-steel.svg": { metal: "steel", dial: "white", strap: "bracelet", indices: "baton", size: 180, date: true },
};
for (const [file, o] of Object.entries(catalogue)) product(file, o);

// Editorial images
function scene(file, W, H, items, dark = true) {
  uid = 0;
  const bg = background(W, H, dark);
  const parts = [bg];
  for (const it of items) parts.push(watch(it.o, it.x, it.y, it.s));
  // light sweep
  const sweep = id("sw");
  parts.push({
    defs: `<linearGradient id="${sweep}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".07"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>`,
    body: `<rect width="${W}" height="${H}" fill="url(#${sweep})"/>`,
  });
  writeFileSync(join(OUT, file), svg(W, H, parts));
}

scene("hero.svg", 2400, 1400, [
  { o: { metal: "steel", dial: "black", strap: "bracelet", indices: "baton", date: true, track: true, caption: "AUTOMATIQUE", darkBg: true }, x: 1650, y: 700, s: 1.55 },
]);
scene("hero-mobile.svg", 1000, 1500, [
  { o: { metal: "steel", dial: "black", strap: "bracelet", indices: "baton", date: true, track: true, caption: "AUTOMATIQUE", darkBg: true }, x: 500, y: 560, s: 1.05 },
]);
scene("collection-men.svg", 1200, 1500, [
  { o: { metal: "steel", dial: "black", strap: "rubber", indices: "sport", diver: true, date: true, caption: "300 M", darkBg: true }, x: 600, y: 760, s: 1.45 },
]);
scene("collection-women.svg", 1200, 1500, [
  { o: { metal: "steel", dial: "pearl", strap: "bracelet", indices: "dots", diamonds: true, size: 190, darkBg: true }, x: 600, y: 760, s: 1.6 },
], false);
scene("editorial.svg", 2400, 1000, [
  { o: { metal: "steel", dial: "white", strap: "leather", indices: "roman", subseconds: true, track: true, darkBg: true }, x: 700, y: 520, s: 1.05 },
  { o: { metal: "steel", dial: "black", strap: "mesh", indices: "minimal", size: 220, darkBg: true }, x: 1700, y: 520, s: 1.05 },
]);

console.log("Generated", Object.keys(catalogue).length + 5, "images into", OUT);
