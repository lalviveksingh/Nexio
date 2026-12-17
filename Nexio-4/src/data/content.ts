/**
 * NEXIO Version 4 — central content source.
 *
 * One source of truth for cards, detail sections, filters and enquiry links.
 * Company copy comes from the approved NEXIO description (Version 2). Interactive
 * flat panel hardware/software details come from the supplied product documentation
 * and are presented as CONFIGURATION-DEPENDENT. No supplier/manufacturer names,
 * model numbers or certificates appear anywhere in this file by design.
 *
 * Never invent prices, SKUs, stock, warranty terms, or PC/AIO/TV specifications here.
 */

export type IconKey =
  | "cpu" | "network" | "truck" | "wrench" | "flask" | "touch" | "pen" | "image" | "users" | "plug"
  | "cast" | "book" | "monitor" | "led" | "signage" | "server" | "speaker" | "mount" | "cable" | "laptop"
  | "graduation" | "school" | "building" | "presentation" | "support" | "sparkles" | "shield" | "award"
  | "heart" | "trending" | "pc" | "tablet" | "keyboard" | "landmark" | "briefcase" | "hospital"
  | "quiz" | "clipboard" | "lightbulb" | "settings" | "package" | "wifi" | "camera" | "mic" | "layers"
  | "bot" | "search" | "ruler" | "eye" | "box" | "harddrive" | "target" | "refresh" | "rocket" | "phone";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export type Photo = { src: string; width: number; height: number; alt: string };

/** QA'd photography carried over from Version 2 (see Documentation/ASSET-QA.md). */
export const photos = {
  classroomHero: {
    src: `${BASE}/images/classroom-hero.jpg`,
    width: 1672,
    height: 941,
    alt: "A bright, modern classroom with desks, natural light and a wall-mounted interactive display",
  },
  teacherLesson: {
    src: `${BASE}/images/teacher-lesson.jpg`,
    width: 900,
    height: 694,
    alt: "A teacher explaining a heart diagram on a large interactive display to her students",
  },
  touchWriting: {
    src: `${BASE}/images/touch-writing.jpg`,
    width: 1184,
    height: 866,
    alt: "A hand writing on an interactive display surface with a stylus",
  },
  displayInstalled: {
    src: `${BASE}/images/display-installed.jpg`,
    width: 1100,
    height: 888,
    alt: "A large flat-panel display mounted on a wall in a contemporary building",
  },
  opsConnectivity: {
    src: `${BASE}/images/ops-connectivity.jpg`,
    width: 1200,
    height: 756,
    alt: "Close-up of a compact computing module showing network, USB and HDMI ports",
  },
} satisfies Record<string, Photo>;

/**
 * Business-supplied photography, used exactly as supplied (no resizing or recompression).
 * Files live in public/images/photos under their original names; CSS handles all sizing/cropping.
 */
export type SitePhoto = { file: string; width: number; height: number; alt: string };

export const sitePhotos = {
  smartClassroom: {
    file: "Interactive Heart Anatomy Lesson.jpg",
    width: 1672,
    height: 941,
    alt: "A teacher pointing to an anatomical heart diagram on a wall-mounted interactive flat panel while her students watch from their desks",
  },
  ifpd: {
    file: "Interactive Classroom Display_ Volume Lesson.jpg",
    width: 1448,
    height: 1086,
    alt: "A wall-mounted interactive flat panel in a classroom showing a volume lesson with a 3D box diagram and on-screen tools",
  },
  desktop: {
    file: "Modern Office Desktop with Vibrant Monitor.jpg",
    width: 1448,
    height: 1086,
    alt: "A desktop PC set-up on an office desk: monitor, separate tower, keyboard and mouse",
  },
  aio: {
    file: "Modern All-in-One Office Workspace.jpg",
    width: 1448,
    height: 1086,
    alt: "An all-in-one PC with a built-in camera, keyboard and mouse on an office desk",
  },
  ledtv: {
    file: "Modern Conference Room with Mountain View.jpg",
    width: 1448,
    height: 1086,
    alt: "A large-format LED display showing a mountain landscape on the wall of a corporate conference room",
  },
  aboutTeam: {
    file: "a_crisp_modern_corporate_conference_room_scene_p.png",
    width: 1448,
    height: 1086,
    alt: "A NEXIO team presenting its capabilities on a large interactive display to a client, in a modern meeting room with computers and conferencing equipment",
  },
  peripherals: {
    file: "Modern Black Tech Desk Setup.jpg",
    width: 1448,
    height: 1086,
    alt: "IT peripherals on a desk: keyboard, mouse, headset with microphone, webcam, mini PC and a USB hub",
  },
} as const satisfies Record<string, SitePhoto>;
export type SitePhotoKey = keyof typeof sitePhotos;

