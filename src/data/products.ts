/**
 * Product catalogue.
 *
 * The real catalogue: every watch in D:/Premium-Product-Studio (Male 14, Female 11, Couple 9; checked
 * folder by folder on 2026-12-11), with the prices from "Product Price.txt". The names are Everon names chosen for the
 * site (the photos and the price list use other brands' names, which must not be used to sell
 * them). Descriptions and specs only state what the photos show; confirm them before launch.
 * Prices: men's watches from Desktop/Watch_Price_List.txt (2026-12-29, which also marks the
 * water-resistant ones as "WaterPack"); women's and couple sets from
 * D:/Premium-Product-Studio/Male/Product Price.txt (2026-12-11). Each line is matched to its folder by
 * the brand name and dial in the photos. A watch marked PRICE MISSING would
 * have a placeholder price; `npm run launch-check` fails while any remain.
 *
 * TEST PHOTOS: the photos in assets/images/products/test show other brands' names and logos
 * (Rolex, Hublot and others), so they must never go live: `npm run launch-check` fails while
 * that folder exists.
 *
 * Images: put the photos in assets/images/products (e.g. "my-watch-1.jpg"), run `npm run images`,
 * and list them here by key ("products/my-watch-1"). The first image is the main one (product cards
 * blend a white-background studio shot into their grey panel and show any other photo as a photo);
 * the second one shows when a card is hovered. Add a label for each in `imageLabels` (used for the
 * alt text and the gallery buttons).
 * The photos used on the home page, About page and share picture are picked in `showcase` at the end.
 */

export type Category = "men" | "women" | "couple";
export type Badge = "new" | "bestseller" | "sale";

export type Product = {
  slug: string;
  name: string;
  category: Category;
  price: number;
  compareAt?: number;
  /** Image keys (see src/lib/images.ts), main image first. */
  images: string[];
  /** What each image shows, e.g. "On the wrist". Defaults to "Full view", "Dial close-up". */
  imageLabels?: string[];
  badges: Badge[];
  colour: string;
  short: string;
  description: string;
  highlights: string[];
  specs: { label: string; value: string }[];
  inStock: boolean;
  /** "WaterPack" in the price list: shown as a "Water resistant" badge, spec and shop filter. */
  waterResistant?: boolean;
  addedOn: string; // ISO date, used for "New arrivals" sorting
};

/** Test photos: products/test/<slug>-1 … -n */
const test = (slug: string, n: number) => Array.from({ length: n }, (_, i) => `products/test/${slug}-${i + 1}`);

export const imageLabel = (p: Product, i: number) => p.imageLabels?.[i] ?? ["Full view", "Dial close-up"][i] ?? `View ${i + 1}`;

/** Labels for the usual six studio shots, in the order the photos are listed. */
const studio = ["On a cushion", "On the wrist", "Dial close-up", "Side angle", "On slate", "Flat lay"];
const pairShots = ["Both watches", "Worn together", "Dial close-up", "Side angle", "On slate", "Flat lay"];
const whiteShots = ["Front view", "On the wrist", "Dial close-up", "Side angle", "In the studio", "Case back and clasp"];

const quartz = { label: "Movement", value: "Quartz" };
const box = { label: "In the box", value: "Watch, Everon gift box" };
const water = { label: "Water resistance", value: "Water resistant: safe for hand washing and rain, not for swimming or showers" };
const pairBox = { label: "In the box", value: "Both watches, Everon couple gift box" };

