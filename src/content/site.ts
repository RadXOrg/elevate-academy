/**
 * KAIRO DOJO — editable site content.
 *
 * Everything the academy may want to change lives here: programs and age
 * ranges, the belt order, instructor profiles, contact details and image
 * paths. Values wrapped in [square brackets] are placeholders that must be
 * replaced with real information before launch.
 */

export const brand = {
  name: "KAIRO DOJO",
  tagline: "STRENGTH BEGINS WITHIN.",
};

export const nav = [
  { label: "About", href: "#dojo" },
  { label: "Programs", href: "#programs" },
  { label: "Philosophy", href: "#philosophy" },
  { label: "Instructors", href: "#instructors" },
  { label: "Contact", href: "#contact" },
] as const;

export const contact = {
  // Placeholder contact details: replace before launch.
  email: "hello@kairodojo.example",
  phone: "[+00 000 000 000]",
  address: ["[Street address]", "[City, Postcode]"],
  hours: [
    { day: "Mon – Fri", time: "[16:00 – 21:00]" },
    { day: "Saturday", time: "[09:00 – 13:00]" },
  ],
  bookingHref:
    "mailto:hello@kairodojo.example?subject=Book%20my%20first%20class",
};

/**
 * Images are AI-generated placeholders. Swap the files in /public/images
 * (or change these paths) for real photography of the dojo.
 */
export const images = {
  hero: "/images/hero.jpg",
  philosophy: "/images/philosophy.jpg",
  little: "/images/little.jpg",
  junior: "/images/junior.jpg",
  adult: "/images/adult.jpg",
  sensei1: "/images/sensei-1.jpg",
  /** Hands-only placeholder until a real portrait is available. */
  sensei2: "/images/mentor.jpg",
  groupBow: "/images/group-bow.jpg",
  fist: "/images/fist.jpg",
  dojo: "/images/dojo.jpg",
};

export type Program = {
  id: string;
  index: string;
  name: string;
  kanji: string;
  /** Age range: provisional, edit freely. */
  ages: { min: number; max?: number };
  lead: string;
  focus: string[];
  image: string;
  imageAlt: string;
  /** CSS object-position focal point for the panel image. */
  imagePosition?: string;
  /** Layout personality of the panel. */
  layout: "left" | "right" | "bottom";
};

export const programs: Program[] = [
  {
    id: "little-ninjas",
    index: "01",
    name: "Little Ninjas",
    kanji: "芽",
    ages: { min: 4, max: 7 },
    lead: "First steps on the mat. Playful classes that build balance, listening and the joy of moving well.",
    focus: ["Coordination", "Confidence", "Discipline", "Fun & movement"],
    image: images.little,
    imageAlt: "A young student in a white belt stands ready while an instructor watches",
    imagePosition: "62% 40%",
    layout: "left",
  },
  {
    id: "junior-warriors",
    index: "02",
    name: "Junior Warriors",
    kanji: "竹",
    ages: { min: 8, max: 15 },
    lead: "Technique with purpose. Students grow sharper, steadier and more self-assured with every class.",
    focus: ["Personal development", "Technique", "Respect", "Self-confidence"],
    image: images.junior,
    imageAlt: "A teenage karate student throws a high side kick in a dark dojo",
    layout: "right",
  },
  {
    id: "adult-karate",
    index: "03",
    name: "Adult Karate",
    kanji: "山",
    ages: { min: 16 },
    lead: "Train body and mind together. Traditional karate for beginners and experienced practitioners alike.",
    focus: ["Strength", "Focus", "Fitness", "Martial arts mastery"],
    image: images.adult,
    imageAlt: "Two adult karateka practise blocks and punches under a single light",
    imagePosition: "50% 60%",
    layout: "bottom",
  },
];

export const formatAges = (ages: Program["ages"]) =>
  ages.max ? `Ages ${ages.min}–${ages.max}` : `Ages ${ages.min}+`;

export type Belt = {
  name: string;
  color: string;
  /** Colour of text drawn on top of the belt. */
  ink: string;
  message: string;
};

/** Belt order follows the academy's grading rules: edit as needed. */
export const belts: Belt[] = [
  { name: "White", color: "#EEEBE5", ink: "#0B0B0D", message: "Every master began here. Empty cup, open mind." },
  { name: "Yellow", color: "#E8C547", ink: "#0B0B0D", message: "The first light. Stances settle, the body listens." },
  { name: "Orange", color: "#E2772E", ink: "#0B0B0D", message: "Fire in the training. Speed meets control." },
  { name: "Green", color: "#3E8A52", ink: "#FFFFFF", message: "Roots grow deep. Technique becomes instinct." },
  { name: "Brown", color: "#6E4527", ink: "#FFFFFF", message: "Strength refined by patience. Few walk this far." },
  { name: "Black", color: "#141416", ink: "#FFFFFF", message: "Not an ending. The true beginning of the way." },
];

export type Instructor = {
  name: string;
  role: string;
  rank: string;
  experience: string;
  bio: string;
  image: string;
  imageAlt: string;
};

/** Placeholder profiles: replace with real, verified instructor details. */
export const instructors: Instructor[] = [
  {
    name: "[Instructor Name]",
    role: "Head Instructor",
    rank: "[Dan grade]",
    experience: "[00] years teaching",
    bio: "[Short biography: training background, style lineage and teaching philosophy. Add verified certifications only.]",
    image: images.sensei1,
    imageAlt: "Black and white portrait of a karate instructor with folded arms",
  },
  {
    name: "[Instructor Name]",
    role: "Youth Program Lead",
    rank: "[Dan grade]",
    experience: "[00] years teaching",
    bio: "[Short biography: focus on children and junior classes. Add verified certifications only.]",
    image: images.sensei2,
    imageAlt: "An instructor's hands guide a young student's fist",
  },
];

export const gallery = [
  { src: images.dojo, alt: "An empty dojo at dawn with polished wooden floors", caption: "Dōjō — the place of the way", span: "wide" },
  { src: images.fist, alt: "Close-up of a wrapped fist and white gi sleeve", caption: "Seiken — the forefist", span: "tall" },
  { src: images.groupBow, alt: "Students kneel and bow in rows at the start of class", caption: "Rei — the bow that opens every class", span: "wide" },
] as const;