/** Custom SVG product renders (see components/ProductArt.tsx). Neutral, unbranded. */
export type ArtKind =
  | "ifpd" | "desktop" | "aio" | "ledtv" | "laptop" | "tablet" | "server" | "minipc" | "thinclient"
  | "workstation" | "peripherals" | "lfd" | "network" | "ops" | "audio" | "mount" | "signage" | "wireless" | "cable";

/* ------------------------------------------------------------------ company */

export const company = {
  intro:
    "NEXIO R&D TECH PRIVATE LIMITED is a technology-driven company focused on IT products, dependable technology solutions, professional services, technical support and services, system solutions and emerging innovation.",
  belief:
    "We bring together technology, creativity and practical expertise to make digital experiences smarter, simpler and more accessible.",
  vision:
    "To become a trusted, forward-thinking brand recognised for innovation, quality, reliability and meaningful impact.",
  mission:
    "To make technology accessible, dependable and valuable through quality products, innovative solutions, reliable services and a customer experience people can count on.",
  promise:
    "To create opportunities, solve challenges, build trust and help people and businesses move forward.",
};

export const pillars = [
  {
    id: "it-products",
    code: "P/01",
    title: "IT Products & Accessories",
    promise: "The right devices and essentials, sourced for you.",
    description: "Computers, peripherals, accessories, electronics and essential technology equipment.",
    points: ["Computers & peripherals", "Accessories & electronics", "Essential technology equipment"],
    icon: "cpu",
  },
  {
    id: "technology-solutions",
    code: "P/02",
    title: "Technology Solutions",
    promise: "Networks and systems planned around how you work.",
    description: "Customised IT solutions spanning networking, infrastructure, system integration and deployment.",
    points: ["Customised IT solutions", "Networking & infrastructure", "System integration & deployment"],
    icon: "network",
  },
  {
    id: "sales-distribution",
    code: "P/03",
    title: "Sales & Distribution",
    promise: "Reliable supply for every scale of organisation.",
    description: "Sourcing and supply of technology products for retail, corporate, institutional and enterprise customers.",
    points: ["Retail", "Corporate", "Institutional", "Enterprise"],
    icon: "truck",
  },
  {
    id: "support-services",
    code: "P/04",
    title: "Technical Support & Services",
    promise: "Installation and after-sales care that keeps things running.",
    description: "Installation, troubleshooting, repair, maintenance and after-sales support.",
    points: ["Installation", "Troubleshooting & repair", "Maintenance", "After-sales support"],
    icon: "wrench",
  },
  {
    id: "research-development",
    code: "P/05",
    title: "Research & Development",
    promise: "Exploring better ways to make technology useful.",
    description: "Exploring ideas, developing products, improving designs and creating future technology solutions.",
    points: ["Exploring ideas", "Product development", "Design improvement"],
    icon: "flask",
  },
] as const satisfies ReadonlyArray<{
  id: string; code: string; title: string; promise: string; description: string; points: readonly string[]; icon: IconKey;
}>;

export const values = [
  { title: "Innovation", text: "Exploring new ideas and better ways to make technology useful.", icon: "sparkles" },
  { title: "Integrity", text: "Working honestly and transparently with every customer and partner.", icon: "shield" },
  { title: "Quality", text: "Choosing and delivering products and services that are built to be dependable.", icon: "award" },
  { title: "Customer First", text: "Shaping every solution around the real needs of the people we serve.", icon: "heart" },
  { title: "Growth", text: "Helping people, institutions and businesses move forward — and growing alongside them.", icon: "trending" },
] as const satisfies ReadonlyArray<{ title: string; text: string; icon: IconKey }>;

