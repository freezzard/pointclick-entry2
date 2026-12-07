// Lanterns of Tanjung Senja, entry 2 — story state and words.
//
// Kirana keeps the floating lantern library at Tanjung Senja. The
// Great Lantern went dark at dusk and the fishing fleet comes home
// at dawn. She must talk to old Pak Darma, find the brass key, oil
// a cotton wick, read the keeper rhyme, set three tide dials to
// 3-1-4, and relight the Great Lantern before the fleet arrives.
//
// The story object is plain data: which scene Kirana stands in,
// which deeds are done, which dials show which numbers. Every deed
// in stage.js reads and writes this object and nothing else, so a
// playthrough can be replayed by clicking the same hotspots in the
// same order and the ending always arrives the same way.

function senjaFreshStory() {
  const story = {
    scene: "pier",
    stepsDone: 0,
    spokenDarma: false,
    keyTaken: false,
    flaskTaken: false,
    wickTaken: false,
    journalRead: false,
    dials: [1, 1, 1],
    dialsSolved: false,
    lanternLit: false,
    finished: false,
    hintCount: 0,
  };
  return story;
}

function senjaMarkStep(story, target) {
  const behind = story.stepsDone < target;
  const moved = behind ? target : story.stepsDone;
  story.stepsDone = moved;
  return story.stepsDone;
}

function senjaDarmaLines(story) {
  const firstTalk = story.spokenDarma === false;
  const opening = firstTalk
    ? ["Kirana. The Great Lantern is dark and the fleet sails home by its light. You are the keeper now. Do what the old keepers did."]
    : ["The fleet is out there in the dark, girl. Light the lantern and they will find the pier."];
  return opening;
}

function senjaDarmaChoices(story) {
  const choices = [
    { id: "key", label: "Where is the brass key?" },
    { id: "rhyme", label: "What does the rhyme say?" },
    { id: "leave", label: "I will light it. Wait." },
  ];
  return choices;
}

function senjaDarmaAnswer(story, choiceId) {
  const byKey = choiceId === "key";
  const byRhyme = choiceId === "rhyme";
  const keyLine = "Under the doormat of the library, where it always was. The door will not open without it.";
  const rhymeLine = "Three tides, one lantern: three, then one, then four. The dials remember what the sea forgets.";
  const fallback = "Go on, then. The dark does not wait for keepers.";
  const picked = byKey ? keyLine : byRhyme ? rhymeLine : fallback;
  return picked;
}

function senjaJournalLines() {
  const lines = [
    "Keeper rhyme, page nine: when the third tide turns, count three, then one, then four, and the Great Lantern wakes.",
  ];
  return lines;
}

function senjaHintLine(story) {
  const step = story.stepsDone;
  const hints = [
    "Talk to Pak Darma on the pier. He knows where the key sleeps.",
    "The brass key hides under the library doormat.",
    "Take the oil flask from the fish crate, then open the library door.",
    "Read the keeper journal in the library. The rhyme is the combination.",
    "Take a cotton wick from the shelf and oil it with the flask.",
    "Set the three tide dials to 3, then 1, then 4.",
    "Use the oiled wick on the Great Lantern and light it.",
    "The lantern burns. The fleet is coming home.",
  ];
  const capped = step >= hints.length ? hints.length - 1 : step;
  const line = hints[capped];
  return line;
}

function senjaShotPreset(story, shot) {
  const presets = {
    1: { scene: "pier", stepsDone: 1 },
    2: { scene: "library", stepsDone: 3 },
    3: { scene: "lanternroom", stepsDone: 5 },
    4: { scene: "lanternroom", stepsDone: 7 },
  };
  const preset = presets[shot];
  const known = preset !== undefined;
  const chosen = known ? preset : presets[1];
  story.scene = chosen.scene;
  story.stepsDone = chosen.stepsDone;
  const secondShot = shot === 2;
  const thirdShot = shot === 3;
  const fourthShot = shot === 4;
  const lit = fourthShot;
  story.keyTaken = true;
  story.flaskTaken = true;
  story.spokenDarma = true;
  story.journalRead = secondShot || thirdShot || fourthShot;
  story.wickTaken = thirdShot || fourthShot;
  story.dials = fourthShot ? [3, 1, 4] : [3, 1, 1];
  story.dialsSolved = fourthShot;
  story.lanternLit = lit;
  story.finished = lit;
  return story.scene;
}
