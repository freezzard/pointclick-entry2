// Lanterns of Tanjung Senja, entry 2 — stage, hotspots and deeds.
//
// The stage owns what can be touched in each scene and what happens
// when Kirana touches it. A deed reads the story, moves an item,
// opens a dialogue, or walks to another scene. The stage also
// paints the living frame: doors, hotspot halos, dial numbers, the
// dialogue box, and the golden ending wash. The backdrops come
// from scenes.js and the figures from figures.js.
//
// Hotspot rectangles are generous on purpose. A point and click
// game is played by looking, and a target you must hunt pixel by
// pixel is a chore, not a puzzle. The first hotspot in the list
// wins a shared edge, so rectangles never swallow one another: the
// library door stops above the doormat, and the middle tide dial
// keeps its own rectangle clear of its neighbours.

function senjaHeroWalk(world, x, feetY) {
  const from = world.hero.x;
  world.hero.facing = x < from ? -1 : 1;
  world.hero.x = x;
  world.hero.feetY = feetY;
  senjaSoundStep(world.sound);
  return world.hero.x;
}

function senjaGroundY(scene) {
  const grounds = { pier: 560, library: 606, lanternroom: 640 };
  const ground = grounds[scene] !== undefined ? grounds[scene] : 560;
  return ground;
}

function senjaSay(world, speaker, portrait, lines, choices, onPick, onClose) {
  const opened = senjaDialogueOpen(world.dialogue, speaker, portrait, lines, choices, onPick, onClose);
  senjaSoundClick(world.sound);
  return opened;
}

function senjaSpotsFor(world) {
  const scene = world.story.scene;
  const byScene = {
    pier: senjaPierSpots,
    library: senjaLibrarySpots,
    lanternroom: senjaLanternSpots,
  };
  const maker = byScene[scene] !== undefined ? byScene[scene] : senjaPierSpots;
  const list = maker(world);
  return list;
}

function senjaPierSpots(world) {
  const story = world.story;
  const pack = world.pack;
  const list = [
    {
      id: "darma", x: 200, y: 380, w: 130, h: 130, verb: "Talk", label: "Pak Darma",
      deed: function () {
        senjaHeroWalk(world, 400, 560);
        const lines = senjaDarmaLines(story);
        const choices = senjaDarmaChoices(story);
        const pick = function (index, choice) {
          const answer = senjaDarmaAnswer(story, choice.id);
          senjaDialogueClose(world.dialogue);
          const leave = choice.id === "leave";
          const reopen = leave === false;
          const follow = reopen ? senjaSay(world, "Pak Darma", "darma", [answer], [], null, null) : 0;
          return follow;
        };
        senjaSay(world, "Pak Darma", "darma", lines, choices, pick, null);
        const first = story.spokenDarma === false;
        const marked = first ? senjaMarkStep(world.story, 1) : story.stepsDone;
        story.spokenDarma = true;
        return marked;
      },
    },
    {
      id: "librarydoor", x: 860, y: 380, w: 150, h: 132, verb: "Enter", label: "Library Door",
      deed: function () {
        senjaHeroWalk(world, 920, 560);
        const locked = story.keyTaken === false;
        const said = locked
          ? senjaSay(world, "Kirana", "kirana", ["Locked. The brass key sleeps under the doormat, Darma said."], [], null, null)
          : senjaLibraryEnter(world);
        return said;
      },
    },
    {
      id: "doormat", x: 872, y: 512, w: 136, h: 34, verb: "Take", label: "Doormat",
      deed: function () {
        senjaHeroWalk(world, 940, 560);
        const taken = story.keyTaken;
        const said = taken
          ? senjaSay(world, "Kirana", "kirana", ["Only dust and old salt under there now."], [], null, null)
          : senjaTakeKey(world);
        return said;
      },
    },
    {
      id: "crate", x: 1042, y: 462, w: 150, h: 100, verb: "Take", label: "Fish Crate",
      deed: function () {
        senjaHeroWalk(world, 1115, 560);
        const taken = story.flaskTaken;
        const said = taken
          ? senjaSay(world, "Kirana", "kirana", ["Empty crates and the smell of the morning catch."], [], null, null)
          : senjaTakeFlask(world);
        return said;
      },
    },
  ];
  return list;
}

function senjaTakeKey(world) {
  const story = world.story;
  story.keyTaken = true;
  senjaPackAdd(world.pack, "brasskey");
  senjaSoundPickup(world.sound);
  senjaSay(world, "Kirana", "kirana", ["The brass key. Cold, heavy, honest. Darma was right, as always."], [], null, null);
  const marked = senjaMarkStep(story, 2);
  return marked;
}

function senjaTakeFlask(world) {
  const story = world.story;
  story.flaskTaken = true;
  senjaPackAdd(world.pack, "oilflask");
  senjaSoundPickup(world.sound);
  senjaSay(world, "Kirana", "kirana", ["The oil flask. Stoppered tight, still warm from the sun."], [], null, null);
  const marked = senjaMarkStep(story, 3);
  return marked;
}

