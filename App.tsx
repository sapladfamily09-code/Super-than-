import { useEffect, useRef, useState, useCallback } from "react";
import { Play, Volume2, VolumeX, Pause, RotateCcw, ChevronRight, Trophy, Heart, Coins, Timer, Flag, Wifi, WifiOff, Maximize, Minimize, Gamepad2, Smartphone } from "lucide-react";
import heroCharacterUrl from "./81f60e1877722052-super_than_character.png";
import heroRunSheetUrl from "./f49fbcc28ce48c23-super_than_run_sheet.png";
import pingganUrl from "./90e61fbe4149e977-pinggan_kalaban.png";
import kawaliUrl from "./feb381c875166e13-kawali_powerup.png";
import pandesalUrl from "./ef7586635a67633a-pandesal_jump.png";
import chickenUrl from "./4a1b79bb4b56128d-fried_chicken_buhay.png";
import coronaUrl from "./098270bc4804b396-coronavirus_kalaban.png";
import vitaminUrl from "./8dd999cf484e90a0-vitamin_shield.png";
import bossPingganUrl from "./cf07049b18742b7f-higanteng_pinggan.png";
import giantKawaliUrl from "./e9b56ba8a48d60b6-higanteng_kawali.png";
/* 🔥 gintong pana na may apoy ang arrow (third image) */
import panaUrl from "./fff9f4b513b2175c-pana_apoy.png";
/* 🦠 HIGANTENG CORONAVIRUS (Level 29 final boss): solid magenta ang
   background ng sprite — tinatanggal ito ng makeHeroSprite chroma-key
   sa load, kaya walang pink box na lalabas sa laro. */
import giantCoronaUrl from "./02891661a763ccf4-image_80161c3ad42d.webp";
/* 🎯 SUPER BOGA (kakampi sa Level 29): mahabang buhok, brown shirt,
   may sniper. Magenta ang background — tinatanggal ng makeHeroSprite
   chroma-key sa load, kaya walang pink box. Nakaharap siya pakanan. */
import bogaUrl from "./8b8d15e99ed90227-image_0634071b8429.webp";
/* 🐊 PRESIDENT CROCODILE (Level 35 boss): higanteng buwaya na naka-
   barong at presidential sash. Magenta ang background — tinatanggal
   ng makeHeroSprite chroma-key sa load, kaya walang pink box. */
import crocUrl from "./cf6c90711efe41cd-image_2e7c09f3c0b7.webp";
/* ⚔️ SUPER JUAN (kakampi sa Level 35): pulang shirt, may nagliliwanag
   na asul na mahiwagang espada. Magenta ang background — tinatanggal
   ng makeHeroSprite chroma-key sa load, kaya walang pink box.
   Nakaharap siya pakanan, tulad ni Boga. */
import juanUrl from "./a91bb6b945664a58-image_cbaff5a0b78f.webp";
/* 👊 SUPER GANGSTER: bandana + Thug Life tattoo, magenta bg, nakaharap
   pakaliwa kaya ipi-flip horizontally sa makeHeroSprite para pakanan. */
import gangsterUrl from "./2b371a8db94914c6-image_4aea8ddf4918.webp";
/* 🌀 SUPER TUSO: white hoodie, magenta bg, chroma-key tanggal. */
import tusoUrl from "./8fdeb69394aeb750-image_a40d83d55acd.webp";
/* 💰 SUPER MAFIA: leather jacket + sunglasses, magenta bg, ipi-flip
   horizontally para nakaharap pakanan tulad ng iba. */
import mafiaUrl from "./f3907a5e5b4878ce-image_793917232e4d.webp";
/* 🗣️ BOSES pag nasasaktan: WALA nang mp3 clip (pangit daw!) —
   speechSynthesis TTS na ang sisigaw, tingnan ang playHurtVoice. */

/* ---------------- types ---------------- */
type Screen = "menu" | "playing" | "paused" | "complete" | "over" | "win";
/* 🛍️ SKIN CHARACTERS: si Than libre, sina Boga at Juan binibili ng
   naipong coins sa Tindahan. Ang suot na skin ang playable sa lahat
   ng level. */
type SkinId = "than" | "boga" | "juan" | "gangster" | "tuso" | "mafia";
const SKIN_IDS: SkinId[] = ["than", "boga", "juan", "gangster", "tuso", "mafia"];
const SKIN_PRICE: Record<SkinId, number> = { than: 0, boga: 500, juan: 1000, gangster: 1500, tuso: 2000, mafia: 3000 };
const SKIN_NAME: Record<SkinId, string> = { than: "⭐ Super Than", boga: "🎯 Super Boga", juan: "⚔️ Super Juan", gangster: "👊 Super Gangster", tuso: "🌀 Super Tuso", mafia: "💰 Super Mafia" };
type OwnedSkins = Record<Exclude<SkinId, "than">, boolean>;
const emptyOwned = (): OwnedSkins => ({ boga: false, juan: false, gangster: false, tuso: false, mafia: false });
/* 🛒 KALAKASAN ng tatlo sa SHOP: base % bago ang upgrade.
   Si Super Than, ang taas ng talon niya ay 20% talaga.
   LAHAT ng stat pwede i-upgrade: +5% bawat upgrade hanggang 100%,
   bayad ay 50, 100, 150... coins (tumataas kada upgrade). */
type StatKey = "talon" | "bilis" | "lakas" | "buhay";
const STAT_KEYS: StatKey[] = ["talon", "bilis", "lakas", "buhay"];
const BASE_STATS: Record<SkinId, Record<StatKey, number>> = {
  than: { talon: 20, bilis: 10, lakas: 10, buhay: 10 },
  boga: { talon: 10, bilis: 15, lakas: 30, buhay: 10 },
  juan: { talon: 15, bilis: 20, lakas: 25, buhay: 20 },
  gangster: { talon: 15, bilis: 20, lakas: 35, buhay: 20 },
  tuso: { talon: 30, bilis: 35, lakas: 20, buhay: 15 },
  mafia: { talon: 15, bilis: 15, lakas: 40, buhay: 35 },
};
const STAT_LABEL: Record<SkinId, Record<StatKey, string>> = {
  than: { talon: "⬆️ Talon", bilis: "💨 Bilis", lakas: "🔥 Lakas Pana", buhay: "❤️ Buhay" },
  boga: { talon: "⬆️ Talon", bilis: "💨 Bilis", lakas: "🎯 Lakas Sniper", buhay: "❤️ Buhay" },
  juan: { talon: "⬆️ Talon", bilis: "💨 Bilis", lakas: "⚔️ Lakas Sword", buhay: "🛡️ Shield" },
  gangster: { talon: "⬆️ Talon", bilis: "💨 Bilis", lakas: "👊 Lakas Suntok", buhay: "❤️ Buhay" },
  tuso: { talon: "⬆️ Talon", bilis: "💨 Bilis", lakas: "🌀 Lakas Daya", buhay: "❤️ Buhay" },
  mafia: { talon: "⬆️ Talon", bilis: "💨 Bilis", lakas: "💰 Lakas Mafia", buhay: "🛡️ Shield" },
};
type Upgrades = Record<SkinId, Record<StatKey, number>>;
const emptyUpgrades = (): Upgrades => ({
  than: { talon: 0, bilis: 0, lakas: 0, buhay: 0 },
  boga: { talon: 0, bilis: 0, lakas: 0, buhay: 0 },
  juan: { talon: 0, bilis: 0, lakas: 0, buhay: 0 },
  gangster: { talon: 0, bilis: 0, lakas: 0, buhay: 0 },
  tuso: { talon: 0, bilis: 0, lakas: 0, buhay: 0 },
  mafia: { talon: 0, bilis: 0, lakas: 0, buhay: 0 },
});
const effStat = (up: Upgrades, id: SkinId, key: StatKey) =>
  Math.min(100, BASE_STATS[id][key] + (up[id]?.[key] ?? 0));
const upgradeCost = (up: Upgrades, id: SkinId, key: StatKey) =>
  50 + Math.floor((up[id]?.[key] ?? 0) / 5) * 50; // 50, 100, 150...
/* 🗣️ Sigaw pag nasasaktan: si Than mataas at exaggerated, si Boga
   mababa at matigas, si Juan pang-bayani. Ito rin ang speech bubble. */
const HURT_SHOUT: Record<SkinId, { text: string; pitch: number; rate: number; color: string }> = {
  than: { text: "AYYYYY! GE ATAYYYYY!!!", pitch: 1.4, rate: 0.95, color: "#e11d48" },
  boga: { text: "ARAY! TINAMAAN AKO!", pitch: 0.7, rate: 0.92, color: "#b45309" },
  juan: { text: "ARAY! LALABAN PA RIN AKO!", pitch: 1.0, rate: 0.98, color: "#1d4ed8" },
  gangster: { text: "ARAY! GE ATAY!", pitch: 0.6, rate: 0.92, color: "#111827" },
  tuso: { text: "AY! NADAYA AKO!", pitch: 1.2, rate: 1.02, color: "#0f766e" },
  mafia: { text: "ARAY! MAGBABAYAD KA!", pitch: 0.5, rate: 0.88, color: "#713f12" },
};
/* 🗣️ BOSES LAHAT: iba-iba ang timbre bawat nagsasalita.
   Than mataas/makulit (1.4) · Boga mababa/matigas (0.7) ·
   Juan pang-bayani (1.0) · Boss sobrang baba (0.4). */
type VoiceWho = SkinId | "boss";
const VOICE_PROFILE: Record<VoiceWho, { pitch: number; rate: number; color: string }> = {
  than: { pitch: 1.4, rate: 0.98, color: "#e11d48" },
  boga: { pitch: 0.7, rate: 0.92, color: "#b45309" },
  juan: { pitch: 1.0, rate: 0.98, color: "#1d4ed8" },
  gangster: { pitch: 0.6, rate: 0.92, color: "#111827" },
  tuso: { pitch: 1.2, rate: 1.02, color: "#0f766e" },
  mafia: { pitch: 0.5, rate: 0.88, color: "#713f12" },
  boss: { pitch: 0.4, rate: 0.82, color: "#7f1d1d" },
};
const START_LINE: Record<SkinId, string> = {
  than: "Tara, laban na!",
  boga: "Naka-aim na ako.",
  juan: "Handa na ang sword ko!",
  gangster: "Gangster na ito!",
  tuso: "Hindi mo ako mahuhuli!",
  mafia: "Ako ang boss dito.",
};
const WIN_LINE: Record<SkinId, string> = {
  than: "Panalo!",
  boga: "Tapos ang trabaho.",
  juan: "Tagumpay!",
  gangster: "Thug life!",
  tuso: "Tuso wins!",
  mafia: "Mafia ang hari!",
};
const BOSS_LINE: Record<"pinggan" | "corona" | "croc", string> = {
  pinggan: "Ako ang higanteng pinggan!",
  corona: "Ubo, lagnat, sipon!",
  croc: "Ako ang Presidente Buwaya!",
};
type PlatKind = "ground" | "brick" | "block" | "pipe" | "bonus" | "used" | "wood";
interface Plat { x: number; y: number; w: number; h: number; kind: PlatKind }
interface Coin { x: number; y: number; taken: boolean; phase: number }
type EnemyKind = "pinggan" | "manok" | "baboy" | "aso" | "pusa" | "langgam" | "bubuyog" | "gagamba" | "paniki" | "daga" | "ahas" | "croc" | "corona" | "multo" | "tiyanak" | "dwende" | "kapre" | "tikbalang" | "aswang" | "manananggal" | "sirena" | "isda" | "alimango" | "pusit" | "robot" | "zombie" | "bampira" | "mummy" | "alien" | "dragon" | "ipis" | "lipadbuwaya";
type FoeMove = "walk" | "fly" | "hop" | "fast" | "tank" | "shoot" | "hide";
type FoeShape = "beast" | "bird" | "bug" | "ghost" | "fish" | "human" | "dragon" | "snake" | "robot";
interface FoeDef { id: EnemyKind; name: string; unlock: number; move: FoeMove; hp: number; speed: number; color: string; accent: string; shape: FoeShape }
/* 🐾 BAGONG KALABAN hanggang Lv500: unti-unting nag-a-unlock habang
   umaakyat ang level. Bawat isa may sariling galaw: lumilipad,
   tumatalon, mabilis, makunat (tank), bumaril, o nagtatago. */
const FOES: FoeDef[] = [
  { id: "pinggan", name: "Pinggan", unlock: 1, move: "walk", hp: 1, speed: 1, color: "#f8fafc", accent: "#94a3b8", shape: "beast" },
  { id: "manok", name: "Manok Galit", unlock: 3, move: "hop", hp: 1, speed: 1.15, color: "#f97316", accent: "#dc2626", shape: "bird" },
  { id: "baboy", name: "Baboy", unlock: 7, move: "tank", hp: 3, speed: 0.62, color: "#f9a8d4", accent: "#db2777", shape: "beast" },
  { id: "aso", name: "Aso", unlock: 12, move: "fast", hp: 1, speed: 1.55, color: "#b45309", accent: "#451a03", shape: "beast" },
  { id: "pusa", name: "Pusa", unlock: 18, move: "hop", hp: 2, speed: 1.3, color: "#f59e0b", accent: "#7c2d12", shape: "beast" },
  { id: "langgam", name: "Higanteng Langgam", unlock: 24, move: "fast", hp: 2, speed: 1.45, color: "#7f1d1d", accent: "#111827", shape: "bug" },
  { id: "bubuyog", name: "Bubuyog", unlock: 32, move: "fly", hp: 1, speed: 1.5, color: "#facc15", accent: "#111827", shape: "bug" },
  { id: "gagamba", name: "Gagamba", unlock: 40, move: "hide", hp: 2, speed: 1.1, color: "#312e81", accent: "#a78bfa", shape: "bug" },
  { id: "paniki", name: "Paniki", unlock: 50, move: "fly", hp: 2, speed: 1.6, color: "#4c1d95", accent: "#f472b6", shape: "bird" },
  { id: "daga", name: "Daga", unlock: 60, move: "fast", hp: 2, speed: 1.7, color: "#6b7280", accent: "#f9a8d4", shape: "beast" },
  { id: "ahas", name: "Ahas", unlock: 72, move: "shoot", hp: 2, speed: 0.95, color: "#16a34a", accent: "#fde047", shape: "snake" },
  { id: "croc", name: "Buwaya", unlock: 84, move: "tank", hp: 4, speed: 0.85, color: "#15803d", accent: "#fde68a", shape: "beast" },
  { id: "corona", name: "Coronavirus", unlock: 6, move: "hop", hp: 1, speed: 1.2, color: "#a3e635", accent: "#65a30d", shape: "bug" },
  { id: "multo", name: "Multo", unlock: 96, move: "hide", hp: 3, speed: 1.05, color: "#e0f2fe", accent: "#38bdf8", shape: "ghost" },
  { id: "tiyanak", name: "Tiyanak", unlock: 110, move: "hop", hp: 3, speed: 1.35, color: "#fca5a5", accent: "#7f1d1d", shape: "human" },
  { id: "dwende", name: "Dwende", unlock: 124, move: "shoot", hp: 3, speed: 0.9, color: "#65a30d", accent: "#dc2626", shape: "human" },
  { id: "kapre", name: "Kapre", unlock: 140, move: "tank", hp: 6, speed: 0.58, color: "#44403c", accent: "#f97316", shape: "human" },
  { id: "tikbalang", name: "Tikbalang", unlock: 156, move: "fast", hp: 4, speed: 1.65, color: "#92400e", accent: "#111827", shape: "beast" },
  { id: "aswang", name: "Aswang", unlock: 172, move: "fly", hp: 4, speed: 1.55, color: "#581c87", accent: "#f43f5e", shape: "human" },
  { id: "manananggal", name: "Manananggal", unlock: 190, move: "fly", hp: 5, speed: 1.45, color: "#9f1239", accent: "#fda4af", shape: "human" },
  { id: "sirena", name: "Sirena", unlock: 208, move: "shoot", hp: 4, speed: 1, color: "#0ea5e9", accent: "#f472b6", shape: "fish" },
  { id: "isda", name: "Higanteng Isda", unlock: 226, move: "hop", hp: 5, speed: 1.1, color: "#0284c7", accent: "#facc15", shape: "fish" },
  { id: "alimango", name: "Alimango", unlock: 244, move: "tank", hp: 6, speed: 0.72, color: "#dc2626", accent: "#fdba74", shape: "bug" },
  { id: "pusit", name: "Pusit", unlock: 262, move: "shoot", hp: 5, speed: 1.05, color: "#c026d3", accent: "#f0abfc", shape: "fish" },
  { id: "robot", name: "Robot", unlock: 282, move: "shoot", hp: 6, speed: 0.82, color: "#94a3b8", accent: "#ef4444", shape: "robot" },
  { id: "zombie", name: "Zombie", unlock: 302, move: "tank", hp: 7, speed: 0.66, color: "#4d7c0f", accent: "#365314", shape: "human" },
  { id: "bampira", name: "Bampira", unlock: 324, move: "fly", hp: 6, speed: 1.5, color: "#1f2937", accent: "#dc2626", shape: "human" },
  { id: "mummy", name: "Mummy", unlock: 346, move: "tank", hp: 8, speed: 0.6, color: "#e7e5e4", accent: "#a8a29e", shape: "human" },
  { id: "alien", name: "Alien", unlock: 370, move: "shoot", hp: 7, speed: 1.15, color: "#22c55e", accent: "#a3e635", shape: "human" },
  { id: "dragon", name: "Dragon Maliit", unlock: 396, move: "fly", hp: 8, speed: 1.35, color: "#dc2626", accent: "#f59e0b", shape: "dragon" },
  { id: "ipis", name: "Higanteng Ipis", unlock: 424, move: "fast", hp: 7, speed: 1.6, color: "#78350f", accent: "#451a03", shape: "bug" },
  { id: "lipadbuwaya", name: "Buwayang Lumilipad", unlock: 452, move: "fly", hp: 9, speed: 1.3, color: "#16a34a", accent: "#fde047", shape: "dragon" },
];
const foeDef = (id: EnemyKind): FoeDef => FOES.find((f) => f.id === id) ?? FOES[0];
const foesForLevel = (level: number) => FOES.filter((f) => f.unlock <= level);
interface Enemy { x: number; y: number; vx: number; alive: boolean; kind: EnemyKind; minX: number; maxX: number; squish: number; wob: number; spawned?: boolean; stun?: number; hp: number; maxHp: number; baseY: number; shootCd?: number; hurtCd?: number }
interface Item { x: number; y: number; vx: number; vy: number; active: boolean; kind: "sili" | "kawali" | "pandesal" | "chicken" | "vitamin" | "giantKawali" | "pana"; wob: number; baseY: number; respawn?: boolean }
interface Arrow { x: number; y: number; vx: number; vy: number; life: number }
interface PlateProj { x: number; y: number; vx: number; vy: number; spin: number; life: number; virus?: boolean; kind?: "money" | "paper" | "goo" }
interface Boss { x: number; y: number; vx: number; vy: number; hp: number; maxHp: number; active: boolean; defeated: boolean; face: number; wob: number; throwCd: number; jumpCd: number; hurtCd: number; hurtFlash: number; grounded: boolean; slam: number; kind: "pinggan" | "corona" | "croc"; foe: EnemyKind; bossName: string; spawnCd: number; atkCd: number; atkStep: number }
/* 🎯 Super Boga: kakamping sniper sa Level 29 lang. Hindi siya
   namamatay — natatabig lang (knockback + saglit na hilo). */
interface Boga { x: number; y: number; vx: number; vy: number; face: number; grounded: boolean; shootCd: number; muzzle: number; stun: number; knockCd: number; runAnim: number; aimX: number; aimY: number; hasAim: boolean; boost?: number }
interface Tracer { x1: number; y1: number; x2: number; y2: number; life: number }
/* ⚔️ Super Juan: kakampi sa Level 35 lang, kasama ni Super Boga.
   Ang mahiwagang espada niya ay nagbabagong-anyo sa cycle:
   espada (slash wave) → latigo → pana → shield → espada…
   Hindi siya namamatay — natatabig lang, tulad ni Boga. */
type JuanMode = "sword" | "whip" | "bow" | "shield";
interface Juan { x: number; y: number; vx: number; vy: number; face: number; grounded: boolean; mode: JuanMode; modeT: number; atkCd: number; stun: number; knockCd: number; runAnim: number; flash: number; shieldT: number; whipT: number; whipX: number; whipY: number; slashT: number; boost?: number }
interface JuanShot { x: number; y: number; vx: number; vy: number; life: number; kind: "wave" | "arrow" | "fist" | "coin" }
interface Popup { x: number; y: number; text: string; life: number; color: string }
interface Particle { x: number; y: number; vx: number; vy: number; life: number; color: string; r: number }

/* TRUE FULL SCREEN: ang taas ay laging 540 logical units, ang LAPAD
   (W) ay sumusunod sa totoong aspect ratio ng screen — mas malapad
   na phone = mas maraming nakikita sa gilid, walang stretch, walang
   black bars. Ina-update ito ng syncViewSize sa resize/rotate/
   fullscreen. */
let W = 960;
const H = 540, GROUND_Y = 462;
/* 🏁 LEVEL 1-500! Boss kada 5 levels (5,10,15...500), tema kada
   10 levels, bagong kalaban habang umaakyat. Lv500 = FINAL BOSS:
   HIGANTENG BUWAYANG HARI. */
const MAX_LEVEL = 500;
const CORONA_FROM = 6;
const BOSS_LEVEL = 5;
const CORONA_BOSS_LEVEL = 30;
const CROC_BOSS_LEVEL = 500; // 👑🐊 FINAL BOSS
const isBossLevel = (level: number) => level % 5 === 0;
const isBigBossLevel = (level: number) => level % 25 === 0;
const hasBogaLevel = (level: number) => isBossLevel(level) && level >= 25; // 🎯 tumutulong sa boss Lv25+
const hasJuanLevel = (level: number) => isBossLevel(level) && level >= 50; // ⚔️ kasama ni Boga Lv50+
const JUAN_MODES: JuanMode[] = ["sword", "whip", "bow", "shield"];
const JUAN_ICON: Record<JuanMode, string> = { sword: "⚔️", whip: "〰️⚡", bow: "🏹", shield: "🛡️" };
const bossKindFor = (level: number): "pinggan" | "corona" | "croc" => {
  if (level === CROC_BOSS_LEVEL || level % 35 === 0) return "croc";
  if (level % 30 === 0) return "corona";
  return "pinggan";
};
/* Boss kada 5: umiikot ang higanteng bersyon ng mga kalaban.
   Lv500 lang ang espesyal na HIGANTENG BUWAYANG HARI. */
const bossFoeFor = (level: number): EnemyKind => {
  if (level === CROC_BOSS_LEVEL) return "croc";
  const kind = bossKindFor(level);
  if (kind !== "pinggan") return kind;
  const pool = foesForLevel(level).filter((f) => f.id !== "corona" && f.id !== "croc");
  return pool[Math.floor(level / 5 - 1) % pool.length].id;
};
const bossNameFor = (level: number) =>
  level === CROC_BOSS_LEVEL ? "HIGANTENG BUWAYANG HARI" : `Higanteng ${foeDef(bossFoeFor(level)).name}`;
const bossHpFor = (level: number) => {
  if (level === CROC_BOSS_LEVEL) return 180; // 👑 maraming buhay, may phases
  return Math.min(120, 10 + Math.floor(level / 5) * 2 + (level % 25 === 0 ? 8 : 0));
};
const coinValueFor = (level: number) => 1 + Math.floor((level - 1) / 60); // mas maraming coins sa mataas na level
/* Kulay ng langit/burol: nagbabago kada 10 levels (procedural). */
const THEMES = [
  { sky: ["#2563eb", "#38bdf8", "#7dd3fc", "#fde68a"], hill: ["#86efac", "#4ade80", "#4ade80", "#16a34a"] },
  { sky: ["#065f46", "#0d9488", "#6ee7b7", "#fef9c3"], hill: ["#6ee7b7", "#34d399", "#34d399", "#059669"] },
  { sky: ["#7c2d12", "#ea580c", "#fdba74", "#fef3c7"], hill: ["#fbbf24", "#f59e0b", "#f59e0b", "#b45309"] },
  { sky: ["#4c1d95", "#7c3aed", "#c4b5fd", "#fce7f3"], hill: ["#a78bfa", "#8b5cf6", "#8b5cf6", "#6d28d9"] },
  { sky: ["#831843", "#db2777", "#f9a8d4", "#fef9c3"], hill: ["#f9a8d4", "#f472b6", "#f472b6", "#be185d"] },
  { sky: ["#0c4a6e", "#0284c7", "#7dd3fc", "#ecfeff"], hill: ["#67e8f9", "#22d3ee", "#22d3ee", "#0891b2"] },
  { sky: ["#365314", "#65a30d", "#bef264", "#fef9c3"], hill: ["#bef264", "#a3e635", "#a3e635", "#4d7c0f"] },
  { sky: ["#7f1d1d", "#dc2626", "#fca5a5", "#ffedd5"], hill: ["#fca5a5", "#f87171", "#f87171", "#b91c1c"] },
  { sky: ["#134e4a", "#0f766e", "#5eead4", "#fefce8"], hill: ["#5eead4", "#2dd4bf", "#2dd4bf", "#0f766e"] },
  { sky: ["#312e81", "#4338ca", "#a5b4fc", "#fde68a"], hill: ["#a5b4fc", "#818cf8", "#818cf8", "#4338ca"] },
  { sky: ["#0369a1", "#38bdf8", "#bae6fd", "#fef3c7"], hill: ["#fde68a", "#fcd34d", "#fcd34d", "#d97706"] },
  { sky: ["#111827", "#1e3a8a", "#475569", "#fde68a"], hill: ["#334155", "#1e293b", "#1e293b", "#020617"] },
  { sky: ["#334155", "#64748b", "#94a3b8", "#e2e8f0"], hill: ["#64748b", "#475569", "#475569", "#1e293b"] },
  { sky: ["#9d174d", "#ec4899", "#f9a8d4", "#fef9c3"], hill: ["#fde68a", "#f59e0b", "#f59e0b", "#b45309"] },
  { sky: ["#7c2d12", "#c2410c", "#fdba74", "#ffedd5"], hill: ["#a3e635", "#65a30d", "#65a30d", "#365314"] },
  { sky: ["#164e63", "#0891b2", "#67e8f9", "#ecfeff"], hill: ["#5eead4", "#14b8a6", "#14b8a6", "#115e59"] },
  { sky: ["#3b0764", "#6d28d9", "#a78bfa", "#fbcfe8"], hill: ["#6d28d9", "#5b21b6", "#5b21b6", "#2e1065"] },
  { sky: ["#500724", "#be123c", "#fb7185", "#ffe4e6"], hill: ["#fda4af", "#f43f5e", "#f43f5e", "#881337"] },
  { sky: ["#052e16", "#166534", "#4ade80", "#fef9c3"], hill: ["#86efac", "#22c55e", "#22c55e", "#14532d"] },
  { sky: ["#451a03", "#b45309", "#fbbf24", "#fef3c7"], hill: ["#d97706", "#92400e", "#92400e", "#451a03"] },
];
/* Tema kada 10 levels, umiikot hanggang Lv500 */
const THEME_NAMES = ["🌾 Bukid", "🏘️ Bayan", "🌇 Syudad", "🏖️ Beach", "⛰️ Bundok", "🌙 Gabi", "🌧️ Ulan", "🎉 Fiesta", "🧺 Palengke", "🏫 Eskwela", "🌊 Dagat", "⭐ Gabing Bituin", "☔ Bagyo", "🎪 Perya", "🍖 Ihawan", "🐠 Aquarium", "👻 Halloween", "❤️ Araw ng Puso", "🌴 Gubat", "👑 Kaharian"];
const themeIndexFor = (level: number) => Math.floor((level - 1) / 10) % THEMES.length;
const themeFor = (level: number) => THEMES[themeIndexFor(level)];
const themeNameFor = (level: number) => THEME_NAMES[themeIndexFor(level)];
const BOSS_W = 150, BOSS_H = 176;
const CBOSS_W = 216, CBOSS_H = 216; // mas malaki kaysa higanteng pinggan
const CROC_W = 248, CROC_H = 208; // 🐊 malapad na higanteng buwaya
const bossW = (b: Boss) => (b.kind === "corona" ? CBOSS_W : b.kind === "croc" ? CROC_W : BOSS_W);
const bossH = (b: Boss) => (b.kind === "corona" ? CBOSS_H : b.kind === "croc" ? CROC_H : BOSS_H);
/* Internal render resolution 896x504 (mas malinaw/matalas kaysa dati,
   pero hindi full devicePixelRatio para hindi mag-lag sa cellphone).
   Ang canvas CSS ang nag-stretch nito nang pantay, walang distortion. */
const RENDER_SCALE = 896 / 960;

function rng(seed: number) {
  let s = seed * 9301 + 49297;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}

interface LevelData { plats: Plat[]; coins: Coin[]; enemies: Enemy[]; worldW: number; flagX: number; arenaX: number; pandesals: { x: number; y: number }[]; chickens: { x: number; y: number }[]; vitamins: { x: number; y: number }[] }

function buildLevel(level: number): LevelData {
  const rand = rng(level * 77 + 13);
  const eff = Math.min(level, 140); // hirap tumataas, may cap para patas hanggang Lv500
  const worldW = 3000 + Math.min(level, 70) * 55 + (level % 10) * 45;
  const plats: Plat[] = [];
  const coins: Coin[] = [];
  const enemies: Enemy[] = [];
  const pandesals: { x: number; y: number }[] = [];
  const vitamins: { x: number; y: number }[] = [];
  const gapBase = 95 + Math.min(eff, 12) * 9; // max gap na kaya ng takbo+talon

  // ground segments with gaps
  let x = 0;
  const segments: { x: number; w: number }[] = [];
  while (x < worldW - 500) {
    const w = x === 0 ? 760 : 420 + rand() * 420;
    segments.push({ x, w });
    plats.push({ x, y: GROUND_Y, w, h: H - GROUND_Y, kind: "ground" });
    x += w + gapBase + rand() * 55;
  }
  const lastX = segments[segments.length - 1].x + segments[segments.length - 1].w;
  segments.push({ x: lastX, w: worldW - lastX + 200 });
  plats.push({ x: lastX, y: GROUND_Y, w: worldW - lastX + 200, h: H - GROUND_Y, kind: "ground" });

  const flagX = worldW - 230;
  const arenaX = flagX - 1080; // Level 5 boss arena (patag, walang hukay)

  segments.forEach((seg, si) => {
    if (si === 0 && seg.w < 300) return;
    // floating platforms / bricks / bonus blocks
    const rows = 1 + Math.floor(rand() * 2);
    for (let r = 0; r < rows; r++) {
      const px = seg.x + 90 + rand() * Math.max(60, seg.w - 320);
      const py = r === 0 ? 330 - rand() * 30 : 215 - rand() * 25;
      if (px > flagX - 260) continue;
      const style = rand();
      if (style < 0.45) {
        // brick row with a star bonus block in the middle
        const n = 3 + Math.floor(rand() * 3);
        for (let i = 0; i < n; i++) {
          plats.push({ x: px + i * 46, y: py, w: 46, h: 42, kind: i === Math.floor(n / 2) ? "bonus" : "brick" });
        }
        for (let i = 0; i < n; i++) coins.push({ x: px + i * 46 + 23, y: py - 42, taken: false, phase: rand() * 6 });
      } else if (style < 0.75) {
        plats.push({ x: px, y: py, w: 170 + rand() * 90, h: 26, kind: "wood" });
        for (let i = 0; i < 4; i++) coins.push({ x: px + 30 + i * 48, y: py - 36, taken: false, phase: rand() * 6 });
        if (rand() < 0.6) plats.push({ x: px + 60, y: py - 105, w: 46, h: 42, kind: "bonus" });
      } else {
        // steps up
        for (let i = 0; i < 3; i++) plats.push({ x: px + i * 52, y: GROUND_Y - 52 - i * 52, w: 52, h: 52 + i * 52, kind: "block" });
        coins.push({ x: px + 130, y: GROUND_Y - 215, taken: false, phase: rand() * 6 });
        coins.push({ x: px + 185, y: GROUND_Y - 235, taken: false, phase: rand() * 6 });
      }
    }
    // pipe obstacle
    if (si > 0 && rand() < 0.65) {
      const px = seg.x + 120 + rand() * Math.max(40, seg.w - 320);
      if (px < flagX - 300) {
        const ph = 62 + rand() * 42 + Math.min(eff, 14) * 3;
        plats.push({ x: px, y: GROUND_Y - ph, w: 74, h: ph, kind: "pipe" });
        coins.push({ x: px + 37, y: GROUND_Y - ph - 48, taken: false, phase: rand() * 6 });
      }
    }
    // lumulutang na pandesal — mataas, pang-taas-talon! Isa malapit sa
    // simula para makuha agad, tapos paminsan-minsan sa buong level
    if ((si === 0 && seg.w > 500) || (si > 0 && rand() < 0.55)) {
      const px2 = si === 0 ? 520 : seg.x + 150 + rand() * Math.max(60, seg.w - 320);
      if (px2 < flagX - 320) {
        const py2 = si === 0 ? 300 : 215 + rand() * 90;
        pandesals.push({ x: px2, y: py2 });
        // barya sa taas na maaabot lang pag naka-pandesal jump
        for (let i = 0; i < 3; i++) coins.push({ x: px2 - 46 + i * 46, y: py2 - 118, taken: false, phase: rand() * 6 });
      }
    }
    // 💊 vitamin shield sa level 6-35: isa agad malapit sa simula,
    // tapos paminsan-minsan — panangga at panggamot sa ubo/lagnat/sipon
    if (level >= CORONA_FROM && ((si === 0 && seg.w > 500) || (si > 0 && rand() < 0.6))) {
      const vx2 = si === 0 ? 640 : seg.x + 140 + rand() * Math.max(60, seg.w - 300);
      if (vx2 < flagX - 300) vitamins.push({ x: vx2, y: si === 0 ? 330 : 250 + rand() * 90 });
    }
    // 🪙 hanay ng coins: mas mahaba at mas mahalaga sa mataas na level
    if (seg.w > 380) {
      const coinStart = seg.x + 70 + rand() * Math.max(40, seg.w - 420);
      const rowN = 5 + Math.min(5, Math.floor(level / 90));
      if (coinStart + rowN * 46 < flagX - 200)
        for (let i = 0; i < rowN; i++) coins.push({ x: coinStart + i * 46, y: GROUND_Y - 52, taken: false, phase: rand() * 6 });
    }
    // coin arc over the gap after this segment
    if (si < segments.length - 1) {
      const gx = seg.x + seg.w + 18;
      for (let i = 0; i < 4; i++) coins.push({ x: gx + i * 42, y: 372 - Math.sin((i / 3) * Math.PI) * 62, taken: false, phase: i });
    }
    // 🐾 kalaban: halo ng pinakabagong na-unlock + paminsang luma,
    // seeded ng level kaya pareho ang level tuwing lalaruin ulit
    if (si > 0 || seg.w > 500) {
      const pool = foesForLevel(level);
      const recent = pool.slice(-8);
      const count = Math.min(1 + Math.floor(rand() * (1.6 + Math.min(eff, 90) * 0.05)), level >= 200 ? 7 : level >= 60 ? 6 : 5);
      for (let i = 0; i < count; i++) {
        const ex = seg.x + 180 + rand() * Math.max(60, seg.w - 300);
        if (ex > flagX - 240) continue;
        const def = rand() < 0.78
          ? recent[Math.floor(rand() * recent.length)]
          : pool[Math.floor(rand() * pool.length)];
        const hp = def.hp + (level >= 300 && def.move === "tank" ? 2 : level >= 180 && def.hp >= 4 ? 1 : 0);
        const flyY = 272 + rand() * 70;
        const speed = (0.5 + rand() * 0.35 + Math.min(eff, 110) * 0.008) * def.speed * (rand() < 0.5 ? -1 : 1);
        enemies.push({
          x: ex, y: def.move === "fly" ? flyY : GROUND_Y - 40, vx: speed, alive: true,
          kind: def.id, hp, maxHp: hp, baseY: def.move === "fly" ? flyY : GROUND_Y - 40,
          shootCd: 140 + rand() * 160, hurtCd: 0,
          minX: seg.x + 14, maxX: seg.x + seg.w - 54, squish: 0, wob: rand() * 6,
        });
      }
    }
  });

  // 🍗 fried chicken pangpadagdag-buhay: bihira lang — 1 sa level 1,
  // 2 sa mas mataas na level. Lumulutang sa ibabaw ng lupa, abot ng talon.
  const chickens: { x: number; y: number }[] = [];
  const chickenCount = level === 1 ? 1 : level >= 100 ? 3 : 2;
  for (let i = 0; i < chickenCount; i++) {
    const seg = segments[Math.min(segments.length - 2, Math.max(1, Math.floor(segments.length * [0.42, 0.72, 0.58][i])) )];
    if (!seg) continue;
    const cx2 = Math.min(flagX - 380, seg.x + Math.min(Math.max(130, seg.w * 0.55), Math.max(140, seg.w - 90)));
    if (cx2 > 500) chickens.push({ x: cx2, y: i === 0 ? 282 : 252 });
  }

  if (isBossLevel(level)) {
    // BOSS ARENA: linisin ang dulo — patag na sahig, walang hukay,
    // walang ibang kalaban o harang, para patas ang laban sa higante.
    for (let i = plats.length - 1; i >= 0; i--) if (plats[i].kind !== "ground" && plats[i].x > arenaX - 60) plats.splice(i, 1);
    for (let i = enemies.length - 1; i >= 0; i--) if (enemies[i].x > arenaX - 260) enemies.splice(i, 1);
    for (let i = coins.length - 1; i >= 0; i--) if (coins[i].x > arenaX - 40) coins.splice(i, 1);
    plats.push({ x: arenaX - 40, y: GROUND_Y, w: worldW - arenaX + 280, h: H - GROUND_Y, kind: "ground" });
    // mga plataporma sa ilalim ng higanteng kawali at pana (bago ang arena)
    plats.push({ x: arenaX - 800, y: 356, w: 170, h: 26, kind: "wood" });
    plats.push({ x: arenaX - 500, y: 356, w: 170, h: 26, kind: "wood" });
    // hagdan paakyat sa mga plataporma kung may hukay sa ilalim
    plats.push({ x: arenaX - 880, y: GROUND_Y - 54, w: 54, h: 54, kind: "block" });
    plats.push({ x: arenaX - 580, y: GROUND_Y - 54, w: 54, h: 54, kind: "block" });
    if (level >= 25) {
      // ikatlong plataporma bago ang arena: fried chicken doon
      plats.push({ x: arenaX - 1100, y: 356, w: 170, h: 26, kind: "wood" });
      plats.push({ x: arenaX - 1180, y: GROUND_Y - 54, w: 54, h: 54, kind: "block" });
    }
  } else {
    // staircase before the flag
    for (let i = 0; i < 4; i++) plats.push({ x: flagX - 330 + i * 52, y: GROUND_Y - 50 - i * 50, w: 52, h: 50 + i * 50, kind: "block" });
  }

  return { plats, coins, enemies, worldW, flagX, arenaX, pandesals, chickens, vitamins };
}

/* ---------------- records API (high score) ---------------- */
async function api(action: string, args: Record<string, unknown>) {
  // Local save sa phone (localStorage) — gumagana offline sa APK.
  const col = String(args.collection);
  const key = "superthan:" + col;
  let list: { value: unknown }[] = [];
  try { list = JSON.parse(localStorage.getItem(key) || "[]"); } catch { list = []; }
  if (action === "records.create") {
    list.push({ value: args.value });
    if (list.length > 300) list = list.slice(-300);
    try { localStorage.setItem(key, JSON.stringify(list)); } catch { /* full */ }
    return { ok: true };
  }
  return { records: list.slice(-Number(args.limit || 100)) };
}

/* ---- Super Than RUN SHEET: 4 running frames in one horizontal row.
        Slice into equal quarters (source x = frame * sheetWidth/4,
        width = sheetWidth/4), key out the green screen, then crop every
        frame to the SAME union box (in quarter-local coordinates) so his
        size and feet stay aligned and he never jumps around between
        frames — only the legs/feet change pose. ---- */
function makeRunFrames(
  src: string,
  onReady: (frames: HTMLCanvasElement[], urls: string[]) => void,
  onFail: () => void,
) {
  const img = new Image();
  img.onload = () => {
    try {
      const scale = Math.min(1, 1200 / img.naturalWidth);
      const w = Math.max(4, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const frameW = w / 4;
      const work = document.createElement("canvas");
      work.width = w; work.height = h;
      const wctx = work.getContext("2d", { willReadFrequently: true });
      if (!wctx) { onFail(); return; }
      wctx.drawImage(img, 0, 0, w, h);
      const imageData = wctx.getImageData(0, 0, w, h);
      const px = imageData.data;
      const minX = [Infinity, Infinity, Infinity, Infinity];
      const maxX = [-1, -1, -1, -1];
      const minY = [Infinity, Infinity, Infinity, Infinity];
      const maxY = [-1, -1, -1, -1];
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          const r = px[i], g = px[i + 1], b = px[i + 2];
          if (px[i + 3] < 10) continue;
          const dominance = g - Math.max(r, b);
          if (g > 70 && dominance > 28) {
            px[i + 3] = Math.max(0, Math.min(255, 255 - (dominance - 28) * 9));
          }
          if (dominance > 12 && px[i + 3] > 0) px[i + 1] = Math.max(r, b) + 12;
          if (px[i + 3] > 24) {
            const f = Math.min(3, Math.floor(x / frameW));
            const localX = x - f * frameW;
            if (localX < minX[f]) minX[f] = localX;
            if (localX > maxX[f]) maxX[f] = localX;
            if (y < minY[f]) minY[f] = y;
            if (y > maxY[f]) maxY[f] = y;
          }
        }
      }
      if (maxX.some((v) => v < 0)) { onFail(); return; }
      wctx.putImageData(imageData, 0, 0);
      // one shared crop box for all 4 frames = consistent size + feet line
      const pad = 6;
      const uMinX = Math.max(0, Math.min(...minX) - pad);
      const uMaxX = Math.min(frameW, Math.max(...maxX) + pad);
      const uMinY = Math.max(0, Math.min(...minY) - pad);
      const uMaxY = Math.min(h, Math.max(...maxY) + pad);
      const cw = Math.max(1, Math.round(uMaxX - uMinX));
      const ch = Math.max(1, Math.round(uMaxY - uMinY));
      const frames = [0, 1, 2, 3].map((f) => {
        const c = document.createElement("canvas");
        c.width = cw; c.height = ch;
        const cctx = c.getContext("2d");
        if (cctx) cctx.drawImage(work, f * frameW + uMinX, uMinY, cw, ch, 0, 0, cw, ch);
        return c;
      });
      onReady(frames, frames.map((c) => c.toDataURL("image/png")));
    } catch { onFail(); }
  };
  img.onerror = onFail;
  img.src = src;
}

/* ---- Super Than character sprite: remove the green-screen background,
        crop tightly to the character, and hand back a canvas + data URL.
        If anything fails we simply keep the original drawn hero. ---- */
function makeHeroSprite(
  src: string,
  onReady: (canvas: HTMLCanvasElement, url: string) => void,
  onFail: () => void,
  flip = false, // 👊💰 Gangster/Mafia: pakaliwa ang sprite, i-flip pakanan
) {
  const img = new Image();
  img.onload = () => {
    try {
      const maxSide = 720; // mas malaking sprite = mas matalas, hindi blurry
      const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const work = document.createElement("canvas");
      work.width = w; work.height = h;
      const wctx = work.getContext("2d", { willReadFrequently: true });
      if (!wctx) { onFail(); return; }
      wctx.drawImage(img, 0, 0, w, h);
      const imageData = wctx.getImageData(0, 0, w, h);
      const px = imageData.data;
      let minX = w, minY = h, maxX = -1, maxY = -1;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          const r = px[i], g = px[i + 1], b = px[i + 2];
          if (px[i + 3] < 10) continue;
          const dominance = g - Math.max(r, b);
          if (g > 60 && dominance > 20) {
            // green screen -> transparent, feathered at the edges
            px[i + 3] = Math.max(0, Math.min(255, 255 - (dominance - 20) * 11));
          }
          if (dominance > 6 && px[i + 3] > 0) {
            px[i + 1] = Math.max(r, b) + 6; // despill: walang berdeng gilid
          }
          // magenta screen (boss / Boga / Juan / Croc) -> transparent.
          // Mas agresibo na ngayon para WALANG pink na gilid/box.
          const magenta = Math.min(r, b) - g;
          if (r > 105 && b > 105 && magenta > 42) {
            px[i + 3] = Math.max(0, Math.min(px[i + 3], 255 - (magenta - 42) * 8));
          } else if (magenta > 14 && r > 80 && b > 80 && px[i + 3] > 0) {
            // despill pink fringe: ibaba ang pula/asul hanggang malapit sa berde
            const cap = g + 14;
            if (r > cap) px[i] = cap;
            if (b > cap) px[i + 2] = cap;
          }
          if (px[i + 3] > 24) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX < 0 || maxY < 0) { onFail(); return; }
      wctx.putImageData(imageData, 0, 0);
      const pad = 6;
      const cx0 = Math.max(0, minX - pad), cy0 = Math.max(0, minY - pad);
      const cw = Math.min(w - cx0, maxX - minX + 1 + pad * 2);
      const ch = Math.min(h - cy0, maxY - minY + 1 + pad * 2);
      const sprite = document.createElement("canvas");
      sprite.width = cw; sprite.height = ch;
      const sctx = sprite.getContext("2d");
      if (!sctx) { onFail(); return; }
      if (flip) { sctx.translate(cw, 0); sctx.scale(-1, 1); }
      sctx.drawImage(work, cx0, cy0, cw, ch, 0, 0, cw, ch);
      onReady(sprite, sprite.toDataURL("image/png"));
    } catch { onFail(); }
  };
  img.onerror = onFail;
  img.src = src;
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [screen, setScreen] = useState<Screen>("menu");
  const [muted, setMuted] = useState(false);
  const [online, setOnline] = useState(typeof navigator !== "undefined" ? navigator.onLine : true);
  const [best, setBest] = useState<number | null>(null);
  const [heroImg, setHeroImg] = useState<string | null>(null);
  const [heroFrames, setHeroFrames] = useState<string[]>([]);
  const [menuFrame, setMenuFrame] = useState(0);
  const [wide, setWide] = useState(false);
  const [padConnected, setPadConnected] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  /* 🗣️ speech bubble pag wala sa gameplay (tindahan / panalo / talo) */
  const [domBubble, setDomBubble] = useState<{ text: string; color: string } | null>(null);
  const [hud, setHud] = useState({ score: 0, coins: 0, wallet: 0, skin: "than" as SkinId, juanMode: "sword" as JuanMode, lives: 3, level: 1, time: 200, power: "", kawali: false, pandesal: 0, sick: 0, vitamin: 0, giantShield: 0, hasPana: false, bossHp: 0, bossMax: 10, bossActive: false, bossKind: "pinggan" as "pinggan" | "corona" | "croc", bossName: "", whistleBoga: 0, whistleJuan: 0, bogaHere: false, juanHere: false });
  /* 🛍️ wallet + skins (saved sa records, hindi nawawala sa reload) */
  const [wallet, setWallet] = useState(0);
  const [owned, setOwned] = useState<OwnedSkins>(emptyOwned);
  const [skin, setSkin] = useState<SkinId>("than");
  const [shopOpen, setShopOpen] = useState(false);
  const [shopMsg, setShopMsg] = useState<string | null>(null);
  const [upgrades, setUpgrades] = useState<Upgrades>(emptyUpgrades);
  const upgradesRef = useRef<Upgrades>(emptyUpgrades());
  const walletRef = useRef(0);
  const ownedRef = useRef<OwnedSkins>(emptyOwned());
  const skinRef = useRef<SkinId>("than");
  const coinsSinceSaveRef = useRef(0);
  const [bossImg, setBossImg] = useState<string | null>(null);
  const [giantCoronaImg, setGiantCoronaImg] = useState<string | null>(null);
  const [giantKawaliImg, setGiantKawaliImg] = useState<string | null>(null);
  const [panaImg, setPanaImg] = useState<string | null>(null);
  const [bogaImg, setBogaImg] = useState<string | null>(null);
  const [crocImg, setCrocImg] = useState<string | null>(null);
  const [juanImg, setJuanImg] = useState<string | null>(null);
  const [gangsterImg, setGangsterImg] = useState<string | null>(null);
  const [tusoImg, setTusoImg] = useState<string | null>(null);
  const [mafiaImg, setMafiaImg] = useState<string | null>(null);
  const [levelOpen, setLevelOpen] = useState(false);
  const [levelPage, setLevelPage] = useState(0); // 50 levels bawat page, walang lag
  const [levelQuery, setLevelQuery] = useState("");
  const [selectedLevel, setSelectedLevel] = useState(1);
  const selectedLevelRef = useRef(1);
  const [unlocked, setUnlocked] = useState(1); // pinakamataas na level na naabot (saved)
  const unlockedRef = useRef(1);

  const screenRef = useRef<Screen>("menu");
  const mutedRef = useRef(false);
  const audioRef = useRef<AudioContext | null>(null);
  /* background music scheduler state — iisang timer lang palagi,
     kaya walang dobleng tugtog kahit mag-restart o magpalit ng level */
  const musicTimerRef = useRef<number | null>(null);
  const musicGainRef = useRef<GainNode | null>(null);
  const musicStepRef = useRef(0);
  const musicNextRef = useRef(0);
  const musicSyncRef = useRef<(() => void) | null>(null);
  const keys = useRef({ left: false, right: false, run: false, jump: false, shoot: false, joy: 0, joyActive: false, pad: 0, padJump: false, padRun: false, padShoot: false, padLeft: false, padRight: false });
  const joyPointerRef = useRef<number | null>(null);
  const joyBaseRef = useRef<HTMLDivElement>(null);
  /* Joystick knob position is moved by direct DOM style, NOT React
     state — setState on every pointermove re-rendered the whole app
     (canvas parent, HUD, buttons) dozens of times per second. */
  const [knobActive, setKnobActive] = useState(false);
  const knobElRef = useRef<HTMLSpanElement>(null);
  const joyLabelRef = useRef<HTMLSpanElement>(null);
  const joyArrowLRef = useRef<HTMLSpanElement>(null);
  const joyArrowRRef = useRef<HTMLSpanElement>(null);
  const joyZoneRef = useRef("");
  const spritesLoadedRef = useRef(false);
  const hudPrevRef = useRef("");
  const savedRef = useRef(false);
  const heroSpriteRef = useRef<HTMLCanvasElement | null>(null);
  const heroFramesRef = useRef<HTMLCanvasElement[]>([]);
  const pingganSpriteRef = useRef<HTMLCanvasElement | null>(null);
  const kawaliSpriteRef = useRef<HTMLCanvasElement | null>(null);
  const pandesalSpriteRef = useRef<HTMLCanvasElement | null>(null);
  const chickenSpriteRef = useRef<HTMLCanvasElement | null>(null);
  const coronaSpriteRef = useRef<HTMLCanvasElement | null>(null);
  const vitaminSpriteRef = useRef<HTMLCanvasElement | null>(null);
  const bossSpriteRef = useRef<HTMLCanvasElement | null>(null);
  const giantCoronaSpriteRef = useRef<HTMLCanvasElement | null>(null);
  const giantKawaliSpriteRef = useRef<HTMLCanvasElement | null>(null);
  const panaSpriteRef = useRef<HTMLCanvasElement | null>(null);
  const bogaSpriteRef = useRef<HTMLCanvasElement | null>(null);
  const crocSpriteRef = useRef<HTMLCanvasElement | null>(null);
  const juanSpriteRef = useRef<HTMLCanvasElement | null>(null);
  const gangsterSpriteRef = useRef<HTMLCanvasElement | null>(null);
  const tusoSpriteRef = useRef<HTMLCanvasElement | null>(null);
  const mafiaSpriteRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const padPrevRef = useRef<boolean[]>([]);
  const padConnRef = useRef(false);
  const toastTimerRef = useRef<number | null>(null);
  const whistleRef = useRef<((who: "boga" | "juan") => void) | null>(null);
  /* 🗣️ boses (TTS): cooldown bawat linya + global na pagitan para
     hindi spammy, hindi magpatong, at hindi ma-stuck ang boses */
  const voiceCdRef = useRef<Record<string, number>>({});
  const lastVoiceRef = useRef<{ at: number; priority: "high" | "normal" | "low" }>({ at: 0, priority: "low" });
  const voiceTimersRef = useRef<number[]>([]);
  const domBubbleTimerRef = useRef<number | null>(null);
  const coinStreakRef = useRef<{ count: number; last: number }>({ count: 0, last: 0 });
  const clearVoiceTimers = useCallback(() => {
    for (const t of voiceTimersRef.current) window.clearTimeout(t);
    voiceTimersRef.current = [];
  }, []);
  const musicDuckTimerRef = useRef<number | null>(null);
  const ttsStopTimerRef = useRef<number | null>(null); // safety stop ng TTS
  const ttsIdRef = useRef(0); // para hindi mag-fallback ang kinanselang sigaw

  const g = useRef({
    level: 1, score: 0, coins: 0, lives: 3, time: 200, frame: 0,
    camX: 0, shake: 0,
    px: 70, py: 380, vx: 0, vy: 0, face: 1, grounded: false, coyote: 0, jumpBuf: 0, runAnim: 0,
    invincible: 0, big: 0, shield: false, hurtBlink: 0, squash: 0,
    pandesal: 0, doubleUsed: false, sick: 0, vitamin: 0, coughTick: 0,
    giantShield: 0, hasPana: false, arrowCd: 0, shootBuf: 0, bossGateTick: 0, dmgAcc: 0,
    boss: null as Boss | null, boss2: null as Boss | null, arrows: [] as Arrow[], plates: [] as PlateProj[],
    boga: null as Boga | null, tracers: [] as Tracer[],
    juan: null as Juan | null, juanShots: [] as JuanShot[],
    // 🎺 pito: cooldown bawat kakampi + gaano katagal mananatili ang
    // tinawag na kakampi (0 = native sa level, hindi aalis)
    whistleBogaCd: 0, whistleJuanCd: 0, bogaStay: 0, juanStay: 0,
    // ⚔️ pag si Juan ang suot na skin: sariling cycle ng espada ng player
    playerJuanMode: "sword" as JuanMode, playerJuanModeT: 260, playerShieldT: 0,
    playerWhipT: 0, playerWhipX: 0, playerWhipY: 0,
    data: buildLevel(1) as LevelData,
    items: [] as Item[], popups: [] as Popup[], particles: [] as Particle[],
    // 🗣️ maliit na speech bubble sa ibabaw ng nasaktang character
    bubbles: [] as { target: "player" | "boga" | "juan" | "boss"; text: string; color: string; life: number }[],
    bonusCount: 0,
  });

  const setScr = (s: Screen) => {
    screenRef.current = s; setScreen(s);
    // pause/menu: patayin ang boses at nakapilang linya, walang maiiwan
    if (s === "paused" || s === "menu") {
      clearVoiceTimers();
      setDomBubble(null);
      ttsIdRef.current += 1;
      try { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); } catch { /* ignore */ }
    }
    // music follows the screen: tuloy sa laro, tigil sa pause/game over.
    // Tinatawag ito sa loob mismo ng tap (MAGLARO) kaya pasado sa
    // browser autoplay rule.
    musicSyncRef.current?.();
  };

  /* Clear every held input so nothing stays "stuck" after pause,
     restart, game over, or the tab losing focus. */
  const resetInputs = useCallback(() => {
    keys.current.left = false; keys.current.right = false;
    keys.current.run = false; keys.current.jump = false; keys.current.shoot = false;
    keys.current.joy = 0; keys.current.joyActive = false;
    joyPointerRef.current = null;
    joyZoneRef.current = "";
    if (knobElRef.current) knobElRef.current.style.transform = "translate(-50%, -50%)";
    if (joyLabelRef.current) { joyLabelRef.current.textContent = "🕹️"; joyLabelRef.current.style.background = ""; }
    if (joyArrowLRef.current) { joyArrowLRef.current.style.color = ""; joyArrowLRef.current.style.transform = "translateY(-50%)"; }
    if (joyArrowRRef.current) { joyArrowRRef.current.style.color = ""; joyArrowRRef.current.style.transform = "translateY(-50%)"; }
    setKnobActive(false);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 1000);
  }, []);

  /* Controller connect/disconnect toast + HUD icon. */
  useEffect(() => {
    const onFs = () => setWide(!!document.fullscreenElement);
    const onPadOn = () => { padConnRef.current = true; setPadConnected(true); showToast("🎮✓"); };
    const onPadOff = () => { padConnRef.current = false; setPadConnected(false); showToast("🎮✕"); };
    document.addEventListener("fullscreenchange", onFs);
    window.addEventListener("gamepadconnected", onPadOn);
    window.addEventListener("gamepaddisconnected", onPadOff);
    try {
      if (navigator.getGamepads?.().some((p) => p?.connected)) { padConnRef.current = true; setPadConnected(true); }
    } catch { /* walang Gamepad API */ }
    return () => {
      document.removeEventListener("fullscreenchange", onFs);
      window.removeEventListener("gamepadconnected", onPadOn);
      window.removeEventListener("gamepaddisconnected", onPadOff);
    };
  }, [showToast]);

  /* PAHALANG (landscape) ang pangunahing layout. Pag umikot ang
     cellphone (portrait <-> landscape), bitawan lang ang lahat ng
     pindot para walang ma-stuck na joystick/TALON, at kusang
     mag-a-adjust ang layout sa bagong orientation. */
  useEffect(() => {
    const update = () => resetInputs();
    window.addEventListener("orientationchange", update);
    return () => window.removeEventListener("orientationchange", update);
  }, [resetInputs]);

  /* Canvas = eksaktong laki ng screen. Sinusukat ang stage (buong
     viewport / fullscreen element), inaayos ang logical width W ayon
     sa aspect ratio at ang backing store ng canvas, kaya edge-to-edge
     ang laro sa kahit anong phone, walang distortion. */
  useEffect(() => {
    const syncViewSize = () => {
      const stage = stageRef.current;
      const vw = stage?.clientWidth || window.innerWidth;
      const vh = stage?.clientHeight || window.innerHeight;
      if (!vw || !vh) return;
      W = Math.round(Math.max(480, Math.min(1500, H * (vw / vh))));
      const c = canvasRef.current;
      if (c) {
        const bw = Math.round(W * RENDER_SCALE), bh = Math.round(H * RENDER_SCALE);
        if (c.width !== bw) c.width = bw;
        if (c.height !== bh) c.height = bh;
      }
    };
    syncViewSize();
    const raf = requestAnimationFrame(syncViewSize);
    window.addEventListener("resize", syncViewSize);
    window.addEventListener("orientationchange", syncViewSize);
    document.addEventListener("fullscreenchange", syncViewSize);
    window.visualViewport?.addEventListener("resize", syncViewSize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", syncViewSize);
      window.removeEventListener("orientationchange", syncViewSize);
      document.removeEventListener("fullscreenchange", syncViewSize);
      window.visualViewport?.removeEventListener("resize", syncViewSize);
    };
  }, []);

  const syncHud = useCallback(() => {
    const s = g.current;
    const next = {
      score: s.score, coins: s.coins, wallet: walletRef.current, skin: skinRef.current, juanMode: s.playerJuanMode, lives: Math.max(0, s.lives), level: s.level,
      time: Math.max(0, Math.ceil(s.time)),
      power: s.invincible > 0 ? `🌶️ ${Math.ceil(s.invincible)}s` : s.big > 0 ? `🍳 ${Math.ceil(s.big)}s` : s.shield ? "🛡️" : "",
      kawali: s.big > 0 || s.shield,
      // whole seconds only: the bar steps once a second instead of
      // re-rendering the whole app on every HUD tick
      pandesal: Math.max(0, Math.ceil(s.pandesal)),
      sick: Math.max(0, Math.ceil(s.sick)),
      vitamin: Math.max(0, Math.ceil(s.vitamin)),
      giantShield: s.giantShield,
      hasPana: s.hasPana,
      bossHp: [s.boss, s.boss2].reduce((sum, b) => sum + (b && !b.defeated ? Math.max(0, b.hp) : 0), 0),
      bossMax: [s.boss, s.boss2].reduce((sum, b) => sum + (b ? b.maxHp : 0), 0) || 10,
      bossActive: [s.boss, s.boss2].some((b) => !!(b && b.active && !b.defeated)),
      bossKind: ([s.boss, s.boss2].find((b) => b && !b.defeated)?.kind ?? "pinggan") as "pinggan" | "corona" | "croc",
      bossName: [s.boss, s.boss2].find((b) => b && !b.defeated)?.bossName ?? "",
      whistleBoga: Math.max(0, Math.ceil(s.whistleBogaCd / 60)),
      whistleJuan: Math.max(0, Math.ceil(s.whistleJuanCd / 60)),
      bogaHere: !!s.boga, juanHere: !!s.juan,
    };
    const key = `${next.score}|${next.coins}|${next.wallet}|${next.skin}|${next.juanMode}|${next.lives}|${next.level}|${next.time}|${next.power}|${next.kawali}|${next.pandesal}|${next.sick}|${next.vitamin}|${next.giantShield}|${next.hasPana}|${next.bossHp}|${next.bossActive}|${next.whistleBoga}|${next.whistleJuan}|${next.bogaHere}|${next.juanHere}`;
    if (key === hudPrevRef.current) return;
    hudPrevRef.current = key;
    setHud(next);
    setWallet(next.wallet);
  }, []);

  /* ---------- sound (WebAudio, generated) ---------- */
  const ensureAudio = useCallback((): AudioContext | null => {
    try {
      if (!audioRef.current) audioRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      if (audioRef.current.state === "suspended") void audioRef.current.resume();
      return audioRef.current;
    } catch { return null; }
  }, []);

  const tone = useCallback((freq: number, dur: number, type: OscillatorType, vol = 0.12, slide = 0, delay = 0) => {
    if (mutedRef.current) return;
    try {
      const ctx = ensureAudio();
      if (!ctx) return;
      const t = ctx.currentTime + delay;
      const o = ctx.createOscillator(); const gn = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
      gn.gain.setValueAtTime(vol, t);
      gn.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(gn).connect(ctx.destination);
      o.start(t); o.stop(t + dur + 0.02);
    } catch { /* audio unavailable */ }
  }, [ensureAudio]);
  const sfx = useCallback((name: string) => {
    if (name === "jump") tone(320, 0.18, "square", 0.07, 420);
    else if (name === "coin") { tone(988, 0.09, "square", 0.08); tone(1319, 0.22, "square", 0.08, 0, 0.09); }
    else if (name === "stomp") tone(520, 0.16, "square", 0.1, -380);
    else if (name === "basag") { tone(1568, 0.12, "triangle", 0.14, -700); tone(2093, 0.16, "triangle", 0.11, -1100, 0.05); tone(988, 0.2, "square", 0.06, -500, 0.1); }
    else if (name === "bump") tone(140, 0.1, "square", 0.09);
    else if (name === "power") [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.14, "triangle", 0.12, 0, i * 0.08));
    else if (name === "pandesal") { [659, 880, 1109, 1319, 1760].forEach((f, i) => tone(f, 0.16, "sine", 0.13, 260, i * 0.07)); tone(2093, 0.3, "triangle", 0.09, 500, 0.36); }
    else if (name === "double") { tone(740, 0.14, "sine", 0.11, 520); tone(1180, 0.18, "sine", 0.09, 420, 0.07); }
    else if (name === "chicken") { [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.18, "triangle", 0.14, 0, i * 0.09)); tone(2093, 0.34, "sine", 0.12, 300, 0.38); }
    else if (name === "hurt") [440, 349, 262].forEach((f, i) => tone(f, 0.16, "sawtooth", 0.07, 0, i * 0.11));
    else if (name === "sick") { tone(300, 0.14, "sawtooth", 0.09, -140); tone(260, 0.16, "sawtooth", 0.09, -120, 0.16); tone(210, 0.24, "triangle", 0.1, -70, 0.34); }
    else if (name === "cough") tone(190, 0.09, "square", 0.05, -70);
    else if (name === "vitamin") [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.16, "sine", 0.13, 180, i * 0.08));
    else if (name === "win") [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.2, "triangle", 0.12, 0, i * 0.13));
    else if (name === "over") [392, 370, 349, 262].forEach((f, i) => tone(f, 0.28, "triangle", 0.11, 0, i * 0.2));
    else if (name === "shoot") { tone(880, 0.12, "sine", 0.1, 620); tone(1568, 0.1, "triangle", 0.07, -500, 0.05); }
    else if (name === "fireShoot") { tone(1180, 0.22, "sawtooth", 0.06, -760); tone(1760, 0.16, "triangle", 0.09, 420, 0.03); tone(587, 0.2, "square", 0.045, 380, 0.06); }
    else if (name === "ember") { tone(1568, 0.14, "triangle", 0.12, -900); tone(988, 0.2, "sawtooth", 0.07, -520, 0.05); tone(2093, 0.12, "sine", 0.08, -1200, 0.1); }
    else if (name === "crack") { tone(1975, 0.14, "triangle", 0.15, -900); tone(1319, 0.18, "square", 0.08, -700, 0.05); tone(784, 0.22, "triangle", 0.1, -400, 0.1); }
    else if (name === "shieldBlock") { tone(1047, 0.16, "sine", 0.13, 320); tone(1568, 0.2, "sine", 0.1, 240, 0.07); }
    else if (name === "roar") { tone(196, 0.42, "sawtooth", 0.11, -70); tone(147, 0.5, "square", 0.08, -40, 0.1); }
    else if (name === "slam") { tone(98, 0.3, "sine", 0.2, -45); tone(65, 0.36, "triangle", 0.16, -25, 0.04); }
    else if (name === "throwPlate") tone(1175, 0.16, "sine", 0.07, -620);
    else if (name === "sniper") { tone(1568, 0.1, "sawtooth", 0.09, -1250); tone(196, 0.22, "square", 0.1, -110, 0.02); tone(2637, 0.07, "triangle", 0.05, -1500); }
    else if (name === "sword") { tone(2093, 0.16, "sawtooth", 0.05, -1500); tone(1319, 0.2, "triangle", 0.09, 700, 0.03); }
    else if (name === "whip") { tone(740, 0.14, "sawtooth", 0.05, 1500); tone(2637, 0.08, "square", 0.07, -1900, 0.1); }
    else if (name === "juanBow") { tone(1047, 0.14, "sine", 0.1, 760); tone(1760, 0.12, "triangle", 0.07, -500, 0.05); }
    else if (name === "juanShield") { tone(659, 0.24, "sine", 0.11, 340); tone(988, 0.3, "sine", 0.09, 260, 0.09); }
    else if (name === "transform") { tone(880, 0.12, "triangle", 0.09, 880); tone(1760, 0.16, "sine", 0.08, 440, 0.08); }
    // 🎺 PITO ni BOGA: dalawang matalas na mataas na peep — pi-pi!
    else if (name === "whistleBoga") {
      tone(2280, 0.13, "sine", 0.17, 620); tone(3420, 0.1, "sine", 0.05, 500);
      tone(2280, 0.16, "sine", 0.17, 760, 0.19); tone(3420, 0.12, "sine", 0.05, 600, 0.19);
    }
    // 🎺 PITO ni JUAN: isang mahabang pataas na sipol — piiiiw~
    else if (name === "whistleJuan") {
      tone(1320, 0.58, "sine", 0.16, 1240); tone(1980, 0.5, "sine", 0.045, 1500, 0.04);
      tone(2560, 0.2, "sine", 0.12, -420, 0.56);
    }
    else if (name === "denied") { tone(392, 0.12, "square", 0.06, -90); tone(330, 0.16, "square", 0.06, -70, 0.13); }
    else if (name === "punch") { tone(160, 0.16, "sine", 0.22, -80); tone(880, 0.14, "sawtooth", 0.06, 900, 0.02); tone(1568, 0.18, "triangle", 0.09, -700, 0.06); }
    else if (name === "dash") { tone(620, 0.18, "sine", 0.11, 980); tone(1240, 0.14, "triangle", 0.07, 700, 0.05); }
    else if (name === "moneyBlast") { [1319, 1568, 2093, 2637].forEach((f, i) => tone(f, 0.13, "square", 0.055, 0, i * 0.045)); tone(196, 0.24, "sine", 0.16, -70); }
  }, [tone]);

  /* ---------- 🗣️ BOSES PAG NASASAKTAN (TTS, walang mp3!) ----------
     SUPER THAN: "AYYYYY! GE ATAYYYYY!!!" — mataas, exaggerated.
     SUPER BOGA: "ARAY! TINAMAAN AKO!" — mababa, matigas.
     SUPER JUAN: "ARAY! LALABAN PA RIN AKO!" — pang-bayani.
     speechSynthesis, fil-PH voice kung meron; cancel muna ang dating
     sigaw kaya walang patong o stuck na boses. Cooldown 1s bawat
     character. Duck saglit ang background music pero tuloy ito buong
     level. Mute = tahimik ang boses (bubble lang ang lalabas).
     Walang TTS? Nakakatawang slide-whistle/grunt na lang, bounded. */
  const primeHurtVoice = useCallback(() => {
    // sa MAGLARO tap: i-load ang listahan ng voices nang maaga at
    // linisin ang anumang naiwang sigaw, para handa agad sa laro
    try {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.getVoices();
        window.speechSynthesis.cancel();
        window.speechSynthesis.onvoiceschanged = () => {
          try { window.speechSynthesis.getVoices(); } catch { /* ignore */ }
        };
      }
    } catch { /* walang TTS: slide-whistle fallback na lang */ }
  }, []);

  /* 🗣️ ISANG boses lang sa isang pagkakataon: kanselado ang dating
     linya bago magsalita ang bago. Priority: high (sakit/boss/panalo)
     ay laging papasok; normal (power-up/pito/simula) ay hindi
     sisingit agad; low (talon/barya/atake) ay pag tahimik lang.
     Cooldown bawat linya kaya walang spam at walang stuck. */
  const speak = useCallback((
    who: VoiceWho,
    text: string,
    opts: {
      target?: "player" | "boga" | "juan" | "boss";
      priority?: "high" | "normal" | "low";
      cdKey?: string;
      cdMs?: number;
      hurt?: boolean;
    } = {},
  ): boolean => {
    const now = performance.now();
    const priority = opts.priority ?? "normal";
    const cdKey = opts.cdKey ?? `${who}:${text}`;
    const cdMs = opts.cdMs ?? (opts.hurt ? 1000 : 2500);
    if (now - (voiceCdRef.current[cdKey] ?? -Infinity) < cdMs) return false;
    const sinceLast = now - lastVoiceRef.current.at;
    if (priority === "low" && sinceLast < 2400) return false;
    if (priority === "normal" && sinceLast < 450 && lastVoiceRef.current.priority !== "low") return false;
    voiceCdRef.current[cdKey] = now;
    lastVoiceRef.current = { at: now, priority };
    const profile = VOICE_PROFILE[who];
    // 🗣️ maliit na speech bubble sa ibabaw ng nagsasalita (kahit naka-mute)
    const target: "player" | "boga" | "juan" | "boss" = opts.target
      ?? (who === "boss" ? "boss" : (who === "boga" || who === "juan") && who !== skinRef.current ? who : "player");
    if (screenRef.current === "playing") {
      const s = g.current;
      s.bubbles = s.bubbles.filter((b) => b.target !== target);
      s.bubbles.push({ target, text, color: profile.color, life: opts.hurt ? 100 : 115 });
    } else {
      setDomBubble({ text, color: profile.color });
      if (domBubbleTimerRef.current) window.clearTimeout(domBubbleTimerRef.current);
      domBubbleTimerRef.current = window.setTimeout(() => setDomBubble(null), 2800);
    }
    if (mutedRef.current) return true; // 🔇 mute = bubble lang, walang boses
    // duck ang background music saglit para rinig ang sigaw,
    // tapos balik sa dati — hindi humihinto ang tugtog
    const ctx = audioRef.current; const gain = musicGainRef.current;
    if (ctx && gain) {
      try {
        gain.gain.setTargetAtTime(0.28, ctx.currentTime, 0.03);
        if (musicDuckTimerRef.current) window.clearTimeout(musicDuckTimerRef.current);
        musicDuckTimerRef.current = window.setTimeout(() => {
          const c2 = audioRef.current; const g2 = musicGainRef.current;
          if (!c2 || !g2 || mutedRef.current) return;
          const full = screenRef.current === "playing" || screenRef.current === "complete";
          try { g2.gain.setTargetAtTime(full ? 0.62 : 0.22, c2.currentTime, 0.12); } catch { /* ignore */ }
        }, Math.min(3400, 900 + text.length * 75)); // duck habang nagsasalita, tuloy ang tugtog
      } catch { /* ignore */ }
    }
    // fallback: nakakatawang pababang slide-whistle + grunt (bounded,
    // hindi maii-stuck) — iba-iba ang taas bawat character
    const slideWhistle = () => {
      if (!opts.hurt) {
        // walang TTS: maikling blip na iba ang taas bawat character
        tone(430 * profile.pitch, 0.13, "sine", 0.11, 160 * profile.pitch);
        tone(560 * profile.pitch, 0.16, "sine", 0.09, 120 * profile.pitch, 0.11);
        return;
      }
      if (who === "than") {
        tone(1480, 0.42, "sine", 0.16, -1080);
        tone(920, 0.3, "sawtooth", 0.07, -560, 0.05);
        tone(1180, 0.38, "sine", 0.14, -820, 0.46);
      } else if (who === "boga") {
        tone(420, 0.34, "sawtooth", 0.14, -240);
        tone(210, 0.36, "square", 0.1, -90, 0.04);
      } else {
        tone(760, 0.36, "sine", 0.14, -470);
        tone(392, 0.3, "triangle", 0.11, -180, 0.05);
      }
    };
    try {
      if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
        slideWhistle();
        return true;
      }
      const synth = window.speechSynthesis;
      synth.cancel(); // patayin ang dating sigaw: walang patong/stuck
      const id = ++ttsIdRef.current;
      const utter = new SpeechSynthesisUtterance(text);
      const voices = synth.getVoices();
      const filVoice = voices.find((v) => /^fil/i.test(v.lang) || /^tl/i.test(v.lang));
      if (filVoice) {
        utter.voice = filVoice;
        utter.lang = filVoice.lang || "fil-PH";
      } else {
        // walang Filipino voice: lalaking boses kung meron, kung wala default
        const male = voices.find((v) => /male|david|daniel|jorge|diego|george|james|mark|paul/i.test(v.name) && !/female/i.test(v.name));
        if (male) { utter.voice = male; utter.lang = male.lang; }
      }
      utter.pitch = profile.pitch;
      utter.rate = opts.hurt && who !== "boss" ? HURT_SHOUT[who].rate : profile.rate;
      utter.volume = 1;
      utter.onend = () => {
        if (ttsStopTimerRef.current) window.clearTimeout(ttsStopTimerRef.current);
      };
      utter.onerror = (e) => {
        // kinansela lang ng bagong sigaw/mute: huwag mag-fallback
        if (id !== ttsIdRef.current || e.error === "interrupted" || e.error === "canceled") return;
        slideWhistle();
      };
      synth.speak(utter);
      // bounded safety stop: kahit mag-hang ang TTS engine, titigil ito
      if (ttsStopTimerRef.current) window.clearTimeout(ttsStopTimerRef.current);
      ttsStopTimerRef.current = window.setTimeout(() => {
        if (id !== ttsIdRef.current) return;
        try { if (synth.speaking || synth.pending) synth.cancel(); } catch { /* tapos na */ }
      }, Math.min(2400, 1000 + text.length * 55)); // bounded: titigil ang boses kahit mag-hang ang TTS
      return true;
    } catch {
      slideWhistle();
      return true;
    }
  }, [tone]);

  /* sigaw pag nasaktan: high priority, 1s cooldown bawat character */
  const playHurtVoice = useCallback((who: SkinId) => {
    speak(who, HURT_SHOUT[who].text, { priority: "high", hurt: true, cdKey: `hurt:${who}`, cdMs: 1000 });
  }, [speak]);

  /* nakapilang linya (sagot ng kakampi, reaksyon sa boss, panalo):
     sa gameplay lang magsasalita maliban kung payagan sa end screen */
  const scheduleVoice = useCallback((delayMs: number, fn: () => void, onlyPlaying = true) => {
    const t = window.setTimeout(() => {
      voiceTimersRef.current = voiceTimersRef.current.filter((x) => x !== t);
      if (onlyPlaying && screenRef.current !== "playing") return;
      fn();
    }, delayMs);
    voiceTimersRef.current.push(t);
  }, []);

  /* ---------- 🎵 BACKGROUND MUSIC: original chiptune loop ----------
     Lahat generated sa WebAudio — walang audio file, gumagana offline.
     Melody (square) + bass (triangle) + simpleng beat (kick/snare/hat),
     mahina ang volume para malinaw pa rin ang talon/barya/tapak.
     Level 1-5: masayang C-major. Level 6-35 coronavirus: mas madilim
     na A-minor at mas mabilis. Iisang scheduler lang ang tumatakbo;
     ang mode ay binabasa bawat step mula sa kasalukuyang level, kaya
     walang dobleng loop sa restart o pagpalit ng level. */
  const stopMusic = useCallback(() => {
    if (musicTimerRef.current !== null) {
      window.clearInterval(musicTimerRef.current);
      musicTimerRef.current = null;
    }
    const ctx = audioRef.current;
    const gain = musicGainRef.current;
    musicGainRef.current = null;
    if (ctx && gain) {
      try {
        gain.gain.setTargetAtTime(0, ctx.currentTime, 0.03); // mabilis na fade-out
        window.setTimeout(() => { try { gain.disconnect(); } catch { /* tapos na */ } }, 200);
      } catch { /* ignore */ }
    }
  }, []);

  const startMusic = useCallback(() => {
    if (mutedRef.current || musicTimerRef.current !== null) return; // isa lang!
    const ctx = ensureAudio();
    if (!ctx) return;
    const master = ctx.createGain();
    master.gain.value = 0.62; // mas mahina kaysa effects/pito, buong level
    master.connect(ctx.destination);
    musicGainRef.current = master;
    musicNextRef.current = ctx.currentTime + 0.07;

    // original na melodya, 64 steps = 4 bars, MIDI notes (0 = pahinga)
    const MEL_HAPPY = [
      76, 0, 79, 0, 81, 0, 79, 0, 76, 0, 74, 0, 76, 0, 0, 0,
      74, 0, 79, 0, 79, 0, 81, 0, 79, 0, 76, 0, 74, 0, 0, 0,
      76, 0, 81, 0, 84, 0, 81, 0, 79, 0, 76, 0, 79, 0, 0, 0,
      81, 0, 79, 0, 76, 0, 74, 0, 72, 0, 74, 0, 76, 0, 0, 0,
    ];
    const MEL_DARK = [
      69, 0, 0, 72, 0, 0, 76, 0, 75, 0, 74, 0, 72, 0, 0, 0,
      69, 0, 0, 72, 0, 0, 74, 0, 72, 0, 69, 0, 0, 0, 0, 0,
      65, 0, 0, 69, 0, 0, 72, 0, 71, 0, 69, 0, 67, 0, 0, 0,
      64, 0, 0, 68, 0, 0, 71, 0, 72, 0, 71, 0, 68, 0, 0, 0,
    ];
    const BASS_HAPPY = [48, 43, 45, 41]; // C · G · Am · F
    const BASS_DARK = [45, 45, 41, 40]; // Am · Am · F · E
    const freq = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

    const note = (midi: number, at: number, dur: number, type: OscillatorType, vol: number) => {
      const o = ctx.createOscillator(); const gn = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq(midi), at);
      gn.gain.setValueAtTime(vol, at);
      gn.gain.exponentialRampToValueAtTime(0.001, at + dur);
      o.connect(gn).connect(master);
      o.start(at); o.stop(at + dur + 0.02);
    };
    const noise = (at: number, dur: number, vol: number, high: boolean) => {
      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource(); src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = high ? "highpass" : "bandpass";
      filter.frequency.value = high ? 6500 : 1800;
      const gn = ctx.createGain();
      gn.gain.setValueAtTime(vol, at);
      gn.gain.exponentialRampToValueAtTime(0.001, at + dur);
      src.connect(filter).connect(gn).connect(master);
      src.start(at);
    };
    const kick = (at: number) => {
      const o = ctx.createOscillator(); const gn = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(150, at);
      o.frequency.exponentialRampToValueAtTime(48, at + 0.12);
      gn.gain.setValueAtTime(0.16, at);
      gn.gain.exponentialRampToValueAtTime(0.001, at + 0.14);
      o.connect(gn).connect(master);
      o.start(at); o.stop(at + 0.16);
    };

    const scheduleStep = (step: number, at: number, stepDur: number, dark: boolean, intense = false) => {
      const bar = Math.floor(step / 16);
      const inBar = step % 16;
      const mel = (dark ? MEL_DARK : MEL_HAPPY)[step];
      if (mel) {
        note(mel, at, stepDur * 1.9, dark ? "sawtooth" : "square", dark ? 0.032 : 0.042);
        if (!dark) note(mel - 12, at, stepDur * 1.6, "triangle", 0.02); // mahinang harmony
      }
      const root = (dark ? BASS_DARK : BASS_HAPPY)[bar];
      if (inBar % 4 === 0) note(root, at, stepDur * 3.4, "triangle", 0.085);
      else if (inBar === 14) note(root + 7, at, stepDur * 1.8, "triangle", 0.06);
      else if (inBar % 2 === 0 && dark) note(root + 12, at, stepDur * 0.9, "square", 0.018);
      if (inBar === 0 || inBar === 8) kick(at);
      if (inBar === 4 || inBar === 12) noise(at, 0.11, 0.05, false); // snare
      if (inBar % 2 === 0 || intense) noise(at, 0.035, inBar % 4 === 2 ? 0.028 : 0.014, true); // hat (mas madalas pag boss)
      if (intense && inBar % 4 === 2) note(root + 12, at, stepDur * 0.9, "square", 0.02); // dagdag na tibok sa boss
    };

    // lookahead scheduler: nag-iiskedyul ng notes nang kaunti bago
    // tumunog, kaya steady ang tempo kahit busy ang laro
    // BUONG LEVEL ang tugtog: tuloy-tuloy na loop mula simula hanggang
    // dulo — hindi humihinto sa boss, pickup, o pito. Nagbabago lang
    // ang mood/tempo (mas madilim at mabilis pag boss), walang putol.
    musicTimerRef.current = window.setInterval(() => {
      if (mutedRef.current) { stopMusic(); return; }
      if (ctx.state === "suspended") void ctx.resume();
      const bossActive = [g.current.boss, g.current.boss2].some((b) => !!(b && b.active && !b.defeated));
      const dark = bossActive || g.current.level >= CORONA_FROM || isBossLevel(g.current.level);
      const stepDur = 60 / (bossActive ? 158 : dark ? 150 : 134) / 4;
      // pag nalaglag ang timer (tab switch), huwag maghabol ng maraming nota
      if (musicNextRef.current < ctx.currentTime - 0.12) musicNextRef.current = ctx.currentTime + 0.05;
      while (musicNextRef.current < ctx.currentTime + 0.28) {
        scheduleStep(musicStepRef.current % 64, Math.max(musicNextRef.current, ctx.currentTime), stepDur, dark, bossActive);
        musicStepRef.current += 1;
        musicNextRef.current += stepDur;
      }
    }, 90);
  }, [ensureAudio, stopMusic]);

  /* BUONG LEVEL ang background music: nagsisimula sa MAGLARO tap at
     tuloy hanggang matapos ang level. Sa pause/game over/panalo ay
     hihina lang (duck), hindi puputol; sa menu o mute lang titigil. */
  const syncMusic = useCallback(() => {
    const scr = screenRef.current;
    // Buong level ang tugtog habang naglalaro; pag pause/menu/tapos na,
    // TIGIL talaga ang musika (walang nakabitin na tunog), balik pag
    // nag-Tuloy / naglaro ulit.
    if (mutedRef.current || scr !== "playing") { stopMusic(); return; }
    startMusic(); // isa lang ang scheduler, walang dobleng tugtog
    const ctx = audioRef.current; const gain = musicGainRef.current;
    if (ctx && gain) {
      try { gain.gain.setTargetAtTime(0.62, ctx.currentTime, 0.12); } catch { /* ignore */ }
    }
  }, [startMusic, stopMusic]);
  musicSyncRef.current = syncMusic;

  // linis pag na-unmount ang app: tugtog + TTS sigaw, walang maiiwan
  useEffect(() => () => {
    stopMusic();
    clearVoiceTimers();
    if (domBubbleTimerRef.current) window.clearTimeout(domBubbleTimerRef.current);
    try { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); } catch { /* ignore */ }
  }, [stopMusic, clearVoiceTimers]);

  /* ---------- high score load/save ---------- */
  const loadBest = useCallback(async () => {
    try {
      const data = await api("records.list", { collection: "super_than_scores", limit: 100 });
      const recs = (data?.records ?? []) as { value: { score?: number; level?: number } }[];
      if (recs.length) {
        // Best score lang ang kinukuha. Hindi na ibinabalik ang dating
        // level — umpisa ulit sa Level 1 tuwing bubuksan ang laro.
        setBest(Math.max(...recs.map((r) => Number(r.value?.score) || 0)));
      } else {
        // 📱 APK CLEAN START: walang score record = SCORE 0.
        // Walang sine-seed o ginagawang record dito.
        setBest((b) => b ?? 0);
      }
    } catch { /* offline / preview: keep playing */ }
  }, []);

  const saveScore = useCallback(async () => {
    if (savedRef.current) return;
    savedRef.current = true;
    const s = g.current;
    if (s.score <= 0) return;
    try {
      await api("records.create", {
        collection: "super_than_scores",
        value: { score: s.score, coins: s.coins, level: s.level, at: new Date().toISOString() },
        idempotency_key: `than-${Date.now()}-${s.score}-${Math.random().toString(36).slice(2, 8)}`,
      });
      setBest((b) => Math.max(b ?? 0, s.score));
      void loadBest();
    } catch { /* score stays on screen */ }
  }, [loadBest]);

  /* Progress: pinakamataas na level na naabot, saved sa records
     kaya tuloy ang laro kung saan huminto kahit i-reload. */
  const loadProgress = useCallback(async () => {
    try {
      const data = await api("records.list", { collection: "super_than_progress", limit: 100 });
      const recs = (data?.records ?? []) as { value: { level?: number } }[];
      if (recs.length) {
        const lvl = Math.max(1, Math.min(MAX_LEVEL, Math.max(...recs.map((r) => Number(r.value?.level) || 1))));
        unlockedRef.current = lvl; setUnlocked(lvl);
        selectedLevelRef.current = lvl; setSelectedLevel(lvl);
      } else {
        // 📱 APK CLEAN START: walang progress record = LEVEL 0 sa home,
        // Level 1 lang ang bukas/playable, 2-500 naka-lock.
        // Walang sine-seed o ginagawang record dito.
        unlockedRef.current = 1; setUnlocked(1);
        selectedLevelRef.current = 1; setSelectedLevel(1);
      }
    } catch { /* offline / preview: Level 1 muna */ }
  }, []);

  const saveProgress = useCallback(async (level: number) => {
    const lvl = Math.max(1, Math.min(MAX_LEVEL, level));
    if (lvl <= unlockedRef.current) return;
    unlockedRef.current = lvl; setUnlocked(lvl);
    try {
      await api("records.create", {
        collection: "super_than_progress",
        value: { level: lvl, at: new Date().toISOString() },
        idempotency_key: `than-progress-${lvl}-${Date.now()}`,
      });
    } catch { /* naka-display pa rin ang level ngayong session */ }
  }, []);

  /* 🛍️ SKIN SHOP save/load: isang snapshot record kada save
     (coins + owned + suot na skin). Pinakabagong seq ang panalo.
     Ang coins ay hindi nire-reset sa pagkamatay o pagtapos ng level. */
  const saveSkinSnapshot = useCallback(async () => {
    coinsSinceSaveRef.current = 0;
    try {
      await api("records.create", {
        collection: "super_than_skins",
        value: {
          coins: walletRef.current,
          ownedBoga: ownedRef.current.boga,
          ownedJuan: ownedRef.current.juan,
          ownedGangster: ownedRef.current.gangster,
          ownedTuso: ownedRef.current.tuso,
          ownedMafia: ownedRef.current.mafia,
          skin: skinRef.current,
          upgrades: upgradesRef.current,
          seq: Date.now(),
        },
        idempotency_key: `than-skin-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      });
    } catch { /* offline/preview: tuloy ang laro, nasa screen ang coins */ }
  }, []);

  const loadSkins = useCallback(async () => {
    try {
      const data = await api("records.list", { collection: "super_than_skins", limit: 100 });
      const recs = (data?.records ?? []) as { value: { coins?: number; ownedBoga?: boolean; ownedJuan?: boolean; ownedGangster?: boolean; ownedTuso?: boolean; ownedMafia?: boolean; skin?: string; seq?: number; upgrades?: Partial<Record<SkinId, Partial<Record<StatKey, number>>>> } }[];
      if (!recs.length) {
        // 📱 APK CLEAN START: walang skin record = COINS 0, si Super
        // Than lang ang libre/meron, lahat ng upgrade +0%.
        // Walang sine-seed o ginagawang record dito.
        if (walletRef.current === 0 && g.current.score === 0) {
          walletRef.current = 0; setWallet(0);
          ownedRef.current = emptyOwned(); setOwned(emptyOwned());
          skinRef.current = "than"; setSkin("than");
          upgradesRef.current = emptyUpgrades(); setUpgrades(emptyUpgrades());
          syncHud();
        }
        return;
      }
      const latest = [...recs].sort((a, b) => (Number(a.value?.seq) || 0) - (Number(b.value?.seq) || 0))[recs.length - 1].value;
      walletRef.current = Math.max(0, Math.floor(Number(latest.coins) || 0));
      ownedRef.current = { boga: !!latest.ownedBoga, juan: !!latest.ownedJuan, gangster: !!latest.ownedGangster, tuso: !!latest.ownedTuso, mafia: !!latest.ownedMafia };
      const savedSkin: SkinId = SKIN_IDS.includes(latest.skin as SkinId) && (latest.skin === "than" || ownedRef.current[latest.skin as Exclude<SkinId, "than">])
        ? (latest.skin as SkinId) : "than";
      skinRef.current = savedSkin;
      // 🛒 upgrades: ibalik ang na-save na +%, naka-clamp sa 100% total
      const loadedUp = emptyUpgrades();
      (Object.keys(loadedUp) as SkinId[]).forEach((id) => {
        STAT_KEYS.forEach((key) => {
          const raw = Math.floor((Number(latest.upgrades?.[id]?.[key]) || 0) / 5) * 5;
          loadedUp[id][key] = Math.max(0, Math.min(100 - BASE_STATS[id][key], raw));
        });
      });
      upgradesRef.current = loadedUp;
      setUpgrades(loadedUp);
      setWallet(walletRef.current);
      setOwned({ ...ownedRef.current });
      setSkin(savedSkin);
      syncHud();
    } catch { /* offline / preview: libre munang si Than */ }
  }, [syncHud]);

  useEffect(() => { void loadBest(); void loadProgress(); void loadSkins(); }, [loadBest, loadProgress, loadSkins]);

  /* BILHIN / GAMITIN sa Tindahan */
  const equipSkin = useCallback((id: SkinId) => {
    skinRef.current = id; setSkin(id);
    setShopMsg(`✓ ${SKIN_NAME[id]} na ang gamit mo! 🗣️ “${START_LINE[id]}”`);
    sfx("power");
    speak(id, START_LINE[id], { priority: "high", cdKey: `equip:${id}`, cdMs: 900 });
    void saveSkinSnapshot();
    syncHud();
  }, [saveSkinSnapshot, sfx, syncHud, speak]);

  const buyOrEquipSkin = useCallback((id: SkinId) => {
    ensureAudio();
    const isOwned = id === "than" || ownedRef.current[id];
    if (isOwned) { equipSkin(id); return; }
    const price = SKIN_PRICE[id];
    if (walletRef.current < price) {
      sfx("denied");
      setShopMsg(`🪙 Kulang pa! Meron kang ${walletRef.current} coins, ${price} ang ${SKIN_NAME[id]} — kailangan pa ng ${price - walletRef.current}. Mag-ipon sa levels!`);
      speak(skinRef.current, "Kulang pa ang coins!", { priority: "normal", cdKey: "shop-kulang", cdMs: 3500 });
      return;
    }
    walletRef.current -= price;
    setWallet(walletRef.current);
    if (id !== "than") ownedRef.current[id] = true;
    setOwned({ ...ownedRef.current });
    skinRef.current = id; setSkin(id);
    setShopMsg(`🎉 Nabili na si ${SKIN_NAME[id]}! Siya na ang gamit mo. 🗣️ “Nabili mo na ako!”`);
    sfx("chicken");
    speak(id, "Nabili mo na ako!", { priority: "high", cdKey: `buy:${id}`, cdMs: 900 });
    void saveSkinSnapshot();
    syncHud();
  }, [ensureAudio, equipSkin, saveSkinSnapshot, sfx, syncHud, speak]);

  /* 🛒 UPGRADE ng kalakasan: LAHAT ng stat ng tatlo pwede.
     +5% bawat pindot hanggang 100%, bayad 50/100/150... coins,
     bawas agad sa wallet at saved sa records (hindi nawawala). */
  const upgradeStat = useCallback((id: SkinId, key: StatKey) => {
    ensureAudio();
    const nowPct = effStat(upgradesRef.current, id, key);
    const label = STAT_LABEL[id][key];
    if (nowPct >= 100) {
      sfx("denied");
      setShopMsg(`💪 MAX na ang ${label} ni ${SKIN_NAME[id]} — 100% na!`);
      return;
    }
    const cost = upgradeCost(upgradesRef.current, id, key);
    if (walletRef.current < cost) {
      sfx("denied");
      setShopMsg(`🪙 Kulang pa! ${label} ni ${SKIN_NAME[id]}: ${cost} coins ang upgrade, meron kang ${walletRef.current} — kailangan pa ng ${cost - walletRef.current}. Mag-ipon sa levels!`);
      speak(skinRef.current, "Kulang pa ang coins!", { priority: "normal", cdKey: "shop-kulang", cdMs: 3500 });
      return;
    }
    walletRef.current -= cost;
    setWallet(walletRef.current);
    const nextUp: Upgrades = {
      than: { ...upgradesRef.current.than },
      boga: { ...upgradesRef.current.boga },
      juan: { ...upgradesRef.current.juan },
      gangster: { ...upgradesRef.current.gangster },
      tuso: { ...upgradesRef.current.tuso },
      mafia: { ...upgradesRef.current.mafia },
    };
    nextUp[id][key] = Math.min(100 - BASE_STATS[id][key], nextUp[id][key] + 5);
    upgradesRef.current = nextUp;
    setUpgrades(nextUp);
    const newPct = effStat(nextUp, id, key);
    setShopMsg(`⬆️ Na-upgrade na! ${label} ni ${SKIN_NAME[id]}: ${nowPct}% → ${newPct}% (bayad 🪙${cost}, natira 🪙${walletRef.current})`);
    sfx("power");
    speak(id, "Na-upgrade na!", { priority: "high", cdKey: `upgrade:${id}`, cdMs: 800 });
    void saveSkinSnapshot();
    syncHud();
  }, [ensureAudio, saveSkinSnapshot, sfx, syncHud, speak]);

  /* load + green-screen-key the single character (idle / fallback)
     and the 4-frame run sheet (gumagalaw na paa!) */
  useEffect(() => {
    if (spritesLoadedRef.current) return; // load + key sprites once only
    spritesLoadedRef.current = true;
    makeHeroSprite(
      heroCharacterUrl,
      (canvas, url) => { heroSpriteRef.current = canvas; setHeroImg(url); },
      () => { heroSpriteRef.current = null; setHeroImg(null); },
    );
    makeRunFrames(
      heroRunSheetUrl,
      (frames, urls) => { heroFramesRef.current = frames; setHeroFrames(urls); },
      () => { heroFramesRef.current = []; setHeroFrames([]); },
    );
    // pinggang kalaban + kawaleng power-up (transparent sprites;
    // keying/cropping is harmless if already transparent)
    makeHeroSprite(pingganUrl, (canvas) => { pingganSpriteRef.current = canvas; }, () => { pingganSpriteRef.current = null; });
    makeHeroSprite(kawaliUrl, (canvas) => { kawaliSpriteRef.current = canvas; }, () => { kawaliSpriteRef.current = null; });
    makeHeroSprite(pandesalUrl, (canvas) => { pandesalSpriteRef.current = canvas; }, () => { pandesalSpriteRef.current = null; });
    makeHeroSprite(chickenUrl, (canvas) => { chickenSpriteRef.current = canvas; }, () => { chickenSpriteRef.current = null; });
    makeHeroSprite(coronaUrl, (canvas) => { coronaSpriteRef.current = canvas; }, () => { coronaSpriteRef.current = null; });
    makeHeroSprite(vitaminUrl, (canvas) => { vitaminSpriteRef.current = canvas; }, () => { vitaminSpriteRef.current = null; });
    makeHeroSprite(bossPingganUrl, (canvas, url) => { bossSpriteRef.current = canvas; setBossImg(url); }, () => { bossSpriteRef.current = null; setBossImg(null); });
    makeHeroSprite(giantKawaliUrl, (canvas, url) => { giantKawaliSpriteRef.current = canvas; setGiantKawaliImg(url); }, () => { giantKawaliSpriteRef.current = null; setGiantKawaliImg(null); });
    makeHeroSprite(panaUrl, (canvas, url) => { panaSpriteRef.current = canvas; setPanaImg(url); }, () => { panaSpriteRef.current = null; setPanaImg(null); });
    // 🦠 higanteng coronavirus: magenta chroma-key + tight crop sa
    // makeHeroSprite; pag pumalya, fallback ang maliit na corona sprite
    // na palalakihin na lang sa draw.
    makeHeroSprite(giantCoronaUrl, (canvas, url) => { giantCoronaSpriteRef.current = canvas; setGiantCoronaImg(url); }, () => { giantCoronaSpriteRef.current = null; setGiantCoronaImg(null); });
    // 🎯 Super Boga: magenta chroma-key + tight crop; pag pumalya,
    // fallback ang 🎯 emoji na may sniper line pa rin sa draw.
    makeHeroSprite(bogaUrl, (canvas, url) => { bogaSpriteRef.current = canvas; setBogaImg(url); }, () => { bogaSpriteRef.current = null; setBogaImg(null); });
    // 🐊 President Crocodile: magenta chroma-key + tight crop;
    // pag pumalya, fallback ang 🐊 emoji sa draw.
    makeHeroSprite(crocUrl, (canvas, url) => { crocSpriteRef.current = canvas; setCrocImg(url); }, () => { crocSpriteRef.current = null; setCrocImg(null); });
    // ⚔️ Super Juan: magenta chroma-key + tight crop; pag pumalya,
    // fallback ang ⚔️ emoji sa draw.
    makeHeroSprite(juanUrl, (canvas, url) => { juanSpriteRef.current = canvas; setJuanImg(url); }, () => { juanSpriteRef.current = null; setJuanImg(null); });
    // 👊 Super Gangster: magenta chroma-key + flip pakanan
    makeHeroSprite(gangsterUrl, (canvas, url) => { gangsterSpriteRef.current = canvas; setGangsterImg(url); }, () => { gangsterSpriteRef.current = null; setGangsterImg(null); }, true);
    // 🌀 Super Tuso: magenta chroma-key
    makeHeroSprite(tusoUrl, (canvas, url) => { tusoSpriteRef.current = canvas; setTusoImg(url); }, () => { tusoSpriteRef.current = null; setTusoImg(null); });
    // 💰 Super Mafia: magenta chroma-key + flip pakanan
    makeHeroSprite(mafiaUrl, (canvas, url) => { mafiaSpriteRef.current = canvas; setMafiaImg(url); }, () => { mafiaSpriteRef.current = null; setMafiaImg(null); }, true);
  }, []);

  /* start screen: Super Than runs in place, legs cycling through the
     same 4 frames, so the player sees the feet moving right away */
  useEffect(() => {
    if (screen !== "menu" || heroFrames.length !== 4) return;
    const id = window.setInterval(() => setMenuFrame((f) => (f + 1) % 4), 105);
    return () => window.clearInterval(id);
  }, [screen, heroFrames.length]);
  useEffect(() => {
    const on = () => setOnline(true); const off = () => setOnline(false);
    window.addEventListener("online", on); window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);

  /* ---------- game flow ---------- */
  const startLevel = useCallback((level: number) => {
    const s = g.current;
    s.level = level; s.data = buildLevel(level);
    s.px = 70; s.py = 380; s.vx = 0; s.vy = 0; s.face = 1; s.camX = 0;
    s.time = 210 + Math.min(90, level); s.invincible = 0; s.big = 0; s.shield = false; s.hurtBlink = 0; s.squash = 0;
    s.pandesal = 0; s.doubleUsed = false; s.sick = 0; s.vitamin = 0; s.coughTick = 0;
    selectedLevelRef.current = level; setSelectedLevel(level);
    s.items = [
      ...s.data.pandesals.map((p, i) => ({ x: p.x, y: p.y, vx: 0, vy: 0, active: true, kind: "pandesal" as const, wob: i * 1.7, baseY: p.y })),
      ...s.data.chickens.map((p, i) => ({ x: p.x, y: p.y, vx: 0, vy: 0, active: true, kind: "chicken" as const, wob: i * 2.3 + 1, baseY: p.y })),
      ...s.data.vitamins.map((p, i) => ({ x: p.x, y: p.y, vx: 0, vy: 0, active: true, kind: "vitamin" as const, wob: i * 1.9 + 0.6, baseY: p.y })),
    ];
    s.arrows = []; s.plates = []; s.arrowCd = 0; s.shootBuf = 0; s.bossGateTick = 0;
    s.tracers = []; s.juanShots = [];
    s.whistleBogaCd = 0; s.whistleJuanCd = 0; s.bogaStay = 0; s.juanStay = 0;
    // 🛍️ skin weapon: si Boga/Juan ay may sariling armas agad;
    // si Than ay kukuha pa ng pana apoy sa daan
    s.hasPana = skinRef.current !== "than";
    s.playerJuanMode = "sword"; s.playerJuanModeT = 260; s.playerWhipT = 0;
    // 💰 Super Mafia: may shield agad sa simula ng level (Shield% ang tagal)
    s.playerShieldT = skinRef.current === "mafia" ? 200 * (1 + effStat(upgradesRef.current, "mafia", "buhay") / 100) : 0;
    // 🎯 Super Boga kakampi: Lv29 at Lv35 lang — pero kung si Boga ang
    // suot na skin, ikaw na siya, walang dobleng Boga
    s.boga = hasBogaLevel(level) && skinRef.current !== "boga"
      ? { x: 24, y: GROUND_Y - 54, vx: 0, vy: 0, face: 1, grounded: true, shootCd: 110, muzzle: 0, stun: 0, knockCd: 0, runAnim: 0, aimX: 0, aimY: 0, hasAim: false }
      : null;
    // ⚔️ Super Juan kakampi: Lv35 lang — kung si Juan ang skin, ikaw na siya
    s.juan = hasJuanLevel(level) && skinRef.current !== "juan"
      ? { x: 118, y: GROUND_Y - 54, vx: 0, vy: 0, face: 1, grounded: true, mode: "sword", modeT: 260, atkCd: 70, stun: 0, knockCd: 0, runAnim: 0, flash: 0, shieldT: 0, whipT: 0, whipX: 0, whipY: 0, slashT: 0 }
      : null;
    s.boss = null; s.boss2 = null;
    if (isBossLevel(level)) {
      // bago ang arena: 🍗 buhay, 🍳 higanteng kawali, 💊 vitamin,
      // 🔥🏹 pana, 🥖 pandesal — patas ang laban sa bawat boss
      if (level >= 25)
        s.items.push({ x: s.data.arenaX - 1035, y: 282, vx: 0, vy: 0, active: true, kind: "chicken", wob: 0.4, baseY: 282, respawn: true });
      s.items.push({ x: s.data.arenaX - 735, y: 282, vx: 0, vy: 0, active: true, kind: level >= CORONA_FROM ? "vitamin" : "giantKawali", wob: 1.1, baseY: 282, respawn: true });
      if (level >= CORONA_FROM)
        s.items.push({ x: s.data.arenaX - 880, y: 218, vx: 0, vy: 0, active: true, kind: "giantKawali", wob: 0.7, baseY: 218, respawn: true });
      s.items.push({ x: s.data.arenaX - 435, y: 282, vx: 0, vy: 0, active: true, kind: "pana", wob: 1.6, baseY: 282, respawn: true });
      if (level >= 25)
        s.items.push({ x: s.data.arenaX - 590, y: 218, vx: 0, vy: 0, active: true, kind: "pandesal", wob: 2.2, baseY: 218, respawn: true });
      const kind = bossKindFor(level);
      const hp = bossHpFor(level);
      s.boss = {
        x: s.data.flagX - (kind === "corona" ? 620 : kind === "croc" ? 660 : 560), y: GROUND_Y - (kind === "corona" ? CBOSS_H : kind === "croc" ? CROC_H : BOSS_H), vx: 0, vy: 0,
        hp, maxHp: hp, active: false, defeated: false, face: -1,
        wob: 0, throwCd: 140, jumpCd: 205, hurtCd: 0, hurtFlash: 0, grounded: true, slam: 0,
        kind, foe: bossFoeFor(level), bossName: bossNameFor(level), spawnCd: 360, atkCd: 120, atkStep: 0,
      };
    } else if (level >= 20) {
      // regular na mataas na level: may pana + higanteng kawali sa daan
      s.items.push({ x: s.data.worldW * 0.38, y: 282, vx: 0, vy: 0, active: true, kind: "pana", wob: 1.2, baseY: 282 });
      s.items.push({ x: s.data.worldW * 0.68, y: 262, vx: 0, vy: 0, active: true, kind: "giantKawali", wob: 2.0, baseY: 262 });
    }
    s.popups = []; s.particles = []; s.bubbles = []; s.bonusCount = 0;
    coinStreakRef.current = { count: 0, last: 0 };
    setDomBubble(null);
    syncHud();
    /* 🗣️ simula ng level: suot na skin muna, tapos sagot ng mga
       kakampi (Boga sa 29/35, Juan sa 35) — pila, hindi sabay-sabay */
    clearVoiceTimers();
    const startWho = skinRef.current;
    scheduleVoice(320, () => speak(startWho, START_LINE[startWho], { priority: "normal", cdKey: "start:player", cdMs: 1300 }));
    let voiceDelay = 2050;
    if (s.boga) {
      scheduleVoice(voiceDelay, () => speak("boga", START_LINE.boga, { target: "boga", priority: "normal", cdKey: "start:boga", cdMs: 1300 }));
      voiceDelay += 1750;
    }
    if (s.juan) {
      scheduleVoice(voiceDelay, () => speak("juan", START_LINE.juan, { target: "juan", priority: "normal", cdKey: "start:juan", cdMs: 1300 }));
    }
    if (level === CROC_BOSS_LEVEL) showToast("👑 BOSS LEVEL 500: HIGANTENG BUWAYANG HARI!");
    else if (isBossLevel(level)) showToast(`💢 BOSS LEVEL ${level}: ${bossNameFor(level)}! ${themeNameFor(level)}`);
    else showToast(`${themeNameFor(level)} · Lv${level} · kalaban: ${foesForLevel(level).slice(-1)[0].name}`);
  }, [syncHud, showToast, speak, scheduleVoice, clearVoiceTimers]);

  /* Subukang i-lock sa landscape pag nagsimula/fullscreen — kung
     payagan ng browser (kadalasan kailangan muna ng fullscreen).
     Pag hindi pwede, rotate hint lang ang lalabas sa portrait. */
  const tryLandscapeLock = useCallback(() => {
    try {
      const ori = screen.orientation as unknown as { lock?: (o: string) => Promise<void> } | undefined;
      const p = ori?.lock?.("landscape");
      if (p && typeof p.catch === "function") p.catch(() => { /* hindi pinayagan: ok lang */ });
    } catch { /* walang orientation lock API */ }
  }, []);

  /* MAGLARO tap = TRUE FULLSCREEN: requestFullscreen sa game
     container (tago ang browser UI), tapos i-lock sa landscape.
     Pag hindi pinayagan ng browser/iframe, edge-to-edge pa rin ang
     canvas sa buong screen — walang maliit na kahon. */
  const enterFullscreenLandscape = useCallback(() => {
    const el = stageRef.current;
    if (!el || document.fullscreenElement || !el.requestFullscreen) { tryLandscapeLock(); return; }
    try {
      const p = el.requestFullscreen({ navigationUI: "hide" } as unknown as FullscreenOptions);
      if (p && typeof p.then === "function") {
        p.then(() => tryLandscapeLock()).catch(() => {
          try {
            const q = el.requestFullscreen();
            if (q && typeof q.then === "function") q.then(() => tryLandscapeLock()).catch(() => tryLandscapeLock());
            else tryLandscapeLock();
          } catch { tryLandscapeLock(); }
        });
      } else tryLandscapeLock();
    } catch { tryLandscapeLock(); }
  }, [tryLandscapeLock]);

  /* MAGLARO = tuloy sa napiling level (default: kung saan huminto,
     mula sa saved progress). Reset score/coins/buhay/power timers. */
  const startGame = useCallback((atLevel?: number) => {
    setShopOpen(false); setLevelOpen(false);
    ensureAudio();
    primeHurtVoice(); // 🗣️ ihanda ang TTS voices sa MAGLARO tap
    enterFullscreenLandscape();
    const s = g.current;
    const lvl = Math.max(1, Math.min(MAX_LEVEL, atLevel ?? selectedLevelRef.current));
    // ❤️ Buhay% sa SHOP: dagdag-buhay sa simula (35% = +1, 60% = +2...)
    s.score = 0; s.coins = 0; s.lives = 3 + (skinRef.current === "juan" || skinRef.current === "mafia" ? 0 : Math.floor(effStat(upgradesRef.current, skinRef.current, "buhay") / 25)); s.shake = 0; savedRef.current = false; s.dmgAcc = 0;
    s.invincible = 0; s.big = 0; s.shield = false; s.pandesal = 0;
    s.sick = 0; s.vitamin = 0; s.hurtBlink = 0;
    s.giantShield = 0; s.hasPana = false; s.arrows = []; s.plates = []; s.boss = null; s.boss2 = null;
    s.boga = null; s.tracers = []; s.juan = null; s.juanShots = [];
    selectedLevelRef.current = lvl; setSelectedLevel(lvl);
    resetInputs();
    startLevel(lvl);
    setScr("playing");
    sfx("power");
  }, [startLevel, sfx, resetInputs, enterFullscreenLandscape, ensureAudio, primeHurtVoice]);

  const restartLevel1 = useCallback(() => {
    startGame(1);
    showToast("🏁 Lv1");
  }, [startGame, showToast]);

  /* Maliit na level select sa menu: 1 hanggang sa naabot na level. */
  const pickLevel = useCallback((delta: number) => {
    const next = Math.max(1, Math.min(unlockedRef.current, selectedLevelRef.current + delta));
    selectedLevelRef.current = next; setSelectedLevel(next);
    sfx("coin");
  }, [sfx]);

  /* 🎺 PITO pangtawag ng kakampi — iba-iba ang sipol bawat isa:
     BOGA = pi-pi! (dalawang matalas) · JUAN = piiiiw~ (mahabang pataas).
     Native sa level (29/35) o na-unlock na sa
     progress = pwede nang tawagin kahit sa ibang level; mananatili
     siya ng 30s, malakas ang tulong (boost), may cooldown anti-spam. */
  const callWhistle = useCallback((who: "boga" | "juan") => {
    if (screenRef.current !== "playing") return;
    const s = g.current;
    if (skinRef.current === who) { showToast(who === "boga" ? "🎯 Ikaw na si Boga!" : "⚔️ Ikaw na si Juan!"); return; }
    const native = who === "boga" ? hasBogaLevel(s.level) : hasJuanLevel(s.level);
    const unlockedAlly = (who === "boga" ? ownedRef.current.boga || unlockedRef.current >= 25 : ownedRef.current.juan || unlockedRef.current >= 50);
    if (!native && !unlockedAlly) {
      sfx("denied");
      showToast(who === "boga" ? "🔒🎺🎯 🪙500 / Lv25" : "🔒🎺⚔️ 🪙1000 / Lv50");
      return;
    }
    const cd = who === "boga" ? s.whistleBogaCd : s.whistleJuanCd;
    if (cd > 0) { showToast(`⏳🎺 ${Math.ceil(cd / 60)}s`); return; }
    ensureAudio(); // pito ay tunog agad; tuloy pa rin ang background music
    sfx(who === "boga" ? "whistleBoga" : "whistleJuan");
    /* 🗣️ pito muna, tapos sigaw ng tumawag, tapos sagot ng kakampi */
    const caller = skinRef.current;
    const callDelay = who === "boga" ? 420 : 820;
    scheduleVoice(callDelay, () => speak(caller, who === "boga" ? "Boga, tulong!" : "Juan, tulong!", { priority: "normal", cdKey: `whistle-call:${who}`, cdMs: 3000 }));
    scheduleVoice(callDelay + 1250, () => speak(who, START_LINE[who], { target: who, priority: "normal", cdKey: `whistle-reply:${who}`, cdMs: 3000 }));
    const pcx = s.px + 19;
    if (who === "boga") {
      s.whistleBogaCd = 16 * 60;
      if (!s.boga) {
        s.boga = { x: Math.max(8, pcx - 130), y: s.py, vx: 0, vy: 0, face: s.face, grounded: false, shootCd: 20, muzzle: 0, stun: 0, knockCd: 0, runAnim: 0, aimX: 0, aimY: 0, hasAim: false, boost: 12 * 60 };
        s.bogaStay = 30 * 60;
      } else {
        if (Math.abs(s.boga.x + 19 - pcx) > 340) { s.boga.x = Math.max(8, pcx - 130); s.boga.y = s.py; s.boga.vx = 0; s.boga.vy = 0; }
        s.boga.stun = 0; s.boga.knockCd = 0;
        s.boga.shootCd = Math.min(s.boga.shootCd, 18); // baril agad!
        s.boga.boost = 12 * 60;
        if (s.bogaStay > 0) s.bogaStay = 30 * 60;
      }
      s.popups.push({ x: pcx, y: s.py - 44, text: "🎺🎯", life: 42, color: "#bae6fd" });
      showToast("🎺🎯 pi-pi!");
    } else {
      s.whistleJuanCd = 20 * 60;
      if (!s.juan) {
        s.juan = { x: Math.min(s.data.flagX - 90, pcx + 80), y: s.py, vx: 0, vy: 0, face: s.face, grounded: false, mode: "sword", modeT: 250, atkCd: 8, stun: 0, knockCd: 0, runAnim: 0, flash: 16, shieldT: 0, whipT: 0, whipX: 0, whipY: 0, slashT: 0, boost: 12 * 60 };
        s.juanStay = 30 * 60;
      } else {
        if (Math.abs(s.juan.x + 19 - pcx) > 340) { s.juan.x = Math.min(s.data.flagX - 90, pcx + 80); s.juan.y = s.py; s.juan.vx = 0; s.juan.vy = 0; }
        s.juan.stun = 0; s.juan.knockCd = 0; s.juan.flash = 16;
        s.juan.atkCd = Math.min(s.juan.atkCd, 8); // atake agad!
        s.juan.boost = 12 * 60;
        if (s.juanStay > 0) s.juanStay = 30 * 60;
      }
      s.popups.push({ x: pcx, y: s.py - 44, text: "🎺⚔️", life: 42, color: "#93c5fd" });
      showToast("🎺⚔️ piiiiw~");
    }
    for (let i = 0; i < 12; i++) s.particles.push({
      x: pcx + (Math.random() - 0.5) * 70, y: s.py - 30 + (Math.random() - 0.5) * 30,
      vx: (Math.random() - 0.5) * 2.4, vy: -1.2 - Math.random() * 1.6,
      life: 30 + Math.random() * 16, color: who === "boga" ? "#fde047" : "#38bdf8", r: 2.6 + Math.random() * 3,
    });
    syncHud();
  }, [sfx, showToast, syncHud, ensureAudio, speak, scheduleVoice]);
  whistleRef.current = callWhistle;

  const nextLevel = useCallback(() => {
    resetInputs();
    const lvl = Math.min(MAX_LEVEL, g.current.level + 1);
    void saveProgress(lvl);
    startLevel(lvl);
    setScr("playing");
  }, [startLevel, resetInputs, saveProgress]);

  /* Tab hidden / window blurred: pause the game and release every
     held key/button so Than doesn't run off or stay stuck, and the
     timer doesn't drain while nobody is looking. */
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) {
        resetInputs();
        if (screenRef.current === "playing") setScr("paused");
      }
    };
    const onBlur = () => resetInputs();
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("blur", onBlur);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("blur", onBlur);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetInputs]);

  useEffect(() => () => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
  }, []);

  /* ---------- keyboard ---------- */
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(k)) e.preventDefault();
      if (k === "arrowleft" || k === "a") keys.current.left = true;
      if (k === "arrowright" || k === "d") keys.current.right = true;
      if (k === "arrowup" || k === "w" || k === " ") { if (!keys.current.jump) g.current.jumpBuf = 9; keys.current.jump = true; }
      if (k === "shift" || k === "k") keys.current.run = true;
      if (k === "x" || k === "j") { if (!keys.current.shoot) g.current.shootBuf = 9; keys.current.shoot = true; }
      if (k === "f" && !e.repeat) whistleRef.current?.("boga"); // 🎺 pi-pi!
      if (k === "g" && !e.repeat) whistleRef.current?.("juan"); // 🎺 piiiiw~
      if (k === "enter" && screenRef.current !== "playing") {
        if (screenRef.current === "complete") nextLevel();
        else if (screenRef.current === "win") startGame(1); // tapos na: balik Lv1
        else startGame();
      }
      if ((k === "p" || k === "escape")) {
        if (screenRef.current === "playing") { resetInputs(); setScr("paused"); }
        else if (screenRef.current === "paused") setScr("playing");
      }
    };
    const up = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === "arrowleft" || k === "a") keys.current.left = false;
      if (k === "arrowright" || k === "d") keys.current.right = false;
      if (k === "arrowup" || k === "w" || k === " ") keys.current.jump = false;
      if (k === "shift" || k === "k") keys.current.run = false;
      if (k === "x" || k === "j") keys.current.shoot = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, [nextLevel, startGame, resetInputs]);

  /* ---------- main loop ---------- */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0; let last = performance.now(); let hudTick = 0;

    const PW = 38, PH = 54;

    const burst = (x: number, y: number, color: string, n = 10) => {
      if (g.current.particles.length > 90) return; // hard cap: no particle pile-up lag
      for (let i = 0; i < n; i++) g.current.particles.push({
        x, y, vx: (Math.random() - 0.5) * 6, vy: -Math.random() * 5 - 1,
        life: 26 + Math.random() * 18, color, r: 2.5 + Math.random() * 3.5,
      });
    };
    /* WALANG malalaking letra sa gameplay (lalo na Level 5): ang
       popup ay icon + numero na lang, maliit at mabilis mawala.
       Hal. "🔥 Apoy na pana! Doble tama! +600" -> "🔥 +600". */
    const popup = (x: number, y: number, text: string, color = "#fff") => {
      let short = text;
      if (text.length > 10) {
        const icon = text.match(/^([^\p{L}\p{N}\s+\-]+)/u)?.[1] ?? "";
        const num = text.match(/[+\-]\d[\d,]*/)?.[0] ?? "";
        short = [icon, num].filter(Boolean).join(" ");
        if (!short) return; // purong salita = huwag nang ipakita
      }
      if (g.current.popups.length > 5) g.current.popups.shift();
      g.current.popups.push({ x, y, text: short, life: 30, color });
    };

    const loseLife = (reason: string) => {
      const s = g.current;
      // 🌀 SUPER TUSO daya: minsan hindi tinatamaan — decoy dash palayo!
      if (skinRef.current === "tuso" && s.hurtBlink <= 0 && !reason.includes("UBOS") && !reason.includes("NAHULOG") && Math.random() < 0.35) {
        s.hurtBlink = 70; s.vx = (s.vx >= 0 ? 1 : -1) * 6.4; s.vy = Math.min(s.vy, -7);
        sfx("dash");
        popup(s.px + PW / 2, s.py - 30, "🌀 NADAYA!", "#5eead4");
        burst(s.px + PW / 2, s.py + 24, "#2dd4bf", 16);
        burst(s.px + PW / 2, s.py + 14, "#ffffff", 10);
        speak("tuso", "Hindi mo ako mahuhuli!", { priority: "low", cdKey: "tuso-dodge", cdMs: 6000 });
        syncHud();
        return;
      }
      s.lives -= 1; s.shake = 12; sfx("hurt");
      // 🗣️ nagsasalita ang suot na skin pag nasaktan/nahulog
      // (hindi pag ubos lang ang oras)
      if (!reason.includes("UBOS")) playHurtVoice(skinRef.current);
      if (s.lives <= 0) {
        resetInputs();
        setScr("over"); sfx("over"); void saveScore(); void saveSkinSnapshot();
        // 🗣️ pagkatapos ng sigaw ng sakit: "Ay, talo..."
        const loser = skinRef.current;
        scheduleVoice(1500, () => speak(loser, "Ay, talo...", { priority: "high", cdKey: "game-over", cdMs: 2500 }), false);
      } else {
        popup(s.px, s.py - 30, reason, "#fda4af");
        s.px = 70; s.py = 380; s.vx = 0; s.vy = 0; s.camX = 0;
        s.invincible = 0; s.big = 0; s.shield = false; s.pandesal = 0; s.doubleUsed = false; s.sick = 0; s.vitamin = 0; s.hurtBlink = 90; s.time = Math.max(s.time, 90);
        s.arrows = []; s.plates = []; s.tracers = []; s.juanShots = [];
        if (s.juan) { // balik si Juan sa tabi ni Than, espada ulit
          s.juan.x = 118; s.juan.y = GROUND_Y - 54; s.juan.vx = 0; s.juan.vy = 0;
          s.juan.mode = "sword"; s.juan.modeT = 260; s.juan.atkCd = 70;
          s.juan.stun = 0; s.juan.knockCd = 0; s.juan.shieldT = 0; s.juan.whipT = 0; s.juan.slashT = 0;
        }
        if (s.boga) { // balik si Boga sa tabi ni Than, buo pa rin
          s.boga.x = 24; s.boga.y = GROUND_Y - 54; s.boga.vx = 0; s.boga.vy = 0;
          s.boga.stun = 0; s.boga.knockCd = 0; s.boga.shootCd = Math.max(s.boga.shootCd, 90);
        }
        if (isBossLevel(s.level) && [s.boss, s.boss2].some((b) => b && !b.defeated)) {
          // ulit ang laban: buo ulit ang boss, balik ang mga gamit
          // bago ang arena (chicken/kawali/vitamin/pana/pandesal)
          s.giantShield = 0; s.hasPana = skinRef.current !== "than";
          for (const it of s.items) if (it.respawn) it.active = true;
          s.data.enemies = s.data.enemies.filter((e) => !e.spawned);
          for (const b of [s.boss, s.boss2]) {
            if (!b) continue;
            b.x = s.data.flagX - (b === s.boss2 ? 980 : b.kind === "corona" ? 620 : b.kind === "croc" ? 660 : 560);
            b.y = GROUND_Y - bossH(b);
            b.vx = 0; b.vy = 0; b.hp = b.maxHp; b.defeated = false;
            b.active = false; b.throwCd = 150; b.jumpCd = 220;
            b.hurtCd = 0; b.spawnCd = 360; b.atkCd = 120; b.atkStep = 0;
          }
        }
      }
      syncHud();
    };

    /* ---- BOSS: tama sa higanteng pinggan (pana o tapak) ---- */
    const damageBoss = (amt: number, x: number, y: number, label: string, force = false, target?: Boss | null) => {
      const s = g.current; const b = target ?? s.boss;
      // force = sniper ni Boga: tumatama kahit kakasalo lang ng boss
      if (!b || b.defeated || (b.hurtCd > 0 && !force)) return false;
      // 💥 Lakas% sa SHOP (Pana/Sniper/Sword): naiipon ang % kada tama —
      // 30% = halos kada 3 tama may +1 bonus damage, 100% = doble lagi
      s.dmgAcc += amt * effStat(upgradesRef.current, skinRef.current, "lakas") / 100;
      const bonusDmg = Math.floor(s.dmgAcc);
      if (bonusDmg > 0) { s.dmgAcc -= bonusDmg; amt += bonusDmg; }
      const wasAboveHalf = b.hp > b.maxHp / 2;
      const wasAboveQuarter = b.hp > b.maxHp / 4;
      b.hp -= amt; b.hurtCd = 16; b.hurtFlash = 10; s.score += 300 * amt; s.shake = Math.max(s.shake, amt >= 2 ? 8 : 5);
      // 🦠/🐊 PHASE 2: kalahati na lang ang HP — mas mabilis, mas
      // maraming hagis, mas madalas maglabas ng maliliit na minion
      if (s.level >= 50 && wasAboveHalf && b.hp <= b.maxHp / 2 && b.hp > 0) {
        s.shake = 14; sfx("roar"); if (b.kind === "corona") sfx("sick");
        popup(b.x + bossW(b) / 2, b.y - 30, "💢 PHASE 2!", "#fda4af");
        burst(b.x + bossW(b) / 2, b.y + 60, foeDef(b.foe).color, 20);
        burst(b.x + bossW(b) / 2, b.y + 40, "#ef4444", 12);
        b.throwCd = Math.min(b.throwCd, 45); b.spawnCd = Math.min(b.spawnCd, 120); b.atkCd = Math.min(b.atkCd, 40);
      }
      // 👑 Lv500 PHASE 3: huling kapat ng buhay, galit na galit
      if (s.level === CROC_BOSS_LEVEL && wasAboveQuarter && b.hp <= b.maxHp / 4 && b.hp > 0) {
        s.shake = 18; sfx("roar");
        popup(b.x + bossW(b) / 2, b.y - 34, "👑💢 PHASE 3!", "#fde047");
        burst(b.x + bossW(b) / 2, b.y + 60, "#facc15", 24);
        b.throwCd = Math.min(b.throwCd, 30); b.spawnCd = Math.min(b.spawnCd, 70); b.jumpCd = Math.min(b.jumpCd, 55);
      }
      sfx("crack");
      if (amt >= 2) sfx("ember"); // 🔥 apoy na pana = doble tama, may baga
      popup(x, y - 26, label, amt >= 2 ? "#fdba74" : "#fef08a");
      if (amt >= 2) {
        burst(x, y, "#f97316", 16); burst(x, y, "#ef4444", 10);
        burst(x, y, "#fde047", 12); burst(x, y, "#ffffff", 8);
      } else { burst(x, y, "#ffffff", 14); burst(x, y, "#fde047", 8); }
      if (b.hp <= 0) {
        b.hp = 0; b.defeated = true; b.active = false;
        if (![s.boss, s.boss2].some((o) => o && !o.defeated)) s.plates = [];
        const corona = b.kind === "corona";
        const croc = b.kind === "croc";
        const bossCoins = 25 + s.level; // bonus coins, lumalaki kada boss level
        walletRef.current += bossCoins; coinsSinceSaveRef.current += bossCoins;
        void saveSkinSnapshot();
        s.score += 3000 + s.level * 10; s.shake = 16; sfx("roar"); sfx("win");
        popup(b.x + bossW(b) / 2, b.y - 30, `💥 +${3000 + s.level * 10} 🪙+${bossCoins}`, "#fde047");
        burst(b.x + bossW(b) / 2, b.y + 70, croc ? "#22c55e" : corona ? "#a3e635" : "#ffffff", 26);
        burst(b.x + bossW(b) / 2, b.y + 50, "#facc15", 18);
        burst(b.x + bossW(b) / 2, b.y + 90, corona || croc ? "#ef4444" : "#fda4af", 14);
        if (corona || croc) s.data.enemies = s.data.enemies.filter((e) => !e.spawned);
        s.items.push({ x: b.x + bossW(b) / 2 - 20, y: 300, vx: 0, vy: 0, active: true, kind: "chicken", wob: 0, baseY: 300 });
        showToast("🎉🏁");
      }
      syncHud();
      return true;
    };

    /* ---- tama sa ordinaryong kalaban: may HP ang makukunat.
       True = talo na siya. Pag buhay pa, hilo + atras saglit. ---- */
    const hitEnemy = (e: Enemy, amt: number, label: string, color = "#fef08a") => {
      const s = g.current;
      if (!e.alive || (e.hurtCd ?? 0) > 0) return false;
      e.hp -= amt; e.hurtCd = 14;
      if (e.hp > 0) {
        s.score += 50; sfx("bump");
        popup(e.x + 21, e.y - 24, `💥 HP ${e.hp}/${e.maxHp}`, "#fda4af");
        burst(e.x + 21, e.y + 16, foeDef(e.kind).color, 9);
        e.x = Math.max(e.minX, Math.min(e.maxX, e.x + (e.x + 21 < s.px + PW / 2 ? -26 : 26)));
        syncHud();
        return false;
      }
      e.alive = false; e.squish = 30; s.score += 200; sfx("basag");
      popup(e.x + 21, e.y - 20, label, color);
      burst(e.x + 21, e.y + 16, foeDef(e.kind).color, 12);
      burst(e.x + 21, e.y + 10, "#ffffff", 7);
      syncHud();
      return true;
    };

    /* ---- tama ng boss / hinagis na pinggan kay Super Than.
       Higanteng kawali shield ang unang sasalo (3 tama), tapos ang
       normal na kawali shield. True = nabawasan ng buhay. ---- */
    const bossHitPlayer = (fromX: number, reason: string) => {
      const s = g.current;
      const dir = s.px + PW / 2 < fromX ? -1 : 1;
      if (s.hurtBlink > 0 || s.invincible > 0) return false;
      // 🌀 daya ni Tuso kahit sa boss/hagis: minsan lusot siya
      if (skinRef.current === "tuso" && s.playerShieldT <= 0 && s.giantShield <= 0 && !s.shield && s.vitamin <= 0 && Math.random() < 0.3) {
        s.hurtBlink = 70; s.vx = dir * 6.2; s.vy = Math.min(s.vy, -7);
        sfx("dash");
        popup(s.px + PW / 2, s.py - 30, "🌀 NADAYA!", "#5eead4");
        burst(s.px + PW / 2, s.py + 24, "#2dd4bf", 16);
        speak("tuso", "Hindi mo ako mahuhuli!", { priority: "low", cdKey: "tuso-dodge", cdMs: 6000 });
        return false;
      }
      if (s.playerShieldT > 0 || (s.juan && s.juan.shieldT > 0)) {
        // 🛡️ shield ni Juan: ligtas si Than sa kagat/sako ng pera
        s.hurtBlink = 45; s.vx = dir * 3.0; s.vy = Math.min(s.vy, -5);
        sfx("shieldBlock");
        popup(s.px + PW / 2, s.py - 30, "🛡️", "#93c5fd");
        burst(s.px + PW / 2, s.py + 16, "#60a5fa", 12);
        return false;
      }
      if (s.vitamin > 0) {
        // 💊 vitamin shield: ligtas, tumalbog lang palayo
        s.hurtBlink = 45; s.vx = dir * 3.2; s.vy = Math.min(s.vy, -5);
        burst(s.px + PW / 2, s.py + 16, "#4ade80", 10);
        return false;
      }
      if (s.giantShield > 0) {
        s.giantShield -= 1; s.hurtBlink = 100; s.shake = 7; sfx("shieldBlock");
        popup(s.px + PW / 2, s.py - 34, `🛡️ Nasalo ng Higanteng Kawali! (${s.giantShield} na lang)`, "#93c5fd");
        burst(s.px + PW / 2, s.py + 16, "#60a5fa", 16);
        s.vx = dir * 3.6; s.vy = -6.5;
        syncHud();
        return false;
      }
      if (s.shield) {
        s.shield = false; s.hurtBlink = 100; s.shake = 8; sfx("hurt");
        popup(s.px + PW / 2, s.py - 28, "🍳 Nasalo ng kawali!", "#fcd34d");
        s.vx = dir * 3.6; s.vy = -6.5;
        syncHud();
        return false;
      }
      if ([s.boss, s.boss2].some((b) => b && !b.defeated && b.kind === "corona")) {
        // 🦠 walang shield: ubo/lagnat/sipon muna, manghihina —
        // pero pag tinamaan ulit habang may sakit, bawas buhay
        if (s.sick > 0) { loseLife("🤒 -1"); return true; }
        s.sick = 8; s.coughTick = 40; s.hurtBlink = 100; s.shake = 9; sfx("sick");
        playHurtVoice(skinRef.current); // 🗣️ aray + ubo galing sa boss
        popup(s.px + PW / 2, s.py - 34, "🤧", "#fda4af");
        burst(s.px + PW / 2, s.py + 12, "#a3e635", 16);
        s.vx = dir * 3.6; s.vy = -6.5;
        syncHud();
        return false;
      }
      loseLife(reason);
      return true;
    };

    const update = (dt: number) => {
      const s = g.current;
      s.frame += dt;
      s.time -= dt / 60;
      if (s.time <= 0) { s.time = 200; loseLife("UBOS ANG ORAS!"); return; }
      if (s.invincible > 0) s.invincible -= dt / 60;
      if (s.big > 0) s.big -= dt / 60;
      if (s.pandesal > 0) s.pandesal -= dt / 60;
      if (s.vitamin > 0) s.vitamin -= dt / 60;
      if (s.sick > 0) {
        s.sick -= dt / 60;
        // ubo nang ubo: cough particles + tunog paminsan-minsan
        s.coughTick -= dt;
        if (s.coughTick <= 0) {
          s.coughTick = 55 + Math.random() * 50;
          sfx("cough");
          popup(s.px + PW / 2 + s.face * 26, s.py - 18, "🤧 Ubo!", "#bae6fd");
          burst(s.px + PW / 2 + s.face * 30, s.py + 6, "#e0f2fe", 6);
          burst(s.px + PW / 2 + s.face * 24, s.py + 14, "#a7f3d0", 4); // sipon
        }
        if (s.sick <= 0) { s.sick = 0; popup(s.px + PW / 2, s.py - 30, "💪 Gumaling na!", "#86efac"); syncHud(); }
      }
      if (s.hurtBlink > 0) s.hurtBlink -= dt;
      if (s.shake > 0) s.shake -= dt;
      // 🎺 cooldown ng pito + pag-alis ng tinawag na kakampi pag tapos na ang 30s
      if (s.whistleBogaCd > 0) s.whistleBogaCd -= dt;
      if (s.whistleJuanCd > 0) s.whistleJuanCd -= dt;
      if (s.playerShieldT > 0) s.playerShieldT -= dt;
      if (s.playerWhipT > 0) s.playerWhipT -= dt;
      // ⚔️ Juan skin: kusang nagbabagong-anyo ang espada kada ~4s
      if (skinRef.current === "juan") {
        s.playerJuanModeT -= dt;
        if (s.playerJuanModeT <= 0) {
          const nextMode = JUAN_MODES[(JUAN_MODES.indexOf(s.playerJuanMode) + 1) % JUAN_MODES.length];
          s.playerJuanMode = nextMode;
          s.playerJuanModeT = nextMode === "shield" ? 200 : 250;
          sfx("transform");
          // 🗣️ isinisigaw ni Juan ang bagong anyo ng espada
          speak("juan", nextMode === "sword" ? "Sword!" : nextMode === "whip" ? "Latigo!" : nextMode === "bow" ? "Pana!" : "Shield!", { priority: "low", cdKey: "juan-mode", cdMs: 3200 });
          popup(s.px + PW / 2, s.py - 24, JUAN_ICON[nextMode], "#93c5fd");
          burst(s.px + PW / 2, s.py + 22, "#38bdf8", 12);
          // 🛡️ Shield% ni Juan sa SHOP = mas matagal ang shield
          if (nextMode === "shield") { s.playerShieldT = 175 * (1 + effStat(upgradesRef.current, "juan", "buhay") / 100); sfx("juanShield"); }
          syncHud();
        }
      }
      if (s.boga && s.bogaStay > 0) {
        s.bogaStay -= dt;
        if (s.bogaStay <= 0) { popup(s.boga.x + 19, s.boga.y - 16, "🎯👋", "#bae6fd"); burst(s.boga.x + 19, s.boga.y + 24, "#ffffff", 10); s.boga = null; }
      }
      if (s.juan && s.juanStay > 0) {
        s.juanStay -= dt;
        if (s.juanStay <= 0) { popup(s.juan.x + 19, s.juan.y - 16, "⚔️👋", "#93c5fd"); burst(s.juan.x + 19, s.juan.y + 24, "#38bdf8", 10); s.juan = null; }
      }
      s.squash *= Math.pow(0.8, dt);
      if (Math.abs(s.squash) < 0.01) s.squash = 0;

      // manghihina pag may sakit: mas mabagal at pagewang-gewang
      // 💨 Bilis% sa SHOP: mas mataas = mas mabilis tumakbo
      // (Than base 10% = dating bilis, walang nabago sa kanya)
      const bilisMul = (1 + effStat(upgradesRef.current, skinRef.current, "bilis") / 100) / 1.1;
      const speedMul = (s.big > 0 ? 1.3 : 1) * (s.sick > 0 ? 0.52 : 1) * bilisMul;
      const maxSpeed = (keys.current.run || keys.current.padRun ? 6.4 : 4.3) * speedMul;
      const accel = s.grounded ? 0.55 : 0.34;
      // analog: touch joystick o controller left stick (parehong bilis)
      const analog = keys.current.joyActive ? keys.current.joy : keys.current.pad;
      if (keys.current.left || keys.current.padLeft) { s.vx = Math.max(-maxSpeed, s.vx - accel * dt); s.face = -1; }
      else if (keys.current.right || keys.current.padRight) { s.vx = Math.min(maxSpeed, s.vx + accel * dt); s.face = 1; }
      else if (Math.abs(analog) > 0.12) {
        // joystick/stick tilt = bilis: mahina = lakad, sagad = takbo.
        // Leg-cycle speed already follows |vx|, so the feet speed up too.
        const tilt = Math.sign(analog) * Math.min(1, (Math.abs(analog) - 0.12) / 0.88);
        const target = Math.sign(tilt) * (1.7 + 4.7 * Math.abs(tilt)) * speedMul;
        const rate = (s.grounded ? 0.32 : 0.16) * dt;
        s.vx += Math.max(-rate * 3.2, Math.min(rate * 3.2, (target - s.vx) * Math.min(1, rate)));
        s.face = tilt < 0 ? -1 : 1;
      }
      else s.vx *= Math.pow(s.grounded ? 0.72 : 0.94, dt);
      if (Math.abs(s.vx) < 0.05) s.vx = 0;
      if (s.grounded && Math.abs(s.vx) > 0.4) {
        // leg cycle speed follows actual movement speed: normal takbo is
        // brisk, holding TAKBO (or Power Kawali) makes the feet fly
        const prevFrame = Math.floor(s.runAnim * 0.75) % 4;
        s.runAnim += dt * Math.abs(s.vx) * 0.055;
        const nextFrame = Math.floor(s.runAnim * 0.75) % 4;
        if (nextFrame !== prevFrame) {
          // little dust kick from the foot that just pushed off
          burst(s.px + PW / 2 - s.face * 16, s.py + PH - 2, "#fef9c3", 3);
        }
      }

      if (s.grounded) s.coyote = 8; else if (s.coyote > 0) s.coyote -= dt;
      if (s.jumpBuf > 0) s.jumpBuf -= dt;
      if (s.grounded) s.doubleUsed = false;
      if (s.jumpBuf > 0 && s.coyote > 0) {
        // PANDESAL = pangpataas ng talon; pero pag may sakit, mababa ang talon
        const boosted = s.pandesal > 0;
        // ⬆️ Talon% sa SHOP: Than base 20% = dating taas ng talon;
        // i-upgrade = mas mataas pa. Boga 10% / Juan 15% = mas mababa.
        const talonMul = (1 + effStat(upgradesRef.current, skinRef.current, "talon") / 100) / 1.2;
        s.vy = (s.sick > 0 ? (boosted ? -12.4 : -10.2) : boosted ? -17.8 : -13.6) * talonMul; s.grounded = false; s.coyote = 0; s.jumpBuf = 0; s.squash = -0.7;
        sfx(boosted ? "double" : "jump");
        // 🗣️ paminsan-minsan lang ang "Hop!" — hindi bawat talon
        if (Math.random() < 0.2) speak(skinRef.current, "Hop!", { priority: "low", cdKey: "jump-hop", cdMs: 7000 });
        burst(s.px + PW / 2, s.py + PH, boosted ? "#fcd34d" : "#e0f2fe", boosted ? 14 : 6);
        if (boosted) popup(s.px + PW / 2, s.py - 24, "🥖 TAAS TALON!", "#fde68a");
      } else if (s.jumpBuf > 0 && s.pandesal > 0 && !s.doubleUsed && !s.grounded) {
        // double jump habang naka-pandesal — pindutin ulit ang TALON sa ere
        s.doubleUsed = true; s.jumpBuf = 0; s.vy = (s.sick > 0 ? -11 : -15.2) * ((1 + effStat(upgradesRef.current, skinRef.current, "talon") / 100) / 1.2); s.squash = -0.7; sfx("double");
        burst(s.px + PW / 2 - 18, s.py + PH - 6, "#ffffff", 8);
        burst(s.px + PW / 2 + 18, s.py + PH - 6, "#fcd34d", 8);
        popup(s.px + PW / 2, s.py - 24, "🪽 DOUBLE JUMP!", "#fef3c7");
      }
      const grav = (keys.current.jump || keys.current.padJump) && s.vy < 0 ? (s.pandesal > 0 ? 0.36 : 0.42) : 0.68;
      // wing / sparkle trail habang lumilipad naka-pandesal
      if (s.pandesal > 0 && !s.grounded && s.particles.length < 90 && Math.random() < 0.45) {
        s.particles.push({
          x: s.px + PW / 2 + (Math.random() - 0.5) * 44, y: s.py + PH - 4 + Math.random() * 10,
          vx: -s.vx * 0.25 + (Math.random() - 0.5) * 1.4, vy: 0.8 + Math.random() * 1.2,
          life: 24 + Math.random() * 16, color: Math.random() < 0.5 ? "#fcd34d" : "#ffffff", r: 2.4 + Math.random() * 3,
        });
      }
      s.vy = Math.min(16, s.vy + grav * dt);

      // move X — only resolve side hits when the body really overlaps
      // the side; brushing the top edge must not teleport him sideways
      s.px += s.vx * dt;
      s.px = Math.max(0, Math.min(s.data.worldW - PW, s.px));
      for (const p of s.data.plats) {
        if (s.px < p.x + p.w && s.px + PW > p.x && s.py + 8 < p.y + p.h && s.py + PH > p.y + 12) {
          if (s.vx > 0) s.px = p.x - PW; else if (s.vx < 0) s.px = p.x + p.w;
          s.vx = 0;
        }
      }
      // move Y — swept landing test: compare where the feet WERE to
      // where they ARE, so a fast fall can never tunnel through a
      // thin wooden platform between frames
      const prevBottom = s.py + PH;
      const prevTop = s.py;
      const wasGrounded = s.grounded;
      const fallSpeed = s.vy;
      s.py += s.vy * dt;
      s.grounded = false;
      for (const p of s.data.plats) {
        if (s.px + 4 < p.x + p.w && s.px + PW - 4 > p.x && s.py < p.y + p.h && s.py + PH > p.y) {
          if (s.vy >= 0 && prevBottom <= p.y + Math.max(10, s.vy * dt + 2)) {
            s.py = p.y - PH; s.vy = 0; s.grounded = true;
          } else if (s.vy < 0 && prevTop >= p.y + p.h - Math.max(10, -s.vy * dt + 2)) {
            s.py = p.y + p.h; s.vy = 0.5;
            if (p.kind === "bonus") {
              p.kind = "used"; s.bonusCount += 1;
              const cyc = s.bonusCount % 8;
              if (cyc === 1 || cyc === 3 || cyc === 5) {
                const bv = 5 * coinValueFor(s.level);
                s.coins += bv; s.score += 100 * bv; sfx("coin");
                walletRef.current += bv; coinsSinceSaveRef.current += bv;
                if (coinsSinceSaveRef.current >= 25) void saveSkinSnapshot();
                popup(p.x + 23, p.y - 18, `+${bv} COINS!`, "#fde047");
                burst(p.x + 23, p.y - 8, "#facc15", 14);
              } else {
                // bihira ang fried chicken: isa lang bawat 8 bonus block
                // sa coronavirus levels, vitamin shield ang kapalit ng kawali
                const kind = cyc === 7 ? "chicken" : cyc === 4 ? "pandesal" : cyc === 0 ? "sili" : s.level >= 30 ? (s.bonusCount % 2 === 0 ? "vitamin" : "kawali") : s.level >= CORONA_FROM ? "vitamin" : "kawali";
                // kawali: naglalakad mag-isa · pandesal/chicken/vitamin: lumulutang
                s.items.push({ x: p.x + 4, y: p.y - 46, vx: kind === "kawali" ? 1.25 : 0, vy: kind === "pandesal" || kind === "chicken" || kind === "vitamin" ? 0 : -2.5, active: true, kind, wob: 0, baseY: p.y - 46 });
                popup(p.x + 23, p.y - 18, kind === "chicken" ? "🍗 FRIED CHICKEN!" : kind === "vitamin" ? "💊 VITAMIN!" : kind === "sili" ? "🌶️ SILI!" : kind === "pandesal" ? "🥖 PANDESAL!" : "🍳 KAWALI!", kind === "chicken" ? "#fda4af" : kind === "vitamin" ? "#86efac" : "#fff");
                sfx(kind === "chicken" ? "chicken" : kind === "vitamin" ? "vitamin" : kind === "pandesal" ? "pandesal" : "power");
              }
            } else sfx("bump");
          }
        }
      }

      // landing squash + dust
      if (s.grounded && !wasGrounded && fallSpeed > 6.5) {
        s.squash = Math.min(1, fallSpeed / 13);
        burst(s.px + PW / 2, s.py + PH, "#e0f2fe", 7);
      }

      if (s.py > H + 60) { loseLife("NAHULOG! -1 BUHAY"); return; }

      // coins
      for (const c of s.data.coins) {
        if (!c.taken && Math.abs(c.x - (s.px + PW / 2)) < 34 && Math.abs(c.y - (s.py + PH / 2)) < 42) {
          const cv = coinValueFor(s.level);
          c.taken = true; s.coins += cv; s.score += 100 * cv; sfx("coin");
          // 🪙 diretso sa wallet; mas malaki ang halaga sa mataas na level
          walletRef.current += cv; coinsSinceSaveRef.current += cv;
          if (coinsSinceSaveRef.current >= 25) void saveSkinSnapshot();
          popup(c.x, c.y - 22, `+${100 * cv}`, "#fde047"); burst(c.x, c.y, "#facc15", 7);
          // 🗣️ coin streak: 5 barya nang mabilis = "Yaman!" (hindi bawat barya)
          const coinNow = performance.now();
          const streak = coinStreakRef.current;
          streak.count = coinNow - streak.last < 4000 ? streak.count + 1 : 1;
          streak.last = coinNow;
          if (streak.count >= 5) {
            streak.count = 0;
            speak(skinRef.current, "Yaman!", { priority: "low", cdKey: "coin-streak", cdMs: 9000 });
          }
        }
      }
      if (s.invincible > 0 && s.particles.length < 90 && Math.random() < 0.4)
        s.particles.push({ x: s.px + Math.random() * PW, y: s.py + Math.random() * PH, vx: 0, vy: -1.4, life: 20, color: "#fde047", r: 3 });
      // prune collected/fallen items so the array never grows all level,
      // pero itago ang respawn items bago ang boss arena para bumalik
      // sila pag namatay at inulit ang laban
      if (s.items.some((it) => !it.active && !it.respawn)) s.items = s.items.filter((it) => it.active || it.respawn);
      // items — ang kawali ay naglalakad na parang power-up: bumabagsak
      // mula sa block, tapos naglalakad sa sahig at bumabalik pag nasa
      // dulo na ng lupa (hindi nahuhulog sa hukay)
      for (const it of s.items) {
        if (!it.active) continue;
        it.wob += dt * 0.24;
        if (it.kind === "pandesal" || it.kind === "chicken" || it.kind === "vitamin" || it.kind === "giantKawali" || it.kind === "pana") {
          // lumulutang lang, nagbo-bob — hindi bumabagsak, hindi naglalakad
          it.y = it.baseY + Math.sin(it.wob * 1.6) * 9;
          if (s.particles.length < 90 && Math.random() < (it.kind === "chicken" ? 0.16 : 0.08)) s.particles.push({
            x: it.x + 20 + (Math.random() - 0.5) * 52, y: it.y + 16 + (Math.random() - 0.5) * 34,
            vx: (Math.random() - 0.5) * 0.7, vy: -0.7 - Math.random() * 0.7,
            life: 26, color: it.kind === "chicken" ? (Math.random() < 0.5 ? "#fb7185" : "#fda4af") : it.kind === "vitamin" ? "#86efac" : it.kind === "giantKawali" ? "#93c5fd" : "#fde68a", r: 2.2 + Math.random() * 2.4,
          });
        } else {
          it.vy = Math.min(7, it.vy + 0.35 * dt); it.y += it.vy * dt;
        }
        let standing: PlatKind | null = null;
        for (const p of it.kind === "pandesal" || it.kind === "chicken" || it.kind === "vitamin" || it.kind === "giantKawali" || it.kind === "pana" ? [] : s.data.plats) {
          if (it.x + 34 > p.x && it.x < p.x + p.w && it.y + 34 > p.y && it.y + 34 < p.y + 26 && it.vy >= 0) { it.y = p.y - 34; it.vy = 0; standing = p.kind; }
        }
        if (it.kind === "kawali" && it.vx !== 0) {
          it.x += it.vx * dt;
          // bangga sa pader / tubo: balik ang lakad
          for (const p of s.data.plats) {
            if (it.x + 30 > p.x && it.x + 4 < p.x + p.w && it.y + 32 > p.y && it.y + 6 < p.y + p.h) {
              it.x = it.vx > 0 ? p.x - 34 : p.x + p.w;
              it.vx = -it.vx;
              break;
            }
          }
          if (it.x < 4) { it.x = 4; it.vx = Math.abs(it.vx); }
          if (it.x > s.data.worldW - 38) { it.x = s.data.worldW - 38; it.vx = -Math.abs(it.vx); }
          // sa dulo ng lupa: huwag mahulog, bumalik
          if (standing === "ground") {
            const probeX = it.vx > 0 ? it.x + 42 : it.x - 8;
            const supported = s.data.plats.some((p) => p.kind === "ground" && probeX >= p.x && probeX <= p.x + p.w && Math.abs(p.y - (it.y + 34)) < 4);
            if (!supported) it.vx = -it.vx;
          }
          if (it.y > H + 80) it.active = false;
        }
        if (Math.abs(it.x + 20 - (s.px + PW / 2)) < 46 && Math.abs(it.y + 18 - (s.py + PH / 2)) < 54) {
          it.active = false; s.score += 300;
          if (it.kind === "chicken") {
            // 🍗 pangpadagdag-buhay! Cap 9; pag puno na, score na lang
            sfx("chicken");
            if (s.lives < 9) {
              s.lives += 1;
              popup(s.px + 19, s.py - 36, "🍗 Fried Chicken! +1 Buhay ❤️", "#fda4af");
            } else {
              s.score += 700;
              popup(s.px + 19, s.py - 36, "🍗 Fried Chicken! +1000", "#fda4af");
            }
            burst(s.px + 19, s.py + 14, "#f43f5e", 16);
            burst(s.px + 19, s.py + 8, "#fda4af", 12);
            burst(s.px + 19, s.py + 20, "#ffffff", 8);
            speak(skinRef.current, "Buhay ulit!", { priority: "normal", cdKey: "pickup:chicken", cdMs: 4000 });
            syncHud();
          } else if (it.kind === "pandesal") {
            s.pandesal = 15; s.doubleUsed = false; sfx("pandesal");
            popup(s.px + 19, s.py - 34, "🥖 Pandesal! Taas Talon!", "#fde68a");
            popup(s.px + 19, s.py - 12, "Pindutin ulit sa ere = double jump 🪽", "#ffffff");
            burst(s.px + 19, s.py + 16, "#fcd34d", 22);
            burst(s.px + 19, s.py + 10, "#ffffff", 12);
            speak(skinRef.current, "Lakas tumalon!", { priority: "normal", cdKey: "pickup:pandesal", cdMs: 4000 });
            syncHud();
          } else if (it.kind === "vitamin") {
            // 💊 vitamin shield 20s + gamot agad sa ubo/lagnat/sipon
            const wasSick = s.sick > 0;
            // ❤️/🛡️ Buhay-Shield% sa SHOP = mas matagal ang vitamin shield
            s.vitamin = 20 * (1 + effStat(upgradesRef.current, skinRef.current, "buhay") / 100); s.sick = 0; sfx("vitamin");
            popup(s.px + 19, s.py - 36, "💊 Vitamin Shield! Ligtas!", "#86efac");
            if (wasSick) popup(s.px + 19, s.py - 14, "✨ Gumaling ang ubo, lagnat, sipon!", "#ffffff");
            burst(s.px + 19, s.py + 16, "#22c55e", 18);
            burst(s.px + 19, s.py + 8, "#a7f3d0", 12);
            speak(skinRef.current, "Vitamin shield!", { priority: "normal", cdKey: "pickup:vitamin", cdMs: 4000 });
            syncHud();
          } else if (it.kind === "giantKawali") {
            // 🍳 HIGANTENG KAWALI: asul na shield, sasalo ng 3 tama ng boss
            // (+1 salo kada 34% Buhay/Shield galing sa SHOP upgrade)
            s.giantShield = 3 + Math.floor(effStat(upgradesRef.current, skinRef.current, "buhay") / 34); sfx("shieldBlock"); sfx("power");
            popup(s.px + 19, s.py - 38, "🍳 Higanteng Kawali Shield!", "#93c5fd");
            popup(s.px + 19, s.py - 14, "🛡️ Sasalo ng 3 tama ng boss!", "#ffffff");
            burst(s.px + 19, s.py + 16, "#3b82f6", 22);
            burst(s.px + 19, s.py + 8, "#bfdbfe", 14);
            speak(skinRef.current, "May shield ako!", { priority: "normal", cdKey: "pickup:shield", cdMs: 4000 });
            syncHud();
          } else if (it.kind === "pana") {
            // 🔥🏹 PANA NA MAY APOY: gintong pana, nag-aapoy ang arrow!
            // Pindutin ang PANA button — fire arrow, doble ang tama sa boss
            s.hasPana = true; s.arrowCd = 0; sfx("fireShoot"); sfx("power");
            popup(s.px + 19, s.py - 38, "🔥 Pana na may Apoy!", "#fdba74");
            popup(s.px + 19, s.py - 14, "Pindutin ang PANA — apoy na palaso, doble ang tama sa boss!", "#ffffff");
            burst(s.px + 19, s.py + 16, "#f97316", 22);
            burst(s.px + 19, s.py + 8, "#ef4444", 14);
            burst(s.px + 19, s.py + 12, "#fde047", 14);
            speak(skinRef.current, "Apoy na pana!", { priority: "normal", cdKey: "pickup:pana", cdMs: 4000 });
            syncHud();
          } else if (it.kind === "sili") { sfx("power"); s.invincible = 8; popup(s.px + 19, s.py - 26, "🌶️ HINDI MATATALO! 8s", "#fca5a5"); speak(skinRef.current, "Sili power!", { priority: "normal", cdKey: "pickup:sili", cdMs: 4000 }); }
          else { sfx("power");
            // Power Kawali: lumalaki, kumikislap, nababasag ang pinggan
            // kahit banggain, at may shield na sasalo ng isang tama
            s.big = 12; s.shield = true;
            popup(s.px + 19, s.py - 30, "🍳 POWER KAWALI!", "#fcd34d");
            speak(skinRef.current, "May shield ako!", { priority: "normal", cdKey: "pickup:shield", cdMs: 4000 });
          }
          burst(s.px + 19, s.py + 20, it.kind === "sili" ? "#ef4444" : "#f59e0b", 18);
        }
      }
      // enemies
      for (const e of s.data.enemies) {
        if (!e.alive) { if (e.squish > 0) e.squish -= dt; continue; }
        e.wob += dt * (0.1 + Math.abs(e.vx) * 0.1);
        if ((e.hurtCd ?? 0) > 0) e.hurtCd = (e.hurtCd ?? 0) - dt;
        const def = foeDef(e.kind);
        // sariling galaw bawat kalaban
        if (def.move === "fly") e.y = e.baseY + Math.sin(e.wob * 1.7) * 34;
        else if (def.move === "hop") e.y = GROUND_Y - 40 - Math.abs(Math.sin(e.wob * 1.9)) * 64;
        const hiding = def.move === "hide" && Math.sin(e.wob * 0.85) > 0.25;
        if (e.stun && e.stun > 0) e.stun -= dt; // 〰️ nahila/hilo ng latigo ni Juan
        else if (!hiding) e.x += e.vx * dt * (def.move === "hop" ? 0.75 + Math.abs(Math.sin(e.wob * 1.9)) * 0.7 : 1);
        // bumaril: ahas/dwende/sirena/pusit/robot/alien
        if (def.move === "shoot" && !hiding) {
          e.shootCd = (e.shootCd ?? 180) - dt;
          const distP = s.px + PW / 2 - (e.x + 21);
          if ((e.shootCd ?? 0) <= 0 && Math.abs(distP) < 540 && Math.abs(distP) > 90 && Math.abs(s.py - e.y) < 260) {
            e.shootCd = Math.max(150, 280 - Math.min(110, s.level * 0.25)) + Math.random() * 70;
            s.plates.push({ x: e.x + 21 + Math.sign(distP) * 26, y: e.y + 16, vx: Math.sign(distP) * 4.6, vy: -1.4, spin: 0, life: 170, kind: "goo" });
            sfx("throwPlate");
            popup(e.x + 21, e.y - 18, "💦", foeDef(e.kind).accent);
          }
        }
        if (e.x < e.minX) { e.x = e.minX; e.vx = Math.abs(e.vx); }
        if (e.x > e.maxX) { e.x = e.maxX; e.vx = -Math.abs(e.vx); }
        const overlap = s.px + 5 < e.x + 42 && s.px + PW - 5 > e.x && s.py + 6 < e.y + 40 && s.py + PH > e.y + 4;
        if (overlap && e.kind === "corona") {
          const stomping = s.vy > 1.2 && s.py + PH - e.y < 32;
          const shielded = s.vitamin > 0 || s.invincible > 0 || s.big > 0 || s.playerShieldT > 0;
          if (shielded) {
            // may vitamin shield: ligtas na matatalo ang coronavirus
            e.alive = false; e.squish = 30; s.score += 200; sfx("basag");
            popup(e.x + 21, e.y - 24, s.vitamin > 0 ? "💊 Vitamin Shield! Ligtas! +200" : "Taló ang coronavirus! +200", "#86efac");
            burst(e.x + 21, e.y + 16, "#86efac", 12);
            burst(e.x + 21, e.y + 10, "#ffffff", 8);
            if (stomping) s.vy = keys.current.jump || keys.current.padJump ? -12.5 : -9;
          } else if (stomping) {
            // naapakan nang walang shield: taló ang virus PERO magkakasakit
            e.alive = false; e.squish = 30; s.score += 200; sfx("basag");
            burst(e.x + 21, e.y + 16, "#a3e635", 12);
            s.vy = keys.current.jump || keys.current.padJump ? -10.5 : -7.5;
            if (s.sick <= 0) {
              s.sick = 8; s.coughTick = 40; s.shake = 7; sfx("sick");
              playHurtVoice(skinRef.current); // 🗣️ naapakan ang virus, nagkasakit
              popup(s.px + PW / 2, s.py - 44, "🤧 Ubo! Lagnat! Sipon!", "#fda4af");
              popup(s.px + PW / 2, s.py - 20, "🥴 Nanghina si Super Than! Hanap ng vitamin 💊", "#ffffff");
              burst(s.px + PW / 2, s.py + 8, "#a3e635", 14);
              syncHud();
            } else {
              popup(e.x + 21, e.y - 20, "Taló ang virus! Pero may sakit pa rin 🤧", "#fde68a");
            }
          } else if (s.hurtBlink <= 0) {
            if (s.sick > 0) {
              // tinamaan ulit habang may sakit: bawas buhay
              loseLife("🤒 Lumala ang sakit! -1 BUHAY"); return;
            }
            // nabangga ang coronavirus: hindi agad patay, magkakasakit muna
            s.sick = 8; s.coughTick = 40; s.hurtBlink = 100; s.shake = 8; sfx("sick");
            playHurtVoice(skinRef.current); // 🗣️ nabangga ang coronavirus
            popup(s.px + PW / 2, s.py - 44, "🤧 Ubo! Lagnat! Sipon!", "#fda4af");
            popup(s.px + PW / 2, s.py - 20, "🥴 Nanghina! Kunin ang vitamin 💊", "#ffffff");
            burst(s.px + PW / 2, s.py + 12, "#a3e635", 16);
            burst(s.px + PW / 2 + s.face * 24, s.py + 6, "#e0f2fe", 8);
            s.vx = (s.px + PW / 2 < e.x + 21 ? -1 : 1) * 3.2; s.vy = -6.5;
            syncHud();
          }
        } else if (overlap) {
          const stomping = s.vy > 1.2 && s.py + PH - e.y < 30;
          if (stomping || s.invincible > 0 || s.big > 0) {
            // tapak o Power Kawali: bawas HP, makunat ang tank
            hitEnemy(e, s.big > 0 || s.invincible > 0 ? 2 : 1, `💥 +200`);
            if (stomping) s.vy = keys.current.jump || keys.current.padJump ? -12.5 : -9;
          } else if (s.hurtBlink <= 0 && s.playerShieldT > 0) {
            // 🛡️ shield ni Mafia/Juan: tumalbog lang, walang bawas
            s.hurtBlink = 55; sfx("shieldBlock");
            popup(s.px + 19, s.py - 30, "🛡️", "#fde68a");
            s.vx = (s.px + PW / 2 < e.x + 21 ? -1 : 1) * 3.4; s.vy = -7;
            burst(s.px + 19, s.py + 20, "#facc15", 12);
          } else if (s.hurtBlink <= 0 && s.giantShield > 0) {
            s.giantShield -= 1; s.hurtBlink = 100; s.shake = 7; sfx("shieldBlock");
            popup(s.px + 19, s.py - 30, `🛡️ Nasalo ng Higanteng Kawali! (${s.giantShield} na lang)`, "#93c5fd");
            s.vx = (s.px + PW / 2 < e.x + 21 ? -1 : 1) * 3.4; s.vy = -7;
            burst(s.px + 19, s.py + 20, "#60a5fa", 14);
            syncHud();
          } else if (s.hurtBlink <= 0 && s.shield) {
            // nasalo ng kawali shield ang tama — walang bawas buhay
            s.shield = false; s.hurtBlink = 100; s.shake = 8; sfx("hurt");
            popup(s.px + 19, s.py - 28, "🍳 Nasalo ng kawali!", "#fcd34d");
            s.vx = (s.px + PW / 2 < e.x + 21 ? -1 : 1) * 3.4; s.vy = -7;
            burst(s.px + 19, s.py + 20, "#f59e0b", 14);
            syncHud();
          } else if (s.hurtBlink <= 0) {
            loseLife("ARAY! -1 BUHAY"); return;
          }
        }
      }
      /* ---- 🏹 PANA: walang katapusang palaso, may cooldown ---- */
      if (s.arrowCd > 0) s.arrowCd -= dt;
      if (s.shootBuf > 0) s.shootBuf -= dt;
      if (s.hasPana && (s.shootBuf > 0 || keys.current.shoot || keys.current.padShoot) && s.arrowCd <= 0) {
        s.shootBuf = 0;
        const pcxS = s.px + PW / 2, pcyS = s.py + 20;
        const aimBossS = [s.boss, s.boss2].find((b) => b && !b.defeated && Math.abs(b.x + bossW(b) / 2 - pcxS) < 880 && Math.sign(b.x + bossW(b) / 2 - pcxS) === s.face) ?? null;
        let aimEnemyS: Enemy | null = null; let bestDS = 780;
        for (const e of s.data.enemies) {
          if (!e.alive) continue;
          const d = (e.x + 21 - pcxS) * s.face;
          if (d > 0 && d < bestDS && Math.abs(e.y - s.py) < 280) { bestDS = d; aimEnemyS = e; }
        }
        if (skinRef.current === "boga") {
          // 🎯 BOGA skin PANA = sniper shot (tracer, isang tama)
          s.arrowCd = 42; sfx("sniper");
          if (Math.random() < 0.45) speak("boga", "Target locked!", { priority: "low", cdKey: "boga-target", cdMs: 9000 });
          const tx = aimBossS ? aimBossS.x + bossW(aimBossS) / 2 : aimEnemyS ? aimEnemyS.x + 21 : pcxS + s.face * 560;
          const ty = aimBossS ? aimBossS.y + 74 : aimEnemyS ? aimEnemyS.y + 18 : pcyS;
          s.tracers.push({ x1: pcxS + s.face * 44, y1: s.py + PH - 84, x2: tx, y2: ty, life: 9 });
          burst(pcxS + s.face * 52, s.py + PH - 84, "#fde047", 7);
          if (aimBossS) damageBoss(1, tx, ty, "🎯 +300", true, aimBossS);
          else if (aimEnemyS) hitEnemy(aimEnemyS, 2, "🎯 +200", "#bae6fd");
        } else if (skinRef.current === "juan") {
          // ⚔️ JUAN skin PANA = kung anong anyo ng espada ngayon
          if (s.playerJuanMode === "sword") {
            s.arrowCd = 55; sfx("sword");
            s.juanShots.push({ x: pcxS + s.face * 42, y: s.py + 24, vx: s.face * 8.6, vy: 0, life: 62, kind: "wave" });
            burst(pcxS + s.face * 46, s.py + 24, "#38bdf8", 9);
          } else if (s.playerJuanMode === "whip") {
            s.arrowCd = 70; sfx("whip");
            const whipEnemy = aimEnemyS && bestDS < 400 ? aimEnemyS : null;
            s.playerWhipT = 17;
            s.playerWhipX = whipEnemy ? whipEnemy.x + 21 : aimBossS && Math.abs(aimBossS.x + bossW(aimBossS) / 2 - pcxS) < 440 ? aimBossS.x + bossW(aimBossS) / 2 : pcxS + s.face * 330;
            s.playerWhipY = whipEnemy ? whipEnemy.y + 18 : aimBossS ? aimBossS.y + 80 : pcyS;
            if (whipEnemy) {
              whipEnemy.stun = 110;
              whipEnemy.x += Math.max(-78, Math.min(78, (pcxS - (whipEnemy.x + 21)) * 0.45));
              whipEnemy.x = Math.max(whipEnemy.minX, Math.min(whipEnemy.maxX, whipEnemy.x));
              s.score += 100;
              popup(whipEnemy.x + 21, whipEnemy.y - 20, "〰️⚡ +100", "#93c5fd");
              burst(whipEnemy.x + 21, whipEnemy.y + 16, "#38bdf8", 11);
            } else if (aimBossS && Math.abs(aimBossS.x + bossW(aimBossS) / 2 - pcxS) < 440) {
              damageBoss(1, s.playerWhipX, s.playerWhipY, "〰️⚡ +300", true, aimBossS);
            }
          } else if (s.playerJuanMode === "bow") {
            s.arrowCd = 46; sfx("juanBow");
            const tx = aimBossS ? aimBossS.x + bossW(aimBossS) / 2 : aimEnemyS ? aimEnemyS.x + 21 : pcxS + s.face * 520;
            const ty = aimBossS ? aimBossS.y + 80 : aimEnemyS ? aimEnemyS.y + 18 : pcyS;
            const flight = Math.max(18, Math.abs(tx - pcxS) / 11);
            s.juanShots.push({ x: pcxS + s.face * 40, y: s.py + 16, vx: (tx - pcxS) / flight, vy: (ty - (s.py + 16)) / flight - 0.6, life: 95, kind: "arrow" });
            burst(pcxS + s.face * 44, s.py + 16, "#7dd3fc", 7);
          } else {
            s.arrowCd = 60; s.playerShieldT = 190 * (1 + effStat(upgradesRef.current, "juan", "buhay") / 100); sfx("juanShield");
            popup(pcxS, s.py - 24, "🛡️", "#93c5fd");
            burst(pcxS, s.py + 22, "#38bdf8", 12);
          }
        } else if (skinRef.current === "gangster") {
          // 👊 GANGSTER PANA = gintong suntok wave (doble tama sa boss)
          s.arrowCd = 48; sfx("punch");
          if (Math.random() < 0.35) speak("gangster", "Suntok!", { priority: "low", cdKey: "gangster-punch", cdMs: 8000 });
          s.juanShots.push({ x: pcxS + s.face * 44, y: s.py + 22, vx: s.face * 9.4, vy: 0, life: 58, kind: "fist" });
          burst(pcxS + s.face * 50, s.py + 22, "#facc15", 12);
          burst(pcxS + s.face * 42, s.py + 22, "#ffffff", 7);
        } else if (skinRef.current === "tuso") {
          // 🌀 TUSO PANA = mabilis na dobleng pana + decoy dash pasulong
          s.arrowCd = 30; sfx("dash"); sfx("juanBow");
          const tx = aimBossS ? aimBossS.x + bossW(aimBossS) / 2 : aimEnemyS ? aimEnemyS.x + 21 : pcxS + s.face * 540;
          const ty = aimBossS ? aimBossS.y + 80 : aimEnemyS ? aimEnemyS.y + 18 : pcyS;
          const flight = Math.max(16, Math.abs(tx - pcxS) / 13);
          s.juanShots.push({ x: pcxS + s.face * 40, y: s.py + 12, vx: (tx - pcxS) / flight, vy: (ty - (s.py + 12)) / flight - 0.7, life: 85, kind: "arrow" });
          s.juanShots.push({ x: pcxS + s.face * 18, y: s.py + 30, vx: (tx - pcxS) / (flight + 7), vy: (ty - (s.py + 30)) / (flight + 7) - 0.4, life: 95, kind: "arrow" });
          // decoy: multong naiwan + dash ni Tuso
          burst(pcxS, s.py + 26, "#2dd4bf", 14);
          burst(pcxS - s.face * 22, s.py + 26, "#99f6e4", 10);
          s.vx = s.face * Math.max(Math.abs(s.vx), 5.6);
          popup(pcxS, s.py - 24, "🌀", "#5eead4");
        } else if (skinRef.current === "mafia") {
          // 💰 MAFIA PANA = money/coin blast (3 coins) + shield ulit
          s.arrowCd = 58; sfx("moneyBlast"); sfx("juanShield");
          s.playerShieldT = Math.max(s.playerShieldT, 150 * (1 + effStat(upgradesRef.current, "mafia", "buhay") / 100));
          if (Math.random() < 0.35) speak("mafia", "Bayad muna!", { priority: "low", cdKey: "mafia-blast", cdMs: 8000 });
          for (const vy of [-1.7, 0, 1.7])
            s.juanShots.push({ x: pcxS + s.face * 42, y: s.py + 22, vx: s.face * 9.8, vy, life: 62, kind: "coin" });
          burst(pcxS + s.face * 48, s.py + 22, "#facc15", 14);
          burst(pcxS, s.py + 24, "#fde68a", 9);
        } else {
        s.arrowCd = 26; sfx("fireShoot");
        s.arrows.push({
          x: s.px + PW / 2 + s.face * 30, y: s.py + 20,
          vx: s.face * 12.5 + s.vx * 0.35, vy: -0.5, life: 110,
        });
        // 🔥 buga ng apoy sa dulo ng gintong pana pag bitaw ng arrow
        burst(s.px + PW / 2 + s.face * 38, s.py + 20, "#f97316", 8);
        burst(s.px + PW / 2 + s.face * 34, s.py + 20, "#fde047", 6);
        burst(s.px + PW / 2 + s.face * 30, s.py + 20, "#ef4444", 5);
        }
      }
      for (let i = s.arrows.length - 1; i >= 0; i--) {
        const a = s.arrows[i];
        a.x += a.vx * dt; a.y += a.vy * dt; a.vy += 0.07 * dt; a.life -= dt;
        // 🔥 flame trail: orange/yellow/red na baga na sumusunod sa arrow
        if (s.particles.length < 90) {
          const flameColors = ["#f97316", "#facc15", "#ef4444", "#fdba74"];
          for (let k = 0; k < 2; k++) s.particles.push({
            x: a.x - a.vx * (0.9 + k * 0.9) + (Math.random() - 0.5) * 7,
            y: a.y + (Math.random() - 0.5) * 9,
            vx: -a.vx * 0.12 + (Math.random() - 0.5) * 1.2,
            vy: -0.9 - Math.random() * 1.1,
            life: 16 + Math.random() * 14,
            color: flameColors[Math.floor(Math.random() * flameColors.length)],
            r: 2.6 + Math.random() * 3.6,
          });
        }
        let dead = a.life <= 0 || a.y > H + 40;
        for (const b of [s.boss, s.boss2]) {
          if (!dead && b && !b.defeated && a.x > b.x + 14 && a.x < b.x + bossW(b) - 14 && a.y > b.y + 16 && a.y < b.y + bossH(b) - 8) {
            // 🔥 apoy na arrow = DOBLE tama (2 HP) sa boss
            damageBoss(2, a.x, a.y, "🔥 +600", false, b);
            dead = true;
          }
        }
        if (!dead) for (const e of s.data.enemies) {
          if (e.alive && a.x > e.x && a.x < e.x + 44 && a.y > e.y - 6 && a.y < e.y + 44) {
            hitEnemy(e, 2, "🔥 +200", "#fdba74"); // apoy na pana = doble tama
            sfx("ember");
            burst(e.x + 21, e.y + 16, "#f97316", 12);
            burst(e.x + 21, e.y + 10, "#fde047", 9);
            dead = true; break;
          }
        }
        if (!dead) for (const p of s.data.plats) {
          if (a.x > p.x && a.x < p.x + p.w && a.y > p.y && a.y < p.y + p.h) { burst(a.x, a.y, "#f97316", 7); burst(a.x, a.y, "#fde047", 5); sfx("ember"); dead = true; break; }
        }
        if (dead) s.arrows.splice(i, 1);
      }

      /* ---- hinagis na pinggan / inubong virus ball ng boss ---- */
      for (let i = s.plates.length - 1; i >= 0; i--) {
        const pl = s.plates[i];
        pl.x += pl.vx * dt; pl.y += pl.vy * dt; pl.vy += (pl.virus ? 0.09 : 0.13) * dt; pl.spin += dt * 0.35; pl.life -= dt;
        if (pl.virus && s.particles.length < 90 && Math.random() < 0.5)
          s.particles.push({ x: pl.x, y: pl.y, vx: -pl.vx * 0.15, vy: -0.6, life: 18, color: "#a3e635", r: 3 });
        let dead = pl.life <= 0;
        // ⚔️ tinamaan si Juan: shield ang sasalo, kung wala tabig lang
        if (!dead && s.juan && Math.abs(pl.x - (s.juan.x + 19)) < 34 && Math.abs(pl.y - (s.juan.y + 27)) < 42) {
          dead = true;
          burst(pl.x, pl.y, "#60a5fa", 10);
          if (s.juan.shieldT > 0) { sfx("shieldBlock"); popup(s.juan.x + 19, s.juan.y - 14, "🛡️", "#93c5fd"); }
          else if (s.juan.knockCd <= 0) {
            playHurtVoice("juan"); // 🗣️ tinamaan si Juan ng hagis
            s.juan.knockCd = 75; s.juan.stun = 42;
            s.juan.vx = (s.juan.x + 19 < pl.x ? -1 : 1) * 4.4; s.juan.vy = -6.8; s.juan.grounded = false;
            popup(s.juan.x + 19, s.juan.y - 14, "💫", "#fde68a");
            sfx("bump");
          }
        }
        // 🎯 tinamaan si Boga ng virus ball: tabig lang, hindi namamatay
        if (!dead && s.boga && s.boga.knockCd <= 0 && Math.abs(pl.x - (s.boga.x + 19)) < 34 && Math.abs(pl.y - (s.boga.y + 27)) < 42) {
          dead = true;
          burst(pl.x, pl.y, pl.virus ? "#a3e635" : "#ffffff", 10);
          playHurtVoice("boga"); // 🗣️ tinamaan si Boga ng hagis
          s.boga.knockCd = 75; s.boga.stun = 42;
          s.boga.vx = (s.boga.x + 19 < pl.x ? -1 : 1) * 4.4; s.boga.vy = -6.8; s.boga.grounded = false;
          popup(s.boga.x + 19, s.boga.y - 14, "💫", "#fde68a");
          sfx("bump");
        }
        if (!dead && Math.abs(pl.x - (s.px + PW / 2)) < 34 && Math.abs(pl.y - (s.py + PH / 2)) < 40) {
          dead = true;
          burst(pl.x, pl.y, pl.virus ? "#a3e635" : pl.kind === "money" ? "#facc15" : "#ffffff", 10);
          if (bossHitPlayer(pl.x, pl.kind === "money" ? "💰 -1" : pl.kind === "paper" ? "📄 -1" : pl.kind === "goo" ? "💦 -1" : pl.virus ? "🦠 -1" : "🍽️ -1")) return;
        }
        if (!dead && pl.y > GROUND_Y - 10) { burst(pl.x, GROUND_Y - 8, pl.virus ? "#a3e635" : "#ffffff", 8); sfx("basag"); dead = true; }
        if (dead) s.plates.splice(i, 1);
      }

      /* ---- boss: 🍽️ Lv5 · 🦠 Lv29 · 🐊 Lv35 FINAL ---- */
      for (const boss of [s.boss, s.boss2]) {
      if (boss && !boss.defeated) {
        const bw = bossW(boss), bh = bossH(boss);
        const coronaBoss = boss.kind === "corona";
        const crocBoss = boss.kind === "croc";
        const phase2 = s.level >= 50 && boss.hp <= boss.maxHp / 2;
        const phase3 = s.level === CROC_BOSS_LEVEL && boss.hp <= boss.maxHp / 4;
        boss.wob += dt * (coronaBoss ? 0.17 : 0.12);
        if (boss.hurtCd > 0) boss.hurtCd -= dt;
        if (boss.hurtFlash > 0) boss.hurtFlash -= dt;
        if (boss.slam > 0) boss.slam -= dt;
        if (!boss.active && s.px > s.data.arenaX - 430) {
          boss.active = true; s.shake = coronaBoss || crocBoss ? 14 : 10; sfx("roar");
          if (coronaBoss) { sfx("sick"); sfx("cough"); } // 🤧 ubo muna bago magsalita
          popup(boss.x + bw / 2, boss.y - 36, `💢 BOSS LEVEL ${s.level}: ${boss.bossName}!`, "#fda4af");
          showToast(`💢 BOSS LEVEL ${s.level}: ${boss.bossName}!`);
          if ((coronaBoss || crocBoss) && s.boga) showToast(s.juan ? "🎯⚔️" : "🎯 BOGA!");
          /* 🗣️ boss intro: sobrang babang boses (pitch 0.4), tapos
             reaksyon ng suot na skin — "Hala, ang laki!" */
          const bossKind = boss.kind;
          speak("boss", s.level === CROC_BOSS_LEVEL ? "Ako ang Higanteng Buwayang Hari!" : bossKind === "pinggan" ? `Ako ang ${boss.bossName}!` : BOSS_LINE[bossKind], { target: "boss", priority: "high", cdKey: `boss-intro:${s.level}`, cdMs: 6000 });
          const reactor = skinRef.current;
          scheduleVoice(2150, () => {
            if ([s.boss, s.boss2].some((b) => b && b.active && !b.defeated))
              speak(reactor, "Hala, ang laki!", { priority: "normal", cdKey: "boss-react", cdMs: 6000 });
          });
          syncHud();
        }
        if (boss.active) {
          const bcx = boss.x + bw / 2, pcx = s.px + PW / 2;
          const dir = pcx < bcx ? -1 : 1;
          const dist = Math.abs(pcx - bcx);
          boss.face = dir;
          const enrage = boss.hp <= Math.max(4, boss.maxHp * 0.22);
          // boss Lv50+: naglalabas ng maliliit na minion ng sariling uri
          if (s.level >= 50) {
            boss.spawnCd -= dt;
            const aliveMinions = s.data.enemies.filter((e) => e.spawned && e.alive).length;
            if (boss.spawnCd <= 0 && aliveMinions < (phase3 ? 5 : phase2 ? 4 : 3)) {
              boss.spawnCd = phase3 ? 230 : phase2 ? 300 : 430;
              const mx = Math.max(s.data.arenaX + 20, Math.min(s.data.flagX - 90, bcx + (Math.random() < 0.5 ? -1 : 1) * (bw / 2 + 46)));
              const mDef = foeDef(boss.foe);
              const mY = mDef.move === "fly" ? 300 : GROUND_Y - 40;
              s.data.enemies.push({
                x: mx, y: mY, vx: (pcx < mx ? -1 : 1) * (phase2 ? 1.7 : 1.35) * mDef.speed,
                alive: true, kind: boss.foe, hp: Math.min(3, mDef.hp), maxHp: Math.min(3, mDef.hp), baseY: mY,
                shootCd: 160, hurtCd: 0,
                minX: s.data.arenaX + 10, maxX: s.data.flagX - 70,
                squish: 0, wob: Math.random() * 6, spawned: true,
              });
              burst(mx + 21, GROUND_Y - 24, mDef.color, 12);
              sfx(coronaBoss ? "cough" : "roar");
              popup(mx + 21, GROUND_Y - 74, `💢 ${mDef.name}`, "#bef264");
            } else if (boss.spawnCd <= 0) boss.spawnCd = 90;
          }
          if (boss.grounded) {
            const lvlBoost = Math.min(0.85, s.level * 0.0016) + (phase3 ? 0.45 : 0);
            const speed = (crocBoss ? (enrage ? 3.2 : phase2 ? 2.8 : 2.15) : coronaBoss ? (enrage ? 3.0 : phase2 ? 2.55 : 1.95) : enrage ? 1.8 : 1.25) + lvlBoost;
            const accel = coronaBoss || crocBoss ? 0.14 : 0.09;
            boss.vx += Math.max(-accel * dt, Math.min(accel * dt, dir * speed - boss.vx));
            boss.jumpCd -= dt;
            if (boss.jumpCd <= 0 && dist < (coronaBoss || crocBoss ? 660 : 580)) {
              boss.vy = coronaBoss ? -13.4 : crocBoss ? -12.8 : -11.6;
              boss.vx = dir * (crocBoss ? (enrage ? 4.2 : phase2 ? 3.8 : 3.3) : coronaBoss ? (enrage ? 3.9 : phase2 ? 3.5 : 3.1) : enrage ? 3.1 : 2.6);
              boss.grounded = false;
              boss.jumpCd = crocBoss ? (enrage ? 130 : phase2 ? 155 : 195) : coronaBoss ? (enrage ? 140 : phase2 ? 165 : 205) : enrage ? 175 : 235;
              sfx("roar");
              popup(bcx, boss.y - 24, "💢", "#fda4af");
            }
            // 🐊 malapitang atake: kagat (lunge) → kalmot → hampas-buntot, salitan
            if (crocBoss) {
              boss.atkCd -= dt;
              if (boss.atkCd <= 0 && dist < 310) {
                boss.atkStep = (boss.atkStep + 1) % 3;
                boss.atkCd = enrage ? 78 : phase2 ? 95 : 130;
                if (boss.atkStep === 0) {
                  boss.vx = dir * (phase2 ? 5.8 : 5.0); sfx("roar");
                  popup(bcx + dir * 90, boss.y + 30, "🐊💢", "#fda4af");
                  burst(bcx + dir * (bw / 2), boss.y + 60, "#ffffff", 8);
                } else if (boss.atkStep === 1) {
                  boss.vx = dir * 3.0; sfx("crack");
                  popup(bcx + dir * 90, boss.y + 44, "🐾💢", "#fde68a");
                  burst(bcx + dir * (bw / 2), boss.y + 90, "#fde68a", 10);
                  if (dist < 215 && bossHitPlayer(bcx, "🐾 -1")) return;
                } else {
                  s.shake = Math.max(s.shake, 10); sfx("slam");
                  popup(bcx, boss.y - 18, "🐊💥", "#fda4af");
                  burst(bcx - bw / 2, GROUND_Y - 8, "#22c55e", 12);
                  burst(bcx + bw / 2, GROUND_Y - 8, "#22c55e", 12);
                  if (s.grounded && dist < 280 && bossHitPlayer(bcx, "🐊 -1")) return;
                }
              }
            }
            boss.throwCd -= dt;
            if (boss.throwCd <= 0 && dist < 850 && dist > 170) {
              if (crocBoss) {
                // 💰📄 hagis: sako ng pera at mga papel — isa, dalawa pag phase 2
                boss.throwCd = enrage ? 84 : phase2 ? 100 : 140;
                sfx("throwPlate");
                const shots: { vy: number; kind: "money" | "paper" }[] = phase2
                  ? [{ vy: -3.4, kind: "money" }, { vy: -1.6, kind: "paper" }]
                  : [{ vy: -2.6, kind: boss.atkStep % 2 === 0 ? "money" : "paper" }];
                for (const sh of shots)
                  s.plates.push({ x: bcx + dir * (bw / 2 - 10), y: boss.y + 66, vx: dir * (phase2 ? 5.7 : 5.1), vy: sh.vy, spin: 0, life: 240, kind: sh.kind });
                popup(bcx, boss.y - 18, phase2 ? "💰📄" : shots[0].kind === "money" ? "💰" : "📄", "#fef08a");
              } else if (coronaBoss) {
                // 🤧 ubo: virus balls — isa, tapos tatlo pag phase 2
                boss.throwCd = enrage ? 82 : phase2 ? 98 : 138;
                sfx("sick"); sfx("cough");
                const shots = phase2 ? [-3.6, -2.2, -0.9] : [-2.4];
                for (const vy of shots)
                  s.plates.push({ x: bcx + dir * (bw / 2 - 8), y: boss.y + 78, vx: dir * (phase2 ? 5.6 : 5.0), vy, spin: 0, life: 240, virus: true });
                popup(bcx, boss.y - 18, "🤧🦠", "#bef264");
              } else {
                // higanteng kalaban: hagis ng goo/plate, dalawa pag phase 2
                boss.throwCd = phase3 ? 62 : enrage ? 88 : phase2 ? 102 : 152; sfx("throwPlate");
                const shots2 = phase2 ? [-3.4, -1.7] : [-2.6];
                for (const vy of shots2)
                  s.plates.push({ x: bcx + dir * 70, y: boss.y + 62, vx: dir * (phase2 ? 5.2 : 4.4), vy, spin: 0, life: 240, kind: boss.foe === "pinggan" ? undefined : "goo" });
                popup(bcx, boss.y - 18, "💦", foeDef(boss.foe).accent);
              }
            }
          }
          boss.vy = Math.min(15, boss.vy + 0.55 * dt);
          boss.x += boss.vx * dt;
          boss.y += boss.vy * dt;
          boss.x = Math.max(s.data.arenaX + 6, Math.min(s.data.flagX - bw - 46, boss.x));
          if (boss.y >= GROUND_Y - bh) {
            const wasAir = !boss.grounded && boss.vy > 7;
            boss.y = GROUND_Y - bh; boss.vy = 0; boss.grounded = true;
            if (wasAir) {
              boss.slam = 12; s.shake = coronaBoss || crocBoss ? 18 : 14; sfx("slam");
              burst(bcx - bw / 2, GROUND_Y - 6, crocBoss ? "#22c55e" : coronaBoss ? "#a3e635" : "#e7e5e4", 14);
              burst(bcx + bw / 2, GROUND_Y - 6, crocBoss ? "#22c55e" : coronaBoss ? "#a3e635" : "#e7e5e4", 14);
              popup(bcx, boss.y - 20, "💥", "#fda4af");
              if (s.grounded && Math.abs(pcx - bcx) < (crocBoss ? 255 : coronaBoss ? 235 : 175)) {
                if (bossHitPlayer(bcx, "💥 -1")) return;
              }
            }
          }
          // banggaan kay Super Than
          const overlap = s.px + 6 < boss.x + bw - 20 && s.px + PW - 6 > boss.x + 20
            && s.py + 8 < boss.y + bh - 6 && s.py + PH > boss.y + 16;
          if (overlap) {
            const stomping = s.vy > 1.2 && s.py + PH - boss.y < 52;
            if (stomping) {
              if (damageBoss(1, pcx, boss.y + 24, "👟 +300", false, boss)) {
                s.vy = keys.current.jump || keys.current.padJump ? -13 : -10.5;
                s.vx = (pcx < bcx ? -1 : 1) * 2.4;
                // 🦠 tapak sa corona nang walang vitamin shield = sakit
                if (coronaBoss && s.vitamin <= 0 && s.invincible <= 0 && s.giantShield <= 0 && !s.shield && s.sick <= 0) {
                  s.sick = 8; s.coughTick = 40; sfx("sick");
                  playHurtVoice(skinRef.current); // 🗣️ tapak sa higanteng virus
                  popup(pcx, s.py - 30, "🤧", "#fda4af");
                  syncHud();
                }
              }
            } else if (s.invincible > 0 || s.big > 0) {
              damageBoss(1, pcx, s.py + 16, "🍳 +300", false, boss);
            } else if (bossHitPlayer(bcx, crocBoss ? "🐊 -1" : coronaBoss ? "🦠 -1" : "🍽️ -1")) return;
          }
        }
      }

      } // katapusan ng boss loop (iisang boss: Lv5 / 29 / 35)

      /* ---- 🎯 SUPER BOGA: kakamping sniper (Lv29 at Lv35) ----
         Sumusunod sa likod ni Than sa ligtas na layo, tumitigil,
         tumututok, tapos bumaril: tracer + muzzle flash + tunog.
         Hindi namamatay — natatabig lang ng virus ball / boss /
         minion, hilo saglit, tapos tutulong ulit. Ang boss ay
         mahirap pa rin: 24 HP, ubo, minions, phase 2. */
      if (s.boga) {
        const bg = s.boga;
        const bcx2 = bg.x + 19, bfeet = bg.y + PH;
        const pcx2 = s.px + PW / 2;
        if (bg.muzzle > 0) bg.muzzle -= dt;
        if (bg.boost && bg.boost > 0) bg.boost -= dt; // 🎺 boost galing sa pito
        if (bg.stun > 0) bg.stun -= dt;
        if (bg.knockCd > 0) bg.knockCd -= dt;
        if (bg.shootCd > 0) bg.shootCd -= dt;
        const knockBoga = (fromX: number) => {
          if (bg.knockCd > 0) return;
          playHurtVoice("boga"); // 🗣️ natabig si Boga, nagsalita rin
          bg.knockCd = 75; bg.stun = 42;
          bg.vx = (bcx2 < fromX ? -1 : 1) * 4.4; bg.vy = -6.8; bg.grounded = false;
          popup(bcx2, bg.y - 14, "💫", "#fde68a");
          burst(bcx2, bg.y + 18, "#fde68a", 9);
          sfx("bump");
        };
        // target na pwesto: likod ni Than, malayo sa boss
        const bossNow = [s.boss, s.boss2]
          .filter((b): b is Boss => !!(b && b.active && !b.defeated))
          .sort((a, b) => Math.abs(a.x + bossW(a) / 2 - bcx2) - Math.abs(b.x + bossW(b) / 2 - bcx2))[0] ?? null;
        const awayDir = bossNow ? (pcx2 < bossNow.x + bossW(bossNow) / 2 ? -1 : 1) : -s.face;
        const targetX = Math.max(30, Math.min(s.data.flagX - 90, pcx2 + awayDir * 150));
        const dx = targetX - bcx2;
        if (bg.stun > 0) bg.vx *= Math.pow(0.92, dt);
        else if (Math.abs(dx) > 20) {
          const cap = Math.abs(dx) > 320 ? 6.6 : 5.0;
          const want = Math.max(-cap, Math.min(cap, dx * 0.055));
          bg.vx += Math.max(-0.5 * dt, Math.min(0.5 * dt, want - bg.vx));
        } else bg.vx *= Math.pow(bg.grounded ? 0.7 : 0.95, dt);
        if (bg.grounded && Math.abs(bg.vx) > 0.4) bg.runAnim += dt * Math.abs(bg.vx) * 0.055;
        // talon: pag mataas si Than, o may hukay / harang sa harap
        if (bg.grounded && bg.stun <= 0 && Math.abs(dx) > 55) {
          const dir2 = dx > 0 ? 1 : -1;
          const probe = bcx2 + dir2 * 46;
          const supported = s.data.plats.some((p) => probe >= p.x && probe <= p.x + p.w && p.y >= bfeet - 6 && p.y <= bfeet + 140);
          const wall = s.data.plats.some((p) => p.kind !== "ground" && probe > p.x - 6 && probe < p.x + p.w + 6 && p.y < bfeet - 24 && p.y + p.h > bfeet - 40);
          if (!supported || wall || s.py < bg.y - 80) { bg.vy = -12.8; bg.grounded = false; bg.vx = dir2 * Math.max(Math.abs(bg.vx), 4.2); }
        }
        if (bossNow === null && [s.boss, s.boss2].some((b) => b?.defeated) && ![s.boss, s.boss2].some((b) => b && !b.defeated) && bg.grounded && Math.random() < 0.012) { bg.vy = -8.5; bg.grounded = false; } // talon-saya pag talo ang boss
        // physics: bagsak + landing sa plataporma/lupa (tulad ni Than)
        const prevFeet = bg.y + PH;
        bg.vy = Math.min(15, bg.vy + 0.62 * dt);
        bg.x += bg.vx * dt;
        bg.x = Math.max(0, Math.min(s.data.worldW - 38, bg.x));
        bg.y += bg.vy * dt;
        bg.grounded = false;
        for (const p of s.data.plats) {
          if (bg.x + 5 < p.x + p.w && bg.x + 33 > p.x && bg.y < p.y + p.h && bg.y + PH > p.y) {
            if (bg.vy >= 0 && prevFeet <= p.y + Math.max(10, bg.vy * dt + 2)) { bg.y = p.y - PH; bg.vy = 0; bg.grounded = true; }
          }
        }
        // nahulog sa hukay o naiwan nang malayo: lipat sa likod ni Than
        if (bg.y > H + 40 || Math.abs(pcx2 - (bg.x + 19)) > 680) {
          bg.x = Math.max(10, Math.min(s.data.flagX - 110, pcx2 + awayDir * 130)) - 19;
          bg.y = s.py; bg.vx = 0; bg.vy = 0; bg.stun = 0;
          burst(bg.x + 19, bg.y + 24, "#ffffff", 10);
          popup(bg.x + 19, bg.y - 16, "🎯", "#bae6fd");
        }
        // tabig: boss o minion na bumangga sa kanya
        const ncx = bg.x + 19;
        if (bossNow && ncx > bossNow.x + 18 && ncx < bossNow.x + bossW(bossNow) - 18 && bg.y + PH > bossNow.y + 20 && bg.y < bossNow.y + bossH(bossNow)) {
          knockBoga(bossNow.x + bossW(bossNow) / 2);
        } else {
          for (const e of s.data.enemies) {
            if (e.alive && Math.abs(e.x + 21 - ncx) < 36 && Math.abs(e.y + 20 - (bg.y + 27)) < 42) { knockBoga(e.x + 21); break; }
          }
        }
        // tutok: boss muna pag active, kung wala ay pinakamalapit na kalaban
        let aimEnemy: Enemy | null = null;
        let aimBoss = false;
        if (bossNow && Math.abs(bossNow.x + bossW(bossNow) / 2 - ncx) < 840) {
          aimBoss = true;
          bg.aimX = bossNow.x + bossW(bossNow) / 2;
          bg.aimY = bossNow.y + 74 + Math.sin(s.frame * 0.05) * 26;
          bg.hasAim = true;
        } else {
          let bestD = 650;
          for (const e of s.data.enemies) {
            if (!e.alive) continue;
            const d = Math.abs(e.x + 21 - ncx);
            if (d < bestD && Math.abs(e.y - bg.y) < 270) { bestD = d; aimEnemy = e; }
          }
          bg.hasAim = !!aimEnemy;
          if (aimEnemy) { bg.aimX = aimEnemy.x + 21; bg.aimY = aimEnemy.y + 18; }
        }
        if (bg.hasAim) bg.face = bg.aimX >= ncx ? 1 : -1;
        else if (Math.abs(bg.vx) > 0.5) bg.face = bg.vx > 0 ? 1 : -1;
        else bg.face = s.face;
        // baril: nakatigil muna ang paa bago pumutok ang sniper
        if (bg.hasAim && bg.shootCd <= 0 && bg.stun <= 0 && bg.grounded && Math.abs(bg.vx) <= (bg.boost && bg.boost > 0 ? 4.2 : 2.4)) {
          const mx = ncx + bg.face * 44, my = bg.y + PH - 84;
          s.tracers.push({ x1: mx, y1: my, x2: bg.aimX, y2: bg.aimY, life: 9 });
          bg.muzzle = 7;
          bg.vx -= bg.face * 1.1; // recoil
          sfx("sniper");
          // 🗣️ paminsan-minsan lang: "Target locked!" (hindi bawat putok)
          if (Math.random() < 0.4) speak("boga", "Target locked!", { target: "boga", priority: "low", cdKey: "boga-target", cdMs: 9000 });
          burst(mx + bg.face * 8, my, "#fde047", 7);
          burst(mx + bg.face * 14, my, "#f97316", 5);
          if (aimBoss) {
            const boosted = !!(bg.boost && bg.boost > 0);
            bg.shootCd = boosted ? 88 + Math.random() * 22 : 168 + Math.random() * 42;
            damageBoss(boosted ? 2 : 1, bg.aimX, bg.aimY, boosted ? "🎺🎯 +600" : "🎯 +300", true, bossNow);
          } else if (aimEnemy) {
            bg.shootCd = bg.boost && bg.boost > 0 ? 78 + Math.random() * 20 : 138 + Math.random() * 38;
            hitEnemy(aimEnemy, bg.boost && bg.boost > 0 ? 3 : 2, "🎯 +200", "#bae6fd");
          }
        }
      }
      for (const t of s.tracers) t.life -= dt;
      s.tracers = s.tracers.filter((t) => t.life > 0);

      /* ---- ⚔️ SUPER JUAN (Lv35): espadang nagbabagong-anyo ----
         Cycle kada ~4s: ⚔️ slash wave → 〰️ latigo (mahabang abot,
         hila/hilo sa minion) → 🏹 asul na palaso → 🛡️ shield na
         poprotekta kay Than + Juan. Icon lang, walang malaking letra.
         Si Croc ay mahirap pa rin: 30 HP, kagat/kalmot/buntot,
         sako ng pera, minions, phase 2. */
      if (s.juan) {
        const jn = s.juan;
        const jcx = jn.x + 19, jfeet = jn.y + PH, pcx3 = s.px + PW / 2;
        if (jn.flash > 0) jn.flash -= dt;
        if (jn.boost && jn.boost > 0) jn.boost -= dt; // 🎺 boost galing sa pito
        if (jn.whipT > 0) jn.whipT -= dt;
        if (jn.slashT > 0) jn.slashT -= dt;
        if (jn.shieldT > 0) jn.shieldT -= dt;
        if (jn.stun > 0) jn.stun -= dt;
        if (jn.knockCd > 0) jn.knockCd -= dt;
        if (jn.atkCd > 0) jn.atkCd -= dt;
        const jBoss = [s.boss, s.boss2].find((b) => b && b.active && !b.defeated) ?? null;
        const jBossCx = jBoss ? jBoss.x + bossW(jBoss) / 2 : 0;
        const away3 = jBoss ? (pcx3 < jBossCx ? -1 : 1) : -s.face;
        // baguhin ang anyo ng espada
        jn.modeT -= dt;
        if (jn.modeT <= 0) {
          const next = JUAN_MODES[(JUAN_MODES.indexOf(jn.mode) + 1) % JUAN_MODES.length];
          jn.mode = next;
          jn.modeT = next === "shield" ? 200 : 250;
          jn.atkCd = Math.min(jn.atkCd, 26);
          jn.flash = 16;
          sfx("transform");
          // 🗣️ isinisigaw ni Juan ang bagong anyo ng espada
          speak("juan", next === "sword" ? "Sword!" : next === "whip" ? "Latigo!" : next === "bow" ? "Pana!" : "Shield!", { target: "juan", priority: "low", cdKey: "juan-mode", cdMs: 3200 });
          popup(jcx, jn.y - 22, JUAN_ICON[next], "#93c5fd");
          burst(jcx, jn.y + 22, "#38bdf8", 14);
          burst(jcx, jn.y + 14, "#ffffff", 8);
          if (next === "shield") { jn.shieldT = 175; sfx("juanShield"); }
        }
        // pwesto ayon sa anyo: espada malapit, latigo katamtaman,
        // pana malayo, shield dikit kay Than para sakop silang dalawa
        let targetX3: number;
        if (jn.mode === "shield") targetX3 = pcx3 + away3 * 52;
        else if (jBoss && jn.mode === "sword") targetX3 = jBossCx + (jcx < jBossCx ? -1 : 1) * 235;
        else if (jBoss && jn.mode === "whip") targetX3 = jBossCx + (jcx < jBossCx ? -1 : 1) * 330;
        else targetX3 = pcx3 + away3 * (jn.mode === "bow" ? 105 : 72);
        targetX3 = Math.max(30, Math.min(s.data.flagX - 80, targetX3));
        // huwag lumayo nang sobra kay Than
        targetX3 = Math.max(pcx3 - 460, Math.min(pcx3 + 460, targetX3));
        const dx3 = targetX3 - jcx;
        if (jn.stun > 0) jn.vx *= Math.pow(0.92, dt);
        else if (Math.abs(dx3) > 18) {
          const cap3 = Math.abs(dx3) > 320 ? 6.8 : 5.2;
          const want3 = Math.max(-cap3, Math.min(cap3, dx3 * 0.055));
          jn.vx += Math.max(-0.5 * dt, Math.min(0.5 * dt, want3 - jn.vx));
        } else jn.vx *= Math.pow(jn.grounded ? 0.7 : 0.95, dt);
        if (jn.grounded && Math.abs(jn.vx) > 0.4) jn.runAnim += dt * Math.abs(jn.vx) * 0.055;
        if (jn.grounded && jn.stun <= 0 && Math.abs(dx3) > 55) {
          const dir3 = dx3 > 0 ? 1 : -1;
          const probe3 = jcx + dir3 * 46;
          const supported3 = s.data.plats.some((p) => probe3 >= p.x && probe3 <= p.x + p.w && p.y >= jfeet - 6 && p.y <= jfeet + 140);
          const wall3 = s.data.plats.some((p) => p.kind !== "ground" && probe3 > p.x - 6 && probe3 < p.x + p.w + 6 && p.y < jfeet - 24 && p.y + p.h > jfeet - 40);
          if (!supported3 || wall3 || s.py < jn.y - 80) { jn.vy = -12.8; jn.grounded = false; jn.vx = dir3 * Math.max(Math.abs(jn.vx), 4.2); }
        }
        if (!jBoss && [s.boss, s.boss2].some((b) => b?.defeated) && jn.grounded && Math.random() < 0.012) { jn.vy = -8.5; jn.grounded = false; }
        const prevFeet3 = jn.y + PH;
        jn.vy = Math.min(15, jn.vy + 0.62 * dt);
        jn.x += jn.vx * dt;
        jn.x = Math.max(0, Math.min(s.data.worldW - 38, jn.x));
        jn.y += jn.vy * dt;
        jn.grounded = false;
        for (const p of s.data.plats) {
          if (jn.x + 5 < p.x + p.w && jn.x + 33 > p.x && jn.y < p.y + p.h && jn.y + PH > p.y) {
            if (jn.vy >= 0 && prevFeet3 <= p.y + Math.max(10, jn.vy * dt + 2)) { jn.y = p.y - PH; jn.vy = 0; jn.grounded = true; }
          }
        }
        if (jn.y > H + 40 || Math.abs(pcx3 - (jn.x + 19)) > 700) {
          jn.x = Math.max(10, Math.min(s.data.flagX - 110, pcx3 + away3 * 70)) - 19;
          jn.y = s.py; jn.vx = 0; jn.vy = 0; jn.stun = 0;
          burst(jn.x + 19, jn.y + 24, "#38bdf8", 10);
          popup(jn.x + 19, jn.y - 16, "⚔️", "#93c5fd");
        }
        const ncx3 = jn.x + 19;
        // tabig: boss/minion (shield ang sasalo kung naka-shield)
        const knockJuan = (fromX: number) => {
          if (jn.knockCd > 0 || jn.shieldT > 0) return;
          playHurtVoice("juan"); // 🗣️ natabig si Juan, nagsalita rin
          jn.knockCd = 75; jn.stun = 42;
          jn.vx = (ncx3 < fromX ? -1 : 1) * 4.4; jn.vy = -6.8; jn.grounded = false;
          popup(ncx3, jn.y - 14, "💫", "#fde68a");
          burst(ncx3, jn.y + 18, "#fde68a", 9);
          sfx("bump");
        };
        if (jBoss && ncx3 > jBoss.x + 18 && ncx3 < jBoss.x + bossW(jBoss) - 18 && jn.y + PH > jBoss.y + 20 && jn.y < jBoss.y + bossH(jBoss)) knockJuan(jBossCx);
        else for (const e of s.data.enemies) {
          if (e.alive && Math.abs(e.x + 21 - ncx3) < 36 && Math.abs(e.y + 20 - (jn.y + 27)) < 42) { knockJuan(e.x + 21); break; }
        }
        // target: boss muna, kung wala pinakamalapit na kalaban
        let jEnemy: Enemy | null = null;
        let bestD3 = 640;
        for (const e of s.data.enemies) {
          if (!e.alive) continue;
          const d = Math.abs(e.x + 21 - ncx3);
          if (d < bestD3 && Math.abs(e.y - jn.y) < 270) { bestD3 = d; jEnemy = e; }
        }
        const aimX3 = jBoss ? jBossCx : jEnemy ? jEnemy.x + 21 : ncx3 + jn.face * 100;
        const aimY3 = jBoss ? jBoss.y + 80 : jEnemy ? jEnemy.y + 18 : jn.y + 20;
        if (jBoss || jEnemy) jn.face = aimX3 >= ncx3 ? 1 : -1;
        else if (Math.abs(jn.vx) > 0.5) jn.face = jn.vx > 0 ? 1 : -1;
        else jn.face = s.face;
        // atake ayon sa anyo ng espada
        if (jn.atkCd <= 0 && jn.stun <= 0 && (jBoss || jEnemy)) {
          const dist3 = Math.abs(aimX3 - ncx3);
          if (jn.mode === "sword" && dist3 < 520) {
            jn.atkCd = jn.boost && jn.boost > 0 ? 55 : 100; jn.slashT = 13; sfx("sword");
            s.juanShots.push({ x: ncx3 + jn.face * 42, y: jn.y + 24, vx: jn.face * 8.6, vy: 0, life: 62, kind: "wave" });
            burst(ncx3 + jn.face * 46, jn.y + 24, "#38bdf8", 9);
          } else if (jn.mode === "whip" && (dist3 < 430 || (jEnemy && Math.abs(jEnemy.x + 21 - ncx3) < 380))) {
            jn.atkCd = jn.boost && jn.boost > 0 ? 70 : 125; sfx("whip");
            // minion muna kung malapit: hila + hilo; kung wala, boss
            const whipEnemy = jEnemy && Math.abs(jEnemy.x + 21 - ncx3) < 380 ? jEnemy : null;
            jn.whipT = 17;
            jn.whipX = whipEnemy ? whipEnemy.x + 21 : aimX3;
            jn.whipY = whipEnemy ? whipEnemy.y + 18 : aimY3;
            if (whipEnemy) {
              whipEnemy.stun = 110;
              whipEnemy.x += Math.max(-78, Math.min(78, (ncx3 - (whipEnemy.x + 21)) * 0.45));
              whipEnemy.x = Math.max(whipEnemy.minX, Math.min(whipEnemy.maxX, whipEnemy.x));
              s.score += 100;
              popup(whipEnemy.x + 21, whipEnemy.y - 20, "〰️⚡ +100", "#93c5fd");
              burst(whipEnemy.x + 21, whipEnemy.y + 16, "#38bdf8", 11);
              syncHud();
            } else if (jBoss) {
              const boosted = !!(jn.boost && jn.boost > 0);
              damageBoss(boosted ? 2 : 1, aimX3, aimY3, boosted ? "🎺〰️ +600" : "〰️⚡ +300", true, jBoss);
            }
          } else if (jn.mode === "bow" && dist3 < 760) {
            jn.atkCd = jn.boost && jn.boost > 0 ? 46 : 84; sfx("juanBow");
            const flight = Math.max(18, dist3 / 11);
            s.juanShots.push({
              x: ncx3 + jn.face * 40, y: jn.y + 16,
              vx: (aimX3 - ncx3) / flight, vy: (aimY3 - (jn.y + 16)) / flight - 0.6,
              life: 95, kind: "arrow",
            });
            burst(ncx3 + jn.face * 44, jn.y + 16, "#7dd3fc", 7);
          }
        }
      }
      // asul na slash wave / palaso ni Juan
      for (let i = s.juanShots.length - 1; i >= 0; i--) {
        const sh = s.juanShots[i];
        sh.x += sh.vx * dt; sh.y += sh.vy * dt;
        if (sh.kind === "arrow") sh.vy += 0.045 * dt;
        if (sh.kind === "coin") sh.vy += 0.03 * dt;
        sh.life -= dt;
        if (s.particles.length < 90 && Math.random() < 0.7)
          s.particles.push({ x: sh.x - sh.vx * 0.8, y: sh.y + (Math.random() - 0.5) * 12, vx: -sh.vx * 0.1, vy: -0.5, life: 16, color: sh.kind === "fist" || sh.kind === "coin" ? "#facc15" : skinRef.current === "tuso" ? "#2dd4bf" : "#38bdf8", r: 2.6 });
        let dead3 = sh.life <= 0 || sh.y > H + 40;
        const pad3 = sh.kind === "wave" || sh.kind === "fist" ? 34 : 12;
        for (const b of [s.boss, s.boss2]) {
          if (!dead3 && b && !b.defeated && sh.x > b.x + 10 && sh.x < b.x + bossW(b) - 10 && sh.y > b.y + 8 - pad3 && sh.y < b.y + bossH(b) - 6 + pad3) {
            const boosted = !!(s.juan?.boost && s.juan.boost > 0);
            const amt3 = sh.kind === "fist" ? 2 : boosted ? 2 : 1;
            damageBoss(amt3, sh.x, sh.y, sh.kind === "fist" ? "👊 +600" : sh.kind === "coin" ? "💰 +300" : boosted ? "🎺⚔️ +600" : sh.kind === "wave" ? "⚔️ +300" : "🏹 +300", true, b);
            dead3 = true;
          }
        }
        if (!dead3) for (const e of s.data.enemies) {
          if (e.alive && sh.x > e.x - pad3 / 2 && sh.x < e.x + 44 + pad3 / 2 && sh.y > e.y - 8 - pad3 / 2 && sh.y < e.y + 44 + pad3 / 2) {
            hitEnemy(e, sh.kind === "fist" ? 3 : 2, sh.kind === "fist" ? "👊 +200" : sh.kind === "coin" ? "💰 +200" : "⚔️ +200", sh.kind === "fist" || sh.kind === "coin" ? "#fde047" : "#93c5fd");
            dead3 = true; break;
          }
        }
        if (dead3) s.juanShots.splice(i, 1);
      }

      // flag — sa boss level, talunin muna ang lahat ng boss
      const aliveBoss = [s.boss, s.boss2].find((b) => b && !b.defeated);
      if (isBossLevel(s.level) && aliveBoss && s.px + PW > s.data.flagX - 44) {
        s.px = s.data.flagX - 44 - PW;
        if (s.vx > 0) s.vx = 0;
        if (s.bossGateTick <= 0) {
          s.bossGateTick = 150;
          popup(s.data.flagX - 60, s.py - 34, aliveBoss.kind === "croc" ? "🐊🔥🏹" : aliveBoss.kind === "corona" ? "🦠🔥🏹" : "🍽️🔥🏹", "#fda4af");
        }
      }
      if (s.bossGateTick > 0) s.bossGateTick -= dt;
      if (s.px + PW >= s.data.flagX) {
        const bonus = Math.ceil(s.time) * 10;
        s.score += 1000 + bonus;
        resetInputs();
        void saveProgress(Math.min(MAX_LEVEL, s.level + 1)); // saved agad ang progress
        void saveSkinSnapshot(); // 🪙 saved ang naipong coins
        if (s.level >= MAX_LEVEL) { setScr("win"); sfx("win"); void saveScore(); }
        else { setScr("complete"); sfx("win"); }
        /* 🗣️ panalo: suot na skin, tapos mga kakampi kung kasama */
        const winner = skinRef.current;
        speak(winner, WIN_LINE[winner], { priority: "high", cdKey: "win:player", cdMs: 2000 });
        let winDelay = 1650;
        if (s.boga) { scheduleVoice(winDelay, () => speak("boga", WIN_LINE.boga, { priority: "high", cdKey: "win:boga", cdMs: 2000 }), false); winDelay += 1700; }
        if (s.juan) scheduleVoice(winDelay, () => speak("juan", WIN_LINE.juan, { priority: "high", cdKey: "win:juan", cdMs: 2000 }), false);
        syncHud(); return;
      }

      for (const p of s.popups) { p.y -= 0.9 * dt; p.life -= dt; }
      s.popups = s.popups.filter((p) => p.life > 0);
      for (const b of s.bubbles) b.life -= dt; // 🗣️ speech bubble, saglit lang
      if (s.bubbles.some((b) => b.life <= 0)) s.bubbles = s.bubbles.filter((b) => b.life > 0);
      for (const p of s.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 0.22 * dt; p.life -= dt; }
      s.particles = s.particles.filter((p) => p.life > 0);

      // landscape: mas malawak ang tanaw sa unahan ni Than
      const targetCam = Math.max(0, Math.min(s.data.worldW - W, s.px - W * 0.32));
      s.camX += (targetCam - s.camX) * Math.min(1, 0.14 * dt);
    };

    /* ---------- drawing (all original, in code) ---------- */
    const rr = (x: number, y: number, w: number, h: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    };

    const drawHeroFallback = (sx: number, sy: number) => {
      const s = g.current;
      if (s.hurtBlink > 0 && Math.floor(s.frame / 4) % 2 === 0 && screenRef.current === "playing") ctx.globalAlpha = 0.35;
      const scale = s.big > 0 ? 1.28 : 1;
      const cx = sx + PW / 2, feet = sy + PH;
      ctx.save();
      ctx.translate(cx, feet); ctx.scale(s.face * scale, scale);
      const moving = Math.abs(s.vx) > 0.4 && s.grounded;
      const legSwing = moving ? Math.sin(s.runAnim * 6) * 11 : 0;
      const air = !s.grounded;
      // cape
      const flutter = Math.sin(s.frame * 0.25) * 5 - Math.abs(s.vx) * 2.2;
      ctx.fillStyle = s.invincible > 0 ? `hsl(${(s.frame * 9) % 360} 90% 58%)` : "#f43f5e";
      ctx.beginPath();
      ctx.moveTo(-4, -42); ctx.quadraticCurveTo(-30 + flutter, -30, -26 + flutter, -6);
      ctx.quadraticCurveTo(-14, -14, -4, -18); ctx.closePath(); ctx.fill();
      // legs + shoes
      ctx.strokeStyle = "#1e3a8a"; ctx.lineWidth = 8; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(air ? 9 : legSwing, air ? -6 : -2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(air ? -8 : -legSwing, air ? -12 : -2); ctx.stroke();
      ctx.fillStyle = "#f97316";
      const shoe = (lx: number, ly: number) => { rr(lx - 4, ly - 5, 16, 8, 4); ctx.fill(); };
      shoe(air ? 9 : legSwing, air ? -6 : -2); shoe(air ? -8 : -legSwing, air ? -12 : -2);
      // body suit
      ctx.fillStyle = "#0d9488"; rr(-11, -44, 23, 27, 9); ctx.fill();
      ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.arc(1, -32, 6.5, 0, 7); ctx.fill();
      ctx.fillStyle = "#7c2d12"; ctx.font = "900 10px Nunito, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("T", 1, -28.5);
      // arms
      ctx.strokeStyle = "#0f766e"; ctx.lineWidth = 7;
      const armSwing = moving ? Math.sin(s.runAnim * 6) * 9 : 0;
      ctx.beginPath(); ctx.moveTo(2, -40); ctx.lineTo(air ? 15 : 8 - armSwing, air ? -52 : -26); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-2, -40); ctx.lineTo(air ? -14 : -8 + armSwing, air ? -50 : -26); ctx.stroke();
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath(); ctx.arc(air ? 15 : 8 - armSwing, air ? -52 : -26, 5, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(air ? -14 : -8 + armSwing, air ? -50 : -26, 5, 0, 7); ctx.fill();
      // head
      ctx.fillStyle = "#fcd9b8"; ctx.beginPath(); ctx.arc(2, -56, 13.5, 0, 7); ctx.fill();
      ctx.fillStyle = "#78350f"; ctx.beginPath(); ctx.arc(-4, -52, 6, 0, 7); ctx.fill(); // hair back
      ctx.fillStyle = "#fcd9b8"; ctx.beginPath(); ctx.arc(3, -55, 12, 0, 7); ctx.fill();
      // cap (purple, original)
      ctx.fillStyle = "#7c3aed";
      ctx.beginPath(); ctx.arc(1, -60, 13, Math.PI, 0); ctx.fill();
      rr(6, -63, 17, 6, 3); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(1, -66, 6, 0, 7); ctx.fill();
      ctx.fillStyle = "#7c3aed"; ctx.font = "900 9px Nunito, sans-serif"; ctx.fillText("T", 1, -62.5);
      // face
      ctx.fillStyle = "#172554";
      ctx.beginPath(); ctx.arc(9, -55, 2.1, 0, 7); ctx.fill();
      ctx.strokeStyle = "#9a3412"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(8, -49, 4.5, 0.15 * Math.PI, 0.75 * Math.PI); ctx.stroke();
      ctx.fillStyle = "rgba(244,114,182,.65)"; ctx.beginPath(); ctx.arc(12, -50, 3.2, 0, 7); ctx.fill();
      ctx.restore();
      ctx.globalAlpha = 1;
    };

    /* Super Than photo sprite: faces right, flips when running left,
       bobs/tilts while running, stretches on jump, squashes on landing.
       Feet stay glued to the collision box bottom (sy + PH). */
    const drawHero = (sx: number, sy: number) => {
      const s = g.current;
      const moving = Math.abs(s.vx) > 0.4;
      const legPhase = s.runAnim * 0.75;
      const frames = heroFramesRef.current;
      // gumagalaw ang paa: cycle the 4 run frames while moving on the
      // ground; freeze on the tucked-legs frame mid-air; idle shows the
      // single character with no leg cycling
      // 🛍️ suot na skin ang playable: Boga/Juan sprite (magenta-keyed),
      // bob + rock habang tumatakbo kaya gumagalaw ang paa/katawan
      const skinSprite = skinRef.current === "boga" ? bogaSpriteRef.current
        : skinRef.current === "juan" ? juanSpriteRef.current
        : skinRef.current === "gangster" ? gangsterSpriteRef.current
        : skinRef.current === "tuso" ? tusoSpriteRef.current
        : skinRef.current === "mafia" ? mafiaSpriteRef.current : null;
      const sprite = skinSprite ?? (frames.length === 4
        ? !s.grounded
          ? frames[1]
          : moving
            ? frames[Math.floor(legPhase) % 4]
            : heroSpriteRef.current ?? frames[0]
        : heroSpriteRef.current);
      if (!sprite) { drawHeroFallback(sx, sy); return; }
      const feet = sy + PH + 3;
      const cx = sx + PW / 2;
      // soft shadow under the feet
      ctx.save();
      ctx.fillStyle = "rgba(23,37,84,.28)";
      ctx.beginPath();
      ctx.ellipse(cx, feet + 3, s.grounded ? 30 : 20, 7, 0, 0, 7);
      ctx.fill();
      ctx.restore();

      const bob = s.grounded && moving
        ? Math.abs(Math.sin(legPhase * Math.PI / 2)) * (skinSprite ? 6 : 4)
        : s.grounded ? Math.sin(s.frame * 0.08) * 1.6 : 0;
      const airStretch = s.grounded ? 0 : Math.max(-0.06, Math.min(0.14, -s.vy * 0.011));
      const scaleY = 1 - s.squash * 0.2 + airStretch;
      const scaleX = 1 + s.squash * 0.16 - airStretch * 0.55;
      const tilt = s.face * (s.grounded
        ? (moving ? 0.07 + Math.sin(legPhase * Math.PI / 2) * 0.03 : 0.015)
        : Math.max(-0.1, Math.min(0.2, s.vy * 0.014 + 0.05)))
        + (s.sick > 0 ? Math.sin(s.frame * 0.16) * 0.09 : 0); // pagewang-gewang pag may sakit
      const baseH = 98 * (s.big > 0 ? 1.24 : 1);
      const drawH = baseH;
      const drawW = baseH * (sprite.width / sprite.height);

      ctx.save();
      if (s.hurtBlink > 0 && Math.floor(s.frame / 4) % 2 === 0 && screenRef.current === "playing") ctx.globalAlpha = 0.35;
      if (s.invincible > 0) { ctx.shadowColor = "#facc15"; ctx.shadowBlur = 12; }
      else if (s.sick > 0) { ctx.shadowColor = "rgba(244,63,94,.9)"; ctx.shadowBlur = 13; } // lagnat glow
      else if (s.big > 0) { ctx.shadowColor = "rgba(245,158,11,.85)"; ctx.shadowBlur = 9; }
      ctx.translate(cx, feet - bob);
      ctx.rotate(tilt);
      ctx.scale(s.face * scaleX, scaleY);
      ctx.drawImage(sprite, -drawW / 2, -drawH, drawW, drawH);
      ctx.restore();
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      // 💊 vitamin shield bubble sa buong katawan
      if (s.vitamin > 0) {
        const pulse = 1 + Math.sin(s.frame * 0.14) * 0.035;
        ctx.save();
        ctx.fillStyle = "rgba(74,222,128,.16)";
        ctx.strokeStyle = "rgba(34,197,94,.85)"; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.ellipse(cx, feet - bob - drawH * 0.5, 52 * pulse, 60 * pulse, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(cx, feet - bob - drawH * 0.5, 46 * pulse, 54 * pulse, 0, Math.PI * 1.05, Math.PI * 1.55); ctx.stroke();
        ctx.fillStyle = "#dcfce7"; ctx.font = "900 16px Nunito, sans-serif"; ctx.textAlign = "center";
        ctx.fillText("✦", cx - 44, feet - bob - drawH - 2 + Math.sin(s.frame * 0.2) * 3);
        ctx.fillText("✦", cx + 46, feet - bob - drawH * 0.72 - Math.sin(s.frame * 0.2) * 3);
        ctx.restore();
      }
      // 🛡️ HIGANTENG KAWALI: malaking asul na shield bubble
      if (s.giantShield > 0) {
        const pulse = 1 + Math.sin(s.frame * 0.13) * 0.04;
        ctx.save();
        ctx.fillStyle = "rgba(59,130,246,.18)";
        ctx.strokeStyle = "rgba(37,99,235,.9)"; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.ellipse(cx, feet - bob - drawH * 0.5, 64 * pulse, 72 * pulse, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "rgba(191,219,254,.85)"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(cx, feet - bob - drawH * 0.5, 56 * pulse, 64 * pulse, 0, Math.PI * 1.02, Math.PI * 1.6); ctx.stroke();
        ctx.fillStyle = "#dbeafe"; ctx.font = "900 17px Nunito, sans-serif"; ctx.textAlign = "center";
        ctx.fillText("✦", cx - 56, feet - bob - drawH - 4 + Math.sin(s.frame * 0.2) * 3);
        ctx.fillText("✦", cx + 58, feet - bob - drawH * 0.7 - Math.sin(s.frame * 0.2) * 3);
        // higanteng kawali na lumulutang sa taas ng ulo
        if (giantKawaliSpriteRef.current) {
          const gs = giantKawaliSpriteRef.current;
          const gh = 54, gw = gh * (gs.width / gs.height);
          ctx.drawImage(gs, cx - gw / 2, feet - bob - drawH - gh - 16 + Math.sin(s.frame * 0.15) * 3, gw, gh);
        }
        ctx.restore();
      }
      // 🛡️ shield ni Juan pag siya ang skin
      if (s.playerShieldT > 0) {
        const pulse = 1 + Math.sin(s.frame * 0.14) * 0.04;
        ctx.save();
        ctx.fillStyle = "rgba(59,130,246,.18)";
        ctx.strokeStyle = "rgba(37,99,235,.9)"; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.ellipse(cx, feet - bob - drawH * 0.5, 62 * pulse, 70 * pulse, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      // maliit na name pill pag Boga/Juan ang suot
      if (skinRef.current !== "than") {
        ctx.save();
        ctx.font = "900 10px Nunito, sans-serif"; ctx.textAlign = "center";
        const label = skinRef.current === "boga" ? "🎯 BOGA" : skinRef.current === "juan" ? `⚔️ JUAN ${JUAN_ICON[s.playerJuanMode]}`
          : skinRef.current === "gangster" ? "👊 GANGSTER" : skinRef.current === "tuso" ? "🌀 TUSO" : "💰 MAFIA";
        const lw = ctx.measureText(label).width + 14;
        ctx.fillStyle = skinRef.current === "boga" ? "rgba(146,64,14,.8)" : skinRef.current === "juan" ? "rgba(127,29,29,.8)"
          : skinRef.current === "gangster" ? "rgba(17,24,39,.85)" : skinRef.current === "tuso" ? "rgba(15,118,110,.85)" : "rgba(113,63,18,.88)";
        rr(cx - lw / 2, feet - bob - drawH - 22, lw, 16, 8); ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.fillText(label, cx, feet - bob - drawH - 10.5);
        ctx.restore();
      }
      // 🏹 pana sa kamay ni Super Than (si Boga/Juan may sariling armas sa sprite)
      if (skinRef.current === "than" && s.hasPana && panaSpriteRef.current) {
        const ps2 = panaSpriteRef.current;
        const ph3 = 62, pw3 = ph3 * (ps2.width / ps2.height);
        ctx.save();
        ctx.translate(cx + s.face * 30, feet - bob - drawH * 0.52);
        ctx.scale(s.face, 1);
        ctx.rotate(s.arrowCd > 14 ? -0.12 : 0.03);
        // 🔥 kumikislap na apoy-glow sa hawak na gintong pana
        const flick = 1 + Math.sin(s.frame * 0.55) * 0.16;
        ctx.fillStyle = "rgba(249,115,22,.30)";
        ctx.beginPath(); ctx.ellipse(0, 0, 34 * flick, 38 * flick, 0, 0, 7); ctx.fill();
        ctx.fillStyle = "rgba(253,224,71,.30)";
        ctx.beginPath(); ctx.ellipse(0, -4, 22 * flick, 26 * flick, 0, 0, 7); ctx.fill();
        ctx.drawImage(ps2, -pw3 / 2, -ph3 / 2, pw3, ph3);
        ctx.restore();
      }
      // 🤒 may sakit: thermometer, tissue, at mainit na pisngi
      if (s.sick > 0) {
        ctx.save();
        ctx.fillStyle = "rgba(244,114,182,.5)";
        ctx.beginPath(); ctx.arc(cx + s.face * 14, feet - bob - drawH * 0.8, 11, 0, 7); ctx.fill();
        ctx.font = "24px serif"; ctx.textAlign = "center";
        ctx.fillText("🌡️", cx + 34, feet - bob - drawH - 6 + Math.sin(s.frame * 0.18) * 3);
        ctx.fillText("🤧", cx - 36, feet - bob - drawH * 0.86 + Math.cos(s.frame * 0.2) * 3);
        ctx.restore();
      }
      // munting kawali na lumulutang sa ulo pag naka-Power Kawali
      if ((s.big > 0 || s.shield) && kawaliSpriteRef.current) {
        const ks = kawaliSpriteRef.current;
        const kh = 36, kw = kh * (ks.width / ks.height);
        const floatY = feet - bob - drawH - 14 + Math.sin(s.frame * 0.16) * 3;
        ctx.save();
        ctx.drawImage(ks, cx + drawW * 0.22, floatY - kh / 2, kw, kh);
        ctx.restore();
      }
      // munting pandesal na lumulutang sa ulo pag naka-Taas Talon
      if (s.pandesal > 0 && pandesalSpriteRef.current) {
        const ps = pandesalSpriteRef.current;
        const ph2 = 34, pw2 = ph2 * (ps.width / ps.height);
        const floatY = feet - bob - drawH - 16 + Math.sin(s.frame * 0.22) * 4;
        ctx.save();
        ctx.translate(cx - drawW * 0.24, floatY);
        ctx.rotate(Math.sin(s.frame * 0.18) * 0.14);
        ctx.drawImage(ps, -pw2 / 2, -ph2 / 2, pw2, ph2);
        ctx.restore();
      }
      ctx.shadowBlur = 0;
    };

    /* Pinggang naglalakad: galit na puting pinggan na may kamay at paa.
       Nagwa-waddle (rocking + bob) habang naglalakad pabalik-balik kaya
       mukhang gumagalaw ang mga paa; bumabaliktad ayon sa direksyon.
       Pag natapakan: napipipi, nagkaka-bitak, may mga bituin. */
    /* 🐾 Bagong kalaban: detalyadong canvas sprite (walang emoji),
       nakaharap pakanan, paa sa origin. size = taas sa pixels. */
    const drawFoeShape = (def: FoeDef, size: number, wob: number) => {
      const u = size / 64;
      const step = Math.sin(wob * 2.6);
      const flap = Math.sin(wob * 5.2);
      ctx.save();
      ctx.scale(u, u);
      ctx.lineCap = "round";
      const fly = def.move === "fly" || def.shape === "dragon";
      // pakpak
      if (fly || def.shape === "bird" || def.shape === "bug") {
        ctx.fillStyle = def.accent;
        ctx.save(); ctx.translate(-6, -38); ctx.rotate(-0.5 - flap * 0.45);
        ctx.beginPath(); ctx.ellipse(-16, 0, 22, 9, -0.5, 0, 7); ctx.fill(); ctx.restore();
        ctx.save(); ctx.translate(2, -40); ctx.rotate(-0.2 - flap * 0.5);
        ctx.globalAlpha = 0.75;
        ctx.beginPath(); ctx.ellipse(-14, 0, 19, 8, -0.5, 0, 7); ctx.fill(); ctx.restore();
        ctx.globalAlpha = 1;
      }
      // buntot / palikpik sa likod
      ctx.strokeStyle = def.accent; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-20, -24);
      ctx.quadraticCurveTo(-36, -30 + step * 4, def.shape === "fish" ? -34 : -30, def.shape === "fish" ? -14 : -42 + step * 5);
      ctx.stroke();
      if (def.shape === "fish") {
        ctx.fillStyle = def.accent;
        ctx.beginPath(); ctx.moveTo(-20, -26); ctx.lineTo(-38, -40); ctx.lineTo(-36, -12); ctx.closePath(); ctx.fill();
      }
      // mga paa (gumagalaw)
      if (def.shape !== "ghost" && def.shape !== "fish" && def.shape !== "snake") {
        ctx.strokeStyle = "#1f2937"; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(-9, -14); ctx.lineTo(-11 + step * 7, -1); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(9, -14); ctx.lineTo(11 - step * 7, -1); ctx.stroke();
        if (def.shape === "bug") {
          ctx.lineWidth = 4;
          for (const lx of [-16, 0, 16]) { ctx.beginPath(); ctx.moveTo(lx, -12); ctx.lineTo(lx - 8 + step * 5, -1); ctx.stroke(); }
        }
        ctx.fillStyle = "#111827";
        ctx.beginPath(); ctx.ellipse(-9 + step * 7, -2, 7, 3.5, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.ellipse(13 - step * 7, -2, 7, 3.5, 0, 0, 7); ctx.fill();
      }
      if (def.shape === "snake") {
        ctx.fillStyle = def.color;
        ctx.beginPath(); ctx.ellipse(-8, -8, 26, 10, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.ellipse(2, -18, 20, 9, 0, 0, 7); ctx.fill();
        ctx.fillStyle = def.accent;
        ctx.beginPath(); ctx.ellipse(10, -34, 15, 20, 0.25, 0, 7); ctx.fill(); // hood
      } else if (def.shape === "ghost") {
        ctx.fillStyle = def.color;
        ctx.beginPath();
        ctx.moveTo(-22, -4);
        for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(-16 + i * 11, -12 + (i % 2) * 7, -11 + i * 11, -4);
        ctx.lineTo(22, -34); ctx.quadraticCurveTo(22, -58, 0, -58);
        ctx.quadraticCurveTo(-22, -58, -22, -34); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = def.accent; ctx.lineWidth = 3; ctx.stroke();
      } else {
        // katawan
        ctx.fillStyle = def.color;
        ctx.beginPath(); ctx.ellipse(0, -28, def.shape === "human" || def.shape === "robot" ? 17 : 25, def.shape === "human" || def.shape === "robot" ? 21 : 18, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = "rgba(15,23,42,.35)"; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,.45)";
        ctx.beginPath(); ctx.ellipse(4, -21, 13, 9, 0, 0, 7); ctx.fill();
        // guhit / batik
        ctx.strokeStyle = def.accent; ctx.lineWidth = 4;
        for (const sx of [-14, -4, 6]) { ctx.beginPath(); ctx.moveTo(sx, -42); ctx.quadraticCurveTo(sx + 3, -30, sx, -17); ctx.stroke(); }
        // braso / kuko
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(12, -34); ctx.lineTo(26, -24 + step * 5); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-12, -34); ctx.lineTo(-24, -22 - step * 5); ctx.stroke();
        if (def.id === "alimango") {
          ctx.fillStyle = def.accent;
          ctx.beginPath(); ctx.arc(30, -30 + step * 4, 11, 0.6, 5.4); ctx.fill();
          ctx.beginPath(); ctx.arc(-28, -28 - step * 4, 10, 0.6, 5.4); ctx.fill();
        }
        if (def.shape === "robot") {
          ctx.fillStyle = "#334155"; rr(-11, -40, 22, 20, 4); ctx.fill();
          ctx.fillStyle = def.accent;
          ctx.beginPath(); ctx.arc(0, -30, 5 + Math.sin(wob * 4) * 1.4, 0, 7); ctx.fill();
          ctx.fillStyle = "#facc15"; ctx.fillRect(-8, -37, 4, 4); ctx.fillRect(4, -37, 4, 4);
        }
      }
      // ulo
      const hx = def.shape === "human" || def.shape === "robot" || def.shape === "ghost" ? 3 : 17;
      const hy = def.shape === "snake" ? -42 : -50;
      if (def.shape !== "ghost") {
        ctx.fillStyle = def.color;
        if (def.shape === "robot") { rr(hx - 14, hy - 13, 28, 26, 6); ctx.fill(); ctx.strokeStyle = "#475569"; ctx.lineWidth = 3; rr(hx - 14, hy - 13, 28, 26, 6); ctx.stroke(); }
        else { ctx.beginPath(); ctx.arc(hx, hy, 15, 0, 7); ctx.fill(); ctx.strokeStyle = "rgba(15,23,42,.3)"; ctx.lineWidth = 2.5; ctx.stroke(); }
      }
      // tainga / sungay / antenna / palong / buhok / sombrero
      ctx.fillStyle = def.accent;
      if (def.id === "manok") { for (const dx of [-7, 0, 7]) { ctx.beginPath(); ctx.arc(hx + dx, hy - 15, 6, 0, 7); ctx.fill(); } }
      else if (def.shape === "bug" || def.id === "alien" || def.shape === "robot") {
        ctx.strokeStyle = def.accent; ctx.lineWidth = 3.5;
        for (const dx of [-7, 7]) { ctx.beginPath(); ctx.moveTo(hx + dx, hy - 12); ctx.quadraticCurveTo(hx + dx * 1.8, hy - 26, hx + dx * 2.1, hy - 30); ctx.stroke(); ctx.beginPath(); ctx.arc(hx + dx * 2.1, hy - 31, 4, 0, 7); ctx.fill(); }
      } else if (def.shape === "dragon" || def.id === "kapre" || def.id === "tikbalang") {
        for (const dx of [-9, 8]) { ctx.beginPath(); ctx.moveTo(hx + dx, hy - 11); ctx.lineTo(hx + dx * 1.5, hy - 27); ctx.lineTo(hx + dx + 7, hy - 10); ctx.closePath(); ctx.fill(); }
      } else if (def.id === "dwende") {
        ctx.beginPath(); ctx.moveTo(hx - 13, hy - 8); ctx.lineTo(hx, hy - 34); ctx.lineTo(hx + 13, hy - 8); ctx.closePath(); ctx.fill();
      } else if (def.shape === "human") {
        ctx.beginPath(); ctx.arc(hx - 2, hy - 6, 14, Math.PI * 0.95, Math.PI * 2.02); ctx.fill();
        ctx.fillRect(hx - 16, hy - 8, 7, 22);
      } else if (def.shape !== "fish" && def.shape !== "snake" && def.shape !== "ghost" && def.shape !== "robot") {
        for (const dx of [-9, 8]) { ctx.beginPath(); ctx.moveTo(hx + dx - 5, hy - 10); ctx.lineTo(hx + dx, hy - 24); ctx.lineTo(hx + dx + 6, hy - 9); ctx.closePath(); ctx.fill(); }
      }
      // nguso / tuka / bibig na may ngipin
      if (def.shape === "bird") {
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath(); ctx.moveTo(hx + 11, hy - 3); ctx.lineTo(hx + 27, hy + 2); ctx.lineTo(hx + 11, hy + 7); ctx.closePath(); ctx.fill();
      } else if (def.shape !== "ghost" && def.shape !== "robot") {
        ctx.fillStyle = "rgba(255,255,255,.55)";
        ctx.beginPath(); ctx.ellipse(hx + 10, hy + 6, 10, 7, 0, 0, 7); ctx.fill();
        ctx.fillStyle = "#7f1d1d";
        ctx.beginPath(); ctx.ellipse(hx + 12, hy + 7, 7, 4.2, 0, 0, 7); ctx.fill();
        ctx.fillStyle = "#fff";
        for (const dx of [7, 12, 17]) { ctx.beginPath(); ctx.moveTo(hx + dx, hy + 4); ctx.lineTo(hx + dx + 2, hy + 9); ctx.lineTo(hx + dx + 4, hy + 4); ctx.closePath(); ctx.fill(); }
        if (def.id === "baboy") { ctx.fillStyle = def.accent; ctx.beginPath(); ctx.ellipse(hx + 17, hy + 3, 6, 8, 0, 0, 7); ctx.fill(); }
        if (def.shape === "snake") { ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx + 17, hy + 6); ctx.lineTo(hx + 28, hy + 4); ctx.moveTo(hx + 28, hy + 4); ctx.lineTo(hx + 33, hy); ctx.moveTo(hx + 28, hy + 4); ctx.lineTo(hx + 33, hy + 8); ctx.stroke(); }
      }
      // galit na mata + kilay
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(hx + 5, hy - 3, 5.5, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(hx - 6, hy - 3, 4.6, 0, 7); ctx.fill();
      ctx.fillStyle = def.shape === "robot" ? "#ef4444" : "#111827";
      ctx.beginPath(); ctx.arc(hx + 7, hy - 3, 2.7, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(hx - 4.5, hy - 3, 2.2, 0, 7); ctx.fill();
      ctx.strokeStyle = "#111827"; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(hx - 11, hy - 11); ctx.lineTo(hx - 1, hy - 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hx + 12, hy - 11); ctx.lineTo(hx + 2, hy - 7); ctx.stroke();
      if (def.shape === "ghost") {
        ctx.fillStyle = "#0c4a6e";
        ctx.beginPath(); ctx.ellipse(hx + 3, hy + 9, 5, 7, 0, 0, 7); ctx.fill();
      }
      ctx.restore();
    };

    const drawEnemy = (e: Enemy, cam: number) => {
      const x = e.x - cam, y = e.y;
      if (x < -90 || x > W + 90) return;
      const cx = x + 21, feet = y + 40;
      const dir = e.vx >= 0 ? 1 : -1;
      const step = Math.sin(e.wob * 2.4);
      // anino sa sahig
      ctx.save();
      ctx.fillStyle = "rgba(23,37,84,.25)";
      ctx.beginPath(); ctx.ellipse(cx, feet + 3, 24, 6, 0, 0, 7); ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.translate(cx, feet);
      if (!e.alive) ctx.scale(1.3, 0.34); // pipi na basag na pinggan / talong virus
      else if (e.kind === "corona") {
        // coronavirus: tumatalon-talon at umiikot-ikot habang naglalakad
        ctx.translate(0, -Math.abs(Math.sin(e.wob * 1.9)) * 13);
        ctx.rotate(Math.sin(e.wob * 1.9) * 0.16);
      } else {
        ctx.translate(0, -Math.abs(step) * 4); // bob bawat hakbang
        ctx.rotate(step * 0.09); // waddle rocking
      }
      ctx.scale(e.kind === "croc" ? -dir : dir, 1); // pakaliwa nakaharap ang croc sprite
      const def2 = foeDef(e.kind);
      if (def2.move === "hide" && e.alive && Math.sin(e.wob * 0.85) > 0.25) ctx.globalAlpha = 0.32; // nagtatago
      if ((e.hurtCd ?? 0) > 6) ctx.globalAlpha = Math.min(ctx.globalAlpha, 0.55);
      const sprite = e.kind === "corona" ? coronaSpriteRef.current : e.kind === "croc" ? crocSpriteRef.current : e.kind === "pinggan" ? pingganSpriteRef.current : null;
      if (!sprite && e.kind !== "pinggan" && e.kind !== "corona" && e.kind !== "croc") {
        drawFoeShape(def2, def2.move === "tank" ? 76 : 66, e.wob);
      } else if (sprite) {
        const dh = e.kind === "corona" ? 70 : e.kind === "croc" ? 62 : 60, dw = dh * (sprite.width / sprite.height);
        ctx.drawImage(sprite, -dw / 2, -dh, dw, dh);
      } else if (e.kind === "corona" || e.kind === "croc") {
        ctx.font = "52px serif"; ctx.textAlign = "center";
        ctx.fillText(e.kind === "croc" ? "🐊" : "🦠", 0, -8);
      } else {
        // fallback na pinggan habang naglo-load ang sprite
        ctx.strokeStyle = "#334155"; ctx.lineWidth = 5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-6, -12); ctx.lineTo(-10 + step * 6, -1); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(6, -12); ctx.lineTo(10 - step * 6, -1); ctx.stroke();
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(0, -32, 24, 22, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 3; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, -32, 15, 13, 0, 0, 7); ctx.stroke();
        ctx.strokeStyle = "#172554"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-11, -40); ctx.lineTo(-3, -36); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(11, -40); ctx.lineTo(3, -36); ctx.stroke();
        ctx.fillStyle = "#172554";
        ctx.beginPath(); ctx.arc(-6, -33, 2.4, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(6, -33, 2.4, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(0, -22, 4.5, 1.1 * Math.PI, 1.9 * Math.PI); ctx.stroke();
      }
      if (!e.alive) {
        // mga bitak sa basag na pinggan
        ctx.strokeStyle = "#475569"; ctx.lineWidth = 2.6; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-4, -56); ctx.lineTo(2, -42); ctx.lineTo(-5, -30); ctx.lineTo(3, -16); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(2, -42); ctx.lineTo(15, -36); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-5, -30); ctx.lineTo(-17, -24); ctx.stroke();
      }
      ctx.restore();
      ctx.globalAlpha = 1;
      if (e.alive) {
        // pangalan + HP bar ng kalaban
        ctx.save();
        ctx.font = "900 9px Nunito, sans-serif"; ctx.textAlign = "center";
        const label = foeDef(e.kind).name;
        const lw = ctx.measureText(label).width + 12;
        const ly = y - 34;
        ctx.fillStyle = "rgba(23,37,84,.72)";
        rr(cx - lw / 2, ly, lw, 14, 7); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.fillText(label, cx, ly + 10.5);
        if (e.maxHp > 1) {
          ctx.fillStyle = "rgba(23,37,84,.65)"; rr(cx - 22, ly + 16, 44, 6, 3); ctx.fill();
          ctx.fillStyle = e.hp / e.maxHp > 0.4 ? "#4ade80" : "#f87171";
          if (e.hp > 0) { rr(cx - 21, ly + 17, 42 * Math.max(0, e.hp / e.maxHp), 4, 2); ctx.fill(); }
        }
        ctx.restore();
      }
      if (!e.alive) {
        ctx.save();
        ctx.fillStyle = "#fde047"; ctx.font = "900 17px Nunito, sans-serif"; ctx.textAlign = "center";
        const tw = Math.sin(g.current.frame * 0.4 + e.x) * 3;
        ctx.fillText("✦", cx - 26, feet - 26 + tw);
        ctx.fillText("✦", cx + 4, feet - 38 - tw);
        ctx.fillText("✦", cx + 28, feet - 22 + tw);
        ctx.restore();
      }
    };

    /* Gradients are created ONCE and reused every frame — creating
       them per platform per frame was pure GC churn on mobile. */
    const skyGrads = new Map<number, CanvasGradient>();
    const hillGradCache = new Map<number, CanvasGradient[]>();
    let hillGrads: CanvasGradient[] = [];
    let sunGlowGrad: CanvasGradient | null = null;
    let vignetteGrad: CanvasGradient | null = null;

    const draw = () => {
      const s = g.current;
      ctx.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high"; // matalas na sprite, hindi blurry
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      const cam = s.camX + (s.shake > 0 ? (Math.random() - 0.5) * s.shake : 0);
      // sky — nagbabago ang kulay kada 10 levels (theme), cached
      const themeIdx = themeIndexFor(s.level);
      const theme = THEMES[themeIdx];
      if (!skyGrads.has(themeIdx)) {
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, theme.sky[0]); grad.addColorStop(0.38, theme.sky[1]);
        grad.addColorStop(0.72, theme.sky[2]); grad.addColorStop(1, theme.sky[3]);
        skyGrads.set(themeIdx, grad);
      }
      const virusLevel = s.level >= CORONA_FROM;
      ctx.fillStyle = skyGrads.get(themeIdx)!; ctx.fillRect(0, 0, W, H);
      if (virusLevel) {
        // malalabong virus na lumulutang sa likuran
        ctx.save(); ctx.globalAlpha = 0.16; ctx.font = "44px serif"; ctx.textAlign = "center";
        for (let i = 0; i < 6; i++) {
          const vx3 = ((i * 260 + 90 - cam * 0.22) % (W + 200) + W + 200) % (W + 200) - 100;
          ctx.fillText("🦠", vx3, 110 + (i % 3) * 95 + Math.sin(s.frame * 0.04 + i * 2) * 10);
        }
        ctx.restore();
      }
      // mahinang bahaghari sa malayo
      { ctx.save(); ctx.globalAlpha = 0.2; ctx.lineWidth = 13;
      ["#f43f5e", "#f59e0b", "#facc15", "#22c55e", "#38bdf8", "#a78bfa"].forEach((c, i) => {
        ctx.strokeStyle = c;
        ctx.beginPath(); ctx.arc(150 - cam * 0.08, 480, 330 - i * 14, Math.PI * 1.08, Math.PI * 1.72); ctx.stroke();
      });
      ctx.restore(); }
      // sun na may umiikot na sinag at glow
      ctx.save(); ctx.translate(W - 108, 76);
      if (!sunGlowGrad) {
        sunGlowGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, 105);
        sunGlowGrad.addColorStop(0, "rgba(253,224,71,.65)"); sunGlowGrad.addColorStop(1, "rgba(253,224,71,0)");
      }
      ctx.fillStyle = sunGlowGrad; ctx.beginPath(); ctx.arc(0, 0, 105, 0, 7); ctx.fill();
      ctx.rotate(s.frame * 0.004);
      ctx.fillStyle = "rgba(253,224,71,.8)";
      for (let i = 0; i < 12; i++) {
        ctx.rotate(Math.PI / 6);
        ctx.beginPath(); ctx.moveTo(46, -6); ctx.lineTo(66, 0); ctx.lineTo(46, 6); ctx.closePath(); ctx.fill();
      }
      ctx.rotate(-s.frame * 0.004);
      ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(0, 0, 41, 0, 7); ctx.fill();
      ctx.fillStyle = "#fef9c3"; ctx.beginPath(); ctx.arc(0, 0, 31, 0, 7); ctx.fill();
      ctx.fillStyle = "#fda4af";
      ctx.beginPath(); ctx.arc(-17, 6, 5.5, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(17, 6, 5.5, 0, 7); ctx.fill();
      ctx.fillStyle = "#a16207";
      ctx.beginPath(); ctx.arc(-10, -6, 3.2, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(10, -6, 3.2, 0, 7); ctx.fill();
      ctx.strokeStyle = "#a16207"; ctx.lineWidth = 3; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(0, 2, 11, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      ctx.restore();
      // clouds (parallax, may pink na ilalim)
      for (let i = 0; i < 9; i++) {
        const cx = ((i * 340 + 60 - cam * 0.25 + s.frame * 0.12) % (W + 320) + W + 320) % (W + 320) - 160;
        const cy = 52 + (i % 3) * 46;
        ctx.fillStyle = "rgba(251,207,232,.75)";
        ctx.beginPath();
        ctx.ellipse(cx, cy + 7, 46, 19, 0, 0, 7); ctx.ellipse(cx - 32, cy + 12, 32, 14, 0, 0, 7); ctx.ellipse(cx + 34, cy + 12, 34, 15, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.96)";
        ctx.beginPath();
        ctx.ellipse(cx, cy, 46, 20, 0, 0, 7); ctx.ellipse(cx - 32, cy + 6, 32, 15, 0, 0, 7); ctx.ellipse(cx + 34, cy + 6, 34, 16, 0, 0, 7);
        ctx.ellipse(cx - 8, cy - 12, 28, 16, 0, 0, 7);
        ctx.fill();
      }
      // maliliit na ibon sa malayo
      ctx.strokeStyle = "rgba(30,58,138,.55)"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
      for (let i = 0; i < 4; i++) {
        const bx = ((i * 290 + 180 - cam * 0.18 + s.frame * 0.35) % (W + 160) + W + 160) % (W + 160) - 80;
        const by = 92 + (i % 3) * 34 + Math.sin(s.frame * 0.06 + i * 2) * 5;
        const flap = Math.sin(s.frame * 0.3 + i * 1.7) * 4;
        ctx.beginPath();
        ctx.moveTo(bx - 11, by + flap); ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
        ctx.quadraticCurveTo(bx + 4, by - 5, bx + 11, by + flap); ctx.stroke();
      }
      // malayong bundok (pinakabagal na parallax, kulay ayon sa theme)
      ctx.save(); ctx.globalAlpha = 0.4; ctx.fillStyle = theme.hill[3];
      ctx.beginPath(); ctx.moveTo(0, H);
      for (let sx = 0; sx <= W; sx += 30) {
        const wx = sx + cam * 0.16;
        ctx.lineTo(sx, 452 - Math.abs(Math.sin(wx * 0.0026 + 1.3)) * 168 - Math.abs(Math.sin(wx * 0.011)) * 26);
      }
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      // niyebe/liwanag sa tuktok ng bundok
      ctx.globalAlpha = 0.5; ctx.fillStyle = "#ffffff";
      for (let i = 0; i < 5; i++) {
        const mx = ((i * 340 + 120 - cam * 0.16) % (W + 300) + W + 300) % (W + 300) - 150;
        ctx.beginPath(); ctx.ellipse(mx, 300 + (i % 2) * 38, 34, 10, 0, 0, 7); ctx.fill();
      }
      ctx.restore();
      // hills (parallax) + mga puno
      if (!hillGradCache.has(themeIdx)) {
        hillGradCache.set(themeIdx, [0, 1].map((layer) => {
          const grad = ctx.createLinearGradient(0, 330, 0, H);
          grad.addColorStop(0, theme.hill[layer * 2]); grad.addColorStop(1, theme.hill[layer * 2 + 1]);
          return grad;
        }));
      }
      hillGrads = hillGradCache.get(themeIdx)!;
      for (let layer = 0; layer < 2; layer++) {
        ctx.fillStyle = hillGrads[layer];
        const par = layer === 0 ? 0.35 : 0.55, base = layer === 0 ? 470 : 478, amp = layer === 0 ? 120 : 78;
        ctx.beginPath(); ctx.moveTo(0, H);
        for (let sx = 0; sx <= W; sx += 24) {
          const wx = sx + cam * par;
          ctx.lineTo(sx, base - Math.abs(Math.sin(wx * 0.004 + layer * 2)) * amp);
        }
        ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
        if (layer === 1) {
          // mga puno sa burol, nakatanim ayon sa world position
          const spacing = 210;
          const startI = Math.floor((cam * par) / spacing) - 1;
          for (let i = startI; i < startI + 8; i++) {
            const wx = i * spacing + ((i * 137) % 90);
            const sx = wx - cam * par;
            if (sx < -70 || sx > W + 70) continue;
            const gy = base - Math.abs(Math.sin(wx * 0.004 + 2)) * amp;
            const th = 44 + ((i * 53) % 26);
            ctx.fillStyle = "#92400e"; ctx.fillRect(sx - 4, gy - th * 0.42, 8, th * 0.45);
            ctx.fillStyle = "#15803d";
            ctx.beginPath(); ctx.arc(sx, gy - th * 0.72, th * 0.4, 0, 7); ctx.fill();
            ctx.fillStyle = "#22c55e";
            ctx.beginPath(); ctx.arc(sx - th * 0.26, gy - th * 0.52, th * 0.28, 0, 7); ctx.fill();
            ctx.beginPath(); ctx.arc(sx + th * 0.26, gy - th * 0.55, th * 0.3, 0, 7); ctx.fill();
            ctx.fillStyle = "#fda4af";
            ctx.beginPath(); ctx.arc(sx - 9, gy - th * 0.78, 3.4, 0, 7); ctx.fill();
            ctx.beginPath(); ctx.arc(sx + 11, gy - th * 0.62, 3.4, 0, 7); ctx.fill();
            ctx.fillStyle = "#fde047";
            ctx.beginPath(); ctx.arc(sx + 2, gy - th * 0.92, 3.2, 0, 7); ctx.fill();
          }
        }
      }
      // lumulutang na kislap sa hangin
      ctx.fillStyle = "rgba(255,255,255,.85)";
      for (let i = 0; i < 10; i++) {
        const sx = ((i * 173 + 40 - cam * 0.6) % (W + 80) + W + 80) % (W + 80) - 40;
        const sy = 120 + ((i * 97) % 300) + Math.sin(s.frame * 0.05 + i * 1.9) * 9;
        const r = 1.6 + Math.abs(Math.sin(s.frame * 0.09 + i)) * 2.2;
        ctx.globalAlpha = 0.35 + Math.abs(Math.sin(s.frame * 0.07 + i * 2.3)) * 0.6;
        ctx.beginPath(); ctx.arc(sx, sy, r, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // platforms
      for (const p of s.data.plats) {
        const x = p.x - cam;
        if (x + p.w < -40 || x > W + 40) continue;
        if (p.kind === "ground") {
          ctx.fillStyle = "#b45309"; ctx.fillRect(x, p.y, p.w, p.h);
          ctx.fillStyle = "rgba(120,53,15,.45)"; ctx.fillRect(x, p.y + p.h - 26, p.w, 26);
          ctx.fillStyle = "rgba(120,53,15,.55)";
          for (let dx = 14; dx < p.w; dx += 64) { ctx.beginPath(); ctx.arc(x + dx, p.y + 44 + ((dx * 7) % 22), 5, 0, 7); ctx.fill(); }
          ctx.fillStyle = "rgba(253,230,138,.5)";
          for (let dx = 42; dx < p.w; dx += 88) { ctx.beginPath(); ctx.arc(x + dx, p.y + 52 + ((dx * 3) % 16), 3, 0, 7); ctx.fill(); }
          ctx.fillStyle = "#22c55e"; ctx.fillRect(x, p.y, p.w, 24);
          ctx.fillStyle = "#15803d";
          for (let dx = 6; dx < p.w; dx += 34) { ctx.beginPath(); ctx.moveTo(x + dx, p.y + 24); ctx.lineTo(x + dx + 7, p.y + 36); ctx.lineTo(x + dx + 14, p.y + 24); ctx.fill(); }
          ctx.fillStyle = "#bbf7d0"; ctx.fillRect(x, p.y, p.w, 6);
          // makukulay na bulaklak sa damo
          const petalColors = ["#f472b6", "#fde047", "#ffffff", "#c084fc", "#fb923c"];
          for (let dx = 26; dx < p.w - 8; dx += 96) {
            const fx2 = x + dx + ((p.x + dx) % 23), fy2 = p.y + 11 + ((p.x + dx) % 7);
            const sway = Math.sin(s.frame * 0.08 + p.x + dx) * 1.6;
            ctx.strokeStyle = "#15803d"; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(fx2, p.y + 22); ctx.lineTo(fx2 + sway, fy2 + 4); ctx.stroke();
            ctx.fillStyle = petalColors[Math.abs(Math.floor((p.x + dx) / 74)) % petalColors.length];
            for (let pt = 0; pt < 5; pt++) {
              const a = (pt / 5) * Math.PI * 2;
              ctx.beginPath(); ctx.arc(fx2 + sway + Math.cos(a) * 4, fy2 + Math.sin(a) * 4, 3.4, 0, 7); ctx.fill();
            }
            ctx.fillStyle = "#f59e0b"; ctx.beginPath(); ctx.arc(fx2 + sway, fy2, 2.8, 0, 7); ctx.fill();
          }
        } else if (p.kind === "pipe") {
          ctx.fillStyle = "#15803d"; rr(x + 6, p.y + 18, p.w - 12, p.h - 18, 5); ctx.fill();
          ctx.fillStyle = "#22c55e"; rr(x + 14, p.y + 18, 16, p.h - 18, 6); ctx.fill();
          ctx.fillStyle = "#16a34a"; rr(x, p.y, p.w, 30, 7); ctx.fill();
          ctx.strokeStyle = "#14532d"; ctx.lineWidth = 3; rr(x, p.y, p.w, 30, 7); ctx.stroke();
          ctx.fillStyle = "#4ade80"; rr(x + 10, p.y + 5, 20, 9, 4); ctx.fill();
        } else if (p.kind === "wood") {
          ctx.fillStyle = "#d97706"; rr(x, p.y, p.w, p.h, 8); ctx.fill();
          ctx.fillStyle = "#f59e0b"; rr(x, p.y, p.w, 10, 5); ctx.fill();
          ctx.strokeStyle = "#92400e"; ctx.lineWidth = 2.5;
          for (let dx = 30; dx < p.w; dx += 42) { ctx.beginPath(); ctx.moveTo(x + dx, p.y + 3); ctx.lineTo(x + dx, p.y + p.h - 3); ctx.stroke(); }
          ctx.fillStyle = "#22c55e"; rr(x - 3, p.y - 8, p.w + 6, 13, 6); ctx.fill();
        } else if (p.kind === "block") {
          ctx.fillStyle = "#e7e5e4"; ctx.fillRect(x, p.y, p.w, p.h);
          ctx.strokeStyle = "#a8a29e"; ctx.lineWidth = 3; ctx.strokeRect(x + 2, p.y + 2, p.w - 4, p.h - 4);
          ctx.fillStyle = "#d6d3d1"; ctx.fillRect(x, p.y, p.w, 10);
          ctx.fillStyle = "#f43f5e"; ctx.beginPath(); ctx.arc(x + p.w / 2, p.y + 26, 5, 0, 7); ctx.fill();
        } else {
          // brick / bonus / used
          const bounce = p.kind === "bonus" ? Math.sin(s.frame * 0.12 + p.x) * 1.6 : 0;
          const y = p.y + bounce;
          if (p.kind === "bonus") {
            // cheap pulsing halo instead of shadowBlur (very slow on phones)
            const halo = 4 + Math.abs(Math.sin(s.frame * 0.12 + p.x)) * 4;
            ctx.fillStyle = "rgba(245,158,11,.35)";
            rr(x - halo, y - halo, p.w + halo * 2, p.h + halo * 2, 12); ctx.fill();
          }
          ctx.fillStyle = p.kind === "bonus" ? "#f59e0b" : p.kind === "used" ? "#b45309" : "#ef4444";
          rr(x + 1, y + 1, p.w - 2, p.h - 2, 7); ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,.28)";
          rr(x + 3, y + 3, p.w - 6, 12, 5); ctx.fill();
          ctx.strokeStyle = p.kind === "bonus" ? "#92400e" : "#7f1d1d"; ctx.lineWidth = 3;
          rr(x + 2, y + 2, p.w - 4, p.h - 4, 6); ctx.stroke();
          if (p.kind === "brick") {
            ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(x + 3, y + 14); ctx.lineTo(x + p.w - 3, y + 14); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x + 3, y + 28); ctx.lineTo(x + p.w - 3, y + 28); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x + 23, y + 3); ctx.lineTo(x + 23, y + 14); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x + 12, y + 14); ctx.lineTo(x + 12, y + 28); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x + 34, y + 14); ctx.lineTo(x + 34, y + 28); ctx.stroke();
          } else if (p.kind === "bonus") {
            ctx.fillStyle = "#fffbeb"; ctx.font = "900 26px Nunito, sans-serif"; ctx.textAlign = "center";
            ctx.fillText("★", x + p.w / 2, y + 31);
            ctx.fillStyle = "#fff";
            [[7, 7], [p.w - 7, 7], [7, p.h - 7], [p.w - 7, p.h - 7]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(x + dx, y + dy, 2.6, 0, 7); ctx.fill(); });
          } else {
            ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.arc(x + p.w / 2, y + p.h / 2, 5, 0, 7); ctx.fill();
          }
        }
      }
      // flag / finish
      const fx = s.data.flagX - cam;
      if (fx > -160 && fx < W + 160) {
        ctx.fillStyle = "#78716c"; rr(fx + 22, GROUND_Y - 46, 74, 46, 6); ctx.fill();
        ctx.fillStyle = "#57534e"; rr(fx + 34, GROUND_Y - 34, 50, 34, 14); ctx.fill();
        ctx.fillStyle = "#e7e5e4"; ctx.fillRect(fx, GROUND_Y - 252, 8, 252);
        ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.arc(fx + 4, GROUND_Y - 258, 10, 0, 7); ctx.fill();
        const wave = Math.sin(s.frame * 0.14) * 7;
        ctx.fillStyle = "#f43f5e";
        ctx.beginPath(); ctx.moveTo(fx + 8, GROUND_Y - 250);
        ctx.quadraticCurveTo(fx + 52, GROUND_Y - 242 + wave, fx + 88, GROUND_Y - 228 + wave);
        ctx.quadraticCurveTo(fx + 50, GROUND_Y - 214 + wave, fx + 8, GROUND_Y - 204);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.font = "900 24px Nunito, sans-serif"; ctx.textAlign = "center";
        ctx.fillText("T", fx + 38, GROUND_Y - 220 + wave * 0.5);
      }
      // coins
      for (const c of s.data.coins) {
        if (c.taken) continue;
        const x = c.x - cam; if (x < -40 || x > W + 40) continue;
        const bobY = Math.sin(s.frame * 0.09 + c.phase) * 4;
        const sq = Math.abs(Math.cos(s.frame * 0.07 + c.phase));
        ctx.save(); ctx.translate(x, c.y + bobY); ctx.scale(0.35 + sq * 0.65, 1);
        ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.arc(0, 0, 13, 0, 7); ctx.fill();
        ctx.strokeStyle = "#ca8a04"; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = "#fef08a"; ctx.beginPath(); ctx.arc(0, 0, 8, 0, 7); ctx.fill();
        ctx.fillStyle = "#ca8a04"; ctx.font = "900 11px Nunito, sans-serif"; ctx.textAlign = "center";
        ctx.fillText("₱", 0, 4);
        ctx.restore();
        // kumikislap na bituin sa barya
        if (Math.sin(s.frame * 0.14 + c.phase * 3) > 0.72) {
          ctx.save(); ctx.translate(x + 11, c.y + bobY - 11);
          ctx.fillStyle = "#ffffff"; ctx.font = "900 13px Nunito, sans-serif"; ctx.textAlign = "center";
          ctx.fillText("✦", 0, 4); ctx.restore();
        }
      }
      // items — ang kawaleng naglalakad ay nagwa-waddle at bumabaliktad
      // ayon sa direksyon ng lakad niya
      for (const it of s.items) {
        if (!it.active) continue;
        const x = it.x - cam;
        if (x < -90 || x > W + 90) continue;
        if (it.kind === "giantKawali" || it.kind === "pana") {
          const cx = x + 20, cy = it.y + 18;
          const pulse = 1 + Math.sin(it.wob * 3.2) * 0.07;
          const giant = it.kind === "giantKawali";
          ctx.save();
          ctx.fillStyle = giant ? "rgba(59,130,246,.24)" : "rgba(249,115,22,.30)";
          ctx.beginPath(); ctx.arc(cx, cy, 58 + (giant ? 0 : Math.sin(it.wob * 5) * 4), 0, 7); ctx.fill();
          ctx.strokeStyle = giant ? "rgba(96,165,250,.9)" : "rgba(239,68,68,.92)"; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.arc(cx, cy, 46 + Math.sin(it.wob * 3) * 3, 0, 7); ctx.stroke();
          ctx.translate(cx, cy);
          ctx.rotate(Math.sin(it.wob * 2.2) * 0.08);
          ctx.scale(pulse, pulse);
          const sprite = giant ? giantKawaliSpriteRef.current : panaSpriteRef.current;
          if (sprite) {
            const dh = giant ? 86 : 80, dw = dh * (sprite.width / sprite.height);
            ctx.drawImage(sprite, -dw / 2, -dh / 2, dw, dh);
          } else {
            ctx.font = "48px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillText(giant ? "🍳" : "🏹", 0, 2); ctx.textBaseline = "alphabetic";
          }
          ctx.restore();
        } else if (it.kind === "chicken") {
          // 🍗 fried chicken: pink heart glow, bob, mga pusong kumikislap
          const cx = x + 20, cy = it.y + 18;
          const pulse = 1 + Math.sin(it.wob * 3.4) * 0.08;
          ctx.save();
          ctx.fillStyle = "rgba(244,63,94,.20)";
          ctx.beginPath(); ctx.arc(cx, cy, 54, 0, 7); ctx.fill();
          ctx.fillStyle = "rgba(253,164,175,.42)";
          ctx.beginPath(); ctx.arc(cx, cy, 37, 0, 7); ctx.fill();
          ctx.translate(cx, cy);
          ctx.rotate(Math.sin(it.wob * 2.2) * 0.1);
          ctx.scale(pulse, pulse);
          const sprite = chickenSpriteRef.current;
          if (sprite) {
            const dh = 64, dw = dh * (sprite.width / sprite.height);
            ctx.drawImage(sprite, -dw / 2, -dh / 2, dw, dh);
          } else {
            ctx.font = "46px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillText("🍗", 0, 2); ctx.textBaseline = "alphabetic";
          }
          ctx.restore();
          ctx.save();
          ctx.font = "900 16px Nunito, sans-serif"; ctx.textAlign = "center";
          const tw = Math.sin(s.frame * 0.22 + it.wob) * 4;
          ctx.fillText("❤️", cx - 38, cy - 20 + tw);
          ctx.fillText("💗", cx + 40, cy - 26 - tw);
          ctx.fillText("❤️", cx + 34, cy + 30 + tw);
          ctx.restore();
        } else if (it.kind === "pandesal") {
          // winged pandesal: golden glow, bob, sparkles, flap tilt
          const cx = x + 20, cy = it.y + 18;
          const pulse = 1 + Math.sin(it.wob * 3.2) * 0.07;
          ctx.save();
          ctx.fillStyle = "rgba(245,158,11,.22)";
          ctx.beginPath(); ctx.arc(cx, cy, 50, 0, 7); ctx.fill();
          ctx.fillStyle = "rgba(253,224,71,.4)";
          ctx.beginPath(); ctx.arc(cx, cy, 34, 0, 7); ctx.fill();
          ctx.translate(cx, cy);
          ctx.rotate(Math.sin(it.wob * 2.2) * 0.1);
          ctx.scale(pulse, pulse);
          const sprite = pandesalSpriteRef.current;
          if (sprite) {
            const dh = 58, dw = dh * (sprite.width / sprite.height);
            ctx.drawImage(sprite, -dw / 2, -dh / 2, dw, dh);
          } else {
            ctx.font = "44px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillText("🥖", 0, 2); ctx.textBaseline = "alphabetic";
          }
          ctx.shadowBlur = 0;
          ctx.fillStyle = "#fff7ed"; ctx.font = "900 15px Nunito, sans-serif"; ctx.textAlign = "center";
          const tw = Math.sin(s.frame * 0.3 + it.wob) * 3;
          ctx.fillText("✦", -34, -18 + tw);
          ctx.fillText("✦", 36, -24 - tw);
          ctx.fillText("✦", 30, 26 + tw);
          ctx.restore();
        } else if (it.kind === "vitamin") {
          // 💊 vitamin shield: berdeng glow + shield ring, nagbo-bob
          const cx = x + 20, cy = it.y + 18;
          const pulse = 1 + Math.sin(it.wob * 3.2) * 0.07;
          ctx.save();
          ctx.fillStyle = "rgba(34,197,94,.22)";
          ctx.beginPath(); ctx.arc(cx, cy, 52, 0, 7); ctx.fill();
          ctx.strokeStyle = "rgba(74,222,128,.8)"; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(cx, cy, 40 + Math.sin(it.wob * 3) * 3, 0, 7); ctx.stroke();
          ctx.translate(cx, cy);
          ctx.rotate(Math.sin(it.wob * 2.2) * 0.1);
          ctx.scale(pulse, pulse);
          const sprite = vitaminSpriteRef.current;
          if (sprite) {
            const dh = 62, dw = dh * (sprite.width / sprite.height);
            ctx.drawImage(sprite, -dw / 2, -dh / 2, dw, dh);
          } else {
            ctx.font = "46px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillText("💊", 0, 2); ctx.textBaseline = "alphabetic";
          }
          ctx.fillStyle = "#dcfce7"; ctx.font = "900 15px Nunito, sans-serif"; ctx.textAlign = "center";
          const tw = Math.sin(s.frame * 0.3 + it.wob) * 3;
          ctx.fillText("✦", -36, -20 + tw);
          ctx.fillText("✦", 38, -26 - tw);
          ctx.fillText("✦", 32, 28 + tw);
          ctx.restore();
        } else if (it.kind === "kawali") {
          const cx = x + 17, feet = it.y + 36;
          const step = Math.sin(it.wob * 2.2);
          ctx.save();
          ctx.fillStyle = "rgba(23,37,84,.25)";
          ctx.beginPath(); ctx.ellipse(cx, feet + 2, 20, 5, 0, 0, 7); ctx.fill();
          ctx.restore();
          ctx.save();
          ctx.translate(cx, feet - Math.abs(step) * 3.5);
          ctx.rotate(step * 0.1);
          ctx.scale(it.vx < 0 ? -1 : 1, 1);
          const sprite = kawaliSpriteRef.current;
          if (sprite) {
            const dh = 56, dw = dh * (sprite.width / sprite.height);
            ctx.drawImage(sprite, -dw / 2, -dh, dw, dh);
          } else {
            ctx.fillStyle = "#1f2937"; ctx.beginPath(); ctx.arc(0, -24, 19, 0, 7); ctx.fill();
            ctx.fillRect(14, -29, 20, 8);
            ctx.fillStyle = "#374151"; ctx.beginPath(); ctx.arc(0, -24, 13, 0, 7); ctx.fill();
            ctx.fillStyle = "#fff";
            ctx.beginPath(); ctx.arc(-5, -26, 2.6, 0, 7); ctx.fill();
            ctx.beginPath(); ctx.arc(5, -26, 2.6, 0, 7); ctx.fill();
            ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.arc(0, -20, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
            ctx.strokeStyle = "#1f2937"; ctx.lineWidth = 4.5; ctx.lineCap = "round";
            ctx.beginPath(); ctx.moveTo(-6, -8); ctx.lineTo(-9 + step * 5, -1); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(6, -8); ctx.lineTo(9 - step * 5, -1); ctx.stroke();
          }
          ctx.restore();
        } else {
          const y = it.y + Math.sin(s.frame * 0.15) * 2;
          ctx.save(); ctx.translate(x + 17, y + 17);
          ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.fill();
          ctx.font = "30px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText("🌶️", 0, 2);
          ctx.restore(); ctx.textBaseline = "alphabetic";
        }
      }
      // ---- boss (walang sign/letra): 🍽️ Lv5 · 🦠 Lv29 · 🐊 Lv35 ----
      for (const b of [s.boss, s.boss2]) {
        if (!b) continue;
        const bx = b.x - cam;
        if (bx > -320 && bx < W + 320) {
          const bcx = bx + bossW(b) / 2, bfeet = b.y + bossH(b);
          ctx.save();
          ctx.fillStyle = "rgba(23,37,84,.3)";
          ctx.beginPath(); ctx.ellipse(bcx, GROUND_Y + 5, b.grounded ? 74 : 52, 11, 0, 0, 7); ctx.fill();
          ctx.restore();
          ctx.save();
          ctx.translate(bcx, bfeet);
          if (b.defeated) ctx.scale(1.25, 0.32);
          else {
            const step = Math.sin(b.wob * 2.6);
            if (b.grounded && b.active) ctx.translate(0, -Math.abs(step) * 6);
            ctx.rotate(b.grounded ? step * 0.045 : Math.max(-0.14, Math.min(0.18, b.vy * 0.016)));
            if (b.slam > 0) ctx.scale(1.12, 0.86);
            if (b.hurtFlash > 0) ctx.scale(1.05, 0.96);
          }
          ctx.scale(b.kind === "croc" ? -b.face : b.face, 1); // pakaliwa nakaharap ang croc sprite
          if ((b.kind === "corona" || b.kind === "croc") && !b.defeated) {
            // masiglang tibok + pulang aura pag phase 2 (kalahating HP)
            const pulse = 1 + Math.sin(b.wob * 2.4) * 0.03;
            ctx.scale(pulse, pulse);
            if (b.hp <= b.maxHp / 2) {
              ctx.fillStyle = "rgba(239,68,68,.20)";
              ctx.beginPath(); ctx.arc(0, -118, 128 + Math.sin(b.wob * 3) * 7, 0, 7); ctx.fill();
              ctx.strokeStyle = "rgba(239,68,68,.55)"; ctx.lineWidth = 4;
              ctx.beginPath(); ctx.arc(0, -118, 118 + Math.sin(b.wob * 3) * 7, 0, 7); ctx.stroke();
            }
          }
          // 🦠 magenta-keyed giant corona sprite; fallback ang maliit
          // na coronavirus sprite na palalakihin
          const bs = b.kind === "corona"
            ? giantCoronaSpriteRef.current ?? coronaSpriteRef.current
            : b.kind === "croc" ? crocSpriteRef.current
            : b.foe === "pinggan" ? bossSpriteRef.current
            : null;
          if (!bs && b.foe !== "pinggan" && b.foe !== "corona" && b.foe !== "croc") {
            if (b.hurtFlash > 0) { ctx.shadowColor = "rgba(244,63,94,.95)"; ctx.shadowBlur = 22; }
            drawFoeShape(foeDef(b.foe), 238, b.wob);
            ctx.shadowBlur = 0;
          } else if (bs) {
            const dh = b.kind === "corona" ? 252 : b.kind === "croc" ? 266 : 196, dw = dh * (bs.width / bs.height);
            if (b.hurtFlash > 0) { ctx.shadowColor = "rgba(244,63,94,.95)"; ctx.shadowBlur = 22; }
            ctx.drawImage(bs, -dw / 2, -dh, dw, dh);
            ctx.shadowBlur = 0;
          } else {
            ctx.font = b.kind === "corona" || b.kind === "croc" ? "190px serif" : "150px serif"; ctx.textAlign = "center";
            ctx.fillText(b.kind === "croc" ? "🐊" : b.kind === "corona" ? "🦠" : "🍽️", 0, -30);
          }
          // mga bitak: dumadami habang nababawasan ang HP
          const cracks = Math.min(10, Math.floor(((b.maxHp - b.hp) / b.maxHp) * 10));
          if (cracks > 0) {
            ctx.strokeStyle = b.kind === "corona" ? "rgba(69,10,10,.85)" : b.kind === "croc" ? "rgba(20,83,45,.9)" : "rgba(51,65,85,.9)"; ctx.lineWidth = 3; ctx.lineCap = "round";
            const lines: [number, number, number, number, number, number][] = [
              [-8, -168, 4, -138, -6, -112], [4, -138, 30, -126, 44, -140],
              [-6, -112, 8, -84, -4, -58], [8, -84, 36, -72, 52, -84],
              [-38, -150, -22, -124, -34, -98], [-22, -124, -48, -110, -58, -122],
              [34, -104, 22, -78, 38, -52], [-30, -76, -14, -52, -26, -30],
              [0, -58, 14, -36, 4, -16], [48, -150, 36, -128, 50, -108],
            ];
            for (let i = 0; i < Math.min(cracks, lines.length); i++) {
              const L = lines[i];
              ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.lineTo(L[2], L[3]); ctx.lineTo(L[4], L[5]); ctx.stroke();
            }
          }
          ctx.restore();
          if (!b.defeated) {
            ctx.save();
            ctx.font = "900 12px Nunito, sans-serif"; ctx.textAlign = "center";
            const bl = `BOSS LEVEL ${s.level}: ${b.bossName}`;
            const blw = ctx.measureText(bl).width + 20;
            ctx.fillStyle = "rgba(127,29,29,.85)";
            rr(bcx - blw / 2, b.y - 34, blw, 20, 10); ctx.fill();
            ctx.fillStyle = "#fef08a"; ctx.fillText(bl, bcx, b.y - 20);
            if (s.level === CROC_BOSS_LEVEL) {
              // 👑 korona ng Higanteng Buwayang Hari
              ctx.translate(bcx, b.y - 44 + Math.sin(b.wob * 2) * 3);
              ctx.fillStyle = "#facc15"; ctx.strokeStyle = "#b45309"; ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.moveTo(-34, 8); ctx.lineTo(-34, -16); ctx.lineTo(-17, -2); ctx.lineTo(0, -24);
              ctx.lineTo(17, -2); ctx.lineTo(34, -16); ctx.lineTo(34, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
              ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.arc(0, 0, 6, 0, 7); ctx.fill();
              ctx.fillStyle = "#38bdf8";
              ctx.beginPath(); ctx.arc(-20, 1, 4.5, 0, 7); ctx.fill();
              ctx.beginPath(); ctx.arc(20, 1, 4.5, 0, 7); ctx.fill();
            }
            ctx.restore();
          }
          if (!b.defeated && b.hurtFlash > 0) {
            ctx.save();
            ctx.fillStyle = "#fde047"; ctx.font = "900 24px Nunito, sans-serif"; ctx.textAlign = "center";
            ctx.fillText("✦", bcx - 74, b.y + 26); ctx.fillText("✦", bcx + 76, b.y + 44); ctx.fillText("💢", bcx + 58, b.y - 8);
            ctx.restore();
          }
        }
      }
      // hinagis na pinggan / inubong virus ball ng boss (umiikot)
      for (const pl of s.plates) {
        const x = pl.x - cam;
        if (x < -70 || x > W + 70) continue;
        ctx.save();
        ctx.translate(x, pl.y); ctx.rotate(pl.spin);
        if (pl.virus) {
          ctx.fillStyle = "rgba(163,230,53,.30)";
          ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.fill();
        }
        const ps3 = pl.kind ? null : pl.virus ? coronaSpriteRef.current : pingganSpriteRef.current;
        if (pl.kind === "goo") {
          ctx.fillStyle = "rgba(163,230,53,.35)"; ctx.beginPath(); ctx.arc(0, 0, 24, 0, 7); ctx.fill();
          ctx.fillStyle = "#65a30d"; ctx.beginPath(); ctx.ellipse(0, 0, 15, 11, 0, 0, 7); ctx.fill();
          ctx.fillStyle = "#bef264"; ctx.beginPath(); ctx.arc(-4, -4, 5, 0, 7); ctx.fill();
          ctx.fillStyle = "#365314"; ctx.beginPath(); ctx.arc(5, 2, 3.4, 0, 7); ctx.fill();
        }
        else if (pl.kind) {
          // 💰 sako ng pera / 📄 papel na hinagis ni President Crocodile
          if (pl.kind === "money") { ctx.fillStyle = "rgba(250,204,21,.35)"; ctx.beginPath(); ctx.arc(0, 0, 28, 0, 7); ctx.fill(); }
          ctx.font = "40px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(pl.kind === "money" ? "💰" : "📄", 0, 2); ctx.textBaseline = "alphabetic";
        }
        else if (ps3) { const dh = pl.virus ? 52 : 46, dw = dh * (ps3.width / ps3.height); ctx.drawImage(ps3, -dw / 2, -dh / 2, dw, dh); }
        else if (pl.virus) {
          ctx.font = "42px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText("🦠", 0, 2); ctx.textBaseline = "alphabetic";
        } else {
          ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(0, 0, 22, 17, 0, 0, 7); ctx.fill();
          ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 3; ctx.stroke();
        }
        ctx.restore();
      }
      // 🔥 mga palasong may apoy ng gintong pana
      for (const a of s.arrows) {
        const x = a.x - cam;
        if (x < -90 || x > W + 90) continue;
        ctx.save();
        ctx.translate(x, a.y);
        ctx.rotate(Math.atan2(a.vy, a.vx));
        const flick = 1 + Math.sin(s.frame * 0.7 + a.x * 0.08) * 0.22;
        // malaking apoy na buntot sa likod ng arrow
        ctx.fillStyle = "rgba(239,68,68,.75)";
        ctx.beginPath();
        ctx.moveTo(16, 0);
        ctx.quadraticCurveTo(-8, -13 * flick, -46 * flick, 0);
        ctx.quadraticCurveTo(-8, 13 * flick, 16, 0);
        ctx.fill();
        ctx.fillStyle = "rgba(249,115,22,.9)";
        ctx.beginPath();
        ctx.moveTo(20, 0);
        ctx.quadraticCurveTo(-2, -9 * flick, -34 * flick, 0);
        ctx.quadraticCurveTo(-2, 9 * flick, 20, 0);
        ctx.fill();
        ctx.fillStyle = "rgba(253,224,71,.95)";
        ctx.beginPath();
        ctx.moveTo(24, 0);
        ctx.quadraticCurveTo(6, -5.5 * flick, -20 * flick, 0);
        ctx.quadraticCurveTo(6, 5.5 * flick, 24, 0);
        ctx.fill();
        // gintong arrow shaft + nagbabagang dulo
        ctx.strokeStyle = "#d97706"; ctx.lineWidth = 4.5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(20, 0); ctx.stroke();
        ctx.fillStyle = "#fff7ed";
        ctx.beginPath(); ctx.moveTo(18, -7); ctx.lineTo(36, 0); ctx.lineTo(18, 7); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#f97316";
        ctx.beginPath(); ctx.moveTo(24, -4.5); ctx.lineTo(36, 0); ctx.lineTo(24, 4.5); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      for (const e of s.data.enemies) if (e.alive || e.squish > 0) drawEnemy(e, cam);
      /* ---- 🎯 SUPER BOGA drawing: sprite (magenta keyed), maliit na
         name pill lang, muzzle flash, at pulang tuldok ng scope ---- */
      if (s.boga) {
        const bg = s.boga;
        const bx2 = bg.x - cam, bcx3 = bx2 + 19, bfeet2 = bg.y + PH + 3;
        if (bx2 > -140 && bx2 < W + 140) {
          ctx.save();
          ctx.fillStyle = "rgba(23,37,84,.28)";
          ctx.beginPath(); ctx.ellipse(bcx3, bfeet2 + 3, bg.grounded ? 28 : 19, 6.5, 0, 0, 7); ctx.fill();
          ctx.restore();
          const running = bg.grounded && Math.abs(bg.vx) > 0.4;
          const bob2 = running ? Math.abs(Math.sin(bg.runAnim * Math.PI / 2)) * 4 : bg.grounded ? Math.sin(s.frame * 0.08 + 2) * 1.4 : 0;
          ctx.save();
          ctx.translate(bcx3 - bg.face * Math.max(0, bg.muzzle) * 0.7, bfeet2 - bob2);
          ctx.rotate(bg.stun > 0 ? Math.sin(s.frame * 0.35) * 0.09 : running ? bg.face * 0.05 : 0);
          ctx.scale(bg.face, 1);
          const bspr = bogaSpriteRef.current;
          if (bspr) {
            const dh = 98, dw = dh * (bspr.width / bspr.height);
            ctx.drawImage(bspr, -dw / 2, -dh, dw, dh);
          } else {
            ctx.font = "52px serif"; ctx.textAlign = "center";
            ctx.fillText("🎯", 0, -34);
          }
          ctx.restore();
          // muzzle flash sa dulo ng sniper
          if (bg.muzzle > 0) {
            const mx2 = bcx3 + bg.face * 44, my2 = bg.y + PH - 84 - bob2;
            ctx.save();
            ctx.translate(mx2, my2); ctx.scale(bg.face, 1);
            ctx.fillStyle = "rgba(253,224,71,.95)";
            ctx.beginPath();
            ctx.moveTo(0, 0); ctx.lineTo(26, -5); ctx.lineTo(16, 0); ctx.lineTo(26, 5); ctx.closePath(); ctx.fill();
            ctx.fillStyle = "#fff7ed"; ctx.beginPath(); ctx.arc(4, 0, 6, 0, 7); ctx.fill();
            ctx.fillStyle = "rgba(249,115,22,.8)"; ctx.beginPath(); ctx.arc(12, 0, 4, 0, 7); ctx.fill();
            ctx.restore();
          }
          // maliit na name pill — hindi malaking letra
          ctx.save();
          ctx.font = "900 10px Nunito, sans-serif"; ctx.textAlign = "center";
          const label = bg.stun > 0 ? "💫 BOGA" : "🎯 BOGA";
          const lw = ctx.measureText(label).width + 14;
          ctx.fillStyle = "rgba(23,37,84,.72)";
          rr(bcx3 - lw / 2, bfeet2 - bob2 - 118, lw, 16, 8); ctx.fill();
          ctx.fillStyle = "#fff";
          ctx.fillText(label, bcx3, bfeet2 - bob2 - 106.5);
          ctx.restore();
          // pulang tuldok ng scope sa tinututukan
          if (bg.hasAim && bg.stun <= 0) {
            const ax2 = bg.aimX - cam;
            if (ax2 > -30 && ax2 < W + 30) {
              ctx.save();
              ctx.strokeStyle = "rgba(239,68,68,.85)"; ctx.lineWidth = 2;
              ctx.beginPath(); ctx.arc(ax2, bg.aimY, 9 + Math.sin(s.frame * 0.3) * 1.6, 0, 7); ctx.stroke();
              ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.arc(ax2, bg.aimY, 2.6, 0, 7); ctx.fill();
              ctx.restore();
            }
          }
        }
      }
      // tracer line ng sniper shot
      for (const t of s.tracers) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, t.life / 9));
        ctx.lineCap = "round";
        ctx.strokeStyle = "rgba(253,224,71,.55)"; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(t.x1 - cam, t.y1); ctx.lineTo(t.x2 - cam, t.y2); ctx.stroke();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(t.x1 - cam, t.y1); ctx.lineTo(t.x2 - cam, t.y2); ctx.stroke();
        ctx.restore();
      }
      /* ---- ⚔️ SUPER JUAN drawing: sprite (magenta keyed), maliit na
         name pill + icon ng anyo ng espada, walang malaking letra ---- */
      if (s.juan) {
        const jn = s.juan;
        const jx = jn.x - cam, jcx2 = jx + 19, jfeet2 = jn.y + PH + 3;
        // 🛡️ malaking asul na shield bubble: sakop si Than + Juan
        if (jn.shieldT > 0) {
          const midX = (s.px + PW / 2 + jn.x + 19) / 2 - cam;
          const midY = (s.py + jn.y) / 2 + 8;
          const rad = Math.min(150, Math.abs(s.px + PW / 2 - (jn.x + 19)) / 2 + 78) * (1 + Math.sin(s.frame * 0.14) * 0.03);
          ctx.save();
          ctx.fillStyle = "rgba(59,130,246,.16)";
          ctx.strokeStyle = "rgba(37,99,235,.9)"; ctx.lineWidth = 4.5;
          ctx.beginPath(); ctx.ellipse(midX, midY, rad, rad * 0.82, 0, 0, 7); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = "rgba(191,219,254,.85)"; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.ellipse(midX, midY, rad * 0.9, rad * 0.73, 0, Math.PI * 1.02, Math.PI * 1.6); ctx.stroke();
          ctx.fillStyle = "#dbeafe"; ctx.font = "900 17px Nunito, sans-serif"; ctx.textAlign = "center";
          ctx.fillText("✦", midX - rad * 0.8, midY - rad * 0.55 + Math.sin(s.frame * 0.2) * 3);
          ctx.fillText("✦", midX + rad * 0.82, midY - rad * 0.3 - Math.sin(s.frame * 0.2) * 3);
          ctx.restore();
        }
        if (jx > -160 && jx < W + 160) {
          ctx.save();
          ctx.fillStyle = "rgba(23,37,84,.28)";
          ctx.beginPath(); ctx.ellipse(jcx2, jfeet2 + 3, jn.grounded ? 28 : 19, 6.5, 0, 0, 7); ctx.fill();
          ctx.restore();
          const jRunning = jn.grounded && Math.abs(jn.vx) > 0.4;
          const jBob = jRunning ? Math.abs(Math.sin(jn.runAnim * Math.PI / 2)) * 4 : jn.grounded ? Math.sin(s.frame * 0.08 + 4) * 1.4 : 0;
          // transform flash: asul na bilog pag nagbabago ang espada
          if (jn.flash > 0) {
            ctx.save();
            ctx.globalAlpha = Math.min(1, jn.flash / 16);
            ctx.fillStyle = "rgba(56,189,248,.35)";
            ctx.beginPath(); ctx.arc(jcx2, jfeet2 - jBob - 48, 58 - jn.flash, 0, 7); ctx.fill();
            ctx.strokeStyle = "rgba(125,211,252,.95)"; ctx.lineWidth = 3.5;
            ctx.beginPath(); ctx.arc(jcx2, jfeet2 - jBob - 48, 58 - jn.flash, 0, 7); ctx.stroke();
            ctx.restore();
          }
          ctx.save();
          ctx.translate(jcx2, jfeet2 - jBob);
          ctx.rotate(jn.stun > 0 ? Math.sin(s.frame * 0.35) * 0.09 : jRunning ? jn.face * 0.05 : 0);
          ctx.scale(jn.face, 1);
          const jspr = juanSpriteRef.current;
          if (jspr) {
            const dh = 98, dw = dh * (jspr.width / jspr.height);
            if (jn.flash > 0) { ctx.shadowColor = "rgba(56,189,248,.95)"; ctx.shadowBlur = 18; }
            ctx.drawImage(jspr, -dw / 2, -dh, dw, dh);
            ctx.shadowBlur = 0;
          } else {
            ctx.font = "52px serif"; ctx.textAlign = "center";
            ctx.fillText("⚔️", 0, -34);
          }
          // anyo ng espada sa kamay (harap)
          const handX = 34, handY = -52;
          if (jn.mode === "whip") {
            ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 4; ctx.lineCap = "round";
            ctx.beginPath(); ctx.arc(handX + 16, handY + 4, 17, -0.6, Math.PI * 1.5); ctx.stroke();
            ctx.strokeStyle = "rgba(125,211,252,.8)"; ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.arc(handX + 16, handY + 4, 11, -0.6, Math.PI * 1.5); ctx.stroke();
          } else if (jn.mode === "bow") {
            ctx.strokeStyle = "#0284c7"; ctx.lineWidth = 4.5; ctx.lineCap = "round";
            ctx.beginPath(); ctx.arc(handX + 6, handY, 30, -Math.PI * 0.42, Math.PI * 0.42); ctx.stroke();
            ctx.strokeStyle = "rgba(224,242,254,.95)"; ctx.lineWidth = 1.8;
            const bx3 = handX + 6 + Math.cos(Math.PI * 0.42) * 30, by3 = Math.sin(Math.PI * 0.42) * 30;
            ctx.beginPath(); ctx.moveTo(bx3, handY - by3); ctx.lineTo(handX - 4, handY); ctx.lineTo(bx3, handY + by3); ctx.stroke();
            ctx.strokeStyle = "#7dd3fc"; ctx.lineWidth = 3.4;
            ctx.beginPath(); ctx.moveTo(handX - 4, handY); ctx.lineTo(handX + 34, handY); ctx.stroke();
            ctx.fillStyle = "#e0f2fe";
            ctx.beginPath(); ctx.moveTo(handX + 32, handY - 5); ctx.lineTo(handX + 44, handY); ctx.lineTo(handX + 32, handY + 5); ctx.closePath(); ctx.fill();
          } else if (jn.mode === "shield") {
            ctx.fillStyle = "rgba(59,130,246,.35)";
            ctx.strokeStyle = "rgba(37,99,235,.95)"; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.ellipse(handX + 20, handY, 22, 34, 0, 0, 7); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#bfdbfe"; ctx.font = "900 16px Nunito, sans-serif"; ctx.textAlign = "center";
            ctx.fillText("✦", handX + 20, handY + 6);
          } else if (jn.slashT > 0) {
            // ⚔️ slash arc
            ctx.strokeStyle = "rgba(56,189,248,.95)"; ctx.lineWidth = 7; ctx.lineCap = "round";
            const sweep = (13 - jn.slashT) / 13;
            ctx.beginPath(); ctx.arc(6, -46, 58, -1.5 + sweep * 1.7, -0.7 + sweep * 1.7); ctx.stroke();
            ctx.strokeStyle = "rgba(224,242,254,.95)"; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(6, -46, 50, -1.5 + sweep * 1.7, -0.7 + sweep * 1.7); ctx.stroke();
          }
          ctx.restore();
          // 〰️ latigo: mahabang asul na kurba papunta sa tinamaan
          if (jn.whipT > 0) {
            const wx2 = jn.whipX - cam, wy2 = jn.whipY;
            const hx = jcx2 + jn.face * 40, hy = jfeet2 - jBob - 52;
            const sag = Math.sin(s.frame * 0.9) * 16;
            ctx.save();
            ctx.globalAlpha = Math.min(1, jn.whipT / 8);
            ctx.lineCap = "round";
            ctx.strokeStyle = "rgba(2,132,199,.9)"; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.moveTo(hx, hy);
            ctx.quadraticCurveTo((hx + wx2) / 2, Math.min(hy, wy2) - 46 + sag, wx2, wy2); ctx.stroke();
            ctx.strokeStyle = "#7dd3fc"; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(hx, hy);
            ctx.quadraticCurveTo((hx + wx2) / 2, Math.min(hy, wy2) - 46 + sag, wx2, wy2); ctx.stroke();
            ctx.fillStyle = "#e0f2fe"; ctx.font = "900 20px Nunito, sans-serif"; ctx.textAlign = "center";
            ctx.fillText("✦", wx2, wy2 - 8);
            ctx.restore();
          }
          // maliit na name pill + icon ng anyo
          ctx.save();
          ctx.font = "900 10px Nunito, sans-serif"; ctx.textAlign = "center";
          const jLabel = jn.stun > 0 ? "💫 JUAN" : `⚔️ JUAN ${JUAN_ICON[jn.mode]}`;
          const jlw = ctx.measureText(jLabel).width + 14;
          ctx.fillStyle = "rgba(127,29,29,.78)";
          rr(jcx2 - jlw / 2, jfeet2 - jBob - 118, jlw, 16, 8); ctx.fill();
          ctx.fillStyle = "#fff";
          ctx.fillText(jLabel, jcx2, jfeet2 - jBob - 106.5);
          ctx.restore();
        }
      }
      // asul na slash wave / palaso ni Juan
      for (const sh of s.juanShots) {
        const x = sh.x - cam;
        if (x < -90 || x > W + 90) continue;
        ctx.save();
        ctx.translate(x, sh.y);
        ctx.rotate(Math.atan2(sh.vy, sh.vx));
        if (sh.kind === "wave") {
          const dir4 = sh.vx >= 0 ? 1 : -1;
          ctx.scale(dir4, 1);
          ctx.strokeStyle = "rgba(2,132,199,.85)"; ctx.lineWidth = 11; ctx.lineCap = "round";
          ctx.beginPath(); ctx.arc(-16, 0, 34, -1.05, 1.05); ctx.stroke();
          ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.arc(-16, 0, 34, -1.05, 1.05); ctx.stroke();
          ctx.strokeStyle = "#e0f2fe"; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(-16, 0, 30, -0.95, 0.95); ctx.stroke();
        } else if (sh.kind === "fist") {
          // 👊 gintong suntok wave ni Gangster
          const dir5 = sh.vx >= 0 ? 1 : -1;
          ctx.scale(dir5, 1);
          ctx.fillStyle = "rgba(250,204,21,.4)";
          ctx.beginPath(); ctx.arc(0, 0, 34 + Math.sin(s.frame * 0.5) * 4, 0, 7); ctx.fill();
          ctx.strokeStyle = "rgba(217,119,6,.9)"; ctx.lineWidth = 8; ctx.lineCap = "round";
          ctx.beginPath(); ctx.arc(-18, 0, 34, -1.05, 1.05); ctx.stroke();
          ctx.font = "42px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText("👊", 2, 2); ctx.textBaseline = "alphabetic";
        } else if (sh.kind === "coin") {
          // 💰🪙 money/coin blast ni Mafia, umiikot na barya
          ctx.fillStyle = "rgba(250,204,21,.4)";
          ctx.beginPath(); ctx.arc(0, 0, 24, 0, 7); ctx.fill();
          ctx.font = "34px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText("🪙", 0, 2); ctx.textBaseline = "alphabetic";
        } else {
          ctx.strokeStyle = "#0284c7"; ctx.lineWidth = 4; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(16, 0); ctx.stroke();
          ctx.fillStyle = "#e0f2fe";
          ctx.beginPath(); ctx.moveTo(14, -6); ctx.lineTo(30, 0); ctx.lineTo(14, 6); ctx.closePath(); ctx.fill();
          ctx.fillStyle = "#38bdf8";
          ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-32, -7); ctx.lineTo(-28, 0); ctx.lineTo(-32, 7); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }
      drawHero(s.px - cam, s.py);
      // 〰️ latigo ni Juan pag siya ang skin
      if (s.playerWhipT > 0) {
        const hx = s.px + PW / 2 - cam + s.face * 40, hy = s.py + 14;
        const wx2 = s.playerWhipX - cam, wy2 = s.playerWhipY;
        ctx.save();
        ctx.globalAlpha = Math.min(1, s.playerWhipT / 8);
        ctx.lineCap = "round";
        ctx.strokeStyle = "rgba(2,132,199,.9)"; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(hx, hy);
        ctx.quadraticCurveTo((hx + wx2) / 2, Math.min(hy, wy2) - 46, wx2, wy2); ctx.stroke();
        ctx.strokeStyle = "#7dd3fc"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(hx, hy);
        ctx.quadraticCurveTo((hx + wx2) / 2, Math.min(hy, wy2) - 46, wx2, wy2); ctx.stroke();
        ctx.restore();
      }
      for (const p of s.particles) {
        ctx.globalAlpha = Math.min(1, p.life / 18);
        ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x - cam, p.y, p.r, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.font = "900 13px Nunito, sans-serif"; ctx.textAlign = "center";
      for (const p of s.popups) {
        ctx.globalAlpha = Math.min(1, p.life / 16);
        ctx.lineWidth = 3; ctx.strokeStyle = "rgba(23,37,84,.8)";
        ctx.strokeText(p.text, p.x - cam, p.y);
        ctx.fillStyle = p.color; ctx.fillText(p.text, p.x - cam, p.y);
      }
      ctx.globalAlpha = 1;
      // 🗣️ speech bubble ng nasaktan: maliit, sa ibabaw ng ulo,
      // sumusunod sa character, mabilis mawala, hindi humaharang
      if (screenRef.current === "playing") {
        for (const b of s.bubbles) {
          const bossWho = b.target === "boss"
            ? [s.boss, s.boss2].find((o) => o && !o.defeated) ?? s.boss
            : null;
          const who = b.target === "player" ? { x: s.px, y: s.py }
            : b.target === "boga" ? s.boga
            : b.target === "juan" ? s.juan
            : bossWho;
          if (!who) continue;
          // angkla ng bubble: gitna ng ulo (boss = gitna ng higante)
          const anchorX = bossWho ? bossWho.x + bossW(bossWho) / 2 : who.x + 19;
          const anchorY = bossWho ? bossWho.y - 14 : who.y - 84;
          ctx.save();
          ctx.font = "900 12px Nunito, sans-serif"; ctx.textAlign = "center";
          const bw2 = ctx.measureText(b.text).width + 18, bh2 = 23;
          const cxB = Math.max(bw2 / 2 + 4, Math.min(W - bw2 / 2 - 4, anchorX - cam));
          const cyB = Math.max(bh2 / 2 + 30, anchorY);
          ctx.globalAlpha = Math.min(1, b.life / 18);
          ctx.fillStyle = "rgba(255,255,255,.95)";
          ctx.strokeStyle = b.color; ctx.lineWidth = 2.5;
          rr(cxB - bw2 / 2, cyB - bh2 / 2, bw2, bh2, 11); ctx.fill(); ctx.stroke();
          // munting buntot pababa sa ulo
          ctx.beginPath();
          ctx.moveTo(cxB - 6, cyB + bh2 / 2 - 2); ctx.lineTo(cxB + 6, cyB + bh2 / 2 - 2);
          ctx.lineTo(Math.max(cxB - bw2 / 2 + 10, Math.min(cxB + bw2 / 2 - 10, anchorX - cam)), cyB + bh2 / 2 + 9);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = b.color;
          ctx.fillText(b.text, cxB, cyB + 4.5);
          ctx.restore();
        }
        ctx.globalAlpha = 1;
      }
      // banayad na liwanag/vignette: mas buhay ang kulay, malinaw ang gitna
      if (!vignetteGrad) {
        vignetteGrad = ctx.createRadialGradient(W / 2, H * 0.42, H * 0.42, W / 2, H * 0.55, W * 0.72);
        vignetteGrad.addColorStop(0, "rgba(255,255,220,0.06)");
        vignetteGrad.addColorStop(0.65, "rgba(0,0,0,0)");
        vignetteGrad.addColorStop(1, "rgba(15,23,64,0.20)");
      }
      ctx.fillStyle = vignetteGrad; ctx.fillRect(0, 0, W, H);
      // progress bar
      const prog = Math.max(0, Math.min(1, s.px / s.data.flagX));
      ctx.fillStyle = "rgba(23,37,84,.35)"; rr(W / 2 - 150, H - 22, 300, 12, 6); ctx.fill();
      ctx.fillStyle = "#facc15"; if (prog > 0.02) { rr(W / 2 - 148, H - 20, 296 * prog, 8, 4); ctx.fill(); }
      ctx.font = "15px serif"; ctx.fillText("🏃", W / 2 - 148 + 296 * prog, H - 24);
      ctx.fillText("🏁", W / 2 + 158, H - 12);
    };

    /* ---------- GAME CONTROLLER (Gamepad API), poll bawat frame ----------
       Left stick / D-pad = galaw (analog bilis) · A/Cross (0) = TALON
       B/Circle (1) o X/Square (2) = TAKBO · Start (9) = simula/pause
       Select (8) = back. Deadzone 0.2. */
    const pollPad = () => {
      try {
        const pads = navigator.getGamepads ? navigator.getGamepads() : [];
        let pad: Gamepad | null = null;
        for (const p of pads) if (p?.connected) { pad = p; break; }
        const connected = !!pad;
        if (connected !== padConnRef.current) {
          // state only; the toast comes from the connect event alone,
          // so it can never fire twice for one controller
          padConnRef.current = connected;
          setPadConnected(connected);
        }
        if (!pad) {
          keys.current.pad = 0; keys.current.padJump = false;
          keys.current.padRun = false; keys.current.padShoot = false; keys.current.padLeft = false; keys.current.padRight = false;
          padPrevRef.current.length = 0;
          return;
        }
        const ax = pad.axes[0] ?? 0;
        keys.current.pad = Math.abs(ax) < 0.2 ? 0 : Math.sign(ax) * Math.min(1, (Math.abs(ax) - 0.2) / 0.8);
        const btn = (i: number) => !!pad.buttons[i]?.pressed;
        keys.current.padLeft = btn(14);
        keys.current.padRight = btn(15);
        keys.current.padRun = btn(4) || btn(5); // L/R shoulder = takbo
        keys.current.padShoot = btn(1) || btn(2); // B/Circle o X/Square = PANA
        keys.current.padJump = btn(0) || btn(12);
        const prev = padPrevRef.current;
        const pressed = (i: number) => btn(i) && !prev[i];
        const scr = screenRef.current;
        if ((pressed(0) || pressed(12)) && scr === "playing") g.current.jumpBuf = 9;
        if (pressed(3) && scr === "playing") whistleRef.current?.("boga"); // Y/Triangle = 🎺 pi-pi!
        if (pressed(6) && scr === "playing") whistleRef.current?.("juan"); // LT = 🎺 piiiiw~
        if ((pressed(1) || pressed(2)) && scr === "playing") g.current.shootBuf = 9;
        if (pressed(9) || (pressed(0) && scr !== "playing")) {
          if (scr === "complete") nextLevel();
          else if (scr === "playing") { resetInputs(); setScr("paused"); }
          else if (scr === "paused") setScr("playing");
          else if (scr === "win") startGame(1); // tapos na: balik Lv1
          else startGame();
        }
        if (pressed(8)) {
          if (scr === "playing") { resetInputs(); setScr("paused"); }
          else if (scr === "paused") setScr("menu");
        }
        // reuse the same array: no per-frame allocation while polling
        const prevArr = padPrevRef.current;
        prevArr.length = pad.buttons.length;
        for (let i = 0; i < pad.buttons.length; i++) prevArr[i] = pad.buttons[i].pressed;
      } catch { /* walang controller / Gamepad API — touch pa rin */ }
    };

    let frameNo = 0;
    const loop = (now: number) => {
      // delta-time, capped: a hiccup slows the game briefly instead of
      // teleporting Than through a platform or into a hukay
      const dt = Math.min(1.7, Math.max(0.35, (now - last) / 16.667));
      last = now;
      frameNo += 1;
      pollPad();
      if (screenRef.current === "playing") {
        const steps = Math.max(1, Math.ceil(dt / 0.85));
        for (let i = 0; i < steps; i++) {
          if (screenRef.current !== "playing") break;
          update(dt / steps);
        }
        hudTick += 1;
        if (hudTick % 6 === 0) syncHud();
        draw();
      } else {
        g.current.frame += dt * 0.6;
        // menu/pause/end screens: redraw at half rate — the overlay
        // covers most of the scene anyway, no need to burn battery
        if (frameNo % 2 === 0) draw();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- virtual joystick (multi-touch: left thumb here,
        right thumb on TALON at the same time) ---------- */
  const joyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const base = joyBaseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    let dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    let dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > 1) { dx /= len; dy /= len; }
    keys.current.joy = dx;
    keys.current.joyActive = true;
    // move the knob by direct style — zero React re-renders per move
    const travel = rect.width * 0.28;
    if (knobElRef.current) {
      knobElRef.current.style.transition = "none";
      knobElRef.current.style.transform = `translate(calc(-50% + ${dx * travel}px), calc(-50% + ${dy * travel}px)) scale(1.06)`;
    }
    if (joyArrowLRef.current) {
      const on = dx < -0.12;
      joyArrowLRef.current.style.color = on ? "#fde047" : "";
      joyArrowLRef.current.style.transform = `translateY(-50%) scale(${on ? 1.25 : 1})`;
    }
    if (joyArrowRRef.current) {
      const on = dx > 0.12;
      joyArrowRRef.current.style.color = on ? "#fde047" : "";
      joyArrowRRef.current.style.transform = `translateY(-50%) scale(${on ? 1.25 : 1})`;
    }
    const zone = Math.abs(dx) <= 0.12 ? "idle" : Math.abs(dx) > 0.78 ? "run" : "walk";
    if (zone !== joyZoneRef.current && joyLabelRef.current) {
      joyZoneRef.current = zone;
      joyLabelRef.current.textContent = zone === "run" ? "💨" : zone === "walk" ? "🚶" : "🕹️";
      joyLabelRef.current.style.background = zone === "run" ? "#f59e0b" : "";
    }
  };
  const joyEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerRef.current !== null && e.pointerId !== joyPointerRef.current) return;
    joyPointerRef.current = null;
    keys.current.joy = 0;
    keys.current.joyActive = false;
    if (knobElRef.current) {
      knobElRef.current.style.transition = "transform .15s";
      knobElRef.current.style.transform = "translate(-50%, -50%)"; // spring back
    }
    joyZoneRef.current = "";
    if (joyLabelRef.current) { joyLabelRef.current.textContent = "🕹️"; joyLabelRef.current.style.background = ""; }
    if (joyArrowLRef.current) { joyArrowLRef.current.style.color = ""; joyArrowLRef.current.style.transform = "translateY(-50%)"; }
    if (joyArrowRRef.current) { joyArrowRRef.current.style.color = ""; joyArrowRRef.current.style.transform = "translateY(-50%)"; }
    setKnobActive(false);
  };
  const joyHandlers = {
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      joyPointerRef.current = e.pointerId;
      // capture so sliding off the base never leaves it stuck
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      setKnobActive(true);
      joyMove(e);
    },
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
      if (joyPointerRef.current !== e.pointerId) return;
      e.preventDefault();
      joyMove(e);
    },
    onPointerUp: joyEnd,
    onPointerCancel: joyEnd,
    onLostPointerCapture: joyEnd,
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  };

  const press = (key: "left" | "right" | "run" | "jump" | "shoot") => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      // capture on the BUTTON itself (not the inner span) so pointerup
      // always lands here even if the thumb slides off — no stuck TALON
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      if (key === "jump" && !keys.current.jump) g.current.jumpBuf = 9;
      if (key === "shoot" && !keys.current.shoot) g.current.shootBuf = 9;
      keys.current[key] = true;
    },
    onPointerUp: (e: React.PointerEvent) => { e.preventDefault(); keys.current[key] = false; },
    onPointerCancel: () => { keys.current[key] = false; },
    onLostPointerCapture: () => { keys.current[key] = false; },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });

  /* SOUND ON/OFF: naaalala ang pinili habang bukas ang laro —
     hindi nawawala sa restart, pause, o pagpalit ng level */
  const toggleMute = () => {
    mutedRef.current = !mutedRef.current;
    setMuted(mutedRef.current);
    if (mutedRef.current) {
      stopMusic();
      // 🔇 pati TTS na boses at nakapilang linya: kanselahin agad
      clearVoiceTimers();
      setDomBubble(null);
      ttsIdRef.current += 1;
      if (ttsStopTimerRef.current) window.clearTimeout(ttsStopTimerRef.current);
      try { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); } catch { /* ignore */ }
      showToast("🔇");
    } else {
      ensureAudio();
      primeHurtVoice();
      syncMusic(); // kung naglalaro, balik agad ang background music
      sfx("coin");
      showToast("🗣️🔊🎵");
      speak(skinRef.current, "Boses on!", { priority: "high", cdKey: "voice-on", cdMs: 900 });
    }
  };

  /* Fullscreen + subukang i-lock sa landscape (pahalang) kung
     payagan ng browser, para punong-puno ang screen ng laro. */
  const toggleFullscreen = async () => {
    // huwag mag-iwan ng nakabitin na boses pag nagpalit ng screen size
    clearVoiceTimers();
    ttsIdRef.current += 1;
    try { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); } catch { /* ignore */ }
    if (screenRef.current === "playing") { resetInputs(); setScr("paused"); }
    try {
      if (document.fullscreenElement) {
        try { screen.orientation?.unlock?.(); } catch { /* ignore */ }
        await document.exitFullscreen();
      } else if (stageRef.current?.requestFullscreen) {
        await stageRef.current.requestFullscreen();
        tryLandscapeLock();
      } else setWide((w) => !w);
    } catch { setWide((w) => !w); }
  };

  const bogaLocked = skin !== "boga" && !owned.boga && !hasBogaLevel(hud.level) && unlocked < 25;
  const juanLocked = skin !== "juan" && !owned.juan && !hasJuanLevel(hud.level) && unlocked < 50;
  const skinImg = skin === "boga" ? bogaImg : skin === "juan" ? juanImg
    : skin === "gangster" ? gangsterImg : skin === "tuso" ? tusoImg : skin === "mafia" ? mafiaImg : heroImg;
  const hudSkinImg = hud.skin === "boga" ? bogaImg : hud.skin === "juan" ? juanImg
    : hud.skin === "gangster" ? gangsterImg : hud.skin === "tuso" ? tusoImg : hud.skin === "mafia" ? mafiaImg : null;
  /* 📱 APK CLEAN START sa home/menu: bagong player (walang saved
     progress/score/skins) = LEVEL 0 · SCORE 0 · COINS 0.
     Ang Level 1 ang unang playable level kahit LEVEL 0 ang display;
     tataas lang ang tatlo pag naglaro/nanalo at na-save na. */
  const homeLevel = unlocked <= 1 ? 0 : unlocked;
  const homeScore = Math.max(best ?? 0, hud.score);
  const homeStats = `LEVEL ${homeLevel} · SCORE ${homeScore.toLocaleString()} · COINS ${wallet.toLocaleString()}`;

  return (
    <div
      data-safe-area-inset-root
      className="fixed inset-0 h-[100dvh] w-[100dvw] overflow-clip bg-sky-400"
      style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)" }}
    >
      {/* TRUE FULL SCREEN: buong viewport, walang margin/border/bar */}
      <div ref={stageRef} className="fullscreen-shell relative h-full w-full overflow-clip bg-gradient-to-b from-blue-600 via-sky-400 to-emerald-400">
        {/* HUD: transparent overlay sa ibabaw ng canvas */}
        <header className="hud-bar absolute inset-x-0 top-0 z-[60] flex items-center gap-1.5 sm:gap-2">
          {screen !== "menu" && (<>
          <span className="rounded-full bg-white/90 px-2 py-0.5 text-xs font-black shadow">🏆 {hud.score.toLocaleString()}</span>
          <span className="flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-300 to-yellow-400 px-2 py-0.5 text-xs font-black text-amber-950 shadow ring-2 ring-white/70" title="Naipong coins pangbili ng skin sa Tindahan">
            <Coins className="h-3.5 w-3.5" /> 🪙 {hud.wallet.toLocaleString()}
          </span>
          <span className="flex items-center gap-0.5 rounded-full bg-white/90 py-0.5 pl-1 pr-2.5 text-sm font-black text-rose-600" aria-label={`Buhay: ${hud.lives}`} title="Fried chicken = +1 buhay">
            <img src={chickenUrl} alt="Fried chicken" draggable={false} className="h-6 w-6 select-none object-contain" />
            {Array.from({ length: Math.min(5, Math.max(3, hud.lives)) }).map((_, i) => (
              <Heart key={i} className={`h-4 w-4 ${i < hud.lives ? "fill-rose-500 text-rose-500" : "text-slate-300"}`} />
            ))}
            {hud.lives > 5 && <span>×{hud.lives}</span>}
          </span>
          <span className="flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-xs font-black">
            <Flag className="h-3.5 w-3.5 text-rose-500" /> Lv{hud.level}
          </span>
          <span className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-black ${hud.time <= 30 && screen === "playing" ? "animate-pulse bg-rose-500 text-white" : "bg-white/90"}`}>
            <Timer className="h-3.5 w-3.5" /> {hud.time}
          </span>
          {hud.power && (
            <span className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-rose-500 to-orange-500 py-0.5 pl-1 pr-2.5 text-xs font-black text-white shadow-md ring-2 ring-white/70 sm:text-sm">
              {hud.kawali && <img src={kawaliUrl} alt="Kawali" draggable={false} className="h-6 w-6 select-none object-contain" />}
              {hud.power}
            </span>
          )}
          {hud.pandesal > 0 && (
            <span className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 py-0.5 pl-1 pr-2.5 text-xs font-black text-amber-950 shadow-md ring-2 ring-white/80 sm:text-sm">
              <img src={pandesalUrl} alt="Pandesal" draggable={false} className="animate-bob h-7 w-7 select-none object-contain" />
              <span className="leading-none">
                {Math.ceil(hud.pandesal)}s
                <span className="mt-1 block h-1.5 w-10 overflow-hidden rounded-full bg-amber-900/30">
                  <span className="block h-full rounded-full bg-white transition-[width] duration-150" style={{ width: `${Math.min(100, (hud.pandesal / 15) * 100)}%` }} />
                </span>
              </span>
            </span>
          )}
          {hud.vitamin > 0 && (
            <span className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 py-0.5 pl-1 pr-2.5 text-xs font-black text-white shadow-md ring-2 ring-white/80 sm:text-sm">
              <img src={vitaminUrl} alt="Vitamin shield" draggable={false} className="animate-bob h-7 w-7 select-none object-contain" />
              <span className="leading-none">
                {hud.vitamin}s
                <span className="mt-1 block h-1.5 w-10 overflow-hidden rounded-full bg-emerald-900/30">
                  <span className="block h-full rounded-full bg-white transition-[width] duration-150" style={{ width: `${Math.min(100, (hud.vitamin / 20) * 100)}%` }} />
                </span>
              </span>
            </span>
          )}
          {hud.giantShield > 0 && (
            <span className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-500 to-sky-500 py-0.5 pl-1 pr-2.5 text-xs font-black text-white shadow-md ring-2 ring-white/80 sm:text-sm">
              {giantKawaliImg ? <img src={giantKawaliImg} alt="Higanteng kawali" draggable={false} className="animate-bob h-7 w-7 select-none object-contain" /> : <span>🍳</span>}
              <span className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <span key={i} className={`h-2 w-4 rounded-full ${i < hud.giantShield ? "bg-white" : "bg-blue-900/40"}`} />
                ))}
              </span>
              🛡️×{hud.giantShield}
            </span>
          )}
          {hud.hasPana && (
            <span className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-orange-500 to-red-600 py-0.5 pl-1 pr-2.5 text-xs font-black text-white shadow-md ring-2 ring-white/80 sm:text-sm">
              {hud.skin !== "than" && hudSkinImg ? <img src={hudSkinImg} alt={SKIN_NAME[hud.skin]} draggable={false} className="h-7 w-7 select-none object-contain" />
                : panaImg ? <img src={panaImg} alt="Pana na may apoy" draggable={false} className="animate-bob h-7 w-7 select-none object-contain" /> : <span>🔥🏹</span>}
              {hud.skin === "boga" ? "🎯∞" : hud.skin === "juan" ? `${JUAN_ICON[hud.juanMode]}∞` : hud.skin === "gangster" ? "👊∞" : hud.skin === "tuso" ? "🌀🏹∞" : hud.skin === "mafia" ? "💰🛡️∞" : "🔥∞"}
            </span>
          )}
          {hud.bogaHere && (
            <span className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-700 to-yellow-600 py-0.5 pl-1 pr-2.5 text-xs font-black text-white shadow-md ring-2 ring-white/80 sm:text-sm" title="Super Boga — kakamping sniper">
              {bogaImg ? <img src={bogaImg} alt="Super Boga" draggable={false} className="h-7 w-7 select-none object-contain" /> : <span>🎯</span>}
              🎯 BOGA
            </span>
          )}
          {hud.juanHere && (
            <span className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-red-600 to-sky-600 py-0.5 pl-1 pr-2.5 text-xs font-black text-white shadow-md ring-2 ring-white/80 sm:text-sm" title="Super Juan — espada, latigo, pana, shield">
              {juanImg ? <img src={juanImg} alt="Super Juan" draggable={false} className="h-7 w-7 select-none object-contain" /> : <span>⚔️</span>}
              ⚔️ JUAN 〰️🏹🛡️
            </span>
          )}
          {hud.sick > 0 && (
            <span className="flex animate-pulse items-center gap-1.5 rounded-full bg-gradient-to-r from-rose-500 to-orange-500 px-2.5 py-1 text-xs font-black text-white shadow-md ring-2 ring-white/80 sm:text-sm">
              🤧 {hud.sick}s
              <span className="block h-1.5 w-10 overflow-hidden rounded-full bg-rose-900/40">
                <span className="block h-full rounded-full bg-white transition-[width] duration-150" style={{ width: `${Math.min(100, (hud.sick / 8) * 100)}%` }} />
              </span>
            </span>
          )}
          </>)}
          <span className="ml-auto flex items-center gap-1.5">
            <span className={`${screen === "menu" ? "hidden" : "flex"} items-center gap-1 rounded-full px-2 py-1 text-xs font-black ${online ? "bg-emerald-500 text-white" : "bg-slate-700 text-white"}`}>
              {online ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
            </span>
            {screen === "playing" && (
              <button onClick={() => { resetInputs(); setScr("paused"); }} aria-label="I-pause" className="btn-push rounded-full bg-white/90 p-2">
                <Pause className="h-5 w-5" />
              </button>
            )}
            {padConnected && (
              <span className="flex items-center gap-1 rounded-full bg-violet-600 px-2 py-1 text-xs font-black text-white" title="Controller connected">
                <Gamepad2 className="h-4 w-4" /> 🎮
              </span>
            )}
            <button onClick={toggleFullscreen} aria-label="Fullscreen" className="btn-push rounded-full bg-white/90 p-2">
              {wide ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
            </button>
            <button
              onClick={toggleMute}
              aria-label={muted ? "I-on ang boses, sound at background music" : "I-off ang boses, sound at background music"}
              aria-pressed={!muted}
              title={muted ? "🔇 Boses off" : "🗣️ Boses on"}
              className={`btn-push font-display flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-bold ring-2 ring-white/70 sm:text-base ${muted ? "bg-slate-700 text-white" : "bg-gradient-to-r from-emerald-500 to-teal-500 text-white"}`}
            >
              {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </button>
          </span>
        </header>

        {/* Portrait + menu: FULL-SCREEN rotate prompt. Walang tiny
            preview — pag ni-rotate, kusang lumalawak ang laro.
            Tap kahit saan = MAGLARO + fullscreen + landscape lock. */}
        {screen === "menu" && !shopOpen && !levelOpen && (
          <div className="rotate-hint" role="note">
            <span className="rotate-phone" aria-hidden="true"><Smartphone className="h-24 w-24" /></span>
            <span className="font-display text-3xl font-bold leading-tight text-white [text-shadow:0_3px_0_rgba(0,0,0,.35)]">📱↔️ I-ROTATE!</span>
            <span className="rounded-full bg-white/95 px-4 py-1.5 text-base font-black tracking-wide text-[var(--ink)] shadow ring-2 ring-white/70">{homeStats}</span>
            <span className="text-base font-black text-yellow-200">Pahalang = buong screen ang laro ⭐</span>
            <span className="rounded-full bg-rose-500 px-6 py-2.5 text-lg font-black text-white shadow-[0_5px_0_rgba(0,0,0,.3)] ring-4 ring-white/80">👆 I-tap para MAGLARO!</span>
          </div>
        )}

        {/* Stage: canvas edge-to-edge sa buong screen */}
        <main className="game-stage absolute inset-0">
          <canvas ref={canvasRef} width={896} height={504} className="game-canvas absolute inset-0 h-full w-full touch-none select-none" aria-label="Super Than game" />
          {hud.bossHp > 0 && screen !== "menu" && (
            <div className="pointer-events-none absolute left-1/2 top-11 z-40 flex w-[min(72%,420px)] -translate-x-1/2 items-center gap-1.5 rounded-full bg-rose-950/70 py-1 pl-1 pr-2 shadow ring-1 ring-rose-300/60" aria-label={`Boss ${hud.bossName}, HP ${hud.bossHp} sa ${hud.bossMax}`}>
              <span className="max-w-[45%] shrink-0 truncate text-[10px] font-black leading-none text-rose-100">💢 {hud.bossName}</span>
              {hud.bossKind === "croc"
                ? crocImg ? <img src={crocImg} alt="" draggable={false} className="h-5 w-5 shrink-0 select-none object-contain" /> : <span className="text-xs">🐊</span>
                : hud.bossKind === "corona"
                ? <img src={giantCoronaImg ?? coronaUrl} alt="" draggable={false} className="h-5 w-5 shrink-0 select-none object-contain" />
                : bossImg ? <img src={bossImg} alt="" draggable={false} className="h-5 w-5 shrink-0 select-none object-contain" /> : <span className="text-xs">🍽️</span>}
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-rose-950 ring-1 ring-white/40">
                <div className="h-full rounded-full bg-gradient-to-r from-rose-500 via-orange-400 to-yellow-300 transition-[width] duration-200" style={{ width: `${(hud.bossHp / hud.bossMax) * 100}%` }} />
              </div>
              <span className="text-[10px] font-black leading-none text-rose-100">{hud.bossHp}</span>
            </div>
          )}
          {toast && (
            <div className="pointer-events-none absolute left-2 top-11 z-50 max-w-[40%] rounded-full bg-[var(--ink)]/85 px-2 py-0.5 text-[11px] font-black leading-tight text-white shadow [overflow-wrap:anywhere]">
              {toast}
            </div>
          )}
          {/* 🗣️ speech bubble sa tindahan / panalo / talo */}
          {domBubble && screen !== "playing" && (
            <div
              className="animate-popin pointer-events-none absolute left-1/2 top-12 z-[90] max-w-[86%] -translate-x-1/2 rounded-2xl border-[3px] bg-white/95 px-3.5 py-1.5 text-center text-sm font-black leading-tight shadow-lg [overflow-wrap:anywhere] sm:text-base"
              style={{ borderColor: domBubble.color, color: domBubble.color }}
              role="status"
            >
              🗣️ {domBubble.text}
            </div>
          )}

          {screen === "menu" && (
            <div
              onClick={() => { if (window.innerHeight > window.innerWidth) startGame(); }}
              className="menu-overlay absolute inset-0 z-20 flex flex-col items-center justify-between px-4 py-3 text-center sm:py-5"
            >
              <div className="pointer-events-none flex select-none flex-col items-center gap-1.5">
                <h1 className="font-display text-[clamp(1.4rem,6dvh,2.75rem)] font-bold leading-none tracking-tight text-yellow-300 [text-shadow:0_3px_0_#b45309,0_5px_0_rgba(0,0,0,.3)]">
                  ⭐ SUPER THAN
                </h1>
                {/* 📱 APK clean start: bagong player = LEVEL 0 · SCORE 0 · COINS 0 */}
                <span className="rounded-full bg-white/95 px-3.5 py-1 text-[clamp(0.8rem,2.8dvh,1.05rem)] font-black tracking-wide text-[var(--ink)] shadow ring-2 ring-white/70" aria-label={homeStats}>
                  {homeStats}
                </span>
                <span className="font-display pointer-events-auto relative z-30 flex items-center gap-1 rounded-full bg-white/95 px-1.5 py-0.5 text-xs font-bold tracking-wide text-rose-600 shadow ring-2 ring-white/70 sm:text-sm" onClick={(e) => e.stopPropagation()}>
                  <button type="button" disabled={selectedLevel <= 1} aria-label="Mas mababang level" onClick={(e) => { e.stopPropagation(); pickLevel(-1); }} className="btn-push rounded-full bg-rose-100 px-2 py-0.5 text-rose-600 disabled:opacity-35">◀</button>
                  🏁 Lv{selectedLevel}/500 {themeNameFor(selectedLevel)} {selectedLevel === CROC_BOSS_LEVEL ? "👑 FINAL BOSS" : isBossLevel(selectedLevel) ? `💢 BOSS: ${bossNameFor(selectedLevel)}` : `· ${foesForLevel(selectedLevel).slice(-1)[0].name}`}{hasBogaLevel(selectedLevel) ? " 🎯" : ""}{hasJuanLevel(selectedLevel) ? " ⚔️" : ""}
                  <button type="button" disabled={selectedLevel >= unlocked} aria-label="Mas mataas na level" onClick={(e) => { e.stopPropagation(); pickLevel(1); }} className="btn-push rounded-full bg-rose-100 px-2 py-0.5 text-rose-600 disabled:opacity-35">▶</button>
                </span>
                {unlocked > 1 && (
                  <span className="rounded-full bg-emerald-500 px-2.5 py-0.5 text-[11px] font-black text-white shadow ring-2 ring-white/70">
                    ▶ Tuloy: Lv{unlocked}
                  </span>
                )}
              </div>

              <div aria-hidden="true" className="menu-chars pointer-events-none flex select-none items-end justify-center gap-3 sm:gap-6">
                <img src={selectedLevel >= 30 && crocImg ? crocImg : selectedLevel >= CORONA_FROM ? coronaUrl : pingganUrl} alt="" draggable={false} className="h-[clamp(36px,12dvh,80px)] w-auto max-w-[20vw] object-contain [filter:drop-shadow(0_6px_6px_rgba(0,0,0,.3))]" />
                {skin !== "than" && skinImg ? (
                  <img
                    src={skinImg}
                    alt=""
                    draggable={false}
                    className="animate-bob h-[clamp(72px,27dvh,190px)] w-auto object-contain [filter:drop-shadow(0_10px_10px_rgba(0,0,0,.35))]"
                  />
                ) : heroFrames.length === 4 ? (
                  <img
                    src={heroFrames[menuFrame]}
                    alt=""
                    draggable={false}
                    className="h-[clamp(72px,27dvh,190px)] w-auto object-contain [filter:drop-shadow(0_10px_10px_rgba(0,0,0,.35))]"
                  />
                ) : heroImg ? (
                  <img
                    src={heroImg}
                    alt=""
                    draggable={false}
                    className="animate-bob h-[clamp(72px,27dvh,190px)] w-auto object-contain [filter:drop-shadow(0_10px_10px_rgba(0,0,0,.35))]"
                  />
                ) : (
                  <span className="animate-bob text-6xl">⭐</span>
                )}
                <img src={selectedLevel >= CORONA_FROM ? vitaminUrl : kawaliUrl} alt="" draggable={false} className="h-[clamp(36px,12dvh,80px)] w-auto max-w-[20vw] object-contain [filter:drop-shadow(0_6px_6px_rgba(0,0,0,.3))]" />
                <img src={pandesalUrl} alt="" draggable={false} className="animate-bob h-[clamp(40px,13dvh,88px)] w-auto max-w-[22vw] object-contain [filter:drop-shadow(0_6px_8px_rgba(245,158,11,.55))]" />
                <img src={chickenUrl} alt="" draggable={false} className="animate-bob h-[clamp(40px,13dvh,88px)] w-auto max-w-[22vw] object-contain [filter:drop-shadow(0_6px_8px_rgba(244,63,94,.55))]" />
              </div>

              <div className="flex w-full flex-col items-center gap-1.5">
                {/* ▶ MAGLARO + 🛒 SHOP: magkatabi, parehong MALAKI at
                    laging kita sa menu — dito bibilhin sina Boga/Juan
                    at i-a-upgrade ang kalakasan nilang tatlo */}
                <div className="relative z-30 flex w-[min(97%,680px)] items-stretch justify-center gap-2 sm:gap-3" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); startGame(); }}
                    className="btn-push font-display flex min-w-0 flex-[1.35] items-center justify-center gap-2 rounded-full border-4 border-white bg-gradient-to-b from-rose-400 via-rose-500 to-rose-600 px-4 py-[clamp(0.7rem,2.6dvh,1.25rem)] text-[clamp(1.55rem,6.5dvh,3rem)] font-bold leading-none text-white shadow-[0_10px_24px_rgba(190,18,60,.45)] [pointer-events:auto] [text-shadow:0_2px_0_rgba(0,0,0,.25)]"
                  >
                    <Play className="h-[1em] w-[1em] shrink-0 fill-white" /> MAGLARO!
                  </button>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); ensureAudio(); primeHurtVoice(); setShopMsg(null); setShopOpen(true); }}
                    aria-label={`SHOP — bilhin sina Super Boga, Super Juan, Super Gangster, Super Tuso at Super Mafia, i-upgrade ang kalakasan. Coins mo: ${wallet}`}
                    className="btn-push font-display flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full border-4 border-yellow-200 bg-gradient-to-b from-violet-500 via-fuchsia-500 to-purple-700 px-3 py-[clamp(0.55rem,2.2dvh,1rem)] font-bold leading-none text-white shadow-[0_10px_24px_rgba(147,51,234,.55)] ring-2 ring-white/70 [pointer-events:auto] [text-shadow:0_2px_0_rgba(0,0,0,.3)]"
                  >
                    <span className="text-[clamp(1.35rem,5.5dvh,2.6rem)]">🛒 SHOP</span>
                    <span className="rounded-full bg-amber-300 px-2.5 py-0.5 text-[clamp(0.72rem,2.4dvh,1rem)] font-black text-amber-950 [text-shadow:none]">🪙 {wallet.toLocaleString()} coins</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); ensureAudio(); setLevelPage(Math.floor((selectedLevel - 1) / 50)); setLevelQuery(""); setLevelOpen(true); }}
                    aria-label={`LEVEL 1 hanggang 500 — pumili ng level. Na-unlock hanggang ${unlocked}`}
                    className="btn-push font-display flex min-w-0 flex-[0.85] flex-col items-center justify-center gap-0.5 rounded-full border-4 border-sky-200 bg-gradient-to-b from-sky-400 via-blue-500 to-indigo-700 px-3 py-[clamp(0.55rem,2.2dvh,1rem)] font-bold leading-none text-white shadow-[0_10px_24px_rgba(37,99,235,.55)] ring-2 ring-white/70 [pointer-events:auto] [text-shadow:0_2px_0_rgba(0,0,0,.3)]"
                  >
                    <span className="text-[clamp(1.2rem,5dvh,2.4rem)]">🗺️ LEVEL</span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[clamp(0.72rem,2.4dvh,1rem)] font-black text-blue-800 [text-shadow:none]">1–500 · bukas: {unlocked}</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); toggleMute(); }}
                  aria-label={muted ? "I-on ang sound at background music" : "I-off ang sound at background music"}
                  aria-pressed={!muted}
                  className={`btn-push font-display relative z-30 flex items-center justify-center gap-2 rounded-full border-[3px] border-white/90 px-4 py-1 text-sm font-bold leading-none text-white [pointer-events:auto] sm:text-base ${muted ? "bg-gradient-to-b from-slate-500 to-slate-700" : "bg-gradient-to-b from-emerald-400 via-emerald-500 to-teal-600"}`}
                >
                  {muted ? <VolumeX className="h-[1.1em] w-[1.1em]" /> : <Volume2 className="h-[1.1em] w-[1.1em]" />}
                  {muted ? "🔇 BOSES OFF" : "🗣️ BOSES + MUSIC ON 🎵"}
                </button>
                <div className="relative z-30 flex flex-wrap items-center justify-center gap-2" onClick={(e) => e.stopPropagation()}>
                  {skin !== "than" && (
                    <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-black shadow ring-2 ring-white/70 sm:text-sm">✓ Gamit: {SKIN_NAME[skin]}</span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); restartLevel1(); }}
                    className="btn-push font-display rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-[var(--ink)] shadow ring-2 ring-white/70 [pointer-events:auto] sm:text-sm"
                  >
                    ↩️ Umpisa Ulit Level 1
                  </button>
                  {best !== null && best > 0 && (
                    <span className="pointer-events-none flex select-none items-center gap-1 rounded-full bg-yellow-300 px-3 py-1 text-xs font-black sm:text-sm">
                      <Trophy className="h-4 w-4" /> Pinakamataas: {best.toLocaleString()}
                    </span>
                  )}
                  <span className="pointer-events-none flex select-none items-center gap-1 rounded-full bg-emerald-500 px-3 py-1 text-xs font-black text-white shadow ring-2 ring-white/70 sm:text-sm">
                    ✓ Offline pwede
                  </span>
                </div>
              </div>
            </div>
          )}

          {screen === "menu" && levelOpen && (
            <div className="absolute inset-0 z-[80] overflow-y-auto bg-sky-950/80 px-2 pb-3 pt-[max(0.6rem,var(--safe-area-inset-top))] sm:px-3" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Pumili ng level 1 hanggang 500">
              <div className="mx-auto flex min-h-full w-full max-w-5xl flex-col items-center justify-center gap-2">
                <div className="flex w-full flex-wrap items-center justify-center gap-2">
                  <button type="button" onClick={() => setLevelOpen(false)} className="btn-push font-display rounded-full bg-white px-4 py-1.5 text-sm font-bold sm:text-base">⬅️ BALIK</button>
                  <h2 className="font-display text-[clamp(1.3rem,5dvh,2.2rem)] font-bold leading-none text-white [text-shadow:0_2px_0_rgba(0,0,0,.4)]">🗺️ LEVEL 1–500</h2>
                  <button type="button" onClick={() => startGame(unlocked)} className="btn-push font-display rounded-full bg-emerald-500 px-4 py-1.5 text-sm font-bold text-white sm:text-base">▶ TULOY: Lv{unlocked}</button>
                  <span className="flex items-center gap-1 rounded-full bg-white/95 p-1">
                    <input value={levelQuery} onChange={(e) => setLevelQuery(e.target.value.replace(/[^0-9]/g, "").slice(0, 3))} inputMode="numeric" placeholder="Level #" aria-label="Hanapin ang level number" className="w-20 rounded-full bg-sky-100 px-2.5 py-1 text-sm font-black text-[var(--ink)] outline-none" />
                    <button type="button" onClick={() => { const n = Math.max(1, Math.min(500, parseInt(levelQuery, 10) || 1)); setLevelPage(Math.floor((n - 1) / 50)); if (n <= unlocked) { selectedLevelRef.current = n; setSelectedLevel(n); } sfx("coin"); }} className="btn-push font-display rounded-full bg-blue-500 px-3 py-1 text-sm font-bold text-white">LIPAT</button>
                  </span>
                </div>
                <p className="rounded-full bg-white/95 px-3 py-1 text-center text-xs font-black sm:text-sm">
                  Napili: Lv{selectedLevel} · {themeNameFor(selectedLevel)}{isBossLevel(selectedLevel) ? ` · 💢 BOSS: ${bossNameFor(selectedLevel)}` : ` · kalaban: ${foesForLevel(selectedLevel).slice(-1)[0].name}`} · ⭐ tapos na · 🔒 hindi pa bukas
                </p>
                <div className="grid w-full grid-cols-5 gap-1.5 min-[560px]:grid-cols-10 sm:gap-2">
                  {Array.from({ length: 50 }, (_, i) => levelPage * 50 + i + 1).map((n) => {
                    const locked = n > unlocked;
                    const done = n < unlocked;
                    return (
                      <button key={n} type="button" disabled={locked} onClick={() => { selectedLevelRef.current = n; setSelectedLevel(n); sfx("coin"); }}
                        aria-label={locked ? `Level ${n}, naka-lock` : `Level ${n}${done ? ", tapos na" : ""}${isBossLevel(n) ? `, boss ${bossNameFor(n)}` : ""}`}
                        className={`btn-push font-display relative rounded-2xl px-1 py-2 text-sm font-bold leading-tight sm:text-base ${n === selectedLevel ? "bg-yellow-300 text-amber-950 ring-4 ring-white" : locked ? "bg-slate-600/80 text-slate-300" : isBossLevel(n) ? "bg-rose-500 text-white" : "bg-white/95 text-[var(--ink)]"}`}>
                        {locked ? "🔒" : done ? "⭐" : isBossLevel(n) ? "💢" : "▶"} {n}
                      </button>
                    );
                  })}
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button type="button" disabled={levelPage <= 0} onClick={() => setLevelPage((p) => Math.max(0, p - 1))} className="btn-push font-display rounded-full bg-white px-5 py-2 text-base font-bold disabled:opacity-40">◀ BACK</button>
                  <span className="rounded-full bg-sky-950/70 px-3 py-1.5 text-sm font-black text-white">Lv{levelPage * 50 + 1}–{levelPage * 50 + 50} · page {levelPage + 1}/10</span>
                  <button type="button" disabled={levelPage >= 9} onClick={() => setLevelPage((p) => Math.min(9, p + 1))} className="btn-push font-display rounded-full bg-white px-5 py-2 text-base font-bold disabled:opacity-40">NEXT ▶</button>
                  <button type="button" onClick={() => startGame(selectedLevel)} className="btn-push font-display rounded-full bg-rose-500 px-6 py-2 text-base font-bold text-white">▶ MAGLARO Lv{selectedLevel}!</button>
                </div>
              </div>
            </div>
          )}

          {screen === "menu" && shopOpen && (
            <div
              className="absolute inset-0 z-[80] overflow-y-auto bg-sky-950/75 px-2 pb-3 pt-[max(0.6rem,var(--safe-area-inset-top))] sm:px-3"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-label="SHOP — 6 na character: Than, Boga, Juan, Gangster, Tuso, Mafia. I-upgrade ang kalakasan"
            >
              <div className="mx-auto flex min-h-full w-full max-w-5xl flex-col items-center justify-center gap-1.5">
                <div className="flex w-full flex-wrap items-center justify-center gap-2">
                  <button type="button" onClick={() => setShopOpen(false)} className="btn-push font-display rounded-full bg-white px-4 py-1.5 text-sm font-bold sm:text-base">⬅️ BALIK</button>
                  <h2 className="font-display text-[clamp(1.4rem,5dvh,2.2rem)] font-bold leading-none text-white [text-shadow:0_2px_0_rgba(0,0,0,.4)]">🛒 SHOP</h2>
                  <span className="rounded-full bg-gradient-to-r from-amber-300 to-yellow-400 px-3.5 py-1 text-sm font-black text-amber-950 shadow ring-2 ring-white/70 sm:text-base">🪙 {wallet.toLocaleString()} coins</span>
                </div>
                <div className="grid w-full grid-cols-2 gap-2 min-[560px]:grid-cols-3 sm:gap-3">
                  {([
                    { id: "than" as SkinId, img: heroImg, emoji: "⭐", desc: "🔥🏹 Pana apoy · LIBRE" },
                    { id: "boga" as SkinId, img: bogaImg, emoji: "🎯", desc: "🎯 Sniper shot" },
                    { id: "juan" as SkinId, img: juanImg, emoji: "⚔️", desc: "⚔️〰️🏹🛡️ Espadang nagbabagong-anyo" },
                    { id: "gangster" as SkinId, img: gangsterImg, emoji: "👊", desc: "👊 Gintong suntok wave · Thug Life" },
                    { id: "tuso" as SkinId, img: tusoImg, emoji: "🌀", desc: "🌀🏹 Dobleng pana + decoy dash, minsan hindi tinatamaan" },
                    { id: "mafia" as SkinId, img: mafiaImg, emoji: "💰", desc: "💰 Money/coin blast + 🛡️ shield" },
                  ]).map((card) => {
                    const isOwned = card.id === "than" || owned[card.id];
                    const equipped = skin === card.id;
                    const price = SKIN_PRICE[card.id];
                    const afford = wallet >= price;
                    return (
                      <div key={card.id} className={`flex min-w-0 flex-col items-center gap-1 rounded-3xl bg-white/95 p-2 text-center shadow ring-4 sm:p-3 ${equipped ? "ring-emerald-400" : "ring-white/60"}`}>
                        {card.img ? (
                          <img src={card.img} alt={SKIN_NAME[card.id]} draggable={false} className={`h-[clamp(44px,13dvh,96px)] w-auto max-w-full select-none object-contain ${isOwned ? "" : "opacity-80 saturate-50"}`} />
                        ) : (
                          <span className="flex h-[clamp(44px,13dvh,96px)] items-center text-6xl">{card.emoji}</span>
                        )}
                        <span className="font-display text-base font-bold leading-tight sm:text-xl">{SKIN_NAME[card.id]}</span>
                        <span className="text-[11px] font-black leading-tight text-slate-600 sm:text-xs">{card.desc}</span>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-black leading-tight sm:text-sm ${equipped ? "bg-emerald-500 text-white" : isOwned ? "bg-sky-100 text-sky-800" : "bg-amber-100 text-amber-900"}`}>
                          {equipped ? "✓ GAMIT MO" : isOwned ? "✓ Meron ka na" : `🔒 🪙 ${price.toLocaleString()} coins`}
                        </span>
                        {/* 💪 KALAKASAN: bars + % — LAHAT pwede i-upgrade,
                            +5% bawat pindot hanggang 100% */}
                        <div className="w-full rounded-2xl bg-slate-100 px-2 py-1.5 text-left">
                          <p className="text-center text-[11px] font-black tracking-wide text-slate-700 sm:text-xs">💪 KALAKASAN · UPGRADE +{STAT_KEYS.reduce((sum, key) => sum + (upgrades[card.id][key] ?? 0), 0)}%</p>
                          {STAT_KEYS.map((key) => {
                            const pct = effStat(upgrades, card.id, key);
                            const cost = upgradeCost(upgrades, card.id, key);
                            const maxed = pct >= 100;
                            return (
                              <div key={key} className="mt-1">
                                <div className="flex items-center justify-between gap-1 text-[11px] font-black leading-tight sm:text-xs">
                                  <span className="min-w-0 [overflow-wrap:anywhere]">{STAT_LABEL[card.id][key]}</span>
                                  <span className="shrink-0 text-violet-700">{pct}%</span>
                                </div>
                                <div className="mt-0.5 flex items-center gap-1.5">
                                  <span className="h-2.5 min-w-0 flex-1 overflow-hidden rounded-full bg-slate-300" role="img" aria-label={`${STAT_LABEL[card.id][key]} ${pct}%`}>
                                    <span className={`block h-full rounded-full transition-[width] duration-300 ${key === "talon" ? "bg-sky-500" : key === "bilis" ? "bg-emerald-500" : key === "lakas" ? "bg-rose-500" : "bg-violet-500"}`} style={{ width: `${pct}%` }} />
                                  </span>
                                  <button
                                    type="button"
                                    disabled={maxed}
                                    onClick={() => upgradeStat(card.id, key)}
                                    aria-label={maxed ? `${STAT_LABEL[card.id][key]} ni ${SKIN_NAME[card.id]} MAX 100% na` : `I-upgrade ang ${STAT_LABEL[card.id][key]} ni ${SKIN_NAME[card.id]}, ${pct}% magiging ${Math.min(100, pct + 5)}%, bayad ${cost} coins`}
                                    className={`btn-push font-display shrink-0 rounded-full px-2 py-1 text-[10px] font-bold leading-none text-white sm:text-[11px] ${maxed ? "bg-emerald-500" : wallet >= cost ? "bg-gradient-to-r from-amber-400 to-orange-500 text-amber-950" : "bg-slate-400"}`}
                                  >
                                    {maxed ? "MAX 100%" : `+ UPGRADE 🪙${cost}`}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        <button
                          type="button"
                          disabled={equipped}
                          onClick={() => buyOrEquipSkin(card.id)}
                          className={`btn-push font-display w-full rounded-full px-2 py-1.5 text-xs font-bold leading-tight text-white sm:text-base ${equipped ? "bg-emerald-500 opacity-90" : isOwned ? "bg-sky-500" : afford ? "bg-gradient-to-r from-amber-400 to-orange-500 text-amber-950" : "bg-slate-400"}`}
                        >
                          {equipped ? "✓ GAMIT MO" : isOwned ? "GAMITIN" : afford ? `BILHIN 🪙${price}` : `Kulang 🪙${price - wallet} pa`}
                        </button>
                      </div>
                    );
                  })}
                </div>
                {shopMsg && (
                  <p className="max-w-full rounded-2xl bg-white/95 px-4 py-1.5 text-center text-sm font-black leading-snug [overflow-wrap:anywhere]">{shopMsg}</p>
                )}
                <p className="max-w-full rounded-2xl bg-sky-950/60 px-3 py-1 text-center text-[11px] font-black leading-snug text-white sm:text-xs">⬆️ Talon = taas ng talon · 💨 Bilis = takbo · 💥 Lakas = tama sa boss · ❤️ Buhay = dagdag-buhay / 🛡️ Shield = tagal ng shield<br />🪙 Mag-ipon ng coins sa bawat level 1–500, mas marami sa mataas na level at boss · +5% bawat upgrade hanggang 100%</p>
              </div>
            </div>
          )}

          {screen === "paused" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-sky-950/55 px-4 text-center">
              {(skinImg ?? heroImg) && (
                <img src={skinImg ?? heroImg ?? undefined} alt={SKIN_NAME[skin]} draggable={false} className="pointer-events-none mb-1 h-[clamp(64px,16vw,128px)] w-auto select-none object-contain [filter:drop-shadow(0_8px_8px_rgba(0,0,0,.4))]" />
              )}
              <h2 className="font-display text-4xl font-bold text-white sm:text-5xl">⏸️ PAHINGA MUNA</h2>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button onClick={() => setScr("playing")} className="btn-push font-display flex items-center gap-2 rounded-full bg-emerald-500 px-7 py-3 text-xl font-bold text-white">
                  <Play className="h-6 w-6 fill-white" /> Tuloy!
                </button>
                <button onClick={() => startGame(hud.level)} className="btn-push font-display flex items-center gap-2 rounded-full bg-white px-7 py-3 text-xl font-bold">
                  <RotateCcw className="h-6 w-6" /> Ulitin Lv{hud.level}
                </button>
              </div>
              <button onClick={restartLevel1} className="btn-push font-display mt-3 rounded-full bg-white/95 px-4 py-1.5 text-sm font-bold text-[var(--ink)] shadow">
                ↩️ Umpisa Ulit Level 1
              </button>
            </div>
          )}

          {screen === "complete" && (
            <div className="absolute inset-0 flex items-center justify-center overflow-hidden bg-emerald-900/45 px-3 py-2">
              <div className="animate-popin flex items-center gap-2 sm:gap-5">
                {(skinImg ?? heroImg) ? (
                  <img src={skinImg ?? heroImg ?? undefined} alt={SKIN_NAME[skin]} draggable={false} className="animate-bob pointer-events-none h-[clamp(92px,26vw,205px)] w-auto shrink-0 select-none object-contain [filter:drop-shadow(0_10px_10px_rgba(0,0,0,.4))]" />
                ) : (
                  <span className="shrink-0 text-6xl" aria-hidden="true">🏁🎉</span>
                )}
                <div className="min-w-0 text-center sm:text-left">
                  <p className="text-3xl sm:text-5xl">🏁🎉</p>
                  <h2 className="font-display mt-0.5 text-[clamp(1.7rem,7vw,3.2rem)] font-bold leading-none text-yellow-300 [text-shadow:0_3px_0_rgba(0,0,0,.4)]">
                    LEVEL {hud.level} TAPOS!
                  </h2>
                  <p className="mt-2 inline-block rounded-full bg-white/92 px-4 py-1.5 text-sm font-black sm:text-base">
                    🏆 {hud.score.toLocaleString()} &nbsp;🪙 +{hud.coins} (ipon: {hud.wallet.toLocaleString()}) &nbsp;❤️ {hud.lives}
                  </p>
                  <div className="mt-3">
                    <button onClick={nextLevel} className="btn-push font-display inline-flex items-center gap-1 rounded-full bg-rose-500 px-6 py-2.5 text-xl font-bold text-white sm:px-8 sm:py-3.5 sm:text-2xl">
                      Next Level {hud.level + 1} <ChevronRight className="h-7 w-7" />
                    </button>
                  </div>
                  <p className="mt-2 rounded-full bg-white/92 px-3 py-1 text-sm font-black">{themeNameFor(hud.level + 1)} · {hud.level + 1 === CROC_BOSS_LEVEL ? "👑 FINAL BOSS: HIGANTENG BUWAYANG HARI!" : isBossLevel(hud.level + 1) ? `💢 BOSS: ${bossNameFor(hud.level + 1)}` : `kalaban: ${foesForLevel(hud.level + 1).slice(-1)[0].name}`}</p>
                </div>
              </div>
            </div>
          )}

          {(screen === "over" || screen === "win") && (
            <div className={`absolute inset-0 flex items-center justify-center overflow-hidden px-3 py-2 ${screen === "win" ? "bg-amber-500/40" : "bg-rose-950/55"}`}>
              <div className="animate-popin flex items-center gap-2 sm:gap-5">
                {(skinImg ?? heroImg) ? (
                  <img
                    src={skinImg ?? heroImg ?? undefined}
                    alt={SKIN_NAME[skin]}
                    draggable={false}
                    className={`pointer-events-none h-[clamp(92px,26vw,205px)] w-auto shrink-0 select-none object-contain [filter:drop-shadow(0_10px_10px_rgba(0,0,0,.4))] ${screen === "win" ? "animate-bob" : "-rotate-6 saturate-50"}`}
                  />
                ) : (
                  <span className="shrink-0 text-6xl" aria-hidden="true">{screen === "win" ? "👑🏆" : "💫😵"}</span>
                )}
                <div className="min-w-0 text-center sm:text-left">
                  <p className="text-3xl sm:text-5xl">{screen === "win" ? "🏆🎉👑" : "💫😵"}</p>
                  <h2 className="font-display mt-0.5 text-[clamp(1.7rem,7vw,3.2rem)] font-bold leading-none text-white [text-shadow:0_3px_0_rgba(0,0,0,.45)]">
                    {screen === "win" ? "🏆 PANALO! TAPOS NA!" : "GAME OVER!"}
                  </h2>
                  {screen === "win" && (
                    <p className="mt-1.5 text-base font-black text-white [text-shadow:0_2px_0_rgba(0,0,0,.4)] sm:text-lg">
                      👑 Lv500 HIGANTENG BUWAYANG HARI — TALO! 🎯⚔️ Tapos ang 500 levels!
                    </p>
                  )}
                  <p className="mt-2 inline-block rounded-2xl bg-white/92 px-4 py-1.5 text-sm font-black leading-relaxed sm:px-5 sm:py-2 sm:text-base">
                    Score: 🏆 {hud.score.toLocaleString()} · Coins: 🪙 +{hud.coins} (ipon: {hud.wallet.toLocaleString()}) · Umabot sa Level {hud.level}
                    {best !== null && <><br />Pinakamataas na score: {Math.max(best, hud.score).toLocaleString()}</>}
                  </p>
                  <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                    <button onClick={() => startGame(screen === "win" ? 1 : hud.level)} className="btn-push font-display inline-flex items-center gap-2 rounded-full bg-emerald-500 px-7 py-2.5 text-xl font-bold text-white sm:px-9 sm:py-3.5 sm:text-2xl">
                      <RotateCcw className="h-6 w-6 sm:h-7 sm:w-7" /> {screen === "win" ? "Laro Ulit — Balik Lv1!" : `Ulitin Lv${hud.level}!`}
                    </button>
                    <button onClick={() => { resetInputs(); setScr("menu"); }} className="btn-push font-display inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-xl font-bold sm:py-3.5 sm:text-2xl">
                      🏠 Menu
                    </button>
                  </div>
                  <button onClick={restartLevel1} className="btn-push font-display mt-2.5 rounded-full bg-white/95 px-4 py-1.5 text-sm font-bold text-[var(--ink)] shadow">
                    ↩️ Umpisa Ulit Level 1
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Touch controls pang-landscape: joystick baba-kaliwa,
            TALON/PANA/PITO baba-kanan — malalaki para sa hinlalaki */}
        <div className={`touch-controls absolute inset-x-0 bottom-0 z-40 items-end justify-between gap-2 ${screen === "playing" ? "flex" : "hidden"}`}>
          <div className="flex flex-col items-center gap-1">
            <div
              ref={joyBaseRef}
              {...joyHandlers}
              role="slider"
              aria-label="Joystick — i-drag pakaliwa o pakanan para gumalaw, sagad para tumakbo"
              aria-valuemin={-100}
              aria-valuemax={100}
              aria-valuenow={0}
              className={`joy-base relative h-36 w-36 shrink-0 touch-none select-none rounded-full border-4 transition-colors sm:h-40 sm:w-40 ${
                knobActive ? "border-white bg-white/40" : "border-white/70 bg-white/25"
              } shadow-[inset_0_6px_14px_rgba(0,0,0,.25),0_6px_0_rgba(0,0,0,.2)]`}
              style={{ WebkitUserSelect: "none" }}
            >
              <span aria-hidden="true" className="absolute inset-3 rounded-full border-2 border-dashed border-white/50" />
              <span ref={joyArrowLRef} aria-hidden="true" className="absolute left-1.5 top-1/2 -translate-y-1/2 text-2xl font-black text-white/80 sm:left-2.5 sm:text-3xl">◀</span>
              <span ref={joyArrowRRef} aria-hidden="true" className="absolute right-1.5 top-1/2 -translate-y-1/2 text-2xl font-black text-white/80 sm:right-2.5 sm:text-3xl">▶</span>
              <span
                ref={knobElRef}
                aria-hidden="true"
                className="joy-knob font-display absolute left-1/2 top-1/2 flex h-16 w-16 flex-col items-center justify-center rounded-full border-4 border-white/80 bg-[var(--grape)] text-white shadow-[0_6px_0_rgba(0,0,0,.3)] sm:h-[4.5rem] sm:w-[4.5rem]"
                style={{ transform: "translate(-50%, -50%)" }}
              >
                <span className="text-xl leading-none sm:text-2xl">⭐</span>
                <span className="text-[10px] font-bold leading-tight tracking-wide">◀ ▶</span>
              </span>
            </div>
            <span ref={joyLabelRef} aria-hidden="true" className="rounded-full bg-[var(--ink)]/60 px-2 py-0.5 text-xs leading-none text-white">
              🕹️
            </span>
          </div>
{/* walang instruction text habang naglalaro */}
          <div className="flex flex-col items-end gap-2 pb-2 sm:gap-3">
            {/* 🎺 PITO: iba-iba ang sipol — BOGA pi-pi! · JUAN piiiiw~ */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => callWhistle("boga")}
                aria-label={bogaLocked ? "Pito ni Super Boga — naka-lock, abutin ang Level 29" : "Pito ni Super Boga, pi-pi — tawagin siyang tumulong"}
                className={`btn-pito btn-push font-display relative flex h-14 w-[5.4rem] shrink-0 touch-none select-none flex-col items-center justify-center overflow-hidden rounded-full border-[3px] text-white ${bogaLocked ? "border-white/50 bg-gradient-to-b from-slate-400 to-slate-600 opacity-80" : "border-amber-200 bg-gradient-to-b from-amber-500 to-yellow-700 shadow-[0_0_18px_rgba(245,158,11,.7)]"}`}
              >
                <span className="flex items-center gap-1 text-sm font-bold leading-none">
                  {bogaImg && !bogaLocked ? <img src={bogaImg} alt="" draggable={false} className="pointer-events-none h-6 w-6 select-none object-contain" /> : <span>🎯</span>}
                  {bogaLocked ? "🔒" : "🎺"} BOGA
                </span>
                <span className="text-[10px] font-bold leading-tight">{skin === "boga" ? "✓ IKAW!" : bogaLocked ? "🪙500/Lv25" : hud.whistleBoga > 0 ? `⏳ ${hud.whistleBoga}s` : "pi-pi!"}</span>
                {hud.whistleBoga > 0 && <span className="absolute bottom-0 left-0 h-1.5 bg-white/85 transition-[width] duration-300" style={{ width: `${(hud.whistleBoga / 16) * 100}%` }} />}
              </button>
              <button
                type="button"
                onClick={() => callWhistle("juan")}
                aria-label={juanLocked ? "Pito ni Super Juan — naka-lock, abutin ang Level 35" : "Pito ni Super Juan, piiiiw — tawagin siyang tumulong"}
                className={`btn-pito btn-push font-display relative flex h-14 w-[5.4rem] shrink-0 touch-none select-none flex-col items-center justify-center overflow-hidden rounded-full border-[3px] text-white ${juanLocked ? "border-white/50 bg-gradient-to-b from-slate-400 to-slate-600 opacity-80" : "border-sky-200 bg-gradient-to-b from-red-500 to-sky-700 shadow-[0_0_18px_rgba(56,189,248,.7)]"}`}
              >
                <span className="flex items-center gap-1 text-sm font-bold leading-none">
                  {juanImg && !juanLocked ? <img src={juanImg} alt="" draggable={false} className="pointer-events-none h-6 w-6 select-none object-contain" /> : <span>⚔️</span>}
                  {juanLocked ? "🔒" : "🎺"} JUAN
                </span>
                <span className="text-[10px] font-bold leading-tight">{skin === "juan" ? "✓ IKAW!" : juanLocked ? "🪙1000/Lv50" : hud.whistleJuan > 0 ? `⏳ ${hud.whistleJuan}s` : "piiiiw~"}</span>
                {hud.whistleJuan > 0 && <span className="absolute bottom-0 left-0 h-1.5 bg-white/85 transition-[width] duration-300" style={{ width: `${(hud.whistleJuan / 20) * 100}%` }} />}
              </button>
            </div>
            <div className="flex items-end gap-2 sm:gap-3">
            {hud.hasPana && (
              <button {...press("shoot")} aria-label={hud.skin === "boga" ? "Sniper ni Super Boga — barilin ang kalaban" : hud.skin === "juan" ? "Espada ni Super Juan — atake ayon sa anyo" : hud.skin === "gangster" ? "Gintong suntok wave ni Super Gangster" : hud.skin === "tuso" ? "Dobleng pana at decoy dash ni Super Tuso" : hud.skin === "mafia" ? "Money coin blast at shield ni Super Mafia" : "Pana na may apoy — mamana ng apoy na palaso"} className={`btn-pana btn-push font-display relative flex h-24 w-24 shrink-0 touch-none select-none flex-col items-center justify-center rounded-full border-4 text-white sm:h-28 sm:w-28 ${hud.skin === "boga" ? "border-amber-200 bg-gradient-to-b from-amber-500 to-yellow-700 shadow-[0_0_26px_rgba(245,158,11,.85)]" : hud.skin === "juan" ? "border-sky-200 bg-gradient-to-b from-red-500 to-sky-700 shadow-[0_0_26px_rgba(56,189,248,.85)]" : hud.skin === "gangster" ? "border-yellow-200 bg-gradient-to-b from-zinc-700 via-zinc-900 to-black shadow-[0_0_26px_rgba(250,204,21,.85)]" : hud.skin === "tuso" ? "border-teal-200 bg-gradient-to-b from-teal-400 via-teal-600 to-emerald-700 shadow-[0_0_26px_rgba(45,212,191,.85)]" : hud.skin === "mafia" ? "border-amber-200 bg-gradient-to-b from-amber-600 via-yellow-700 to-zinc-900 shadow-[0_0_26px_rgba(250,204,21,.9)]" : "border-orange-200 bg-gradient-to-b from-orange-400 via-orange-500 to-red-600 shadow-[0_0_26px_rgba(249,115,22,.85)]"}`}>
                {hud.skin !== "than" && hudSkinImg ? (
                  <img src={hudSkinImg} alt="" draggable={false} className="pointer-events-none h-12 w-12 select-none object-contain [filter:drop-shadow(0_3px_4px_rgba(0,0,0,.35))] sm:h-14 sm:w-14" />
                ) : panaImg ? (
                  <img src={panaImg} alt="" draggable={false} className="pointer-events-none h-12 w-12 select-none object-contain [filter:drop-shadow(0_3px_4px_rgba(0,0,0,.35))] sm:h-14 sm:w-14" />
                ) : (
                  <span className="text-4xl leading-none">🏹</span>
                )}
                <span className="text-base font-bold leading-none sm:text-lg">{hud.skin === "boga" ? "🎯 BARIL!" : hud.skin === "juan" ? `${JUAN_ICON[hud.juanMode]} ATAKE!` : hud.skin === "gangster" ? "👊 SUNTOK!" : hud.skin === "tuso" ? "🌀 DAYA!" : hud.skin === "mafia" ? "💰 BLAST!" : "🔥 PANA!"}</span>
              </button>
            )}
            <button {...press("jump")} aria-label="Talon" className={`btn-talon btn-push font-display relative flex h-28 w-28 shrink-0 touch-none select-none flex-col items-center justify-center rounded-full border-4 text-white sm:h-32 sm:w-32 ${hud.pandesal > 0 ? "border-amber-200 bg-gradient-to-b from-amber-400 to-orange-500 shadow-[0_0_26px_rgba(245,158,11,.85)]" : "border-white/70 bg-gradient-to-b from-rose-400 to-rose-600"}`}>
              {hud.pandesal > 0 && <img src={pandesalUrl} alt="" draggable={false} className="pointer-events-none absolute -top-4 right-0 h-10 w-10 select-none object-contain [filter:drop-shadow(0_3px_4px_rgba(0,0,0,.35))]" />}
              <span className="text-4xl leading-none sm:text-5xl">⬆</span>
              <span className="text-base font-bold sm:text-lg">{hud.pandesal > 0 ? "TAAS!" : "TALON!"}</span>
            </button>
            </div>
          </div>
        </div>

{/* walang hint text sa ilalim ng laro */}
      </div>
    </div>
  );
}