export const whyNexio = [
  { title: "One partner, end to end", text: "Products, solutions, installation and support from a single, accountable team.", icon: "support" },
  { title: "Practical expertise", text: "Technology, creativity and hands-on know-how applied to real classrooms and workplaces.", icon: "wrench" },
  { title: "Dependable by design", text: "A focus on quality products and reliable service that keep technology working.", icon: "shield" },
  { title: "Built around you", text: "Customer-first solutions shaped to each institution's and business's needs.", icon: "heart" },
] as const satisfies ReadonlyArray<{ title: string; text: string; icon: IconKey }>;

export const howWeWork = [
  { title: "Understand the requirement", text: "We listen first — your space, users, goals and constraints.", icon: "target" },
  { title: "Recommend the right fit", text: "We propose products and solutions that match the need, not a catalogue.", icon: "lightbulb" },
  { title: "Integrate and deploy", text: "We install, configure and connect everything so it works together.", icon: "settings" },
  { title: "Support and improve", text: "We stay involved with after-sales support, maintenance and upgrades.", icon: "refresh" },
] as const satisfies ReadonlyArray<{ title: string; text: string; icon: IconKey }>;

export const rdFocus = [
  { title: "Explore ideas", text: "Looking at emerging technology and how it could help our customers." },
  { title: "Improve designs", text: "Refining product and solution design based on real-world use." },
  { title: "Develop practical solutions", text: "Turning ideas into technology that solves everyday problems." },
  { title: "Test and refine", text: "Checking, measuring and improving before and after deployment." },
];

/* ------------------------------------------------------------- environments */

export const environments = [
  {
    id: "education",
    title: "Education",
    text: "Schools, colleges, coaching institutes and training centres — interactive classrooms, labs and campus IT.",
    icon: "graduation",
    examples: ["Smart classrooms", "Computer labs", "Lecture halls", "Training rooms"],
  },
  {
    id: "corporate",
    title: "Corporate",
    text: "Meeting rooms, collaboration spaces and presentations, plus the devices and networks behind them.",
    icon: "briefcase",
    examples: ["Meeting rooms", "Collaboration", "Presentations", "Office IT"],
  },
  {
    id: "government",
    title: "Government & institutions",
    text: "Display, computing and infrastructure for public-sector offices, control rooms and institutional buyers.",
    icon: "landmark",
    examples: ["Control & monitoring rooms", "Institutional offices", "Public information displays"],
  },
  {
    id: "healthcare",
    title: "Healthcare",
    text: "Displays and IT for training, presentations, meetings and collaboration in healthcare organisations.",
    icon: "hospital",
    examples: ["Staff training", "Presentations", "Meeting & collaboration"],
  },
] as const satisfies ReadonlyArray<{ id: string; title: string; text: string; icon: IconKey; examples: readonly string[] }>;

/* -------------------------------------------------------------- categories */

export type CategoryGroup = "Displays" | "Classroom & AV" | "IT & Infrastructure";

export type Category = {
  id: string;
  number: string;
  title: string;
  group: CategoryGroup;
  summary: string;
  icon: IconKey;
  art: ArtKind;
  enquiryProduct: string;
  href?: string;
};