function senjaLibraryEnter(world) {
  world.story.scene = "library";
  world.hero = { x: 640, feetY: 606, facing: 1 };
  senjaSoundClick(world.sound);
  return world.story.scene;
}

function senjaLibrarySpots(world) {
  const story = world.story;
  const pack = world.pack;
  const list = [
    {
      id: "journal", x: 560, y: 420, w: 160, h: 52, verb: "Read", label: "Keeper Journal",
      deed: function () {
        senjaHeroWalk(world, 640, 606);
        const lines = senjaJournalLines();
        const choices = [
          { id: "tides", label: "Count the tides again" },
          { id: "close", label: "I know the numbers now" },
        ];
        const pick = function (index, choice) {
          senjaDialogueClose(world.dialogue);
          const again = choice.id === "tides";
          const follow = again ? senjaSay(world, "Keeper Journal", "journal", ["Three, then one, then four. The dials remember what the sea forgets."], [], null, null) : 0;
          return follow;
        };
        senjaSay(world, "Keeper Journal", "journal", lines, choices, pick, null);
        story.journalRead = true;
        const marked = senjaMarkStep(story, 4);
        return marked;
      },
    },
    {
      id: "wickshelf", x: 60, y: 140, w: 180, h: 150, verb: "Take", label: "Wick Shelf",
      deed: function () {
        senjaHeroWalk(world, 250, 606);
        const taken = story.wickTaken;
        const said = taken
          ? senjaSay(world, "Kirana", "kirana", ["Shelves of wicks, none brighter than the one I carry."], [], null, null)
          : senjaTakeWick(world);
        return said;
      },
    },
    {
      id: "lanternstairs", x: 840, y: 140, w: 380, h: 300, verb: "Climb", label: "Lantern Stairs",
      deed: function () {
        senjaHeroWalk(world, 1020, 606);
        world.story.scene = "lanternroom";
        world.hero = { x: 1000, feetY: 640, facing: -1 };
        senjaSoundClick(world.sound);
        return world.story.scene;
      },
    },
    {
      id: "window", x: 490, y: 110, w: 300, h: 260, verb: "Step Out", label: "Window to Pier",
      deed: function () {
        world.story.scene = "pier";
        world.hero = { x: 920, feetY: 560, facing: -1 };
        senjaSoundClick(world.sound);
        return world.story.scene;
      },
    },
  ];
  return list;
}

function senjaTakeWick(world) {
  const story = world.story;
  const pack = world.pack;
  const oiled = senjaPackHas(pack, "oilflask");
  story.wickTaken = true;
  senjaSoundPickup(world.sound);
  const granted = oiled ? senjaPackAdd(pack, "oiledwick") : senjaPackAdd(pack, "wick");
  const line = oiled
    ? "A cotton wick, dipped in the flask. It drinks the oil and glistens, ready for a flame."
    : "A dry cotton wick. It needs oil before it can burn.";
  senjaSay(world, "Kirana", "kirana", [line], [], null, null);
  const marked = senjaMarkStep(story, 5);
  return marked;
}

function senjaLanternSpots(world) {
  const story = world.story;
  const list = [
    {
      id: "dial1", x: 156, y: 476, w: 68, h: 68, verb: "Turn", label: "First Dial",
      deed: function () { return senjaTurnDial(world, 0); },
    },
    {
      id: "dial2", x: 256, y: 476, w: 68, h: 68, verb: "Turn", label: "Second Dial",
      deed: function () { return senjaTurnDial(world, 1); },
    },
    {
      id: "dial3", x: 356, y: 476, w: 68, h: 68, verb: "Turn", label: "Third Dial",
      deed: function () { return senjaTurnDial(world, 2); },
    },
    {
      id: "greatlantern", x: 548, y: 158, w: 184, h: 184, verb: "Light", label: "Great Lantern",
      deed: function () { return senjaLightLantern(world); },
    },
    {
      id: "downstairs", x: 900, y: 440, w: 300, h: 120, verb: "Descend", label: "Keeper Stairs",
      deed: function () {
        world.story.scene = "library";
        world.hero = { x: 1020, feetY: 606, facing: -1 };
        senjaSoundClick(world.sound);
        return world.story.scene;
      },
    },
  ];
  return list;
}

function senjaTurnDial(world, index) {
  const story = world.story;
  senjaHeroWalk(world, 290, 640);
  const current = story.dials[index];
  const next = (current % 5) + 1;
  story.dials[index] = next;
  senjaSoundClick(world.sound);
  const solved = story.dials[0] === 3 && story.dials[1] === 1 && story.dials[2] === 4;
  const announced = solved && story.dialsSolved === false ? senjaDialsSolved(world) : next;
  return announced;
}

function senjaDialsSolved(world) {
  const story = world.story;
  story.dialsSolved = true;
  senjaSoundChime(world.sound);
  senjaSay(world, "Kirana", "kirana", ["Three, one, four. The dials click into place and the housing opens."], [], null, null);
  const marked = senjaMarkStep(story, 6);
  return marked;
}

