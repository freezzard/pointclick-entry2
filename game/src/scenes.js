// Lanterns of Tanjung Senja, entry 2 — painted backdrops.
//
// Each scene is baked once onto an offscreen canvas: the pier at
// golden dusk, the library with its warm walls and tall window, and
// the lantern room with the Great Lantern housing. Baking keeps the
// frame loop cheap and the picture identical on every run.
//
// Entry 2 paints for the thumbnail, not for the full frame alone.
// The sky is pale gold and covers the top half of the pier, the
// sun is a big bright disc with a tight halo, the sea carries a
// bright reflection band, and every roof, plank, book and dial gets
// a dark outline at least 3 pixels wide. Glow is a small bright
// core with a short halo, never a wide fog. The floor of each scene
// is mid-tone, never near-black, so no frame crushes into shadow.

function senjaBakePier() {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 720;
  const pen = canvas.getContext("2d");
  senjaSky(pen, 1280, 400);
  senjaGlow(pen, 1020, 118, 190, "#fffbe0");
  senjaOutlinedDisc(pen, 1020, 118, 62, "#fffbe0", 4);
  senjaSeaPaint(pen);
  senjaDistantFleetPaint(pen);
  senjaPierPaint(pen);
  senjaPierPropsPaint(pen);
  return canvas;
}

function senjaSeaPaint(pen) {
  const sea = pen.createLinearGradient(0, 330, 0, 470);
  sea.addColorStop(0, "#e89a4e");
  sea.addColorStop(1, "#b96a2e");
  pen.fillStyle = sea;
  pen.fillRect(0, 330, 1280, 140);
  let band = 0;
  while (band < 6) {
    const y = 350 + band * 18;
    pen.fillStyle = "rgba(255, 251, 224, 0.4)";
    pen.fillRect(700 + band * 30, y, 260 - band * 30, 5);
    band += 1;
  }
  pen.fillStyle = "#c96f2e";
  pen.fillRect(0, 466, 1280, 4);
  return true;
}

function senjaDistantFleetPaint(pen) {
  const boats = [180, 420, 660, 900];
  let index = 0;
  while (index < boats.length) {
    const bx = boats[index];
    senjaRect(pen, bx, 356, 90, 16, "#5a2d1e");
    pen.fillStyle = "#5a2d1e";
    pen.beginPath();
    pen.moveTo(bx + 45, 356);
    pen.lineTo(bx + 45, 316);
    pen.lineTo(bx + 78, 356);
    pen.closePath();
    pen.fill();
    senjaGlow(pen, bx + 45, 372, 26, "#fffbe0");
    index += 1;
  }
  return boats.length;
}

function senjaPierPaint(pen) {
  senjaPlanks(pen, 470, 190, "#8a5a2e", "#4a2e14");
  let post = 0;
  while (post < 7) {
    const x = 60 + post * 200;
    senjaOutlinedRect(pen, x, 470, 26, 120, "#8a5a2e", 3);
    senjaOutlinedDisc(pen, x + 13, 466, 16, "#ffd97a", 3);
    post += 1;
  }
  senjaRect(pen, 0, 470, 1280, 10, "#5a3a1e");
  return true;
}

function senjaPierPropsPaint(pen) {
  senjaCratePaint(pen, 1042, 462);
  senjaCratePaint(pen, 1120, 500);
  senjaDoormatPaint(pen, 872, 512);
  senjaLanternPostPaint(pen, 700, 470);
  senjaLanternPostPaint(pen, 120, 470);
  return true;
}

function senjaCratePaint(pen, x, y) {
  senjaOutlinedRect(pen, x, y, 96, 72, "#c98f4e", 4);
  pen.strokeStyle = SENJA_INK;
  pen.lineWidth = 3;
  pen.beginPath();
  pen.moveTo(x, y + 24);
  pen.lineTo(x + 96, y + 24);
  pen.moveTo(x, y + 48);
  pen.lineTo(x + 96, y + 48);
  pen.moveTo(x + 48, y);
  pen.lineTo(x + 48, y + 72);
  pen.stroke();
  senjaDisc(pen, x + 24, y + 12, 7, "#7a4a12");
  senjaDisc(pen, x + 72, y + 60, 7, "#7a4a12");
  return { x: x, y: y };
}