export const products: Product[] = [
  // ── Men ──────────────────────────────────────────────────────────────
  {
    // Male/Watch-01 · price list: "Rolex Oyster Perpetual Date Yacht-Master", Rs 2,450
    slug: "corsair",
    name: "Everon Corsair",
    category: "men",
    price: 2450,
    images: test("corsair", 6),
    imageLabels: whiteShots,
    badges: ["bestseller"],
    colour: "Rose gold / Black rubber",
    short: "Rose-gold case, black dial and bezel, on a soft rubber strap.",
    description:
      "Corsair sets a warm rose-gold case against a black dial and a raised black bezel with bold numerals. Round markers, a date window and a soft black rubber strap make it a sporty watch that still dresses up.",
    highlights: ["Rose-gold tone case with a raised black bezel", "Black dial with round markers and a date window", "Soft black rubber strap with a fold-over clasp"],
    specs: [
      { label: "Case", value: "Round, rose-gold tone, black numbered bezel" },
      { label: "Dial", value: "Black, with date window" },
      { label: "Strap", value: "Black rubber, rose-gold tone fold-over clasp" },
      box,
    ],
    inStock: true,
    addedOn: "2026-11-02",
  },
  {
    // Male/Watch-02 · price list: "Rolex DateJust light blue dial", Rs 2,250
    slug: "celeste",
    name: "Everon Celeste",
    category: "men",
    price: 2250,
    images: test("celeste", 6),
    imageLabels: whiteShots,
    badges: ["bestseller"],
    colour: "Ice blue / Steel & gold",
    short: "Ice-blue dial with crystal markers in a fluted gold bezel.",
    description:
      "Celeste pairs a pale ice-blue sunburst dial and crystal hour markers with a fluted gold-tone bezel. The two-tone bracelet in steel and gold finishes a classic look that works from the office to a wedding.",
    highlights: ["Ice-blue sunburst dial with crystal markers", "Fluted gold-tone bezel and crown", "Two-tone steel and gold bracelet"],
    specs: [
      { label: "Case", value: "Round, steel with a fluted gold-tone bezel" },
      { label: "Dial", value: "Ice-blue sunburst, crystal markers, date window" },
      { label: "Strap", value: "Two-tone steel and gold bracelet, fold-over clasp" },
      box,
    ],
    inStock: true,
    addedOn: "2026-10-28",
  },
  {
    // Male/Watch-03 · price list: "Vokai", Rs 2,400, WaterPack
    slug: "noir",
    name: "Everon Noir",
    category: "men",
    price: 2400,
    images: test("noir", 6),
    imageLabels: whiteShots,
    badges: [],
    colour: "All black",
    short: "All-black steel with a fluted bezel and sunburst dial.",
    description:
      "Noir is black from case to clasp. A fluted bezel frames a black sunburst dial with slim silver markers and a date window, and the black link bracelet gives it a sharp, modern finish.",
    highlights: ["All-black finish, case to clasp", "Fluted bezel and black sunburst dial", "Date window and slim silver markers"],
    specs: [
      { label: "Case", value: "Round, black, fluted bezel" },
      quartz,
      { label: "Dial", value: "Black sunburst, date window" },
      { label: "Strap", value: "Black link bracelet, fold-over clasp" },
      water,
      box,
    ],
    waterResistant: true,
    inStock: true,
    addedOn: "2026-10-20",
  },
  {
    // Male/Watch-04 · price list: "Hublot Green Dial", Rs 2,350
    slug: "verdant-chrono",
    name: "Everon Verdant Chronograph",
    category: "men",
    price: 2350,
    images: test("verdant-chrono", 6),
    imageLabels: whiteShots,
    badges: ["new"],
    colour: "Green / Steel",
    short: "Green open-worked dial in an angular steel case.",
    description:
      "Verdant puts an open-worked green dial inside a sharp, many-sided steel case with exposed screws. Two sub-dials give it a sporty chronograph look, and the faceted steel bracelet catches the light with every turn of the wrist.",
    highlights: ["Open-worked green dial with two sub-dials", "Angular steel case with exposed screws", "Faceted steel bracelet"],
    specs: [
      { label: "Case", value: "Angular steel case with a screwed bezel" },
      { label: "Dial", value: "Green, open-worked, two sub-dials" },
      { label: "Strap", value: "Faceted steel bracelet, fold-over clasp" },
      box,
    ],
    inStock: true,
    addedOn: "2026-12-09",
  },
  {
    // Male/Watch-05 · price list: "Alpha Time", Rs 2,600
    slug: "sovereign",
    name: "Everon Sovereign",
    category: "men",
    price: 2600,
    images: test("sovereign", 5),
    imageLabels: ["Front view", "In the studio", "Dial close-up", "Side angle", "Case back and clasp"],
    badges: ["bestseller"],
    colour: "Gold / Royal blue",
    short: "Gold case framing a layered royal-blue dial.",
    description:
      "Sovereign is made for the occasions that matter. A polished gold-tone case frames a layered royal-blue dial with a white chapter ring, and the full gold-tone bracelet completes the look for weddings, Eid and every dinner in between.",
    highlights: ["Layered royal-blue dial with a white chapter ring", "Polished gold-tone case", "Full gold-tone bracelet"],
    specs: [
      { label: "Case", value: "Round, gold tone" },
      quartz,
      { label: "Dial", value: "Royal blue, layered, white chapter ring" },
      { label: "Strap", value: "Gold-tone bracelet, fold-over clasp" },
      box,
    ],
    inStock: true,
    addedOn: "2026-10-12",
  },
  {
    // Male/Watch-06 · price list: "Feiwo", Rs 2,550
    slug: "aurum",
    name: "Everon Aurum",
    category: "men",
    price: 2550,
    images: test("aurum", 5),
    imageLabels: ["Front view", "On the wrist", "Dial close-up", "Side angle", "In the studio"],
    badges: [],
    colour: "Gold / Black",
    short: "Gold bracelet, black dial and a single crystal at twelve.",
    description:
      "Aurum is gold done simply. A clean black dial with slim gold markers and a single crystal at twelve sits in a gold-tone case that flows straight into its bracelet.",
    highlights: ["Black dial with a crystal at twelve", "Gold-tone case that flows into the bracelet", "Date window"],
    specs: [
      { label: "Case", value: "Round, gold tone" },
      { label: "Dial", value: "Black with gold markers and date window" },
      { label: "Strap", value: "Gold-tone bracelet" },
      box,
    ],
    inStock: true,
    addedOn: "2026-09-30",
  },
  {
    // Male/Watch-07 · price list: "Ticarto", Rs 2,650, WaterPack
    slug: "espresso",
    name: "Everon Espresso",
    category: "men",
    price: 2650,
    images: test("espresso", 4),
    imageLabels: ["Front view", "On the wrist", "In the studio", "Case back and clasp"],
    badges: [],
    colour: "Brown / Black & steel",
    short: "Brown sunburst dial under a black octagonal bezel.",
    description:
      "Espresso brings a warm brown sunburst dial with rose-gold markers together with a bold black octagonal bezel. The steel bracelet keeps it strong and easy to wear every day.",
    highlights: ["Brown sunburst dial with rose-gold markers", "Black octagonal bezel", "Steel bracelet and date window"],
    specs: [
      { label: "Case", value: "Steel with a black octagonal bezel" },
      { label: "Dial", value: "Brown sunburst, date window" },
      { label: "Strap", value: "Steel bracelet, fold-over clasp" },
      water,
      box,
    ],
    waterResistant: true,
    inStock: true,
    addedOn: "2026-09-24",
  },
  {
    // Male/Watch-08 · price list: "Vokai Double Dial black and light blue", Rs 2,700, WaterPack
    slug: "meridian",
    name: "Everon Meridian",
    category: "men",
    price: 2700,
    images: test("meridian", 6),
    imageLabels: ["On display", "Worn with a shirt", "Side angle", "On a pedestal", "On the wrist", "Case back and clasp"],
    badges: [],
    colour: "Steel / Black & light blue",
    short: "Two dials for two time zones in one steel watch.",
    description:
      "Meridian shows two times at once: a black dial with gold Roman numerals and a light blue dial with Arabic numerals, side by side. Handy for keeping home time when you travel or call family abroad.",
    highlights: ["Two dials for two time zones", "Black and light blue dials side by side", "Steel case and bracelet"],
    specs: [
      { label: "Case", value: "Round, steel" },
      { label: "Dial", value: "Twin dials: black with Roman numerals, light blue with Arabic numerals" },
      { label: "Strap", value: "Steel bracelet, fold-over clasp" },
      water,
      box,
    ],
    waterResistant: true,
    inStock: true,
    addedOn: "2026-10-05",
  },
  {
    // Male/Watch-09 · price list: "Rolex Oyster Perpetual Chronograph", Rs 3,800
    slug: "sienna-chrono",
    name: "Everon Sienna Chronograph",
    category: "men",
    price: 3800,
    images: test("sienna-chrono", 6),
    imageLabels: studio,
    badges: ["new"],
    colour: "Chocolate / Rose gold",
    short: "Chocolate dial, rose-gold case and a black tachymeter bezel.",
    description:
      "Sienna mixes a rich chocolate dial with a rose-gold case and a black tachymeter bezel. Three sub-dials give it a racing look, and the black rubber strap keeps it comfortable all day.",
    highlights: ["Chocolate dial with three sub-dials", "Rose-gold tone case, black tachymeter bezel", "Black rubber strap"],
    specs: [
      { label: "Case", value: "Round, rose-gold tone, black tachymeter bezel" },
      { label: "Dial", value: "Chocolate with three sub-dials" },
      { label: "Strap", value: "Black rubber" },
      box,
    ],
    inStock: true,
    addedOn: "2026-12-09",
  },
  {
    // Male/Watch-10 · price list: "Grey watch, belt and dial", Rs 1,900
    slug: "graphite-skeleton",
    name: "Everon Graphite Skeleton",
    category: "men",
    price: 1900,
    images: test("graphite-skeleton", 6),
    imageLabels: studio,
    badges: [],
    colour: "Grey / Grey strap",
    short: "Open grey dial with the parts inside on show, on a grey strap.",
    description:
      "Graphite shows its workings. The open-worked grey dial reveals the parts beneath, with a round open window at six, in a brushed grey case with exposed screws and a soft grey strap.",
    highlights: ["Open-worked dial shows the parts inside", "Brushed grey case with exposed screws", "Soft grey strap"],
    specs: [
      { label: "Case", value: "Round, brushed grey, screwed bezel" },
      { label: "Dial", value: "Grey, open-worked" },
      { label: "Strap", value: "Grey strap" },
      box,
    ],
    inStock: true,
    addedOn: "2026-11-18",
  },
  {
    // Male/Watch-11 · price list: "Rolex DateJust dark blue dial", Rs 2,250
    slug: "admiral",
    name: "Everon Admiral",
    category: "men",
    price: 2250,
    images: test("admiral", 5),
    imageLabels: ["Front view", "On the wrist", "On slate", "Side view", "Flat lay"],
    badges: [],
    colour: "Royal blue / Steel",
    short: "Royal-blue dial with crystal markers on a polished steel bracelet.",
    description:
      "Admiral keeps it classic: a deep blue sunburst dial with crystal hour markers and a date window, a smooth polished bezel and a rounded steel bracelet.",
    highlights: ["Blue sunburst dial with crystal markers", "Smooth polished bezel", "Rounded steel bracelet"],
    specs: [
      { label: "Case", value: "Round, polished steel, smooth bezel" },
      { label: "Dial", value: "Blue sunburst, crystal markers, date window" },
      { label: "Strap", value: "Steel bracelet" },
      box,
    ],
    inStock: true,
    addedOn: "2026-10-16",
  },
  {
    // Male/Watch-12 · price list: "Rolex Oyster Perpetual with showing date" (Day-Date dial), Rs 2,300
    slug: "regent",
    name: "Everon Regent",
    category: "men",
    price: 2300,
    images: test("regent", 6),
    imageLabels: studio,
    badges: [],
    colour: "Royal blue / Crystal-set steel",
    short: "Blue dial in a crystal bezel, on a crystal-set bracelet.",
    description:
      "Regent is made to shine. A row of crystals circles the deep blue dial, more crystals run down the bracelet, and slim baton markers with a date window keep it easy to read.",
    highlights: ["Crystal-set bezel around a blue dial", "Crystal-set bracelet", "Date window"],
    specs: [
      { label: "Case", value: "Round, steel with a crystal bezel" },
      { label: "Dial", value: "Blue sunburst, baton markers, date window" },
      { label: "Strap", value: "Steel bracelet with crystal-set links" },
      box,
    ],
    inStock: true,
    addedOn: "2026-11-10",
  },
  {
    // Male/Watch-13 · price list: "Dark green dial and grey steel belt", Rs 2,650
    slug: "jade",
    name: "Everon Jade",
    category: "men",
    price: 2650,
    images: test("jade", 6),
    imageLabels: studio,
    badges: [],
    colour: "Green / Steel",
    short: "Brushed green dial and a sleek steel bracelet.",
    description:
      "Jade is clean and modern: a brushed green dial with slim steel hands and markers, a small date window and a smooth case that flows into its steel bracelet.",
    highlights: ["Brushed green dial, minimal markers", "Smooth case that flows into the bracelet", "Date window"],
    specs: [
      { label: "Case", value: "Round, brushed steel" },
      { label: "Dial", value: "Green brushed texture, date window" },
      { label: "Strap", value: "Steel bracelet, fold-over clasp" },
      box,
    ],
    inStock: true,
    addedOn: "2026-11-06",
  },
  {
    // Male/Watch-14 · price list: "Auliter", Rs 1,200
    slug: "phantom",
    name: "Everon Phantom",
    category: "men",
    price: 1200,
    images: test("phantom", 6),
    imageLabels: studio,
    badges: ["new"],
    colour: "Clear / Black rubber",
    short: "See-through tonneau case with an open dial and black rubber strap.",
    description:
      "Phantom turns heads with a see-through tonneau case that shows off the layered open dial inside. Green and red accents add colour, and the black rubber strap keeps it light and comfortable.",
    highlights: ["See-through tonneau case", "Layered open dial with green and red accents", "Light black rubber strap"],
    specs: [
      { label: "Case", value: "Tonneau shape, clear see-through case" },
      { label: "Dial", value: "Open, layered, green and red accents" },
      { label: "Strap", value: "Black rubber, pin buckle" },
      box,
    ],
    inStock: true,
    addedOn: "2026-12-09",
  },

  // ── Women ────────────────────────────────────────────────────────────
  {
    // Female/Watch-01 · price list: Rs 2,400
    slug: "blush",
    name: "Everon Blush",
    category: "women",
    price: 2400,
    images: test("blush", 6),
    imageLabels: studio,
    badges: ["bestseller"],
    colour: "Pink / Steel",
    short: "Soft pink octagonal dial on a slim steel bracelet.",
    description:
      "Blush is everyday elegance. A soft pink sunburst dial with crystal markers sits in a neat octagonal steel case, on a slim, flexible bracelet that suits smaller wrists.",
    highlights: ["Pink sunburst dial with crystal markers", "Octagonal steel case", "Slim steel bracelet"],
    specs: [
      { label: "Case", value: "Octagonal, steel" },
      { label: "Dial", value: "Pink sunburst, crystal markers" },
      { label: "Strap", value: "Slim steel bracelet" },
      box,
    ],
    inStock: true,
    addedOn: "2026-11-04",
  },
  {
    // Female/Watch-02 (two photo sets of the same watch) · price list: Rs 1,600
    slug: "frost",
    name: "Everon Frost",
    category: "women",
    price: 1600,
    images: test("frost", 12),
    imageLabels: [...studio, "On a cream cushion", "Worn with black", "Crystals up close", "Side profile", "On dark slate", "Flat lay on stone"],
    badges: ["new"],
    colour: "Silver / Crystal-set",
    short: "Crystal-covered dial, bezel and bracelet with rose-gold accents.",
    description:
      "Frost is all sparkle. Crystals cover the dial, ring the octagonal bezel and line the bracelet links, with Roman numerals and rose-gold hands and crown for a touch of warmth.",
    highlights: ["Crystal-covered dial and bezel", "Crystal-set bracelet links", "Rose-gold tone hands and crown"],
    specs: [
      { label: "Case", value: "Octagonal, silver tone, crystal bezel" },
      { label: "Dial", value: "Crystal-covered, Roman numerals" },
      { label: "Strap", value: "Crystal-set bracelet" },
      box,
    ],
    inStock: true,
    addedOn: "2026-12-09",
  },
  {
    // Female/Watch-03 · price list: Rs 2,200
    slug: "luna",
    name: "Everon Luna",
    category: "women",
    price: 2200,
    images: test("luna", 6),
    imageLabels: studio,
    badges: ["new"],
    colour: "Silver / Moon & star",
    short: "Crescent moon and star bracelet with a clean silver dial.",
    description:
      "Luna is a piece of jewellery that tells the time. A crescent moon and a star, set with crystals, sit on either side of a clean silver dial, on a fine steel bracelet.",
    highlights: ["Crystal crescent moon and star links", "Clean silver dial", "Fine steel bracelet"],
    specs: [
      { label: "Case", value: "Round, silver tone" },
      quartz,
      { label: "Dial", value: "Silver sunburst, crystal markers" },
      { label: "Strap", value: "Steel bracelet with crescent and star links" },
      box,
    ],
    inStock: true,
    addedOn: "2026-12-09",
  },
  {
    // Female/Watch-04 · price list: "Nilons", Rs 1,500
    slug: "rose-halo",
    name: "Everon Rose Halo",
    category: "women",
    price: 1500,
    images: test("rose-halo", 6),
    imageLabels: studio,
    badges: [],
    colour: "Rose gold / Black",
    short: "Rose-gold dial ringed in black on a crystal-trimmed bracelet.",
    description:
      "Rose Halo frames a rose-gold dial with crystal markers inside a glossy black ring. Open loops join the case to a slim rose-gold bracelet lined with crystals.",
    highlights: ["Rose-gold dial inside a glossy black ring", "Crystal hour markers", "Rose-gold bracelet with crystal trim"],
    specs: [
      { label: "Case", value: "Round, rose-gold tone, black ring" },
      quartz,
      { label: "Dial", value: "Rose-gold sunburst, crystal markers" },
      { label: "Strap", value: "Rose-gold tone bracelet with crystal trim" },
      box,
    ],
    inStock: true,
    addedOn: "2026-10-22",
  },
  {
    // Female/Watch-05 · price list: "Goderea Quartz", Rs 2,400 (matched by elimination; confirm)
    // TODO: confirm whether the jewellery in the photos comes with the watch.
    slug: "belle",
    name: "Everon Belle",
    category: "women",
    price: 2400,
    images: test("belle", 6),
    imageLabels: ["On a cushion, with jewellery", "Worn", "Dial close-up", "With matching jewellery", "On slate", "Flat lay"],
    badges: [],
    colour: "Rose gold",
    short: "Square rose-gold case with Roman numerals.",
    description:
      "Belle has a square rose-gold case with a soft champagne dial and Roman numerals, on a chunky rose-gold link bracelet. Pictured with matching rose-gold jewellery for an easy gift idea.",
    highlights: ["Square rose-gold case", "Champagne dial with Roman numerals", "Chunky rose-gold link bracelet"],
    specs: [
      { label: "Case", value: "Square, rose-gold tone" },
      quartz,
      { label: "Dial", value: "Champagne, Roman numerals" },
      { label: "Strap", value: "Rose-gold tone link bracelet" },
      box,
    ],
    inStock: true,
    addedOn: "2026-11-14",
  },
  {
    // Female/Watch-06 · price list: Rs 1,500
    slug: "emerald-royale",
    name: "Everon Emerald Royale",
    category: "women",
    price: 1500,
    images: test("emerald-royale", 6),
    imageLabels: studio,
    badges: [],
    colour: "Green / Rose gold",
    short: "Emerald dial in a ring of crystals on a rose-gold bracelet.",
    description:
      "Emerald Royale sets a textured green dial with three small sub-dials inside a ring of crystals. The rose-gold case and bracelet give it a rich, festive look.",
    highlights: ["Textured emerald dial with three sub-dials", "Ring of crystals around the dial", "Rose-gold tone case and bracelet"],
    specs: [
      { label: "Case", value: "Round, rose-gold tone, crystal ring" },
      { label: "Dial", value: "Green, textured, three sub-dials" },
      { label: "Strap", value: "Rose-gold tone bracelet" },
      box,
    ],
    inStock: true,
    addedOn: "2026-11-20",
  },
  {
    // Female/Watch-07 · price list: Rs 2,000
    slug: "bordeaux",
    name: "Everon Bordeaux",
    category: "women",
    price: 2000,
    images: test("bordeaux", 6),
    imageLabels: studio,
    badges: [],
    colour: "Burgundy / Gold",
    short: "Burgundy sunburst dial in a slim rectangular gold case.",
    description:
      "Bordeaux is a modern classic: a rich burgundy sunburst dial with slim gold markers in a rectangular gold case with cut corners, on a smooth gold bracelet.",
    highlights: ["Burgundy sunburst dial", "Rectangular gold-tone case with cut corners", "Smooth gold-tone bracelet"],
    specs: [
      { label: "Case", value: "Rectangular, gold tone, cut corners" },
      { label: "Dial", value: "Burgundy sunburst, gold markers" },
      { label: "Strap", value: "Gold-tone bracelet" },
      box,
    ],
    inStock: true,
    addedOn: "2026-10-30",
  },
  {
    // Female/Watch-08 · price list: Rs 1,800
    slug: "grace",
    name: "Everon Grace",
    category: "women",
    price: 1800,
    images: test("grace", 6),
    imageLabels: studio,
    badges: [],
    colour: "Silver",
    short: "Oval silver dial with Arabic numerals on a fine steel bracelet.",
    description: "Grace has a vintage feel: an oval silver dial with Arabic numerals in a polished oval case, on a fine, flexible steel bracelet.",
    highlights: ["Oval case and dial", "Arabic numerals", "Fine steel bracelet"],
    specs: [
      { label: "Case", value: "Oval, polished silver tone" },
      { label: "Dial", value: "Silver, Arabic numerals" },
      { label: "Strap", value: "Steel bracelet" },
      box,
    ],
    inStock: true,
    addedOn: "2026-09-26",
  },
  {
    // Female/Watch-09 · price list: "Bubble time", Rs 1,800
    slug: "petal",
    name: "Everon Petal",
    category: "women",
    price: 1800,
    images: test("petal", 6),
    imageLabels: studio,
    badges: [],
    colour: "Pink / Silver",
    short: "Pink oval dial ringed with crystals on a steel bracelet.",
    description: "Petal has a soft pink oval dial with a butterfly motif, framed by a full ring of crystals, on a polished steel bracelet.",
    highlights: ["Pink oval dial with a butterfly motif", "Crystal-set bezel", "Polished steel bracelet"],
    specs: [
      { label: "Case", value: "Oval, silver tone, crystal bezel" },
      { label: "Dial", value: "Pink, butterfly motif" },
      { label: "Strap", value: "Steel bracelet" },
      box,
    ],
    inStock: true,
    addedOn: "2026-10-18",
  },
  {
    // Female/Watch-10 · price list: "Bubble Time Golden", Rs 1,700
    slug: "soleil",
    name: "Everon Soleil",
    category: "women",
    price: 1700,
    images: test("soleil", 6),
    imageLabels: studio,
    badges: [],
    colour: "Gold / White",
    short: "Gold tonneau case with a wave-pattern dial and crystal accents.",
    description:
      "Soleil is pure gold glamour: a tonneau case with a white wave-pattern dial, crystal clusters above and below it, and a sculpted gold link bracelet.",
    highlights: ["White wave-pattern dial", "Crystal clusters on the case", "Sculpted gold-tone link bracelet"],
    specs: [
      { label: "Case", value: "Tonneau, gold tone, crystal accents" },
      { label: "Dial", value: "White, wave pattern" },
      { label: "Strap", value: "Gold-tone link bracelet" },
      box,
    ],
    inStock: true,
    addedOn: "2026-10-02",
  },
  {
    // Female/Watch-12 · price list: "Remanta", Rs 1,900
    slug: "empress",
    name: "Everon Empress",
    category: "women",
    price: 1900,
    images: test("empress", 6),
    imageLabels: studio,
    badges: ["bestseller"],
    colour: "Gold / Crystal-set",
    short: "Gold watch covered in crystals, with Roman numerals.",
    description:
      "Empress is made for celebrations: a crystal-covered gold dial with Roman numerals, a crystal bezel and crystal-set bracelet links, all in warm gold.",
    highlights: ["Crystal-covered gold dial with Roman numerals", "Crystal-set bezel", "Crystal-set gold-tone bracelet"],
    specs: [
      { label: "Case", value: "Round, gold tone, crystal bezel" },
      quartz,
      { label: "Dial", value: "Crystal-covered gold, Roman numerals" },
      { label: "Strap", value: "Gold-tone bracelet with crystal-set links" },
      box,
    ],
    inStock: true,
    addedOn: "2026-11-08",
  },

  // ── Couple sets ──
  {
    // Couple/Watch-01 · price list: "Bolun Yellow Bracelet", Rs 2,000
    slug: "eclipse-gold-pair",
    name: "Everon Eclipse Gold Pair",
    category: "couple",
    price: 2000,
    images: test("eclipse-gold-pair", 6),
    imageLabels: pairShots,
    badges: [],
    colour: "Black / Gold",
    short: "His-and-hers pair in black and gold with crystal markers.",
    description:
      "Eclipse pairs deep black dials with gold hands and crystal markers. Black and gold links give both watches a smooth, glossy finish, in a larger size for him and a smaller one for her.",
    highlights: ["Black dials with crystal markers", "Black and gold link bracelets", "A larger watch for him, a smaller one for her"],
    specs: [
      { label: "Case", value: "Round, gold tone" },
      quartz,
      { label: "Dial", value: "Black, crystal markers" },
      { label: "Strap", value: "Black and gold-tone link bracelets" },
      pairBox,
    ],
    inStock: true,
    addedOn: "2026-11-12",
  },
  {
    // Couple/Watch-02 · price list: "Bolun Grey Bracelet", Rs 2,000
    slug: "eclipse-steel-pair",
    name: "Everon Eclipse Steel Pair",
    category: "couple",
    price: 2000,
    images: test("eclipse-steel-pair", 6),
    imageLabels: pairShots,
    badges: [],
    colour: "Black / Steel",
    short: "His-and-hers pair in black and steel with rose-gold hands.",
    description: "Eclipse Steel is the cooler twin of Eclipse: black dials with rose-gold hands and crystal markers, on black and steel link bracelets.",
    highlights: ["Black dials with rose-gold hands", "Crystal hour markers", "Black and steel link bracelets"],
    specs: [
      { label: "Case", value: "Round, steel" },
      quartz,
      { label: "Dial", value: "Black, rose-gold hands, crystal markers" },
      { label: "Strap", value: "Black and steel link bracelets" },
      pairBox,
    ],
    inStock: true,
    addedOn: "2026-11-12",
  },
  {
    // Couple/Watch-03 · price list: "Quantlon", Rs 3,400
    slug: "golden-hour-pair",
    name: "Everon Golden Hour Pair",
    category: "couple",
    price: 3400,
    images: test("golden-hour-pair", 6),
    imageLabels: pairShots,
    badges: ["new"],
    colour: "Gold / White",
    short: "All-gold pair with white dials and crystal markers.",
    description:
      "Golden Hour is a classic all-gold pair. Crisp white dials with crystal markers and date windows sit in polished gold cases, on matching gold bracelets.",
    highlights: ["White dials with crystal markers", "Date window on both", "Matching gold-tone bracelets"],
    specs: [
      { label: "Case", value: "Round, gold tone" },
      quartz,
      { label: "Dial", value: "White, crystal markers, date window" },
      { label: "Strap", value: "Gold-tone bracelets" },
      pairBox,
    ],
    inStock: true,
    addedOn: "2026-12-09",
  },
  {
    // Couple/Watch-04 · price list: "Crystal Time pink dial", Rs 2,000
    slug: "rose-noir-pair",
    name: "Everon Rose Noir Pair",
    category: "couple",
    price: 2000,
    images: test("rose-noir-pair", 6),
    imageLabels: pairShots,
    badges: ["bestseller"],
    colour: "Rose gold / Black",
    short: "Rose-gold dials on black and rose-gold bracelets.",
    description:
      "Rose Noir sets warm rose-gold dials with crystal markers against black and rose-gold two-tone bracelets. Numbered bezels add a sporty touch, and together they make an anniversary gift that's easy to love.",
    highlights: ["Rose-gold dials with crystal markers", "Numbered rose-gold bezels", "Black and rose-gold two-tone bracelets"],
    specs: [
      { label: "Case", value: "Round, black, rose-gold numbered bezel" },
      { label: "Dial", value: "Rose gold, crystal markers" },
      { label: "Strap", value: "Black and rose-gold two-tone bracelets" },
      pairBox,
    ],
    inStock: true,
    addedOn: "2026-10-26",
  },
  {
    // Couple/Watch-05 · price list: "black flat dial", Rs 2,000 (the only dial with no brand name)
    slug: "regal-pair",
    name: "Everon Regal Pair",
    category: "couple",
    price: 2000,
    images: test("regal-pair", 6),
    imageLabels: pairShots,
    badges: [],
    colour: "Black / Gold",
    short: "Black dials with gold Roman numerals on two-tone bracelets.",
    description:
      "Regal brings black textured dials with gold Roman numerals and crystal accents, in gold bezels on black and gold two-tone bracelets. Smart enough for weddings, easy enough for every day.",
    highlights: ["Black textured dials with gold Roman numerals", "Gold bezels", "Black and gold two-tone bracelets"],
    specs: [
      { label: "Case", value: "Round, black with a gold-tone bezel" },
      { label: "Dial", value: "Black textured, gold Roman numerals" },
      { label: "Strap", value: "Black and gold two-tone bracelets" },
      pairBox,
    ],
    inStock: true,
    addedOn: "2026-10-10",
  },
  {
    // Couple/Watch-06 · price list: "Rolex Oyster Perpetual DateJust", Rs 2,100
    slug: "onyx-pair",
    name: "Everon Onyx Pair",
    category: "couple",
    price: 2100,
    images: test("onyx-pair", 6),
    imageLabels: pairShots,
    badges: ["bestseller"],
    colour: "All black",
    short: "Matching all-black pair with fluted bezels and crystal markers.",
    description:
      "Onyx is a classic shape in a bold all-black finish. Fluted bezels, crystal hour markers and link bracelets make a pair that looks sharp together and just as good apart.",
    highlights: ["All-black finish, case to clasp", "Fluted bezels and crystal markers", "Black link bracelets"],
    specs: [
      { label: "Case", value: "Round, black, fluted bezel" },
      { label: "Dial", value: "Black, crystal markers, date window" },
      { label: "Strap", value: "Black link bracelets" },
      pairBox,
    ],
    inStock: true,
    addedOn: "2026-09-28",
  },
  {
    // Couple/Watch-07 · price list: "Crystal Time black dial", Rs 1,900
    // (this folder's photos changed on 2026-12-09: the red-and-white "Crimson Pair" it held before is gone)
    slug: "midnight-pair",
    name: "Everon Midnight Pair",
    category: "couple",
    price: 1900,
    images: test("midnight-pair", 6),
    imageLabels: pairShots,
    badges: ["new"],
    colour: "Black / Gold",
    short: "Black dials and fluted gold bezels on black and gold bracelets.",
    description:
      "Midnight pairs glossy black dials and gold baton markers with fluted gold bezels. Black and gold two-tone bracelets finish a classic look, in a larger size for him and a smaller one for her.",
    highlights: ["Black dials with gold baton markers", "Fluted gold-tone bezels", "Black and gold two-tone bracelets"],
    specs: [
      { label: "Case", value: "Round, black, fluted gold-tone bezel" },
      quartz,
      { label: "Dial", value: "Black, gold baton markers" },
      { label: "Strap", value: "Black and gold two-tone bracelets" },
      pairBox,
    ],
    inStock: true,
    addedOn: "2026-12-11",
  },
  {
    // Couple/Watch-08 · price list: "Crystal Time White Dial", Rs 1,950
    slug: "ivory-pair",
    name: "Everon Ivory Pair",
    category: "couple",
    price: 1950,
    images: test("ivory-pair", 6),
    imageLabels: ["Both watches", "Worn together", "Dial close-up", "Side angle", "On slate", "Flat lay"],
    badges: ["new"],
    colour: "White / Black & gold",
    short: "Crisp white dials in fluted gold bezels, on black and gold bracelets.",
    description:
      "Ivory sets bright white dials with gold baton markers inside fluted gold bezels, on black and gold two-tone bracelets. The light dials are easy to read and look smart from morning to evening.",
    highlights: ["White dials with gold baton markers", "Fluted gold-tone bezels", "Black and gold two-tone bracelets"],
    specs: [
      { label: "Case", value: "Round, black, fluted gold-tone bezel" },
      quartz,
      { label: "Dial", value: "White, gold baton markers" },
      { label: "Strap", value: "Black and gold two-tone bracelets" },
      pairBox,
    ],
    inStock: true,
    addedOn: "2026-12-11",
  },
  {
    // Couple/Watch-09 · price list: "Crystal Time Arabic", Rs 1,950
    slug: "sultan-pair",
    name: "Everon Sultan Pair",
    category: "couple",
    price: 1950,
    images: test("sultan-pair", 6),
    imageLabels: pairShots,
    badges: ["new"],
    colour: "Matte black",
    short: "Matte black pair with Arabic numerals on the dials.",
    description:
      "Sultan is all matte black, from the eight-sided cases to the link bracelets. Silver Arabic numerals and hands stand out on the black dials, for a bold pair with a touch of tradition.",
    highlights: ["Arabic numerals on black dials", "Eight-sided matte black cases", "Matte black link bracelets"],
    specs: [
      { label: "Case", value: "Eight-sided, matte black" },
      quartz,
      { label: "Dial", value: "Black, silver Arabic numerals" },
      { label: "Strap", value: "Matte black link bracelets" },
      pairBox,
    ],
    inStock: true,
    addedOn: "2026-12-11",
  },
];

