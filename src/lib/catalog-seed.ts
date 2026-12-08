// Starter catalogue — used to generate supabase/seed.sql and as the offline "demo mode" data
// when no Supabase project is configured. Edit products from /admin once the database is connected.
import type { Gender, Translated } from "./types";

export type SeedCategory = { gender: Gender; slug: string; name: Translated; sort_order: number };
export type SeedProduct = {
  slug: string;
  gender: Gender;
  category: string;
  name: Translated;
  description: Translated;
  details: Translated;
  price: number;
  compare_at_price?: number | null;
  stock: number;
  images: string[];
  colors: { name: Translated; hex: string }[];
  variations: Translated[];
  is_featured?: boolean;
  is_best_seller?: boolean;
  is_new_arrival?: boolean;
};

const img = (f: string) => `/images/watches/${f}.svg`;

export const seedCategories: SeedCategory[] = [
  { gender: "men", slug: "classic", sort_order: 1, name: { fr: "Classiques", en: "Classic", ar: "كلاسيكية" } },
  { gender: "men", slug: "luxury", sort_order: 2, name: { fr: "Luxe", en: "Luxury", ar: "فاخرة" } },
  { gender: "men", slug: "sport", sort_order: 3, name: { fr: "Sport", en: "Sport", ar: "رياضية" } },
  { gender: "men", slug: "minimalist", sort_order: 4, name: { fr: "Minimalistes", en: "Minimalist", ar: "بسيطة" } },
  { gender: "men", slug: "modern", sort_order: 5, name: { fr: "Modernes", en: "Modern", ar: "عصرية" } },
  { gender: "women", slug: "elegant", sort_order: 1, name: { fr: "Élégantes", en: "Elegant", ar: "أنيقة" } },
  { gender: "women", slug: "luxury", sort_order: 2, name: { fr: "Luxe", en: "Luxury", ar: "فاخرة" } },
  { gender: "women", slug: "minimalist", sort_order: 3, name: { fr: "Minimalistes", en: "Minimalist", ar: "بسيطة" } },
  { gender: "women", slug: "fashion", sort_order: 4, name: { fr: "Mode", en: "Fashion", ar: "موضة" } },
  { gender: "women", slug: "classic", sort_order: 5, name: { fr: "Classiques", en: "Classic", ar: "كلاسيكية" } },
];

const C = {
  silver: { name: { fr: "Argent", en: "Silver", ar: "فضي" }, hex: "#C9C9C9" },
  black: { name: { fr: "Noir", en: "Black", ar: "أسود" }, hex: "#0A0A0A" },
  white: { name: { fr: "Blanc", en: "White", ar: "أبيض" }, hex: "#FFFFFF" },
  grey: { name: { fr: "Gris anthracite", en: "Graphite grey", ar: "رمادي داكن" }, hex: "#4A4A4A" },
};
const V = {
  leatherBlack: { fr: "Bracelet cuir noir", en: "Black leather strap", ar: "حزام جلد أسود" },
  leatherGrey: { fr: "Bracelet cuir gris", en: "Grey leather strap", ar: "حزام جلد رمادي" },
  steel: { fr: "Bracelet acier", en: "Steel bracelet", ar: "سوار فولاذي" },
  mesh: { fr: "Bracelet milanais", en: "Milanese mesh", ar: "سوار شبكي ميلاني" },
  rubber: { fr: "Bracelet caoutchouc", en: "Rubber strap", ar: "حزام مطاطي" },
  s36: { fr: "Boîtier 36 mm", en: "36 mm case", ar: "علبة 36 مم" },
  s40: { fr: "Boîtier 40 mm", en: "40 mm case", ar: "علبة 40 مم" },
  s42: { fr: "Boîtier 42 mm", en: "42 mm case", ar: "علبة 42 مم" },
  s28: { fr: "Boîtier 28 mm", en: "28 mm case", ar: "علبة 28 مم" },
  s32: { fr: "Boîtier 32 mm", en: "32 mm case", ar: "علبة 32 مم" },
};

