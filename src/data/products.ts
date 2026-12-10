import type { MarketPrices } from "../utils/market-pricing";

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: "Tops" | "Shirting" | "Bottoms" | "Footwear" | "Accessories";
  price: number;
  description: string;
  details: string[];
  images: string[];
  alt: string;
  sizes: string[];
  colour: string;
  marketPrices?: MarketPrices;
  soldOutSizes?: string[];
  soldOut?: boolean;
  redLabel?: boolean;
};

const cdn = "https://www.osh-mfg.com/cdn/shop/files/";
const image = (file: string) => `${cdn}${file}`;

export const categories = ["All", "Tops", "Shirting", "Bottoms", "Footwear", "Accessories", "Red Label"] as const;

// Product names, current listed prices, available sizes and material notes are taken
// from the live OSH MFG catalogue. Images are served from its Shopify CDN.
export const products: Product[] = [
  {
    id: "rivage-loafers", slug: "rivage-leather-stepper-loafers", name: "Rivage ‘Leather Stepper’ Loafers", category: "Footwear", price: 295,
    description: "A leather stepper loafer made in Portugal, with a Blake-stitched construction.",
    details: ["Italian leather", "Blake stitched", "Made in Portugal"],
    images: [image("Screenshot2025-12-20at8.53.46AM.png?v=1766249631&width=1200"), image("MG_2511.jpg?v=1781485214&width=1200")],
    alt: "Rivage leather loafers", sizes: ["36", "37", "38", "39", "40", "41", "42", "43", "44", "45", "46"], colour: "Black"
  },
  {
    id: "modular-shearling-blouson", slug: "modular-shearling-leather-blouson", name: "Modular Shearling Leather Blouson", category: "Tops", price: 450,
    description: "A full-grain leather blouson with two detachable shearling collars and a lightly quilted lining.",
    details: ["Full-grain leather", "Two shearling collars", "Lightly quilted lining", "Corozo buttons"],
    images: [image("OSH-No-Collar-1-Shopify-3000.jpg?v=1792735381&width=1200"), image("IMG_45912.jpg?v=1768686135&width=1200")],
    alt: "Modular shearling leather blouson", sizes: ["XS", "S", "M", "L", "XL", "XXL"], colour: "Black", redLabel: true
  },
  {
    id: "baby-brim-hat", slug: "wool-baby-brim-hat", name: "Wool ‘Baby Brim’ Hat", category: "Accessories", price: 65,
    description: "A wool cap with a wool felt patch, hand-sewn script and a short brim.",
    details: ["Wool cap", "Wool felt patch", "Hand-sewn script", "Short brim"],
    images: [image("IMG_8400_c02df6a0-7b99-4b68-9eb1-1ce4df0ad80a.jpg?v=1775852686&width=1200"), image("Screenshot2025-11-26at12.42.20PM.png?v=1764207218&width=1200")],
    alt: "Navy wool cap with Osh script", sizes: ["One size"], colour: "Navy"
  },
  {
    id: "cashmere-knit-navy", slug: "cashmere-wool-knit-sweater-navy", name: "Cashmere Wool Knit Sweater", category: "Tops", price: 195,
    description: "A soft V-neck knit made from Australian merino and organic cashmere, with traceable cashmere and a Basolan finish.",
    details: ["70% Australian merino", "30% organic cashmere", "Traceable cashmere", "Basolan finish"],
    images: [image("Navy.jpg?v=1792768600&width=1200"), image("blackqz2.jpg?v=1764207200&width=1200")],
    alt: "Navy cashmere wool V-neck sweater", sizes: ["XS", "S", "M", "L", "XL", "XXL"], colour: "Navy"
  },
  {
    id: "cashmere-knit-grey", slug: "cashmere-wool-knit-sweater-grey", name: "Cashmere Wool Knit Sweater", category: "Tops", price: 195,
    description: "A soft V-neck knit made from Australian merino and organic cashmere, with traceable cashmere and a Basolan finish.",
    details: ["70% Australian merino", "30% organic cashmere", "Traceable cashmere", "Basolan finish"],
    images: [image("Grey.jpg?v=1792768584&width=1200"), image("Navy.jpg?v=1792768600&width=1200")],
    alt: "Grey cashmere wool V-neck sweater", sizes: ["XS", "S", "M", "L", "XL", "XXL"], colour: "Grey"
  },
  {
    id: "cashmere-knit-red", slug: "cashmere-wool-knit-sweater-red", name: "Cashmere Wool Knit Sweater", category: "Tops", price: 195,
    description: "A soft V-neck knit made from Australian merino and organic cashmere, with traceable cashmere and a Basolan finish.",
    details: ["70% Australian merino", "30% organic cashmere", "Traceable cashmere", "Basolan finish"],
    images: [image("Red2.jpg?v=1792768533&width=1200"), image("Navy.jpg?v=1792768600&width=1200")],
    alt: "Red cashmere wool V-neck sweater", sizes: ["XS", "S", "M", "L", "XL", "XXL"], colour: "Red"
  },
  {
    id: "inverted-pleat-trousers", slug: "inverted-pleat-trousers", name: "Inverted Pleat Trousers", category: "Bottoms", price: 165,
    description: "Japanese cotton trousers with a cotton half lining, inverted front pockets and a pressed centre crease.",
    details: ["Japanese cotton", "Cotton half lining", "Inverted front pockets", "Pressed centre crease"],
    images: [image("trousres.jpg?v=1792690488&width=1200"), image("10D8DC5E-2FD8-4ABC-8E66-BA1B5F1B067C.jpg?v=1775854920&width=1200")],
    alt: "Black inverted pleat trousers", sizes: ["26", "28", "30", "32", "34", "36"], colour: "Black"
  },
  {
    id: "selvedge-denim", slug: "hard-press-japanese-selvedge-denim", name: "Hard-Press Japanese Selvedge Denim", category: "Bottoms", price: 255,
    description: "A 13.5 oz selvedge denim made from 100% Japanese cotton and woven in Japan, with cotton-bound seams.",
    details: ["13.5 oz selvedge", "100% Japanese cotton", "Woven in Japan", "Cotton-bound seams"],
    images: [image("10D8DC5E-2FD8-4ABC-8E66-BA1B5F1B067C.jpg?v=1775854920&width=1200"), image("trousres.jpg?v=1792690488&width=1200")],
    alt: "Japanese selvedge denim jeans", sizes: ["28", "30", "32", "34", "36"], colour: "Indigo"
  },
  {
    id: "reversible-balmacaan", slug: "reversible-balmacaan-coat", name: "Reversible Balmacaan Coat", category: "Tops", price: 230,
    description: "A reversible coat combining cotton gabardine from Japan with a water-resistant nylon shell.",
    details: ["Cotton gabardine", "Gabardine from Japan", "Water-resistant nylon", "Reversible shell"],
    images: [image("Cameljacketfabrictexturerefinement.png?v=1791221537&width=1200"), image("MG_2511.jpg?v=1781485214&width=1200")],
    alt: "Reversible Balmacaan coat styled on model", sizes: ["XXS", "XS", "S", "M", "L", "XL", "XXL"], colour: "Camel"
  },
  {
    id: "pinstripe-denim-jacket", slug: "pinstriped-japanese-denim-jacket", name: "Pinstriped Japanese Denim Jacket", category: "Tops", price: 170,
    description: "A raw Japanese cotton denim jacket with a light wax finish and dotted pinstripe.",
    details: ["Japanese cotton denim", "Raw denim", "Light wax finish", "Dotted pinstripe"],
    images: [image("JacketRetouched.jpg?v=1751862532&width=1200"), image("Cameljacketfabrictexturerefinement.png?v=1791221537&width=1200")],
    alt: "Navy pinstriped denim jacket", sizes: ["XS", "S", "M", "L", "XL", "XXL"], colour: "Navy", redLabel: true
  },
  {
    id: "blanket-stitch-sage", slug: "wool-knit-blanket-stitch-sage", name: "Wool Knit with Hand-Crafted Blanket Stitching", category: "Tops", price: 150,
    description: "A wool knit finished with hand-sewn blanket stitching in a contrasting yarn.",
    details: ["100% wool", "Hand-sewn blanket stitch", "Contrasting yarn"],
    images: [image("OSH-Blanket-Stitch-Sage_19d20b71-f9c8-4369-b949-7cd7e2e1c173.jpg?v=1795638262&width=1200"), image("front.png?v=1762025940&width=1200")],
    alt: "Sage wool knit with contrast blanket stitching", sizes: ["XS", "S", "M", "L", "XL", "XXL"], colour: "Sage"
  },
  {
    id: "seersucker-oxford-white", slug: "japanese-seersucker-oxford-white", name: "Japanese Seersucker Oxford", category: "Shirting", price: 115,
    description: "A lightweight Japanese seersucker Oxford with a puckered texture and mother-of-pearl buttons.",
    details: ["Japanese seersucker", "Puckered texture", "Lightweight cloth", "Mother-of-pearl buttons"],
    images: [image("9L0A1135_1_3Large.jpg?v=1751592227&width=1200"), image("9L0A1347_1.jpg?v=1751866593&width=1200")],
    alt: "White seersucker Oxford shirt", sizes: [], colour: "White", soldOut: true
  },
  {
    id: "supima-button-down", slug: "supima-cotton-button-down-blue", name: "Supima Cotton Button Down", category: "Shirting", price: 165,
    description: "A Supima cotton button-down woven in Banshu, Japan, using extra-long staple cotton with a soft sheen.",
    details: ["Supima cotton", "Extra-long staple", "Woven in Banshu, Japan", "Soft sheen"],
    images: [image("9L0A1135_1_3Large.jpg?v=1751592227&width=1200"), image("9L0A1347_1.jpg?v=1751866593&width=1200")],
    alt: "Blue Supima cotton button-down shirt", sizes: [], colour: "Blue", soldOut: true
  },
  {
    id: "double-breasted-wool", slug: "double-breasted-wool-jacket", name: "Double-Breasted Wool Jacket", category: "Tops", price: 450,
    description: "A tailored jacket in Super 140s worsted wool with Bemberg cupro lining and a half-canvassed chest.",
    details: ["100% worsted wool", "Super 140s", "Bemberg cupro lining", "Half-canvassed chest"],
    images: [image("MG_2511.jpg?v=1781485214&width=1200"), image("JacketRetouched.jpg?v=1751862532&width=1200")],
    alt: "Double-breasted wool jacket", sizes: ["44", "46", "48", "50", "52"], colour: "Black"
  },
  {
    id: "blue-gradient-sunglasses", slug: "blue-gradient-acetate-sunglasses", name: "Acetate Sunglasses", category: "Accessories", price: 125,
    description: "Acetate sunglasses made with Mazzucchelli acetate and polarized CR-39 lenses.",
    details: ["Mazzucchelli acetate", "Polarized CR-39 lenses", "Blue gradient tint"],
    images: [image("FullSizeRender_VSCO2.jpg?v=1720154003&width=1200"), image("MG_2511.jpg?v=1781485214&width=1200")],
    alt: "Black acetate sunglasses with blue gradient lenses", sizes: ["One size"], colour: "Black / Blue Gradient"
  },
  {
    id: "tortoise-sunglasses", slug: "tortoise-acetate-sunglasses", name: "Acetate Sunglasses", category: "Accessories", price: 125,
    description: "Acetate sunglasses with polarized CR-39 lenses and a tortoiseshell pattern.",
    details: ["Mazzucchelli acetate", "Polarized CR-39 lenses", "Tortoiseshell pattern"],
    images: [image("FullSizeRender_VSCO2.jpg?v=1720154003&width=1200"), image("IMG_8400_c02df6a0-7b99-4b68-9eb1-1ce4df0ad80a.jpg?v=1775852686&width=1200")],
    alt: "Acetate sunglasses", sizes: ["One size"], colour: "Tortoise"
  },
  {
    id: "leather-a2-blouson", slug: "leather-a2-blouson-jacket", name: "Leather A2 Blouson Jacket", category: "Tops", price: 450,
    description: "A supple leather jacket with a fold-down collar and front flap pockets.",
    details: ["Supple brown leather", "Fold-down collar", "Flap pockets"],
    images: [image("IMG_2732.jpg?v=1758753201&width=1200"), image("IMG_45912.jpg?v=1768686135&width=1200")],
    alt: "Dark leather A2 blouson jacket", sizes: [], colour: "Brown", soldOut: true, redLabel: true
  },
  {
    id: "wool-quarter-zip-grey", slug: "wool-quarter-zip-cool-grey", name: "Wool Quarter Zip", category: "Tops", price: 150,
    description: "A medium-weight wool knit with a quarter-zip collar and ribbed cuffs.",
    details: ["Wool knit", "Medium weight", "Quarter-zip collar", "Ribbed cuffs"],
    images: [image("testtest.jpg?v=1764207209&width=1200"), image("blackqz2.jpg?v=1764207200&width=1200")],
    alt: "Cool grey wool quarter zip", sizes: ["XS", "S", "M", "L", "XL", "XXL"], colour: "Cool Grey"
  },
  {
    id: "round-jacket-brown", slug: "round-jacket-brown", name: "Round Jacket", category: "Tops", price: 140,
    description: "A lightly padded jacket with a PU outer, viscose lining and custom metal hardware.",
    details: ["PU outer", "100% viscose lining", "Light padding", "Custom metal hardware"],
    images: [image("9L0A8877.png?v=1769990440&width=1200"), image("IMG_45912.jpg?v=1768686135&width=1200")],
    alt: "Chocolate brown round jacket", sizes: ["XS", "S", "M", "L", "XL", "XXL"], colour: "Chocolate Brown"
  },
  {
    id: "lambskin-tie", slug: "nappa-leather-lambskin-tie", name: "Nappa Leather Lambskin Tie", category: "Accessories", price: 85,
    description: "A hand-made tie in natural-grain Nappa lambskin.",
    details: ["Nappa lambskin", "Natural grain", "Made by hand"],
    images: [image("IMG_2524Large.jpg?v=1762414523&width=1200"), image("9L0A1363_1.jpg?v=1751865622&width=1200")],
    alt: "Black lambskin leather tie", sizes: [], colour: "Black", soldOut: true
  },
  {
    id: "cotton-ribbed-tank-white", slug: "cotton-ribbed-tank-white", name: "Cotton Ribbed Tank", category: "Tops", price: 42,
    description: "A stretch rib tank made from cotton with a little added elastane.",
    details: ["94% cotton", "6% spandex", "Stretch rib knit"],
    images: [image("9L0A1347_1.jpg?v=1751866593&width=1200"), image("9L0A1363_1.jpg?v=1751865622&width=1200")],
    alt: "White cotton ribbed tank top", sizes: ["XS", "S", "M", "L", "XL", "XXL"], colour: "White"
  },
  {
    id: "cotton-ribbed-tank-black", slug: "cotton-ribbed-tank-black", name: "Cotton Ribbed Tank", category: "Tops", price: 42,
    description: "A stretch rib tank made from cotton with a little added elastane.",
    details: ["94% cotton", "6% spandex", "Stretch rib knit"],
    images: [image("9L0A1363_1.jpg?v=1751865622&width=1200"), image("9L0A1347_1.jpg?v=1751866593&width=1200")],
    alt: "Black cotton ribbed tank top", sizes: ["XS", "S", "M", "L", "XL", "XXL"], colour: "Black"
  }
];