/** Whether anything is on sale (has a `compareAt` price). With nothing on sale, the sale banner,
 * the On Sale page and every link to it are left out. */
export const hasSale = products.some((p) => p.compareAt !== undefined);

export const categories: Record<Category, { title: string; blurb: string }> = {
  men: { title: "Men's Watches", blurb: "Steel, gold and sport: watches built for every day." },
  women: { title: "Women's Watches", blurb: "Rose gold, crystals and fine bracelets, made to be worn daily." },
  couple: { title: "Couple Sets", blurb: "Matching pairs in one gift box, ready for the moments that matter." },
};

export type CollectionSlug = Category | "new-arrivals" | "bestsellers" | "sale";

export const collections: Record<CollectionSlug, { title: string; blurb: string; filter: (p: Product) => boolean }> = {
  men: { ...categories.men, filter: (p) => p.category === "men" },
  women: { ...categories.women, filter: (p) => p.category === "women" },
  couple: { ...categories.couple, filter: (p) => p.category === "couple" },
  "new-arrivals": { title: "New Arrivals", blurb: "The latest additions to the Everon collection.", filter: (p) => p.badges.includes("new") },
  bestsellers: { title: "Bestsellers", blurb: "The watches our customers order most.", filter: (p) => p.badges.includes("bestseller") },
  sale: { title: "On Sale", blurb: "Everon favourites at a lower price, while stock lasts.", filter: (p) => p.compareAt !== undefined },
};

