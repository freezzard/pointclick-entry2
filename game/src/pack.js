// Lanterns of Tanjung Senja, entry 2 — the satchel.
//
// Kirana carries at most four objects. Each object has an id, a
// short name, a bright icon colour, and a one-line description the
// dialogue box can quote. The pack keeps the selected slot so the
// player can arm an object with keys 1 to 4 and then click a
// hotspot to use it on the world. Using the wrong object on a
// hotspot answers with a plain line instead of failing silently.

const SENJA_ITEM_DEFS = {
  brasskey: { name: "Brass Key", color: "#ffd94a", line: "Cold, heavy, honest. It opens the library door." },
  oilflask: { name: "Oil Flask", color: "#ff8c42", line: "Lantern oil, stoppered tight. It smells of warm nuts." },
  wick: { name: "Cotton Wick", color: "#fffbe0", line: "A dry cotton wick. It drinks oil like a thirsty root." },
  oiledwick: { name: "Oiled Wick", color: "#ffe08a", line: "The wick glistens with oil. Ready for a flame." },
  journal: { name: "Keeper Journal", color: "#cfe8ff", line: "Page nine holds the rhyme: three, one, four." },
};

function senjaFreshPack() {
  const pack = {
    items: [],
    selected: 0,
  };
  return pack;
}

function senjaPackHas(pack, id) {
  const found = pack.items.indexOf(id) >= 0;
  return found;
}

function senjaPackAdd(pack, id) {
  const already = senjaPackHas(pack, id);
  const full = pack.items.length >= 4;
  const blocked = already || full;
  const added = blocked ? false : senjaPackPush(pack, id);
  return added;
}

function senjaPackPush(pack, id) {
  pack.items.push(id);
  pack.selected = pack.items.length - 1;
  return true;
}

function senjaPackRemove(pack, id) {
  const at = pack.items.indexOf(id);
  const missing = at < 0;
  const removed = missing ? false : senjaPackCut(pack, at);
  return removed;
}

function senjaPackCut(pack, at) {
  pack.items.splice(at, 1);
  const over = pack.selected >= pack.items.length;
  const clamped = over ? Math.max(0, pack.items.length - 1) : pack.selected;
  pack.selected = clamped;
  return true;
}

function senjaPackSelectedId(pack) {
  const empty = pack.items.length === 0;
  const id = empty ? "" : pack.items[pack.selected];
  return id;
}

function senjaPackSelect(pack, slot) {
  const valid = slot >= 0 && slot < pack.items.length;
  const moved = valid ? senjaPackSetSelected(pack, slot) : pack.selected;
  return moved;
}

function senjaPackSetSelected(pack, slot) {
  pack.selected = slot;
  return pack.selected;
}

function senjaPackItemDef(id) {
  const def = SENJA_ITEM_DEFS[id];
  const known = def !== undefined;
  const picked = known ? def : { name: id, color: "#ffffff", line: "" };
  return picked;
}