/** The ten Version 2 categories — names and order preserved. */
export const categories: Category[] = [
  { id: "interactive-flat-panels", number: "01", title: "Interactive Flat Panel Displays", group: "Displays", summary: "4K interactive touch displays for teaching, presenting and collaboration, in 65, 75 and 86-inch size families.", icon: "monitor", art: "ifpd", enquiryProduct: "Interactive Flat Panel Display", href: "/interactive-flat-panels" },
  { id: "led-display", number: "02", title: "LED Display Solutions", group: "Displays", summary: "LED TVs and large-format displays for classrooms, offices, auditoriums and shared spaces.", icon: "led", art: "ledtv", enquiryProduct: "LED TVs & Large-Format Displays" },
  { id: "digital-signage", number: "03", title: "Digital Signage Displays", group: "Displays", summary: "Screens for notices, wayfinding and information in receptions, corridors and public areas.", icon: "signage", art: "signage", enquiryProduct: "Digital Signage Displays" },
  { id: "ops-computing", number: "04", title: "OPS Computing Solutions", group: "Classroom & AV", summary: "Slot-in computing modules that add a full PC environment to a compatible interactive display.", icon: "server", art: "ops", enquiryProduct: "OPS Computing Solutions" },
  { id: "wireless-sharing", number: "05", title: "Wireless Screen Sharing", group: "Classroom & AV", summary: "Present from laptops, tablets and phones to the room display without reaching for cables.", icon: "cast", art: "wireless", enquiryProduct: "Wireless Screen Sharing" },
  { id: "classroom-audio", number: "06", title: "Classroom Audio Solutions", group: "Classroom & AV", summary: "Clear sound that reaches every seat, so every learner hears the lesson.", icon: "speaker", art: "audio", enquiryProduct: "Classroom Audio Solutions" },
  { id: "mounting-systems", number: "07", title: "Display Mounting Systems", group: "Classroom & AV", summary: "Wall mounts and stands matched to your display, with professional installation.", icon: "mount", art: "mount", enquiryProduct: "Display Mounting Systems" },
  { id: "connectivity-accessories", number: "08", title: "Connectivity & Accessories", group: "IT & Infrastructure", summary: "Cables, adapters and accessories that keep every device connected.", icon: "cable", art: "cable", enquiryProduct: "Connectivity & Accessories" },
  { id: "computers-peripherals", number: "09", title: "Computers & IT Peripherals", group: "IT & Infrastructure", summary: "Desktop PCs, All-in-One PCs, laptops, workstations, servers and the peripherals around them.", icon: "laptop", art: "desktop", enquiryProduct: "Computers & IT Peripherals" },
  { id: "networking-infrastructure", number: "10", title: "Networking & Infrastructure", group: "IT & Infrastructure", summary: "Network planning, infrastructure, system integration and deployment.", icon: "network", art: "network", enquiryProduct: "Networking & Infrastructure" },
];

export const categoryGroups: CategoryGroup[] = ["Displays", "Classroom & AV", "IT & Infrastructure"];

/* ---------------------------------------------------------- product families */

export type ProductFamily = {
  id: string;
  name: string;
  categoryId: Category["id"];
  summary: string;
  art: ArtKind;
  icon: IconKey;
  featured?: boolean;
  status: "published" | "draft" | "archived";
  sortOrder: number;
};

/**
 * Extended computing & display families from the supplied catalogue, nested under
 * the ten categories (no duplicate categories). Descriptions are family-level only:
 * no model CPU/RAM/storage/size/port/OS/warranty data was supplied, so none is shown.
 * TODO(NEXIO): set status to "draft" for any family NEXIO cannot confirm it supplies.
 */
export const productFamilies: ProductFamily[] = [
  { id: "desktop-pcs", name: "Desktop PCs", categoryId: "computers-peripherals", summary: "Reliable performance for business needs — efficient, secure daily operations and long-term productivity.", art: "desktop", icon: "pc", featured: true, status: "published", sortOrder: 1 },
  { id: "all-in-one-pcs", name: "All-in-One PCs", categoryId: "computers-peripherals", summary: "Space-saving integrated design with strong performance for education, office and professional use.", art: "aio", icon: "monitor", featured: true, status: "published", sortOrder: 2 },
  { id: "workstations", name: "Workstations", categoryId: "computers-peripherals", summary: "Higher-performance computing for demanding design, engineering and technical work.", art: "workstation", icon: "cpu", status: "published", sortOrder: 3 },
  { id: "servers", name: "Servers", categoryId: "computers-peripherals", summary: "Server hardware for shared applications, storage and on-premise infrastructure.", art: "server", icon: "harddrive", status: "published", sortOrder: 4 },
  { id: "thin-clients", name: "Thin Clients", categoryId: "computers-peripherals", summary: "Compact, centrally managed endpoints for shared and virtual desktop environments.", art: "thinclient", icon: "box", status: "published", sortOrder: 5 },
  { id: "mini-pcs", name: "Mini PCs", categoryId: "computers-peripherals", summary: "Small-footprint computers for desks, kiosks, signage and space-constrained rooms.", art: "minipc", icon: "box", status: "published", sortOrder: 6 },
  { id: "laptops", name: "Laptops", categoryId: "computers-peripherals", summary: "Portable computing for staff, teachers and teams on the move.", art: "laptop", icon: "laptop", status: "published", sortOrder: 7 },
  { id: "tablets", name: "Tablets", categoryId: "computers-peripherals", summary: "Touch devices for learning, field work and presentation.", art: "tablet", icon: "tablet", status: "published", sortOrder: 8 },
  { id: "it-peripherals", name: "IT Peripherals", categoryId: "computers-peripherals", summary: "Keyboards, mice, monitors and the everyday essentials around every workstation.", art: "peripherals", icon: "keyboard", featured: true, status: "published", sortOrder: 9 },
  { id: "led-tvs", name: "LED TVs", categoryId: "led-display", summary: "Bright, energy-efficient LED displays with clear visuals and modern design for many spaces.", art: "ledtv", icon: "led", featured: true, status: "published", sortOrder: 10 },
  { id: "large-format-displays", name: "Large-Format Displays", categoryId: "led-display", summary: "Large commercial displays for halls, receptions, control rooms and public spaces.", art: "lfd", icon: "led", status: "published", sortOrder: 11 },
];

