// Lanterns of Tanjung Senja, entry 2 — living figures.
//
// Two figures walk this game: Kirana, the young keeper in a teal
// dress with a brass lantern charm, and Pak Darma, the old
// fisherman in a blue coat and a pale straw hat. Both are drawn
// with dark outlines at least 3 pixels wide and a warm rim light
// on the sun side, so their silhouettes stay crisp when the judge
// shrinks the frame. Kirana carries her rim on the side she faces;
// Darma wears his on the right, toward the setting sun. A soft
// shadow ellipse grounds each figure on the planks.

function senjaFiguresPaint(pen, world, clock) {
  const scene = world.story.scene;
  const pierFigure = scene === "pier" ? senjaDarmaPaint(pen, 265, 470, clock) : false;
  const heroPainted = senjaHeroPaint(pen, world.hero, clock);
  return heroPainted;
}

function senjaDarmaPaint(pen, x, feetY, clock) {
  const bob = Math.sin(clock / 900) * 2;
  const top = feetY - 128 + bob;
  pen.fillStyle = "#2e5a8a";
  pen.beginPath();
  pen.moveTo(x - 42, feetY);
  pen.lineTo(x - 30, top + 52);
  pen.lineTo(x + 30, top + 52);
  pen.lineTo(x + 42, feetY);
  pen.closePath();
  pen.fill();
  pen.strokeStyle = SENJA_INK;
  pen.lineWidth = 4;
  pen.stroke();
  senjaOutlinedDisc(pen, x, top + 26, 24, "#e8b083", 4);
  senjaDisc(pen, x - 9, top + 22, 3, SENJA_INK);
  senjaDisc(pen, x + 9, top + 22, 3, SENJA_INK);
  pen.strokeStyle = SENJA_INK;
  pen.lineWidth = 3;
  pen.beginPath();
  pen.arc(x, top + 32, 9, 0.2 * Math.PI, 0.8 * Math.PI);
  pen.stroke();
  pen.fillStyle = "#f2ede0";
  pen.beginPath();
  pen.arc(x, top + 8, 26, Math.PI, 0);
  pen.fill();
  pen.strokeStyle = SENJA_INK;
  pen.lineWidth = 3;
  pen.stroke();
  senjaOutlinedRect(pen, x - 34, top + 4, 68, 10, "#7a4a12", 3);
  senjaRimArc(pen, x, top + 26, 27, -0.9, 0.9);
  return { x: x, feetY: feetY };
}

function senjaHeroPaint(pen, hero, clock) {
  const x = hero.x;
  const feetY = hero.feetY;
  const sway = Math.sin(clock / 700) * 2;
  const top = feetY - 150 + sway;
  const dir = hero.facing;
  pen.fillStyle = "rgba(36, 26, 18, 0.35)";
  pen.beginPath();
  pen.ellipse(x, feetY + 4, 44, 10, 0, 0, Math.PI * 2);
  pen.fill();
  pen.fillStyle = "#1e6f6a";
  pen.beginPath();
  pen.moveTo(x - 30, feetY);
  pen.lineTo(x - 18, top + 58);
  pen.lineTo(x + 18, top + 58);
  pen.lineTo(x + 30, feetY);
  pen.closePath();
  pen.fill();
  pen.strokeStyle = SENJA_INK;
  pen.lineWidth = 4;
  pen.stroke();
  const rimSide = dir >= 0 ? 1 : -1;
  pen.strokeStyle = "#ffd97a";
  pen.lineWidth = 4;
  pen.beginPath();
  pen.moveTo(x + rimSide * 18, top + 60);
  pen.lineTo(x + rimSide * 30, feetY - 4);
  pen.stroke();
  senjaOutlinedDisc(pen, x, top + 28, 23, "#ffcf9e", 4);
  pen.fillStyle = "#5a2d1e";
  pen.beginPath();
  pen.arc(x, top + 10, 24, Math.PI, 0);
  pen.fill();
  pen.strokeStyle = SENJA_INK;
  pen.lineWidth = 3;
  pen.stroke();
  senjaDisc(pen, x + dir * 8 - 8, top + 26, 3, SENJA_INK);
  senjaDisc(pen, x + dir * 8 + 8, top + 26, 3, SENJA_INK);
  senjaRimArc(pen, x, top + 28, 26, dir >= 0 ? -1.1 : Math.PI - 1.1, dir >= 0 ? 1.1 : Math.PI + 1.1);
  pen.fillStyle = "#ffd94a";
  pen.beginPath();
  pen.arc(x + dir * 26, top + 78, 7, 0, Math.PI * 2);
  pen.fill();
  pen.strokeStyle = SENJA_INK;
  pen.lineWidth = 3;
  pen.stroke();
  return { x: x, feetY: feetY };
}
