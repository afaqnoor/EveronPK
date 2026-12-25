// Design parameters for the SAMPLE product renders in assets/images/products.
// Each key must match a product slug in src/data/products.ts.
// Swap these renders for real product photos when the catalogue is ready.

export const designs = {
  meridian: {
    size: "m", caseTone: "steel", model: "MERIDIAN",
    dial: ["#2A2F38", "#07090C"], ink: "#E9ECF0", indices: "bar", accent: "#2F6BFF",
    strap: { type: "bracelet", tone: "steel" }, date: true,
  },
  "atlas-chrono": {
    size: "m", caseTone: "steel", model: "CHRONOGRAPH",
    dial: ["#1D3C8F", "#081638"], ink: "#F2F4F7", indices: "bar", accent: "#FF5A36",
    strap: { type: "bracelet", tone: "steel" }, chrono: true, bezel: "tachy",
  },
  heritage: {
    size: "m", caseTone: "steel", model: "HERITAGE",
    dial: ["#FBF8F1", "#E6DFD0"], ink: "#1B1D21", indices: "roman", accent: "#1F5BFF",
    strap: { type: "leather", color: ["#7A4A2A", "#4E2D17"], stitch: "#C9A27A" }, date: true,
  },
  nightline: {
    size: "m", caseTone: "black", model: "NIGHTLINE",
    dial: ["#24272C", "#050607"], ink: "#C9CED6", indices: "bar", accent: "#C9CED6",
    strap: { type: "mesh", tone: "black" },
  },
  voyager: {
    size: "m", caseTone: "steel", model: "VOYAGER",
    dial: ["#2F6B4F", "#0E2A1E"], ink: "#F2F4F7", indices: "arabic", accent: "#E8C46A",
    strap: { type: "leather", color: ["#B07A45", "#7C4F27"], stitch: "#EBD3B0" }, date: true,
  },
  "pulse-sport": {
    size: "m", caseTone: "gunmetal", model: "PULSE SPORT",
    dial: ["#1E2228", "#08090B"], ink: "#F2F4F7", indices: "arabic", accent: "#FF7A1A",
    strap: { type: "rubber", color: ["#2A2D33", "#111215"] }, bezel: "diver",
  },
  aurora: {
    size: "w", caseTone: "rose", model: "AURORA",
    dial: ["#FFF3EE", "#F2CFC2"], ink: "#7A4636", indices: "dot", accent: "#B86A55",
    strap: { type: "mesh", tone: "rose" },
  },
  petal: {
    size: "w", caseTone: "steel", model: "PETAL",
    dial: ["#FFFFFF", "#ECEEF2"], ink: "#2A2D33", indices: "roman", accent: "#D46A8A",
    strap: { type: "leather", color: ["#E8B7B5", "#C98E8C"], stitch: "#FFF1EE" },
  },
  lumiere: {
    size: "w", caseTone: "gold", model: "LUMIERE",
    dial: ["#FFF6DE", "#E9D29A"], ink: "#6B5020", indices: "bar", accent: "#9C7424",
    strap: { type: "bracelet", tone: "gold" }, bezel: "stones",
  },
  celeste: {
    size: "w", caseTone: "steel", model: "CELESTE",
    dial: ["#E9F1FF", "#B9CDF2"], ink: "#1E3566", indices: "dot", accent: "#1F5BFF",
    strap: { type: "mesh", tone: "steel" }, bezel: "stones",
  },
  grace: {
    size: "w", caseTone: "rose", model: "GRACE",
    dial: ["#2A2C31", "#08090B"], ink: "#F3C7B5", indices: "bar", accent: "#F3C7B5",
    strap: { type: "bracelet", tone: "rose" },
  },
};

// Couple sets are composed from two single designs.
export const sets = {
  "together-set": ["meridian", "aurora"],
  "classic-duo": ["heritage", "petal"],
};