export const configNote = "Configuration varies by model — request a specification sheet.";

/** Home "product portfolio preview" — five cards. */
export const portfolioPreview: { id: string; title: string; text: string; art: ArtKind; href: string; photo?: SitePhotoKey; position?: string; focus?: readonly [number, number, number] }[] = [
  { id: "ifpd", title: "Interactive Flat Panel Displays", text: "4K touch displays for teaching and collaboration.", art: "ifpd", href: "/interactive-flat-panels", photo: "ifpd", position: "50% 22%" },
  { id: "desktops", title: "Desktop PCs & Workstations", text: "Dependable computing for offices, labs and technical work.", art: "desktop", href: "/products-services#computers-peripherals", photo: "desktop", position: "50% 55%" },
  { id: "aio", title: "All-in-One PCs", text: "Integrated, space-saving PCs for education and office use.", art: "aio", href: "/products-services#computers-peripherals", photo: "aio", position: "50% 55%" },
  { id: "led", title: "LED TVs & Large-Format Displays", text: "Clear, energy-efficient displays for every kind of space.", art: "ledtv", href: "/products-services#led-display", photo: "ledtv", focus: [0.6, 0.45, 1.25] },
  { id: "peripherals", title: "Computing & IT Peripherals", text: "Laptops, tablets, servers, thin clients and accessories.", art: "peripherals", href: "/products-services#computers-peripherals", photo: "peripherals", position: "50% 50%" },
];

/* ------------------------------------------------------------------ services */

export const services = [
  { title: "Consultation & planning", text: "Understanding requirements and planning the right set-up.", icon: "clipboard" },
  { title: "Installation & deployment", text: "Professional installation of displays, devices and networks.", icon: "wrench" },
  { title: "Configuration & integration", text: "Setting up systems so everything works together.", icon: "settings" },
  { title: "Training & onboarding", text: "Helping teachers and teams get confident with new technology.", icon: "users" },
  { title: "On-site & remote support", text: "Troubleshooting and help when something needs attention.", icon: "support" },
  { title: "Maintenance & spares", text: "Annual maintenance and spare parts, where offered.", icon: "package" },
] as const satisfies ReadonlyArray<{ title: string; text: string; icon: IconKey }>;
export const servicesNote = "Services are available as part of a tailored solution and are subject to project scope.";

/* ------------------------------------------------------------- classrooms */

export const classroom = {
  headline: "Smart classrooms. Smarter learning.",
  intro: "Bring teaching, presentation and collaboration together with interactive display technology and a connected classroom set-up.",
};

export const classroomHighlights = [
  { title: "Interactive learning", text: "Touch, write and explore content together at the front of the room.", icon: "touch" },
  { title: "Visual teaching", text: "Images, video and diagrams shown large and clear.", icon: "image" },
  { title: "Participation", text: "Students come forward, answer and contribute.", icon: "users" },
  { title: "Collaboration", text: "Share from compatible devices and work through problems together.", icon: "cast" },
] as const satisfies ReadonlyArray<{ title: string; text: string; icon: IconKey }>;

