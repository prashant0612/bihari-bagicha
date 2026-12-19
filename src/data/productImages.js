// Product photography (Unsplash). ProductImage falls back to a designed
// tile if an image ever fails to load, so the grid never breaks.
const u = (id, extra = "") =>
  `https://images.unsplash.com/${id}?q=80&w=900&auto=format&fit=crop${extra}`;

const MARKET = "photo-1488459716781-31db52582fe9";
const focal = (x, y) => `&crop=focalpoint&fp-x=${x}&fp-y=${y}`;

export const HERO_IMAGE = u(MARKET, "&h=700");

export const PRODUCT_IMAGES = {
  parwal: u("photo-1604977042946-1eecc30f269e"),
  kundru: u("photo-1589621316382-008455b857cd"),
  turai: u("photo-1597362925123-77861d3fbac7"),
  lauki: u("photo-1571575173700-afb9492e6a50"),
  "raw-kathal": u(MARKET, focal("0.30", "0.82")),
  kaddu: u(MARKET, focal("0.82", "0.18")),
  "sarson-saag": u("photo-1576045057995-568f588f82fb"),
  "lal-saag": u("photo-1594282486552-05b4d80fbb9f"),
  sahjan: u("photo-1466637574441-749b8f19452f"),
  "shahi-litchi": u(MARKET, focal("0.47", "0.55")),
  "jardalu-aam": u("photo-1553279768-865429fa0078"),
  "katarni-aam": u("photo-1601493700631-2b16ec4b4716"),
  falsa: u("photo-1537640538966-79f369143f8f"),
  jamun: u("photo-1498557850523-fd3d118b962e"),
  singhara: u("photo-1508747703725-719777637510"),
  aamla: u("photo-1547514701-42782101795e"),
  "mithila-makhana": u("photo-1518977676601-b53f82aba655"),
  "fresh-haldi": u("photo-1615485500834-bc10199bc727"),
  "fresh-adrak": u("photo-1506368249639-73a05d6f6488"),
};
