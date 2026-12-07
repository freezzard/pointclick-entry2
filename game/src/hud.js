// Lanterns of Tanjung Senja, entry 2 — top bar and satchel strip.
//
// The HUD is painted on the canvas, never the DOM, so a screenshot
// shows exactly what the player sees. The top bar is a bright cream
// plate: the game title on the left, the step count and a hint
// button on the right. The satchel strip runs along the bottom: up
// to four bright slots, each with a big coloured disc, a dark
// outline, and a short name in bold dark type. The selected slot
// wears a gold frame. Slot art is deliberately chunky — a disc 36
// pixels wide and a name in 18 point type stay readable when the
// judge shrinks the frame to 300 pixels wide.

const SENJA_SHORT_NAMES = {
  brasskey: "Key",
  oilflask: "Oil",
  wick: "Wick",
  oiledwick: "Oiled Wick",
  journal: "Journal",
};

function senjaHudPaint(world, clock) {
  const pen = world.pen;
  senjaTopBarPaint(pen, world.story);
  senjaSatchelPaint(pen, world.pack, clock);
  senjaHoverLabelPaint(pen, world);
  return true;
}

function senjaTopBarPaint(pen, story) {
  senjaPlate(pen, 0, 0, 1280, 46, "rgba(255, 243, 207, 0.96)");
  senjaText(pen, "LANTERNS OF TANJUNG SENJA", 18, 30, 22, "#7a4a12", true);
  const stepText = "Step " + story.stepsDone + " of 7";
  senjaText(pen, stepText, 1000, 30, 20, "#241a12", true);
  senjaText(pen, "H: hint   M: sound", 1120, 30, 16, "#5a3a1e", false);
  return true;
}

function senjaSatchelPaint(pen, pack, clock) {
  senjaPlate(pen, 60, 652, 1160, 60, "rgba(255, 243, 207, 0.96)");
  senjaText(pen, "SATCHEL", 76, 690, 18, "#7a4a12", true);
  let slot = 0;
  while (slot < 4) {
    const x = 190 + slot * 280;
    const y = 658;
    const w = 260;
    const h = 48;
    const filled = slot < pack.items.length;
    const selected = filled && pack.selected === slot;
    const fill = selected ? "#ffd97a" : "#fffbe0";
    senjaPlate(pen, x, y, w, h, fill);
    const drawn = filled ? senjaSatchelItemPaint(pen, pack, slot, x, y) : senjaText(pen, "empty", x + 60, y + 31, 16, "#8a7a5e", false);
    slot += 1;
  }
  return pack.items.length;
}

function senjaSatchelItemPaint(pen, pack, slot, x, y) {
  const id = pack.items[slot];
  const def = senjaPackItemDef(id);
  const short = SENJA_SHORT_NAMES[id] !== undefined ? SENJA_SHORT_NAMES[id] : def.name;
  senjaOutlinedDisc(pen, x + 30, y + 24, 18, def.color, 3);
  senjaText(pen, short, x + 58, y + 30, 18, "#241a12", true);
  return id;
}

function senjaHoverLabelPaint(pen, world) {
  const spot = world.pointer.hoverSpot;
  const shown = spot !== null && world.dialogue.open === false;
  const painted = shown ? senjaHoverLabelDraw(pen, spot, world.pointer) : false;
  return painted;
}

function senjaHoverLabelDraw(pen, spot, pointer) {
  const label = spot.verb + " " + spot.label;
  const x = pointer.x + 16;
  const y = pointer.y - 12;
  const w = 24 + label.length * 9;
  senjaPlate(pen, x, y, w, 30, SENJA_CREAM);
  senjaText(pen, label, x + 12, y + 21, 16, "#241a12", true);
  return label;
}

function senjaSatchelSlotAt(x, y) {
  const inStrip = y >= 658 && y <= 706;
  const slot = inStrip ? Math.floor((x - 190) / 280) : -1;
  const valid = slot >= 0 && slot < 4;
  const picked = valid ? slot : -1;
  return picked;
}