/** Connected classroom ecosystem — hub + six connected parts. */
export const ecosystem = [
  { title: "Interactive Flat Panel Display", text: "The interactive centre of the classroom.", icon: "monitor" },
  { title: "OPS computing", text: "Slot-in PC module for a full desktop environment.", icon: "server" },
  { title: "Wireless screen sharing", text: "Present from laptops, tablets and phones.", icon: "cast" },
  { title: "Classroom audio", text: "Clear sound that reaches every seat.", icon: "speaker" },
  { title: "Wall mount & installation", text: "Secure mounting, fitted professionally.", icon: "mount" },
  { title: "Connectivity & accessories", text: "Cables, adapters and pens that tie it together.", icon: "cable" },
  { title: "Training & support", text: "Teacher onboarding and after-sales care.", icon: "support" },
] as const satisfies ReadonlyArray<{ title: string; text: string; icon: IconKey }>;

export const teachingWorkflow = [
  { stage: "Before class", title: "Plan and prepare", points: ["Choose a sample lesson", "Prepare slides and content", "Set up a quick quiz"], icon: "clipboard" },
  { stage: "During class", title: "Teach and engage", points: ["Write and annotate", "Present images and video", "Run a live quiz"], icon: "presentation" },
  { stage: "After class", title: "Review and follow up", points: ["Review sample quiz results", "Save the board as an image", "Revisit the lesson"], icon: "refresh" },
] as const satisfies ReadonlyArray<{ stage: string; title: string; points: readonly string[]; icon: IconKey }>;

export const classroomUseCases = [
  { title: "Primary & secondary classrooms", text: "Visual, participative lessons for every subject.", icon: "school" },
  { title: "Higher education & lecture rooms", text: "Large, clear content for bigger rooms and seminars.", icon: "graduation" },
  { title: "Coaching & training rooms", text: "Focused teaching, worked examples and quick checks.", icon: "presentation" },
  { title: "Seminar & collaboration spaces", text: "Shared screens for group work and discussion.", icon: "users" },
] as const satisfies ReadonlyArray<{ title: string; text: string; icon: IconKey }>;

export const classroomCapabilities = [
  { title: "Touch & digital writing", text: "Natural, responsive writing directly on the display.", icon: "pen" },
  { title: "Annotation & highlighting", text: "Mark up lessons, documents and images as you teach.", icon: "touch" },
  { title: "Images, documents & video", text: "Bring existing material straight into the lesson.", icon: "image" },
  { title: "Whiteboard & geometry tools", text: "Unlimited board space, rulers, protractors and shapes.", icon: "ruler" },
  { title: "Quizzes & engagement", text: "Quick checks that get every student involved.", icon: "quiz" },
  { title: "Wireless sharing", text: "Cast from compatible devices — a panel capability; our demo simulates the flow.", icon: "cast" },
  { title: "Conferencing readiness", text: "Audio/video conferencing where the chosen configuration includes camera and microphones.", icon: "camera" },
] as const satisfies ReadonlyArray<{ title: string; text: string; icon: IconKey }>;

/* -------------------------------------------------- interactive flat panels */

export const panelSizes = [
  { id: "65", label: "65-inch", dimensions: "1486 × 909 × 89.9 mm", net: "40 kg", gross: "54 kg", vesa: "500 × 400 mm", power: "≤ 230 W" },
  { id: "75", label: "75-inch", dimensions: "1707 × 1034 × 90.6 mm", net: "55 kg", gross: "76 kg", vesa: "600 × 400 mm", power: "≤ 300 W" },
  { id: "86", label: "86-inch", dimensions: "1953.96 × 1173.62 × 90.6 mm", net: "67 kg", gross: "98 kg", vesa: "800 × 400 mm", power: "≤ 400 W" },
] as const;

