// Lanterns of Tanjung Senja, entry 2 — dialogue box.
//
// The dialogue box is a bright cream plate across the lower part
// of the frame, dark text on cream, with a round portrait on the
// left and up to three choice buttons on the right. One line of
// dialogue shows at a time so the text stays big at thumbnail
// size. Choices are plain rectangles with dark outlines; the
// hovered choice fills warm gold. Esc or a click outside the box
// closes it, and the stored onClose callback runs once.

function senjaFreshDialogue() {
  const dialogue = {
    open: false,
    speaker: "",
    portrait: "kirana",
    lines: [],
    lineIndex: 0,
    choices: [],
    onPick: null,
    onClose: null,
  };
  return dialogue;
}

function senjaDialogueOpen(dialogue, speaker, portrait, lines, choices, onPick, onClose) {
  dialogue.open = true;
  dialogue.speaker = speaker;
  dialogue.portrait = portrait;
  dialogue.lines = lines.slice();
  dialogue.lineIndex = 0;
  dialogue.choices = choices.slice();
  dialogue.onPick = onPick;
  dialogue.onClose = onClose;
  return dialogue.lines.length;
}

function senjaDialogueClose(dialogue) {
  const wasOpen = dialogue.open;
  dialogue.open = false;
  dialogue.lines = [];
  dialogue.choices = [];
  const closer = dialogue.onClose;
  dialogue.onClose = null;
  dialogue.onPick = null;
  const ran = wasOpen && closer !== null ? closer() : null;
  return wasOpen;
}

function senjaDialogueLine(dialogue) {
  const empty = dialogue.lines.length === 0;
  const line = empty ? "" : dialogue.lines[dialogue.lineIndex];
  return line;
}

function senjaDialogueAdvance(dialogue) {
  const last = dialogue.lineIndex >= dialogue.lines.length - 1;
  const advanced = last ? dialogue.lineIndex : dialogue.lineIndex + 1;
  dialogue.lineIndex = advanced;
  return dialogue.lineIndex;
}

function senjaDialoguePick(dialogue, index) {
  const valid = index >= 0 && index < dialogue.choices.length;
  const picked = valid ? dialogue.choices[index] : null;
  const handler = dialogue.onPick;
  const ran = picked !== null && handler !== null ? handler(index, picked) : false;
  return ran;
}

function senjaDialogueBox() {
  const box = { x: 90, y: 500, w: 1100, h: 140 };
  return box;
}

function senjaDialoguePaint(pen, dialogue, clock) {
  const shown = dialogue.open;
  const painted = shown ? senjaDialogueDraw(pen, dialogue, clock) : false;
  return painted;
}

function senjaDialogueDraw(pen, dialogue, clock) {
  const box = senjaDialogueBox();
  senjaPlate(pen, box.x, box.y, box.w, box.h, SENJA_CREAM);
  senjaPortraitPaint(pen, dialogue.portrait, box.x + 62, box.y + 70, 52, clock);
  senjaText(pen, dialogue.speaker, box.x + 140, box.y + 34, 22, "#7a4a12", true);
  const textW = dialogue.choices.length > 0 ? box.w - 380 : box.w - 180;
  senjaTextWrapped(pen, senjaDialogueLine(dialogue), box.x + 140, box.y + 66, textW, 21);
  senjaDialogueChoicesPaint(pen, dialogue, box);
  return true;
}

function senjaTextWrapped(pen, text, x, y, maxW, size) {
  const words = text.split(" ");
  let line = "";
  let row = 0;
  let index = 0;
  while (index < words.length) {
    const trial = line === "" ? words[index] : line + " " + words[index];
    pen.font = "400 " + size + "px Georgia, serif";
    const wide = pen.measureText(trial).width > maxW;
    const overflow = wide && line !== "";
    const flushed = overflow ? senjaText(pen, line, x, y + row * 28, size, "#241a12", false) : 0;
    const moved = overflow ? row + 1 : row;
    const kept = overflow ? words[index] : trial;
    line = kept;
    row = moved;
    index += 1;
  }
  const last = line === "" ? 0 : senjaText(pen, line, x, y + row * 28, size, "#241a12", false);
  return row + 1;
}

function senjaDialogueChoicesPaint(pen, dialogue, box) {
  const choices = dialogue.choices;
  let index = 0;
  while (index < choices.length) {
    const cy = box.y + 96 + index * 0;
    const cx = box.x + box.w - 210;
    const cw = 190;
    const ch = 34;
    const top = box.y + 14 + index * 40;
    const hover = false;
    senjaPlate(pen, cx, top, cw, ch, hover ? "#ffd97a" : "#ffe9b0");
    pen.font = "700 15px Georgia, serif";
    pen.fillStyle = "#241a12";
    pen.fillText(choices[index].label.slice(0, 26), cx + 10, top + 22);
    index += 1;
  }
  return choices.length;
}

function senjaPortraitPaint(pen, who, cx, cy, r, clock) {
  const faces = {
    kirana: { skin: "#ffcf9e", hair: "#5a2d1e", cloth: "#1e6f6a" },
    darma: { skin: "#e8b083", hair: "#f2ede0", cloth: "#2e5a8a" },
    journal: { skin: "#fffbe0", hair: "#7a5a2e", cloth: "#cfe8ff" },
  };
  const face = faces[who] !== undefined ? faces[who] : faces.kirana;
  senjaGlow(pen, cx, cy, r + 26, "#fff3cf");
  senjaOutlinedDisc(pen, cx, cy, r, face.skin, 4);
  senjaDisc(pen, cx - 14, cy - 6, 5, SENJA_INK);
  senjaDisc(pen, cx + 14, cy - 6, 5, SENJA_INK);
  pen.strokeStyle = SENJA_INK;
  pen.lineWidth = 3;
  pen.beginPath();
  pen.arc(cx, cy + 12, 14, 0.15 * Math.PI, 0.85 * Math.PI);
  pen.stroke();
  pen.fillStyle = face.hair;
  pen.beginPath();
  pen.arc(cx, cy - 12, r - 6, Math.PI, 0);
  pen.fill();
  pen.fillStyle = face.cloth;
  pen.fillRect(cx - r + 4, cy + r - 18, (r - 4) * 2, 16);
  return who;
}