/** The collections that have a page: all of them, except On Sale while nothing is on sale. */
export const liveCollections = (Object.keys(collections) as CollectionSlug[]).filter((slug) => slug !== "sale" || hasSale);

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

export function related(p: Product, n = 4) {
  return products
    .filter((x) => x.slug !== p.slug)
    .sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category))
    .slice(0, n);
}

/**
 * Photos picked for the home page, About page and the site's share picture.
 * Change these when the catalogue changes (any image key from assets/images works).
 */
export const showcase = {
  /**
   * Home hero slides (in order). Either a dark-background photo, which sits on the hero's navy panel
   * faded at the edges, or a cut-out watch on a transparent background (`cutout: true`), which stands
   * on a navy display stand. The stand is placed for cut-outs framed like the Verdant one (watch from
   * 2.9% to 89.1% of the height, its strap end centred 47.7% across; see .podium in globals.css),
   * so check it when the photo changes. `product` is the watch the slide links to.
   */
  hero: [
    { product: "verdant-chrono", image: "products/test/verdant-chrono-hero", alt: "Everon Verdant Chronograph with a green open-worked dial and steel bracelet", cutout: true },
    { product: "corsair", image: "products/test/corsair-hero", alt: "Everon Corsair with a rose-gold case and black rubber strap", cutout: true },
    { product: "rose-noir-pair", image: "products/test/rose-noir-pair-5", alt: "The Everon Rose Noir Pair in black and rose gold, on dark slate" },
  ],
  /** "Shop by Category" tiles sit on light grey: use white-background photos (the white takes the tile colour).
   * A close-up on near-white whose bracelet runs off the frame works too: its edges are faded out. */
  categories: {
    men: "products/test/sovereign-1",
    women: "products/test/frost-3",
    couple: "products/test/regal-pair-3",
    bestsellers: "products/test/celeste-1",
  },
  /** The four watches in "Featured Products". */
  featured: ["sienna-chrono", "blush", "golden-hour-pair", "celeste"],
  /** Sale banner (shown only while something is on sale): a dark close-up, faded into the navy on its right. */
  sale: { image: "products/test/verdant-chrono-5", alt: "The Everon Verdant Chronograph in the studio" },
  /** Faint photo behind the newsletter bar. */
  newsletter: "products/test/graphite-skeleton-5",
  about: { image: "products/test/golden-hour-pair-2", alt: "The Everon Golden Hour Pair worn by a couple" },
  /** The site's share picture (/og/everon.png) for WhatsApp, Facebook and X previews. */
  share: "products/test/verdant-chrono-1",
};