function senjaDoormatPaint(pen, x, y) {
  senjaOutlinedRect(pen, x, y, 136, 34, "#e8b04a", 4);
  pen.strokeStyle = "#7a4a12";
  pen.lineWidth = 3;
  let stripe = 0;
  while (stripe < 5) {
    const sx = x + 14 + stripe * 24;
    pen.beginPath();
    pen.moveTo(sx, y + 5);
    pen.lineTo(sx, y + 29);
    pen.stroke();
    stripe += 1;
  }
  return { x: x, y: y };
}

function senjaLanternPostPaint(pen, x, y) {
  senjaOutlinedRect(pen, x, y - 150, 14, 150, "#5a3a1e", 3);
  senjaGlow(pen, x + 7, y - 168, 64, "#fff3cf");
  senjaOutlinedRect(pen, x - 18, y - 190, 50, 44, "#ffb52e", 4);
  senjaOutlinedRect(pen, x - 10, y - 182, 34, 28, "#fffbe0", 3);
  return { x: x, y: y };
}

function senjaBakeLibrary() {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 720;
  const pen = canvas.getContext("2d");
  senjaRect(pen, 0, 0, 1280, 720, "#e3bd7d");
  senjaRect(pen, 0, 0, 1280, 90, "#e8b04a");
  pen.fillStyle = "#7a4a12";
  pen.fillRect(0, 90, 1280, 6);
  senjaLibraryWindowPaint(pen);
  senjaBookshelfPaint(pen, 60, 140, 380, 300);
  senjaStairwayPaint(pen, 840, 140, 380, 300);
  senjaLibraryTablePaint(pen);
  senjaLibraryFloorPaint(pen);
  return canvas;
}

function senjaLibraryWindowPaint(pen) {
  senjaOutlinedRect(pen, 490, 110, 300, 260, "#fff6c8", 5);
  senjaGlow(pen, 640, 200, 120, "#fffbe0");
  senjaOutlinedDisc(pen, 640, 200, 44, "#fffbe0", 4);
  pen.strokeStyle = SENJA_INK;
  pen.lineWidth = 4;
  pen.beginPath();
  pen.moveTo(640, 110);
  pen.lineTo(640, 370);
  pen.moveTo(490, 240);
  pen.lineTo(790, 240);
  pen.stroke();
  senjaRect(pen, 490, 370, 300, 10, "#7a4a12");
  return true;
}

function senjaBookshelfPaint(pen, x, y, w, h) {
  senjaOutlinedRect(pen, x, y, w, h, "#8a5a2e", 4);
  const spineColors = ["#d94f3d", "#2e7d6a", "#2e5a8a", "#e8a13d", "#7a4a8a", "#3d8a2e"];
  let shelf = 0;
  while (shelf < 3) {
    const sy = y + 20 + shelf * 96;
    let book = 0;
    while (book < 9) {
      const bx = x + 12 + book * 40;
      const bh = 62 + (book % 3) * 8;
      senjaOutlinedRect(pen, bx, sy + 74 - bh, 32, bh, spineColors[(book + shelf) % spineColors.length], 3);
      book += 1;
    }
    pen.fillStyle = "#5a3a1e";
    pen.fillRect(x + 6, sy + 76, w - 12, 8);
    shelf += 1;
  }
  return { x: x, y: y };
}

function senjaStairwayPaint(pen, x, y, w, h) {
  senjaOutlinedRect(pen, x, y, w, h, "#2e5a8a", 5);
  senjaGlow(pen, x + w / 2, y + 70, 110, "#fffbe0");
  senjaOutlinedDisc(pen, x + w / 2, y + 70, 40, "#fffbe0", 4);
  let step = 0;
  while (step < 5) {
    const sy = y + h - 40 - step * 44;
    const sw = 120 + step * 44;
    senjaOutlinedRect(pen, x + (w - sw) / 2, sy, sw, 40, "#e8b04a", 3);
    step += 1;
  }
  senjaText(pen, "UP TO THE LANTERN", x + 62, y + 18, 20, "#fff3cf", true);
  return { x: x, y: y };
}

function senjaLibraryTablePaint(pen) {
  senjaOutlinedRect(pen, 430, 470, 420, 26, "#8a5a2e", 4);
  senjaOutlinedRect(pen, 460, 496, 22, 110, "#5a3a1e", 3);
  senjaOutlinedRect(pen, 798, 496, 22, 110, "#5a3a1e", 3);
  senjaOutlinedRect(pen, 560, 420, 160, 52, "#fffbe0", 4);
  pen.strokeStyle = "#7a5a2e";
  pen.lineWidth = 2;
  let line = 0;
  while (line < 3) {
    const ly = 436 + line * 12;
    pen.beginPath();
    pen.moveTo(572, ly);
    pen.lineTo(708, ly);
    pen.stroke();
    line += 1;
  }
  senjaGlow(pen, 800, 448, 46, "#fff3cf");
  senjaOutlinedDisc(pen, 800, 448, 14, "#ffb52e", 3);
  return true;
}