const details = (fr: string[], en: string[], ar: string[]): Translated => ({ fr: fr.join("\n"), en: en.join("\n"), ar: ar.join("\n") });

export const seedProducts: SeedProduct[] = [
  {
    slug: "monaco-classique", gender: "men", category: "classic", price: 4900, stock: 14,
    images: [img("monaco-classic"), img("monaco-classic-2")], colors: [C.white, C.silver], variations: [V.leatherBlack, V.leatherGrey],
    is_featured: true,
    name: { fr: "Monaco Classique", en: "Monaco Classique", ar: "موناكو كلاسيك" },
    description: {
      fr: "Un cadran émaillé blanc, des chiffres romains et une petite seconde à 6 h : l'élégance horlogère dans sa forme la plus pure.",
      en: "A white enamel-style dial, Roman numerals and a small seconds at 6 o'clock — watchmaking elegance in its purest form.",
      ar: "ميناء أبيض بلمسة المينا، أرقام رومانية وعقرب ثوانٍ صغير عند السادسة: أناقة صناعة الساعات في أنقى صورها.",
    },
    details: details(
      ["Mouvement automatique", "Boîtier acier 40 mm", "Verre saphir", "Étanche 50 m", "Bracelet cuir de veau"],
      ["Automatic movement", "40 mm steel case", "Sapphire crystal", "Water resistant to 50 m", "Calfskin leather strap"],
      ["حركة أوتوماتيكية", "علبة فولاذية 40 مم", "زجاج ياقوتي", "مقاومة للماء حتى 50 م", "حزام من جلد العجل"],
    ),
  },
  {
    slug: "heritage-1952", gender: "men", category: "classic", price: 5600, stock: 8,
    images: [img("heritage-roman"), img("monaco-classic")], colors: [C.silver], variations: [V.leatherBlack, V.s40, V.s42],
    name: { fr: "Héritage 1952", en: "Heritage 1952", ar: "هيريتاج 1952" },
    description: {
      fr: "Inspirée des montres de gentleman des années cinquante, avec un cadran argenté soleillé et une minuterie chemin de fer.",
      en: "Inspired by 1950s gentlemen's watches, with a silver sunray dial and a railway minute track.",
      ar: "مستوحاة من ساعات السادة في الخمسينيات، بميناء فضي مشمس ومسار دقائق كلاسيكي.",
    },
    details: details(
      ["Mouvement automatique", "Boîtier acier poli", "Verre saphir bombé", "Étanche 30 m", "Réserve de marche 42 h"],
      ["Automatic movement", "Polished steel case", "Domed sapphire crystal", "Water resistant to 30 m", "42-hour power reserve"],
      ["حركة أوتوماتيكية", "علبة فولاذية مصقولة", "زجاج ياقوتي مقبب", "مقاومة للماء حتى 30 م", "احتياطي طاقة 42 ساعة"],
    ),
  },
  {
    slug: "imperial-chronometre", gender: "men", category: "luxury", price: 12500, compare_at_price: 13900, stock: 5,
    images: [img("imperial-chrono"), img("imperial-chrono-2")], colors: [C.black, C.silver], variations: [V.steel],
    is_featured: true, is_best_seller: true,
    name: { fr: "Impérial Chronomètre", en: "Impérial Chronometer", ar: "إمبريال كرونومتر" },
    description: {
      fr: "Notre pièce maîtresse : boîtier noir satiné, cadran laqué profond et bracelet acier intégré. Une présence affirmée, sans ostentation.",
      en: "Our signature piece: satin black case, deep lacquered dial and integrated steel bracelet. Assertive presence, never ostentatious.",
      ar: "قطعتنا المميزة: علبة سوداء ساتان، ميناء مطلي عميق وسوار فولاذي مدمج. حضور قوي دون تكلّف.",
    },
    details: details(
      ["Mouvement automatique certifié chronomètre", "Boîtier 42 mm traité PVD noir", "Verre saphir anti-reflets", "Étanche 100 m", "Guichet date à 3 h"],
      ["Certified chronometer automatic movement", "42 mm black PVD case", "Anti-reflective sapphire crystal", "Water resistant to 100 m", "Date window at 3 o'clock"],
      ["حركة أوتوماتيكية معتمدة كرونومتر", "علبة 42 مم بطلاء PVD أسود", "زجاج ياقوتي مضاد للانعكاس", "مقاومة للماء حتى 100 م", "نافذة التاريخ عند الثالثة"],
    ),
  },
  {
    slug: "vector-steel", gender: "men", category: "modern", price: 6900, stock: 11,
    images: [img("vector-steel"), img("imperial-chrono-2")], colors: [C.grey, C.black], variations: [V.steel, V.rubber],
    is_new_arrival: true,
    name: { fr: "Vector Acier", en: "Vector Steel", ar: "فيكتور ستيل" },
    description: {
      fr: "Lignes architecturales, cadran anthracite dégradé et finitions alternées brossées-polies pour un style résolument contemporain.",
      en: "Architectural lines, a graduated graphite dial and alternating brushed-polished finishes for a resolutely contemporary look.",
      ar: "خطوط معمارية، ميناء رمادي متدرج ولمسات مصقولة ومصفّاة متناوبة لأسلوب عصري بامتياز.",
    },
    details: details(
      ["Mouvement automatique", "Boîtier acier 41 mm", "Verre saphir", "Étanche 100 m", "Fond transparent"],
      ["Automatic movement", "41 mm steel case", "Sapphire crystal", "Water resistant to 100 m", "Exhibition case back"],
      ["حركة أوتوماتيكية", "علبة فولاذية 41 مم", "زجاج ياقوتي", "مقاومة للماء حتى 100 م", "ظهر شفاف"],
    ),
  },
  {
    slug: "abyss-diver-300", gender: "men", category: "sport", price: 7800, stock: 9,
    images: [img("abyss-diver"), img("abyss-diver-2")], colors: [C.silver, C.black], variations: [V.rubber, V.steel],
    is_best_seller: true, is_featured: true,
    name: { fr: "Abyss Plongée 300", en: "Abyss Diver 300", ar: "أبيس دايفر 300" },
    description: {
      fr: "Une montre de plongée robuste : lunette tournante unidirectionnelle, index luminescents et étanchéité à 300 mètres.",
      en: "A robust dive watch: unidirectional rotating bezel, luminous indices and water resistance to 300 metres.",
      ar: "ساعة غوص متينة: إطار دوّار أحادي الاتجاه، مؤشرات مضيئة ومقاومة للماء حتى 300 متر.",
    },
    details: details(
      ["Mouvement automatique", "Boîtier acier 42 mm", "Lunette céramique unidirectionnelle", "Étanche 300 m", "Index Super-LumiNova"],
      ["Automatic movement", "42 mm steel case", "Unidirectional ceramic bezel", "Water resistant to 300 m", "Super-LumiNova indices"],
      ["حركة أوتوماتيكية", "علبة فولاذية 42 مم", "إطار سيراميك أحادي الاتجاه", "مقاومة للماء حتى 300 م", "مؤشرات مضيئة Super-LumiNova"],
    ),
  },
  {
    slug: "nordic-slim", gender: "men", category: "minimalist", price: 3900, stock: 20,
    images: [img("nordic-slim"), img("nordic-slim-2")], colors: [C.silver, C.black], variations: [V.mesh, V.leatherBlack],
    is_new_arrival: true,
    name: { fr: "Nordic Slim", en: "Nordic Slim", ar: "نورديك سليم" },
    description: {
      fr: "6,5 mm d'épaisseur, quatre index et rien de superflu. Le minimalisme scandinave au poignet.",
      en: "6.5 mm thin, four indices and nothing superfluous. Scandinavian minimalism on the wrist.",
      ar: "بسماكة 6.5 مم، أربعة مؤشرات ولا شيء زائد. البساطة الإسكندنافية على معصمك.",
    },
    details: details(
      ["Mouvement quartz suisse", "Boîtier acier 40 mm ultra-plat", "Verre saphir", "Étanche 30 m"],
      ["Swiss quartz movement", "Ultra-thin 40 mm steel case", "Sapphire crystal", "Water resistant to 30 m"],
      ["حركة كوارتز سويسرية", "علبة فولاذية رفيعة جداً 40 مم", "زجاج ياقوتي", "مقاومة للماء حتى 30 م"],
    ),
  },
  {
    slug: "celeste-perle", gender: "women", category: "luxury", price: 11900, stock: 4,
    images: [img("celeste-pearl"), img("celeste-pearl-2")], colors: [C.white, C.black], variations: [V.steel, V.s32],
    is_featured: true, is_best_seller: true,
    name: { fr: "Céleste Perle", en: "Céleste Pearl", ar: "سيليست بيرل" },
    description: {
      fr: "Lunette sertie, cadran nacré et index perlés : une montre-bijou pensée pour illuminer chaque instant.",
      en: "Set bezel, mother-of-pearl dial and pearl indices — a jewellery watch designed to illuminate every moment.",
      ar: "إطار مرصّع، ميناء من الصدف ومؤشرات لؤلؤية: ساعة مجوهرات صُممت لتضيء كل لحظة.",
    },
    details: details(
      ["Mouvement quartz suisse", "Boîtier acier 32 mm", "Lunette sertie de 48 pierres", "Cadran nacre", "Étanche 30 m"],
      ["Swiss quartz movement", "32 mm steel case", "Bezel set with 48 stones", "Mother-of-pearl dial", "Water resistant to 30 m"],
      ["حركة كوارتز سويسرية", "علبة فولاذية 32 مم", "إطار مرصّع بـ48 حجراً", "ميناء من الصدف", "مقاومة للماء حتى 30 م"],
    ),
  },
  {
    slug: "reine-diamant", gender: "women", category: "elegant", price: 9800, stock: 6,
    images: [img("reine-diamond"), img("celeste-pearl-2")], colors: [C.black], variations: [V.leatherBlack, V.steel],
    is_featured: true,
    name: { fr: "Reine Diamant", en: "Reine Diamond", ar: "رين دايموند" },
    description: {
      fr: "Le contraste absolu du noir et de l'éclat : cadran laqué noir, lunette lumineuse et bracelet cuir satiné.",
      en: "The ultimate contrast of black and brilliance: black lacquered dial, luminous bezel and satin leather strap.",
      ar: "التباين المطلق بين الأسود والبريق: ميناء أسود مطلي، إطار لامع وحزام جلدي ساتان.",
    },
    details: details(
      ["Mouvement quartz suisse", "Boîtier acier 30 mm", "Lunette sertie", "Verre saphir", "Étanche 30 m"],
      ["Swiss quartz movement", "30 mm steel case", "Set bezel", "Sapphire crystal", "Water resistant to 30 m"],
      ["حركة كوارتز سويسرية", "علبة فولاذية 30 مم", "إطار مرصّع", "زجاج ياقوتي", "مقاومة للماء حتى 30 م"],
    ),
  },
  {
    slug: "lumiere-mini", gender: "women", category: "minimalist", price: 3600, stock: 18,
    images: [img("lumiere-mini"), img("lumiere-mini-2")], colors: [C.white, C.grey], variations: [V.mesh, V.s28],
    is_new_arrival: true,
    name: { fr: "Lumière Mini", en: "Lumière Mini", ar: "لوميير ميني" },
    description: {
      fr: "Un petit cadran épuré au poignet fin, porté seul ou accompagné de vos bracelets préférés.",
      en: "A small, pared-back dial for a slender wrist — worn alone or stacked with your favourite bracelets.",
      ar: "ميناء صغير وبسيط لمعصم رقيق، يُلبس وحده أو مع أساورك المفضلة.",
    },
    details: details(
      ["Mouvement quartz", "Boîtier acier 28 mm", "Bracelet milanais ajustable", "Étanche 30 m"],
      ["Quartz movement", "28 mm steel case", "Adjustable Milanese mesh", "Water resistant to 30 m"],
      ["حركة كوارتز", "علبة فولاذية 28 مم", "سوار ميلاني قابل للتعديل", "مقاومة للماء حتى 30 م"],
    ),
  },
  {
    slug: "elle-carree", gender: "women", category: "fashion", price: 4200, stock: 12,
    images: [img("elle-carree"), img("elle-carree-2")], colors: [C.white, C.black], variations: [V.leatherBlack],
    is_new_arrival: true, is_best_seller: true,
    name: { fr: "Elle Carrée", en: "Elle Carrée", ar: "إيل كاريه" },
    description: {
      fr: "Un boîtier rectangulaire d'inspiration Art déco, des chiffres romains graphiques : l'icône mode de la collection.",
      en: "An Art Deco-inspired rectangular case with graphic Roman numerals — the fashion icon of the collection.",
      ar: "علبة مستطيلة مستوحاة من فن الآرت ديكو وأرقام رومانية جريئة: أيقونة الموضة في المجموعة.",
    },
    details: details(
      ["Mouvement quartz suisse", "Boîtier acier 25 × 32 mm", "Verre saphir", "Étanche 30 m"],
      ["Swiss quartz movement", "25 × 32 mm steel case", "Sapphire crystal", "Water resistant to 30 m"],
      ["حركة كوارتز سويسرية", "علبة فولاذية 25 × 32 مم", "زجاج ياقوتي", "مقاومة للماء حتى 30 م"],
    ),
  },
  {
    slug: "solene-classique", gender: "women", category: "classic", price: 4800, stock: 10,
    images: [img("solene-classic"), img("lumiere-mini")], colors: [C.silver], variations: [V.leatherGrey, V.leatherBlack],
    name: { fr: "Solène Classique", en: "Solène Classique", ar: "سولين كلاسيك" },
    description: {
      fr: "La montre classique par excellence, au cadran argenté et au bracelet cuir clair, pour un style intemporel.",
      en: "The quintessential classic watch, with a silver dial and light leather strap for a timeless style.",
      ar: "الساعة الكلاسيكية بامتياز، بميناء فضي وحزام جلدي فاتح لأسلوب خالد.",
    },
    details: details(
      ["Mouvement quartz suisse", "Boîtier acier 32 mm", "Verre saphir", "Étanche 30 m"],
      ["Swiss quartz movement", "32 mm steel case", "Sapphire crystal", "Water resistant to 30 m"],
      ["حركة كوارتز سويسرية", "علبة فولاذية 32 مم", "زجاج ياقوتي", "مقاومة للماء حتى 30 م"],
    ),
  },
  {
    slug: "aurore-acier", gender: "women", category: "elegant", price: 5400, stock: 0,
    images: [img("aurore-steel"), img("celeste-pearl")], colors: [C.silver], variations: [V.steel, V.s32, V.s36],
    name: { fr: "Aurore Acier", en: "Aurore Steel", ar: "أورور ستيل" },
    description: {
      fr: "Un cadran blanc lumineux et un bracelet acier fluide : l'élégance quotidienne, du bureau au dîner.",
      en: "A bright white dial and a fluid steel bracelet — everyday elegance, from the office to dinner.",
      ar: "ميناء أبيض مشرق وسوار فولاذي انسيابي: أناقة يومية من المكتب إلى العشاء.",
    },
    details: details(
      ["Mouvement automatique", "Boîtier acier 32 mm", "Guichet date", "Étanche 50 m"],
      ["Automatic movement", "32 mm steel case", "Date window", "Water resistant to 50 m"],
      ["حركة أوتوماتيكية", "علبة فولاذية 32 مم", "نافذة التاريخ", "مقاومة للماء حتى 50 م"],
    ),
  },
];