export const panelBenefits = [
  { title: "4K UHD display", text: "3840 × 2160 resolution for sharp text and images.", icon: "monitor" },
  { title: "Multi-touch interaction", text: "Several students can write and interact at once.", icon: "touch" },
  { title: "Smooth, zero-gap writing", text: "Ink appears right under the pen tip, like writing on paper.", icon: "pen" },
  { title: "Anti-glare toughened glass", text: "3.2 mm toughened glass, 7H hardness, anti-glare coating.", icon: "shield" },
  { title: "Built-in stereo audio", text: "2 × 20 W speakers for clear sound in the room.", icon: "speaker" },
  { title: "Wireless sharing / BYOD", text: "Cast from laptops, phones and tablets — up to four at once.", icon: "cast" },
  { title: "Android-based smart platform", text: "Built-in apps and tools without connecting a PC.", icon: "layers" },
  { title: "AI-enabled teaching tools", text: "Lesson, quiz and content assistance — where included in the chosen configuration.", icon: "bot" },
] as const satisfies ReadonlyArray<{ title: string; text: string; icon: IconKey }>;

export const featureExplorer: { id: string; title: string; icon: IconKey; intro: string; points: string[] }[] = [
  {
    id: "display",
    title: "Display & touch",
    icon: "monitor",
    intro: "A large, sharp, comfortable display built for daily use in bright rooms.",
    points: ["4K UHD 3840 × 2160, 16:9, D-LED backlight", "10-bit colour (1.07 billion colours), 5000:1 contrast", "178° horizontal and vertical viewing angles", "Up to 40 touch points (Windows) / 20 (Android)", "Touch accuracy up to 1 mm, 2 ms touch response"],
  },
  {
    id: "writing",
    title: "Writing & annotation",
    icon: "pen",
    intro: "Write naturally, highlight, erase and annotate over anything on screen.",
    points: ["Smooth, zero-gap writing", "Multiple pen types, highlighter and eraser", "Annotate over documents, images and video", "Geometry tools and shape recognition", "Handwriting-to-text recognition (configuration dependent)"],
  },
  {
    id: "connectivity",
    title: "Connectivity",
    icon: "plug",
    intro: "Connect laptops, cameras, networks and peripherals with a full set of ports.",
    points: ["2 × HDMI 2.0 in, 1 × HDMI 2.0 out, DisplayPort 1.2a, VGA in", "3 × USB-A 3.0, 2 × USB-B 3.0 (touch), 2 × USB-C 3.0 (power & data)", "Dual-band 2.4 / 5 GHz Wi-Fi and Bluetooth", "2 × Gigabit LAN", "AirPlay / Miracast casting for up to four devices"],
  },
  {
    id: "audio",
    title: "Audio & camera",
    icon: "speaker",
    intro: "Clear room audio, with conferencing options in selected configurations.",
    points: ["Built-in 40 W stereo speakers (2 × 20 W)", "Microphone array in selected configurations", "3.5 mm mic input and SPDIF optical audio out", "Camera options vary by configuration — confirm the exact model"],
  },
  {
    id: "software",
    title: "Software tools",
    icon: "layers",
    intro: "Teaching software for whiteboarding, lessons, quizzes and classroom utilities.",
    points: ["Whiteboard with pens, shapes and backgrounds", "Lesson, quiz and assessment tools", "Spotlight, screen curtain and eyesight mode", "Insert documents, images and video", "AI-assisted features where included"],
  },
  {
    id: "accessories",
    title: "Accessories",
    icon: "package",
    intro: "Everything needed to get started, subject to the final package.",
    points: ["Remote control and power cord", "USB touch cable and HDMI cable", "Two touch pens", "Wall-mount kit", "OPS PC module available separately"],
  },
];

