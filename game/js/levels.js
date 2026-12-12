"use strict";
/* LANTERNFOX level catalogue: 24 levels in 3 gardens, 72 medals, 4 tools, 3 modes. */
var LF = window.LF || {};
window.LF = LF;

LF.GARDENS = [
  { id: 1, name: "Dawn Hedge", short: "DAWN", hedge: "#2e5e3a", hedgeLight: "#3e7a4c",
    path: "#e8cf9e", sky: "#f7e8c3", accent: "#c97b4a", multiplier: 1, lantern: 5,
    blurb: "Learn the Glow economy: dead ends pay." },
  { id: 2, name: "Twilight Orchard", short: "TWILIGHT", hedge: "#4a3a6b", hedgeLight: "#5b4a7a",
    path: "#e3d3b8", sky: "#efe0d2", accent: "#b5654d", multiplier: 2, lantern: 5,
    blurb: "Shifting hedges open and close on a 20s clock." },
  { id: 3, name: "Midnight Conservatory", short: "MIDNIGHT", hedge: "#1f4d4a", hedgeLight: "#2c6b64",
    path: "#e6d7b4", sky: "#e9e4cd", accent: "#c97b4a", multiplier: 3, lantern: 4,
    blurb: "Bramble gates, brass keys and the Hedge Warden." }
];

LF.LEVEL_SIZES = [
  11, 13, 15, 15, 17, 17, 19, 19,
  19, 21, 21, 23, 23, 25, 25, 27,
  25, 27, 27, 29, 29, 31, 31, 31
];

LF.LEVEL_NAMES = [
  "First Glow", "Hedge School", "Shears Lesson", "Acorn Corner",
  "Firefly Post", "Two Wrong Turns", "Dawn Gate", "Hedge Crown",
  "Orchard Door", "Plum Shadows", "The 20-Second Hedge", "Threadbare",
  "Key in the Dark", "Shifting Rows", "Twilight Toll", "Orchard Heart",
  "Conservatory Door", "Warden's Round", "Glasshouse Rows", "Bramble Lock",
  "Lantern Short", "The Long Detour", "Midnight Toll", "The Golden Gate"
];

LF.TOOLS = [
  { id: "shears", name: "Hedge Shears", key: "1", unlock: 1, cost: "3 GLOW",
    blurb: "Burn a shortcut through one hedge" },
  { id: "scout", name: "Firefly Scout", key: "2", unlock: 5, cost: "2 CHARGES",
    blurb: "Firefly inks the map ahead of you" },
  { id: "thread", name: "Compass Thread", key: "3", unlock: 9, cost: "-5,000 PTS",
    blurb: "Golden thread on the true route, 5s" },
  { id: "key", name: "Brass Key", key: "4", unlock: 13, cost: "FIND IT",
    blurb: "Opens the locked bramble gate" }
];

LF.MODES = [
  { id: "campaign", name: "Campaign", blurb: "24 levels, 3 gardens, 72 medals" },
  { id: "sprint", name: "Sprint", blurb: "One seeded maze vs par, pure race" },
  { id: "endless", name: "Endless Hedge", blurb: "Lantern timer dies unless Glow feeds it" }
];

LF.MEDAL_KINDS = [
  { id: "swift", name: "Swift", glyph: "S", blurb: "Finish under par time" },
  { id: "surefoot", name: "Surefoot", glyph: "F", blurb: "Finish under par steps" },
  { id: "lantern", name: "Lantern", glyph: "L", blurb: "Bank all Glow + find the secret" }
];

LF.TOTAL_LEVELS = 24;
LF.TOTAL_MEDALS = 72;
LF.GLOW_PER_SHORTCUT = 3;

LF.levelDef = function levelDef(levelNumber) {
  var n = Math.max(1, Math.min(LF.TOTAL_LEVELS, levelNumber));
  var gardenIndex = Math.floor((n - 1) / 8);
  return {
    number: n,
    name: LF.LEVEL_NAMES[n - 1],
    garden: LF.GARDENS[gardenIndex],
    gardenIndex: gardenIndex,
    size: LF.LEVEL_SIZES[n - 1],
    seed: 1000 + n * 7919,
    shifting: n >= 9,
    gated: n >= 13,
    warden: n >= 17,
    parFactor: gardenIndex === 0 ? 1.8 : gardenIndex === 1 ? 1.6 : 1.45
  };
};

LF.toolUnlocked = function toolUnlocked(tool, levelNumber) {
  return levelNumber >= tool.unlock;
};
