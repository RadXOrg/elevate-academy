/**
 * ELEVATE ACADEMY — site content.
 *
 * Source of truth: https://elevateacademytirana.com/ (read 18 Dec 2026).
 * Everything here is taken from that site and translated from Albanian where needed.
 * Anything the site does not state is marked `placeholder: true` or labelled
 * "to be confirmed" in the UI — replace it with the academy's own information.
 */

export const brand = {
  name: "ELEVATE ACADEMY",
  short: "ELEVATE",
  city: "Tirana",
  /** Client site: "Palestra e arteve marciale për çdo moshë." */
  claim: "A martial arts gym for every age.",
  /** Client site: "Nga 4 vjeç deri te të rriturit…" */
  intro:
    "From age 4 to adults — Elevate Academy is where children learn discipline, young people build character and adults reach their best shape.",
};

export const contact = {
  phone: "+355 68 991 3901",
  phoneHref: "tel:+355689913901",
  phone2: "+355 67 672 9541",
  whatsappHref: "https://wa.me/355676729541",
  email: "elevateacademytirana@gmail.com",
  address: "Square 21, Tirana",
  mapsHref: "https://maps.app.goo.gl/8e8rfGD4ovQXMaMp6",
  instagram: "https://www.instagram.com/elevate__academy",
  hours: [
    { days: "Monday – Friday", time: "10:00 – 22:00" },
    { days: "Saturday – Sunday", time: "Closed" },
  ],
  /** Client site: "Klasa e parë mund të bëhet si provë… pa asnjë detyrim." */
  trial: "Your first class can be a free trial — no obligation. Contact us to arrange your first visit.",
};

export const nav = [
  { label: "Disciplines", href: "#disciplines" },
  { label: "Schedule", href: "#schedule" },
  { label: "Levels", href: "#levels" },
  { label: "Coaches", href: "#coaches" },
  { label: "Journal", href: "#journal" },
  { label: "Contact", href: "#contact" },
];

export type DisciplineKey = "boxing" | "kickboxing" | "taekwondo" | "personal";

export const disciplines: {
  key: DisciplineKey;
  index: string;
  name: string;
  headline: string;
  /** Description paraphrased from the client site. */
  copy: string;
  /** Programme elements, as listed on the client site. */
  includes: string[];
  image: string;
  imageAlt: string;
  /** focal point used for object-position and the camera push */
  focus: string;
}[] = [
  {
    key: "boxing",
    index: "01",
    name: "Boxing",
    headline: "FIND YOUR POWER.",
    copy: "Boxing builds reflexes, coordination and mental strength. Classes cover technique, movement and sparring — for every age and level.",
    includes: ["Technique & stance", "Sparring sessions", "Heavy bag work", "Pad work"],
    image: "/images/elevate/boxing.jpg",
    imageAlt: "A boxer throws a straight right under a single spotlight in the ring",
    focus: "58% 42%",
  },
  {
    key: "kickboxing",
    index: "02",
    name: "Kickboxing",
    headline: "MOVE WITH PURPOSE.",
    copy: "One of the most complete sports — it works the whole body, improves conditioning and teaches self-defence. Classes are open to all levels.",
    includes: ["Kickboxing cardio", "Technique", "Sparring sessions", "Bag & pad work", "Flexibility"],
    image: "/images/elevate/kickboxing.jpg",
    imageAlt: "A kickboxer holds a high roundhouse kick in a dark gym",
    focus: "70% 40%",
  },
  {
    key: "taekwondo",
    index: "03",
    name: "Taekwondo",
    headline: "MASTER YOUR DISCIPLINE.",
    copy: "Ideal for children — it develops discipline, confidence and respect — and highly effective for adults looking for technique and flexibility.",
    includes: ["Forms (poomsae)", "Sparring", "Self-defence", "Belt progression"],
    image: "/images/elevate/taekwondo.jpg",
    imageAlt: "A taekwondo athlete in a white dobok and black belt holds a high side kick under a spotlight",
    focus: "48% 38%",
  },
  {
    key: "personal",
    index: "04",
    name: "Personal Training",
    headline: "BUILT AROUND YOU.",
    copy: "For faster results or specific preparation, one-to-one training is the right choice — a programme fully tailored to you.",
    includes: ["Personalised programme", "Technique focus", "Fight preparation", "Faster progression"],
    image: "/images/elevate/personal.jpg",
    imageAlt: "A coach's hands guide an athlete's fist during a one-to-one session",
    focus: "55% 45%",
  },
];

/**
 * Class schedule, exactly as published on the client site.
 * The site says the schedule is the same every day of the week, and lists the gym as
 * open Monday–Friday (closed at weekends), so classes run Monday–Friday.
 * `level` is empty where the site gives none.
 */
