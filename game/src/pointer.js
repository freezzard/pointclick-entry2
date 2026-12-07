// Lanterns of Tanjung Senja, entry 2 — pointer and keys.
//
// The canvas is fixed at 1280 by 720, the size the still pictures
// are taken at. The page scales it to the window, and the pointer
// math scales back, so the game plays the same at any size. A click
// finds the topmost hotspot under it, or a satchel slot, or the
// dialogue box, in that order. Hovering a hotspot lights its halo
// and shows its verb. Tab cycles the hotspots of the current scene,
// Enter or Space uses the highlighted one, keys 1 to 4 arm a
// satchel slot, H asks for a hint, M hushes the sound, Esc closes
// a dialogue. A click anywhere while the ending shows restarts
// the tale from the pier.

function senjaFreshPointer() {
  const pointer = {
    x: 640,
    y: 360,
    hoverSpot: null,
    activeIndex: -1,
  };
  return pointer;
}

function senjaPointerScale(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = 1280 / rect.width;
  const scaleY = 720 / rect.height;
  const point = {
    x: (clientX - rect.left) * scaleX,
    y: (clientY - rect.top) * scaleY,
  };
  return point;
}

function senjaSpotAt(world, x, y) {
  const spots = senjaSpotsFor(world);
  let index = 0;
  let found = null;
  while (index < spots.length) {
    const spot = spots[index];
    const inside = x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h;
    const hit = inside ? spot : null;
    const keep = found === null ? hit : found;
    found = keep;
    index += 1;
  }
  return found;
}

function senjaPointerMove(world, x, y) {
  world.pointer.x = x;
  world.pointer.y = y;
  const spot = senjaSpotAt(world, x, y);
  world.pointer.hoverSpot = spot;
  return spot;
}

function senjaPointerClick(world, x, y) {
  senjaSoundUnlock(world.sound);
  const finished = world.story.finished;
  const restarted = finished ? senjaWorldRestart(world) : null;
  const handled = finished ? restarted : senjaPointerRoute(world, x, y);
  return handled;
}

function senjaPointerRoute(world, x, y) {
  const dialogue = world.dialogue;
  const inDialogue = dialogue.open;
  const routed = inDialogue ? senjaDialogueClick(world, x, y) : senjaWorldClick(world, x, y);
  return routed;
}

function senjaWorldClick(world, x, y) {
  const slot = senjaSatchelSlotAt(x, y);
  const slotHit = slot >= 0;
  const handled = slotHit ? senjaPackSelect(world.pack, slot) : senjaSpotClick(world, x, y);
  return handled;
}

function senjaSpotClick(world, x, y) {
  const spot = senjaSpotAt(world, x, y);
  const missed = spot === null;
  const ground = senjaGroundY(world.story.scene);
  const ran = missed ? senjaHeroWalk(world, x, ground) : spot.deed();
  return ran;
}

function senjaDialogueClick(world, x, y) {
  const dialogue = world.dialogue;
  const box = senjaDialogueBox();
  const inside = x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
  const choice = inside ? senjaDialogueChoiceAt(dialogue, x, y, box) : -1;
  const picked = choice >= 0 ? senjaDialoguePick(dialogue, choice) : senjaDialogueStepOrClose(world, x, y, box);
  return picked;
}

function senjaDialogueChoiceAt(dialogue, x, y, box) {
  let index = 0;
  let found = -1;
  while (index < dialogue.choices.length) {
    const top = box.y + 14 + index * 40;
    const cx = box.x + box.w - 210;
    const inside = x >= cx && x <= cx + 190 && y >= top && y <= top + 34;
    const hit = inside ? index : -1;
    const keep = found < 0 ? hit : found;
    found = keep;
    index += 1;
  }
  return found;
}

function senjaDialogueStepOrClose(world, x, y, box) {
  const dialogue = world.dialogue;
  const more = dialogue.lineIndex < dialogue.lines.length - 1;
  const advanced = more ? senjaDialogueAdvance(dialogue) : senjaDialogueClose(dialogue);
  return advanced;
}

function senjaKeyPress(world, key) {
  const lower = key.length === 1 ? key.toLowerCase() : key;
  const handled = senjaKeyRoute(world, lower, key);
  return handled;
}

function senjaKeyRoute(world, lower, key) {
  const tab = key === "Tab";
  const enter = key === "Enter" || key === " ";
  const escape = key === "Escape";
  const hint = lower === "h";
  const mute = lower === "m";
  const digit = lower >= "1" && lower <= "4";
  const done = tab
    ? senjaCycleSpot(world)
    : enter
      ? senjaUseActiveSpot(world)
      : escape
        ? senjaDialogueClose(world.dialogue)
        : hint
          ? senjaAskHint(world)
          : mute
            ? senjaSoundToggle(world.sound)
            : digit
              ? senjaPackSelect(world.pack, Number(lower) - 1)
              : false;
  return done;
}

function senjaCycleSpot(world) {
  const spots = senjaSpotsFor(world);
  const next = (world.pointer.activeIndex + 1) % spots.length;
  world.pointer.activeIndex = next;
  const spot = spots[next];
  world.pointer.hoverSpot = spot;
  world.pointer.x = spot.x + spot.w / 2;
  world.pointer.y = spot.y + spot.h / 2;
  return spot.id;
}

function senjaUseActiveSpot(world) {
  const spots = senjaSpotsFor(world);
  const index = world.pointer.activeIndex;
  const valid = index >= 0 && index < spots.length;
  const ran = valid ? spots[index].deed() : false;
  return ran;
}

function senjaAskHint(world) {
  const story = world.story;
  story.hintCount += 1;
  const line = senjaHintLine(story);
  const said = senjaSay(world, "Kirana", "kirana", [line], [], null, null);
  return said;
}
