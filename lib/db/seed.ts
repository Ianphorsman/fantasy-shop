import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import { v4 as uuidv4 } from "uuid";
import { items, type NewItem } from "./schema";

const sqlite = new Database("sqlite.db");
const db = drizzle(sqlite);

const sampleItems: NewItem[] = [
  {
    id: uuidv4(),
    name: "Shadowfang Blade",
    description: "A legendary sword forged in the depths of the Shadow Realm. Its blade absorbs light and deals devastating shadow damage to enemies.",
    category: "weapon" as const,
    rarity: "legendary" as const,
    price: 2500,
    imageUrl: "/items/shadowfang-blade.png",
    stats: { attack: 450, shadowDamage: 120, critChance: 15 },
    inStock: true,
  },
  {
    id: uuidv4(),
    name: "Frostfire Staff",
    description: "An epic staff that channels both ice and fire magic. Grants the wielder the ability to cast devastating elemental spells.",
    category: "weapon" as const,
    rarity: "epic" as const,
    price: 1800,
    imageUrl: "/items/frostfire-staff.png",
    stats: { magicPower: 380, frostDamage: 80, fireDamage: 80 },
    inStock: true,
  },
  {
    id: uuidv4(),
    name: "Nightmare Steed",
    description: "A legendary mount born from the dreams of ancient warlords. Leaves trails of dark mist as it gallops through the night.",
    category: "mount" as const,
    rarity: "legendary" as const,
    price: 5000,
    imageUrl: "/items/nightmare-steed.png",
    stats: { speed: 200, stamina: 150, intimidation: 50 },
    inStock: true,
  },
  {
    id: uuidv4(),
    name: "Crystal Drake",
    description: "An epic flying mount with scales of pure crystal. Soars through the skies reflecting light in dazzling patterns.",
    category: "mount" as const,
    rarity: "epic" as const,
    price: 3500,
    imageUrl: "/items/crystal-drake.png",
    stats: { speed: 180, flySpeed: 220, carryCapacity: 100 },
    inStock: true,
  },
  {
    id: uuidv4(),
    name: "Voidwalker Armor Set",
    description: "Legendary armor crafted from materials found in the Void. Provides unparalleled protection and allows brief phases through dimensions.",
    category: "armor" as const,
    rarity: "legendary" as const,
    price: 4000,
    imageUrl: "/items/voidwalker-armor.png",
    stats: { defense: 500, voidResistance: 100, phaseChance: 10 },
    inStock: true,
  },
  {
    id: uuidv4(),
    name: "Phoenix Feather Cloak",
    description: "An epic cloak woven from genuine phoenix feathers. Grants fire resistance and a chance to revive upon death.",
    category: "skin" as const,
    rarity: "epic" as const,
    price: 2200,
    imageUrl: "/items/phoenix-cloak.png",
    stats: { fireResistance: 80, reviveChance: 5, style: 100 },
    inStock: true,
  },
  {
    id: uuidv4(),
    name: "Elven Longbow",
    description: "A rare bow crafted by the master bowyers of the Elven Kingdom. Arrows fired from this bow fly true and far.",
    category: "weapon" as const,
    rarity: "rare" as const,
    price: 800,
    imageUrl: "/items/elven-longbow.png",
    stats: { attack: 220, range: 150, accuracy: 90 },
    inStock: true,
  },
  {
    id: uuidv4(),
    name: "Dire Wolf Companion",
    description: "A rare mount tamed from the fierce wolves of the Northern Wilds. Loyal and swift, perfect for traversing rough terrain.",
    category: "mount" as const,
    rarity: "rare" as const,
    price: 1200,
    imageUrl: "/items/dire-wolf.png",
    stats: { speed: 140, loyalty: 100, terrainBonus: 30 },
    inStock: true,
  },
  {
    id: uuidv4(),
    name: "Steel Warhammer",
    description: "An uncommon but reliable warhammer forged from tempered steel. Effective against armored foes.",
    category: "weapon" as const,
    rarity: "uncommon" as const,
    price: 350,
    imageUrl: "/items/steel-warhammer.png",
    stats: { attack: 180, armorPenetration: 40, stagger: 25 },
    inStock: true,
  },
  {
    id: uuidv4(),
    name: "Apprentice Robes",
    description: "Common robes worn by those beginning their magical journey. Provides basic protection and minor mana regeneration.",
    category: "armor" as const,
    rarity: "common" as const,
    price: 100,
    imageUrl: "/items/apprentice-robes.png",
    stats: { defense: 30, manaRegen: 10, magicPower: 20 },
    inStock: true,
  },
];

async function seed() {
  console.log("Seeding database...");

  // Clear existing items
  await db.delete(items);

  // Insert sample items
  await db.insert(items).values(sampleItems);

  console.log(`Inserted ${sampleItems.length} items`);
  console.log("Seeding complete!");
}

seed().catch(console.error);