/** Grouped technical specifications for an accessible table. */
export const specGroups: { group: string; rows: { label: string; value: string }[] }[] = [
  {
    group: "Display",
    rows: [
      { label: "Size families", value: "65-inch · 75-inch · 86-inch" },
      { label: "Backlight / aspect ratio", value: "D-LED · 16:9" },
      { label: "Resolution", value: "4K UHD, 3840 × 2160" },
      { label: "Brightness", value: "Up to 450 nits max (350–400 nits typical)" },
      { label: "Contrast ratio", value: "5000:1" },
      { label: "Response time", value: "Up to 8 ms" },
      { label: "Colour", value: "10-bit, 1.07 billion colours" },
      { label: "Viewing angle", value: "178° horizontal / 178° vertical" },
      { label: "Panel lifetime", value: "50,000 hours" },
    ],
  },
  {
    group: "Touch & glass",
    rows: [
      { label: "Writing", value: "Zero-gap writing" },
      { label: "Touch points", value: "Up to 40 (Windows) · up to 20 (Android)" },
      { label: "Touch accuracy / response", value: "Up to 1 mm · 2 ms" },
      { label: "Glass", value: "3.2 mm toughened, 7H hardness, anti-glare" },
    ],
  },
  {
    group: "System (configuration dependent)",
    rows: [
      { label: "Processor", value: "Octa-core or quad-core options" },
      { label: "GPU", value: "Mali-G52" },
      { label: "Memory", value: "4 GB or 8 GB RAM options" },
      { label: "Storage", value: "32 GB or 128 GB options" },
      { label: "Operating system", value: "Android 14 or Android 16 options" },
    ],
  },
  {
    group: "Audio, camera & wireless",
    rows: [
      { label: "Speakers", value: "40 W stereo (2 × 20 W)" },
      { label: "Microphone", value: "Microphone array in selected configurations" },
      { label: "Camera", value: "Options vary by configuration — confirm the exact model" },
      { label: "Wi-Fi / Bluetooth", value: "Dual-band 2.4 / 5 GHz · Bluetooth" },
      { label: "Screen sharing", value: "AirPlay / Miracast, up to 4 devices (BYOD)" },
      { label: "Login", value: "NFC card login (selected configurations)" },
    ],
  },
  {
    group: "Ports",
    rows: [
      { label: "Video in", value: "2 × HDMI 2.0, 1 × DisplayPort 1.2a, 1 × VGA" },
      { label: "Video out", value: "1 × HDMI 2.0" },
      { label: "USB", value: "3 × USB-A 3.0, 2 × USB-B 3.0, 2 × USB-C 3.0 (power & data)" },
      { label: "Audio", value: "1 × 3.5 mm mic in, 1 × SPDIF optical" },
      { label: "Network", value: "2 × Gigabit LAN, 1 × network interface port" },
    ],
  },
  {
    group: "Power & environment",
    rows: [
      { label: "Voltage", value: "AC 100–240 V, 50/60 Hz" },
      { label: "Standby power", value: "< 0.5 W" },
      { label: "Max consumption", value: "See size selector" },
      { label: "Operating temperature / humidity", value: "0–40 °C · 10–80 % RH, non-condensing" },
      { label: "Storage temperature / humidity", value: "−10–60 °C · 5–90 %" },
    ],
  },
];

export const specNote =
  "Specifications are taken from published product documentation for the 65/75/86-inch families. Processor, memory, storage, OS and camera vary by configuration, and some values must be confirmed against the final model datasheet before purchase. Available software features may vary by display model and software configuration.";

export const cameraNote =
  "Camera options vary by configuration: product material describes both a 48 MP AI camera and a 13 MP wide-angle camera for different configurations. Confirm the exact camera with your quotation.";

export const softwareGroups: { title: string; icon: IconKey; items: string[] }[] = [
  { title: "AI-assisted teaching & content", icon: "bot", items: ["AI teaching agent", "AI lesson plans", "AI quiz & assessment creation", "AI content creation", "AI notes & mind maps", "AI on PDF", "AI grading & performance insights"] },
  { title: "Whiteboard & annotation", icon: "pen", items: ["Multiple pen types", "Highlighter & eraser", "AI-assisted whiteboard", "Magic wand selection", "Share whiteboard"] },
  { title: "Assessment & engagement", icon: "quiz", items: ["Live quiz", "Live classes", "Active learning", "Student performance insights"] },
  { title: "Classroom utilities", icon: "eye", items: ["Spotlight", "Screen curtain", "Eyesight mode", "Geometry tools", "Text recognition", "Recording with notes"] },
  { title: "Content & documents", icon: "book", items: ["Insert documents", "Publish lessons", "Interactive science simulations", "Image & video search", "Curriculum e-content (availability to be confirmed)"] },
  { title: "Device & connectivity", icon: "settings", items: ["Wireless sharing / BYOD", "Device management", "Teach mode", "Cloud storage bundle (terms to be confirmed)"] },
];

export const inTheBox = ["Remote control", "Power cord", "USB touch cable", "Two touch pens", "HDMI cable", "Wall-mount kit"];
export const inTheBoxNote = "In-box contents vary by final model and offer — confirm with your quotation.";