function senjaLibraryFloorPaint(pen) {
  let row = 0;
  while (row < 3) {
    let col = 0;
    while (col < 8) {
      const light = (row + col) % 2 === 0;
      const fill = light ? "#d9b06e" : "#a9743f";
      senjaRect(pen, col * 160, 606 + row * 38, 160, 38, fill);
      col += 1;
    }
    row += 1;
  }
  pen.fillStyle = "#7a4a12";
  pen.fillRect(0, 604, 1280, 4);
  return true;
}

function senjaBakeLanternRoom() {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 720;
  const pen = canvas.getContext("2d");
  senjaRect(pen, 0, 0, 1280, 720, "#bd8a3c");
  senjaRect(pen, 0, 0, 1280, 80, "#e8a13d");
  pen.fillStyle = "#7a4a12";
  pen.fillRect(0, 80, 1280, 6);
  senjaLanternRoomWallsPaint(pen);
  senjaGreatLanternPaint(pen, 640, 250);
  senjaDialPanelPaint(pen);
  senjaLanternRoomFloorPaint(pen);
  return canvas;
}

function senjaLanternRoomWallsPaint(pen) {
  let col = 0;
  while (col < 8) {
    senjaOutlinedRect(pen, 40 + col * 152, 120, 120, 200, "#a9743f", 3);
    senjaOutlinedDisc(pen, 100 + col * 152, 220, 26, "#fffbe0", 3);
    col += 1;
  }
  return true;
}

function senjaGreatLanternPaint(pen, cx, cy) {
  senjaGlow(pen, cx, cy, 210, "#fffbe0");
  senjaOutlinedDisc(pen, cx, cy, 92, "#ffb52e", 5);
  senjaOutlinedDisc(pen, cx, cy, 58, "#fffbe0", 4);
  pen.strokeStyle = SENJA_INK;
  pen.lineWidth = 4;
  let bar = 0;
  while (bar < 6) {
    const angle = (bar / 6) * Math.PI * 2;
    const x1 = cx + Math.cos(angle) * 58;
    const y1 = cy + Math.sin(angle) * 58;
    const x2 = cx + Math.cos(angle) * 92;
    const y2 = cy + Math.sin(angle) * 92;
    pen.beginPath();
    pen.moveTo(x1, y1);
    pen.lineTo(x2, y2);
    pen.stroke();
    bar += 1;
  }
  senjaOutlinedRect(pen, cx - 70, cy - 128, 140, 26, "#5a3a1e", 4);
  senjaOutlinedRect(pen, cx - 70, cy + 102, 140, 26, "#5a3a1e", 4);
  return { cx: cx, cy: cy };
}

function senjaDialPanelPaint(pen) {
  senjaOutlinedRect(pen, 120, 420, 340, 150, "#fff3cf", 5);
  senjaText(pen, "TIDE DIALS", 150, 452, 22, "#7a4a12", true);
  let dial = 0;
  while (dial < 3) {
    const cx = 190 + dial * 100;
    senjaOutlinedDisc(pen, cx, 510, 34, "#ffe9b0", 4);
    dial += 1;
  }
  return true;
}

function senjaLanternRoomFloorPaint(pen) {
  senjaPlanks(pen, 590, 130, "#96602c", "#4a2e14");
  senjaOutlinedRect(pen, 900, 440, 300, 120, "#a9743f", 4);
  senjaText(pen, "KEEPER STAIRS", 930, 480, 20, "#5a2d1e", true);
  pen.strokeStyle = "#5a2d1e";
  pen.lineWidth = 3;
  let step = 0;
  while (step < 4) {
    const sy = 500 + step * 14;
    pen.beginPath();
    pen.moveTo(930, sy);
    pen.lineTo(1170, sy);
    pen.stroke();
    step += 1;
  }
  return true;
}

function senjaBakeAll() {
  const baked = {
    pier: senjaBakePier(),
    library: senjaBakeLibrary(),
    lanternroom: senjaBakeLanternRoom(),
  };
  return baked;
}
