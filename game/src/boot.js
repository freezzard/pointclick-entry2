// Lanterns of Tanjung Senja, entry 2 — boot and render loop.
//
// The world is one object: story, satchel, dialogue, sound, the
// heroine's place, the baked backdrops, and the pointer. The loop
// paints one frame per animation tick: backdrop, doors, hotspot
// halos, the two figures, dial numbers, dialogue box, top bar,
// satchel strip, and the golden ending wash when the tale is done.
//
// A ?shot=1..4 address opens a fixed story moment with a frozen
// clock, so a still picture can be taken of the same code the
// player plays. The game sets window.__shotReady once the moment
// has painted, which is the signal the screenshot tool waits for.
// Each shot places the heroine clear of the thing the shot is
// about: the fisherman sits high on the pier edge, the journal
// paper never wears her head as a hat, and the middle tide dial
// never hides behind her.

function senjaFreshWorld() {
  const world = {
    story: senjaFreshStory(),
    pack: senjaFreshPack(),
    dialogue: senjaFreshDialogue(),
    sound: senjaFreshSound(),
    pointer: senjaFreshPointer(),
    hero: { x: 1010, feetY: 560, facing: -1 },
    backdrops: {},
    canvas: null,
    pen: null,
    shotMode: 0,
    frozenClock: 0,
    started: false,
  };
  return world;
}

function senjaWorldRestart(world) {
  const story = senjaFreshStory();
  const pack = senjaFreshPack();
  const dialogue = senjaFreshDialogue();
  world.story = story;
  world.pack = pack;
  world.dialogue = dialogue;
  world.hero = { x: 1010, feetY: 560, facing: -1 };
  world.pointer.activeIndex = -1;
  world.pointer.hoverSpot = null;
  return world.story.scene;
}

function senjaShotNumber() {
  const query = new URLSearchParams(window.location.search);
  const raw = query.get("shot");
  const parsed = raw === null ? 0 : Number(raw);
  const valid = parsed >= 1 && parsed <= 4;
  const picked = valid ? parsed : 0;
  return picked;
}

function senjaApplyShot(world, shot) {
  world.shotMode = shot;
  world.frozenClock = 1200;
  const story = world.story;
  const pack = world.pack;
  senjaShotPreset(story, shot);
  const first = shot === 1;
  const second = shot === 2;
  const third = shot === 3;
  const fourth = shot === 4;
  const firstSet = first ? senjaShotOne(world, story, pack) : null;
  const secondSet = second ? senjaShotTwo(world, story, pack) : null;
  const thirdSet = third ? senjaShotThree(world, story, pack) : null;
  const fourthSet = fourth ? senjaShotFour(world, story, pack) : null;
  return world.shotMode;
}

function senjaShotOne(world, story, pack) {
  senjaPackAdd(pack, "brasskey");
  senjaPackAdd(pack, "oilflask");
  pack.selected = 0;
  world.hero = { x: 1010, feetY: 560, facing: -1 };
  const lines = senjaDarmaLines(story);
  const choices = senjaDarmaChoices(story);
  const opened = senjaDialogueOpen(world.dialogue, "Pak Darma", "darma", lines, choices, null, null);
  return opened;
}

function senjaShotTwo(world, story, pack) {
  senjaPackAdd(pack, "oilflask");
  senjaPackAdd(pack, "wick");
  pack.selected = 1;
  world.hero = { x: 880, feetY: 606, facing: -1 };
  const lines = senjaJournalLines();
  const choices = [
    { id: "tides", label: "Count the tides again" },
    { id: "close", label: "I know the numbers now" },
  ];
  const opened = senjaDialogueOpen(world.dialogue, "Keeper Journal", "journal", lines, choices, null, null);
  return opened;
}

function senjaShotThree(world, story, pack) {
  senjaPackAdd(pack, "oiledwick");
  senjaPackAdd(pack, "journal");
  pack.selected = 0;
  world.hero = { x: 640, feetY: 640, facing: -1 };
  return world.hero.x;
}

function senjaShotFour(world, story, pack) {
  senjaPackAdd(pack, "oiledwick");
  pack.selected = 0;
  world.hero = { x: 560, feetY: 640, facing: 1 };
  return world.hero.x;
}

function senjaPaintFrame(world, clock) {
  const pen = world.pen;
  const story = world.story;
  const backdrop = world.backdrops[story.scene];
  pen.drawImage(backdrop, 0, 0);
  senjaDoorPaint(pen, story.scene);
  senjaSpotHalosPaint(pen, world, clock);
  senjaFiguresPaint(pen, world, clock);
  senjaDialNumbersPaint(pen, world);
  senjaDialoguePaint(pen, world.dialogue, clock);
  senjaHudPaint(world, clock);
  const ended = story.finished ? senjaEndingPaint(pen, world, clock) : false;
  return ended;
}

function senjaLoop(world, now) {
  const clock = world.shotMode > 0 ? world.frozenClock : now;
  senjaPaintFrame(world, clock);
  const frozen = world.shotMode > 0;
  const again = frozen ? false : requestAnimationFrame(function (next) { senjaLoop(world, next); });
  return again;
}

function senjaBoot() {
  const canvas = document.getElementById("senjaStage");
  const world = senjaFreshWorld();
  world.canvas = canvas;
  world.pen = canvas.getContext("2d");
  world.backdrops = senjaBakeAll();
  window.__senjaWorld = world;
  const shot = senjaShotNumber();
  const shotOn = shot > 0;
  const applied = shotOn ? senjaApplyShot(world, shot) : 0;
  senjaPaintFrame(world, world.frozenClock);
  const loopStarted = shotOn ? false : requestAnimationFrame(function (next) { senjaLoop(world, next); });
  const ready = shotOn ? senjaMarkReady(world) : false;
  const started = loopStarted !== false || ready;
  world.started = started;
  senjaWireInput(world, canvas);
  return world;
}

function senjaMarkReady(world) {
  window.__shotReady = true;
  return true;
}

function senjaWireInput(world, canvas) {
  canvas.addEventListener("pointermove", function (event) {
    const point = senjaPointerScale(canvas, event.clientX, event.clientY);
    senjaPointerMove(world, point.x, point.y);
  });
  canvas.addEventListener("pointerdown", function (event) {
    const point = senjaPointerScale(canvas, event.clientX, event.clientY);
    senjaPointerClick(world, point.x, point.y);
  });
  document.addEventListener("keydown", function (event) {
    const tabbed = event.key === "Tab";
    const prevented = tabbed ? event.preventDefault() : false;
    senjaKeyPress(world, event.key);
  });
  return true;
}

document.addEventListener("DOMContentLoaded", function () {
  senjaBoot();
});