function senjaLightLantern(world) {
  const story = world.story;
  const pack = world.pack;
  senjaHeroWalk(world, 640, 640);
  const lit = story.lanternLit;
  const done = lit ? senjaSay(world, "Kirana", "kirana", ["It burns steady and gold. The fleet will see it for miles."], [], null, null) : senjaLightAttempt(world);
  return done;
}

function senjaLightAttempt(world) {
  const story = world.story;
  const pack = world.pack;
  const oiled = senjaPackHas(pack, "oiledwick");
  const dry = senjaPackHas(pack, "wick");
  const solved = story.dialsSolved;
  const blocked = solved === false;
  const lit = oiled && solved ? senjaLanternIgnite(world) : senjaLightRefusal(world, blocked, oiled, dry);
  return lit;
}

function senjaLightRefusal(world, blocked, oiled, dry) {
  const line = blocked
    ? "The housing is shut tight. The tide dials must read three, one, four first."
    : dry
      ? "The wick is dry. It needs oil before it can burn."
      : oiled
        ? "The wick is ready, but the housing is still shut."
        : "I need an oiled wick. The shelf in the library holds cotton, and my flask holds oil.";
  const said = senjaSay(world, "Kirana", "kirana", [line], [], null, null);
  return said;
}

function senjaLanternIgnite(world) {
  const story = world.story;
  story.lanternLit = true;
  story.finished = true;
  senjaSoundChime(world.sound);
  senjaSay(world, "Kirana", "kirana", ["Light! The Great Lantern burns gold over the whole bay. The fleet is coming home."], [], null, null);
  const marked = senjaMarkStep(story, 7);
  return marked;
}

function senjaDoorPaint(pen, scene) {
  const pierDoor = scene === "pier";
  const painted = pierDoor ? senjaArchedDoorPaint(pen, 860, 380, 150, 132, "#2e5a8a") : false;
  return painted;
}

function senjaArchedDoorPaint(pen, x, y, w, h, fill) {
  senjaOutlinedRect(pen, x, y, w, h, fill, 4);
  pen.beginPath();
  pen.arc(x + w / 2, y, w / 2, Math.PI, 0);
  pen.fillStyle = fill;
  pen.fill();
  pen.strokeStyle = SENJA_INK;
  pen.lineWidth = 4;
  pen.stroke();
  senjaOutlinedDisc(pen, x + w - 22, y + h / 2, 9, "#ffd94a", 3);
  pen.strokeStyle = "#ffd97a";
  pen.lineWidth = 3;
  pen.beginPath();
  pen.moveTo(x + 12, y + 14);
  pen.lineTo(x + 12, y + h - 12);
  pen.moveTo(x + w - 12, y + 14);
  pen.lineTo(x + w - 12, y + h - 12);
  pen.stroke();
  return { x: x, y: y };
}

function senjaSpotHalosPaint(pen, world, clock) {
  const spots = senjaSpotsFor(world);
  const pulse = 0.6 + 0.4 * Math.sin(clock / 300);
  let index = 0;
  while (index < spots.length) {
    const spot = spots[index];
    const cx = spot.x + spot.w / 2;
    const cy = spot.y + spot.h / 2;
    const hovered = world.pointer.hoverSpot !== null && world.pointer.hoverSpot.id === spot.id;
    const alpha = hovered ? 0.95 : 0.45 + 0.25 * pulse;
    pen.save();
    pen.globalAlpha = alpha;
    senjaGlow(pen, cx, cy, Math.max(spot.w, spot.h) * 0.62, "#fff3cf");
    pen.restore();
    pen.save();
    pen.globalAlpha = 1;
    pen.strokeStyle = hovered ? "#ffd94a" : "#fffbe0";
    pen.lineWidth = hovered ? 4 : 3;
    pen.beginPath();
    pen.arc(cx, cy, Math.max(spot.w, spot.h) * 0.5 + 6, 0, Math.PI * 2);
    pen.stroke();
    pen.restore();
    index += 1;
  }
  return spots.length;
}

function senjaDialNumbersPaint(pen, world) {
  const room = world.story.scene === "lanternroom";
  const painted = room ? senjaDialNumbersDraw(pen, world.story.dials) : false;
  return painted;
}

function senjaDialNumbersDraw(pen, dials) {
  let index = 0;
  while (index < 3) {
    const cx = 190 + index * 100;
    pen.font = "700 34px Georgia, serif";
    pen.fillStyle = "#241a12";
    pen.textAlign = "center";
    pen.fillText(String(dials[index]), cx, 522);
    pen.textAlign = "left";
    index += 1;
  }
  return dials.length;
}

function senjaEndingPaint(pen, world, clock) {
  pen.fillStyle = "rgba(255, 190, 60, 0.22)";
  pen.fillRect(0, 0, 1280, 720);
  senjaPlate(pen, 340, 56, 600, 100, SENJA_CREAM);
  senjaText(pen, "THE LANTERN BURNS", 400, 98, 30, "#7a4a12", true);
  senjaText(pen, "The fleet is coming home. Click anywhere to play again.", 400, 132, 18, "#241a12", false);
  return true;
}