export const schedule: {
  time: string;
  classes: { discipline: "boxing" | "kickboxing" | "taekwondo"; label: string; level?: string }[];
}[] = [
  { time: "10:00 – 11:00", classes: [{ discipline: "boxing", label: "Boxing & Kickboxing", level: "All levels" }] },
  { time: "11:00 – 12:00", classes: [{ discipline: "boxing", label: "Boxing & Kickboxing", level: "All levels" }] },
  { time: "15:00 – 16:00", classes: [{ discipline: "taekwondo", label: "Taekwondo" }] },
  { time: "16:00 – 17:00", classes: [{ discipline: "boxing", label: "Boxing & Kickboxing" }] },
  { time: "17:00 – 18:00", classes: [{ discipline: "boxing", label: "Boxing & Kickboxing", level: "Kids & teens" }] },
  { time: "18:00 – 19:00", classes: [{ discipline: "boxing", label: "Boxing & Kickboxing", level: "Adults" }] },
  { time: "19:00 – 20:00", classes: [{ discipline: "boxing", label: "Boxing & Kickboxing", level: "All levels" }] },
  { time: "20:00 – 21:00", classes: [{ discipline: "boxing", label: "Boxing", level: "Adults" }] },
  { time: "21:00 – 22:00", classes: [{ discipline: "boxing", label: "Boxing & Kickboxing", level: "Adults" }] },
];

/** "Boxing & Kickboxing" sessions belong to both filters. */
export const classMatches = (label: string, filter: DisciplineKey | "all") => {
  if (filter === "all") return true;
  if (filter === "personal") return false;
  if (filter === "boxing") return /boxing/i.test(label) && !/^kickboxing$/i.test(label);
  if (filter === "kickboxing") return /kickboxing/i.test(label);
  return /taekwondo/i.test(label);
};

/**
 * Progression. Only Taekwondo uses belts (the client site lists "belt progression"
 * for Taekwondo only). Boxing and kickboxing progress by level, which the site
 * describes as classes for all levels plus age groups.
 *
 * The belt colours below follow the common World Taekwondo (Kukkiwon) coloured-belt
 * order. PLACEHOLDER — confirm the academy's exact grading sequence.
 */
export const taekwondoBelts = [
  { name: "White", color: "#EEEBE5", message: "The beginning. Stance, respect, the first forms." },
  { name: "Yellow", color: "#E8C547", message: "Foundations settle. Basic kicks and blocks become reliable." },
  { name: "Green", color: "#3E8A52", message: "Power and balance grow. Combinations start to flow." },
  { name: "Blue", color: "#2F5FA7", message: "Technique deepens. Control and timing in sparring." },
  { name: "Red", color: "#C8323C", message: "Precision under pressure. Preparing for black belt." },
  { name: "Black", color: "#141416", message: "Not an ending. The true beginning of the way." },
];
export const beltsArePlaceholder = true;

export const levels = [
  {
    discipline: "Boxing & Kickboxing",
    system: "Levels, not belts",
    steps: [
      { label: "All levels", text: "Open classes through the day where beginners and experienced members train side by side." },
      { label: "Kids & teens", text: "A dedicated 17:00 class for children and teenagers." },
      { label: "Adults", text: "Evening adult classes, including sparring sessions." },
      { label: "Fight preparation", text: "Available through one-to-one personal training." },
    ],
  },
];

export const coaches: {
  name: string;
  role: string;
  experience: string;
  bio: string;
  specialisations: string[];
  image?: string;
  placeholder?: boolean;
}[] = [
  {
    name: "Luis Lusha",
    role: "Head Coach",
    experience: "10 years of experience",
    bio: "Head coach with experience in boxing, kickboxing and MMA. Works with athletes of every level and is known for developing the right technique and mindset. Luis has real experience in the ring.",
    specialisations: ["Boxing", "Kickboxing", "MMA"],
    // The client site shows "Photo coming soon"
  },
  {
    name: "Taekwondo Coach",
    role: "Taekwondo",
    experience: "To be confirmed",
    bio: "Placeholder — add the Taekwondo coach's name, experience and grade. The client site does not list this coach yet.",
    specialisations: ["Taekwondo"],
    placeholder: true,
  },
];

export const journal: {
  kind: "Event" | "Article";
  date: string;
  title: string;
  text: string;
  href: string;
  readTime?: string;
}[] = [
  {
    kind: "Event",
    date: "26 September 2026",
    title: "Friendly Boxing & Kickboxing Night",
    text: "An evening of 20 boxing bouts at Elevate Academy, Square 21, Tirana — with local businesses sponsoring the ringside.",
    href: "https://elevateacademytirana.com/sponsor",
  },
  {
    kind: "Article",
    date: "For parents",
    title: "Kickboxing for kids: why more and more parents choose it",
    text: "Parents who have seen their child after two or three months in the gym talk not about strikes, but about discipline, confidence and calm.",
    href: "https://elevateacademytirana.com/blog/aktivitete-per-femije-kickbox-benefitet",
    readTime: "7 min read",
  },
  {
    kind: "Article",
    date: "For parents",
    title: "Boxing for kids: what happens to your child after two months of training",
    text: "Calmer, listening better, speaking with confidence — not because they became a 'fighter', but because boxing taught them to work on themselves.",
    href: "https://elevateacademytirana.com/blog/box-per-femije-benefitet-zhvillimi",
    readTime: "8 min read",
  },
];

export const images = {
  exterior: "/images/elevate/exterior.jpg",
  interior: "/images/elevate/interior.jpg",
};
