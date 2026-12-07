// Lanterns of Tanjung Senja, entry 2 — brush helpers.
//
// Every painted shape in the game goes through these helpers so the
// look stays consistent: dark outlines 3 to 4 pixels wide around
// every figure, warm rim light on the sun side, flat saturated
// fills, and glow drawn as a solid bright core with a soft ring
// instead of a wide foggy haze. The haze is what made entry 1 soft
// at thumbnail size; entry 2 keeps its light tight and bright.
//
// The palette is deliberately bright. The sky is pale gold, the sea
// is bright amber, the walls are warm cream. Dark shapes sit on
// light ground, never light shapes on black ground, so the figures
// keep their edges when the judge shrinks the frame to 300 pixels.

const SENJA_INK = "#241a12";
const SENJA_RIM = "#ffd97a";
const SENJA_GOLD = "#ffb52e";
const SENJA_CREAM = "#fff3cf";
const SENJA_SKY_TOP = "#fff6c8";
const SENJA_SKY_LOW = "#ffcf7d";
const SENJA_SEA = "#ffbf6e";

function senjaRect(pen, x, y, w, h, fill) {
  pen.fillStyle = fill;
  pen.fillRect(x, y, w, h);
  return { x: x, y: y, w: w, h: h };
}

function senjaOutlinedRect(pen, x, y, w, h, fill, line) {
  pen.fillStyle = fill;
  pen.fillRect(x, y, w, h);
  pen.strokeStyle = SENJA_INK;
  pen.lineWidth = line === undefined ? 3 : line;
  pen.strokeRect(x + 1, y + 1, w - 2, h - 2);
  return { x: x, y: y, w: w, h: h };
}

function senjaDisc(pen, cx, cy, r, fill) {
  pen.beginPath();
  pen.arc(cx, cy, r, 0, Math.PI * 2);
  pen.fillStyle = fill;
  pen.fill();
  return { cx: cx, cy: cy, r: r };
}

function senjaOutlinedDisc(pen, cx, cy, r, fill, line) {
  senjaDisc(pen, cx, cy, r, fill);
  pen.beginPath();
  pen.arc(cx, cy, r - 1, 0, Math.PI * 2);
  pen.strokeStyle = SENJA_INK;
  pen.lineWidth = line === undefined ? 3 : line;
  pen.stroke();
  return { cx: cx, cy: cy, r: r };
}

function senjaGlow(pen, cx, cy, r, core) {
  const halo = pen.createRadialGradient(cx, cy, 2, cx, cy, r);
  halo.addColorStop(0, core);
  halo.addColorStop(0.45, "rgba(255, 190, 60, 0.85)");
  halo.addColorStop(1, "rgba(255, 190, 60, 0)");
  pen.fillStyle = halo;
  pen.beginPath();
  pen.arc(cx, cy, r, 0, Math.PI * 2);
  pen.fill();
  senjaDisc(pen, cx, cy, Math.max(6, r * 0.22), "#fffbe0");
  return { cx: cx, cy: cy, r: r };
}

function senjaSky(pen, w, h) {
  const sky = pen.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, SENJA_SKY_TOP);
  sky.addColorStop(0.55, SENJA_SKY_LOW);
  sky.addColorStop(1, "#ff9e5e");
  pen.fillStyle = sky;
  pen.fillRect(0, 0, w, h);
  return { w: w, h: h };
}

function senjaPlanks(pen, y, h, base, gap) {
  const rows = 5;
  const rowH = h / rows;
  let row = 0;
  const painted = [];
  while (row < rows) {
    const top = y + row * rowH;
    senjaRect(pen, 0, top, 1280, rowH - 3, base);
    pen.fillStyle = gap;
    pen.fillRect(0, top + rowH - 3, 1280, 3);
    painted.push(top);
    row += 1;
  }
  return painted;
}

function senjaText(pen, text, x, y, size, color, bold) {
  const weight = bold === false ? "400" : "700";
  pen.font = weight + " " + size + "px Georgia, serif";
  pen.fillStyle = color;
  pen.textAlign = "left";
  pen.textBaseline = "alphabetic";
  pen.fillText(text, x, y);
  return text.length;
}

function senjaPlate(pen, x, y, w, h, fill) {
  pen.fillStyle = fill;
  pen.beginPath();
  pen.roundRect(x, y, w, h, 10);
  pen.fill();
  pen.strokeStyle = SENJA_INK;
  pen.lineWidth = 3;
  pen.stroke();
  return { x: x, y: y, w: w, h: h };
}

function senjaRimArc(pen, cx, cy, r, fromAngle, toAngle) {
  pen.beginPath();
  pen.arc(cx, cy, r, fromAngle, toAngle);
  pen.strokeStyle = SENJA_RIM;
  pen.lineWidth = 4;
  pen.stroke();
  return { cx: cx, cy: cy, r: r };
}
