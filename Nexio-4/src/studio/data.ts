/**
 * Classroom Studio — local sample content only.
 * Original, short, generic lessons written for this demo. Not official curriculum
 * material. Everything here is predefined: no AI service, network call or storage.
 */

export type DiagramKey = "water-cycle" | "plant" | "shapes" | "area" | "reading" | "energy" | "angles";

export type Slide = { title: string; points: string[]; diagram?: DiagramKey };

export type Lesson = {
  id: string;
  subject: "Science" | "Mathematics" | "English" | "General";
  topic: string;
  level: string;
  minutes: number;
  objective: string;
  slides: Slide[];
  quizId?: string;
};

export const lessons: Lesson[] = [
  {
    id: "water-cycle",
    subject: "Science",
    topic: "The Water Cycle",
    level: "Middle school (sample)",
    minutes: 30,
    objective: "Describe how water moves between the land, the sea and the sky.",
    quizId: "water-cycle",
    slides: [
      { title: "Water is always moving", points: ["The same water has been on Earth for billions of years.", "It keeps moving between oceans, air and land.", "This journey is called the water cycle."], diagram: "water-cycle" },
      { title: "Evaporation", points: ["The Sun warms water in oceans, rivers and lakes.", "Warm water turns into invisible water vapour.", "Plants also release water vapour from their leaves (transpiration)."], diagram: "water-cycle" },
      { title: "Condensation and clouds", points: ["Water vapour rises and cools high in the sky.", "It condenses into tiny droplets.", "Billions of droplets together form clouds."] },
      { title: "Precipitation and collection", points: ["Droplets join and become heavy.", "They fall as rain, snow or hail.", "Water collects in rivers, lakes, oceans and underground — and the cycle repeats."] },
    ],
  },
  {
    id: "plant",
    subject: "Science",
    topic: "Parts of a Plant",
    level: "Primary (sample)",
    minutes: 25,
    objective: "Name the main parts of a plant and what each part does.",
    slides: [
      { title: "A plant has parts with jobs", points: ["Roots, stem, leaves, flowers and fruit.", "Each part helps the plant survive."], diagram: "plant" },
      { title: "Roots and stem", points: ["Roots hold the plant in the soil.", "Roots take in water and minerals.", "The stem carries water up and food down."], diagram: "plant" },
      { title: "Leaves", points: ["Leaves use sunlight to make food.", "This process is called photosynthesis.", "Leaves take in carbon dioxide and give out oxygen."] },
      { title: "Flowers and fruit", points: ["Flowers help the plant make seeds.", "Fruit protects the seeds.", "Seeds grow into new plants."] },
    ],
  },
  {
    id: "shapes",
    subject: "Mathematics",
    topic: "2D Shapes and Angles",
    level: "Middle school (sample)",
    minutes: 35,
    objective: "Identify common 2D shapes by their sides and angles.",
    quizId: "shapes",
    slides: [
      { title: "What is a 2D shape?", points: ["A flat shape with length and width.", "Made of straight or curved sides.", "Examples: triangle, square, rectangle, circle."], diagram: "shapes" },
      { title: "Angles", points: ["An angle is formed where two sides meet.", "A right angle is exactly 90°.", "Acute is less than 90°; obtuse is between 90° and 180°."], diagram: "angles" },
      { title: "Triangles", points: ["3 sides and 3 angles.", "The angles always add up to 180°.", "Equilateral, isosceles and scalene."] },
      { title: "Quadrilaterals", points: ["4 sides and 4 angles that add up to 360°.", "Square: 4 equal sides and 4 right angles.", "Rectangle: opposite sides equal, 4 right angles."] },
    ],
  },
  {
    id: "area",
    subject: "Mathematics",
    topic: "Area and Perimeter",
    level: "Middle school (sample)",
    minutes: 30,
    objective: "Calculate the area and perimeter of rectangles.",
    slides: [
      { title: "Perimeter", points: ["Perimeter is the distance around a shape.", "Add the lengths of all the sides.", "Rectangle: 2 × (length + width)."], diagram: "area" },
      { title: "Area", points: ["Area is the space inside a shape.", "Measured in square units, e.g. cm².", "Rectangle: length × width."], diagram: "area" },
      { title: "Worked example", points: ["A rectangle is 6 cm long and 4 cm wide.", "Perimeter = 2 × (6 + 4) = 20 cm.", "Area = 6 × 4 = 24 cm²."] },
    ],
  },
  {
    id: "reading",
    subject: "English",
    topic: "Reading Comprehension",
    level: "Primary (sample)",
    minutes: 20,
    objective: "Find the main idea and key details in a short passage.",
    slides: [
      { title: "Read the passage", points: ["Meera planted a small seed in a pot.", "She watered it every morning before school.", "After two weeks, a tiny green shoot appeared."], diagram: "reading" },
      { title: "Main idea", points: ["What is the passage mostly about?", "Meera caring for a seed until it grows.", "The main idea is the big point of the text."] },
      { title: "Key details", points: ["Who? Meera.", "What did she do? Watered the seed daily.", "What happened? A shoot appeared after two weeks."] },
    ],
  },
  {
    id: "energy",
    subject: "General",
    topic: "Renewable and Non-Renewable Energy",
    level: "Middle school (sample)",
    minutes: 30,
    objective: "Compare renewable and non-renewable energy sources.",
    slides: [
      { title: "Where does energy come from?", points: ["We use energy for light, heat, travel and machines.", "Some sources can run out; others are replaced naturally."], diagram: "energy" },
      { title: "Renewable sources", points: ["Solar, wind, hydro (water) and biomass.", "Naturally replaced in a short time.", "Usually produce less pollution."], diagram: "energy" },
      { title: "Non-renewable sources", points: ["Coal, oil and natural gas.", "Formed over millions of years.", "Will run out and release more carbon dioxide."] },
      { title: "Making choices", points: ["Switch off lights and devices.", "Use public transport or cycle.", "Support cleaner energy where possible."] },
    ],
  },
];

export type Question = { q: string; options: string[]; answer: number; explanation: string };
export type Quiz = { id: string; title: string; lessonId: string; questions: Question[] };

export const quizzes: Quiz[] = [
  {
    id: "water-cycle",
    title: "Water Cycle",
    lessonId: "water-cycle",
    questions: [
      { q: "What makes water evaporate from oceans and lakes?", options: ["The Moon", "Heat from the Sun", "Wind only", "Clouds"], answer: 1, explanation: "The Sun’s heat turns liquid water into water vapour." },
      { q: "What is it called when water vapour cools and forms droplets?", options: ["Evaporation", "Precipitation", "Condensation", "Collection"], answer: 2, explanation: "Condensation is when vapour cools and becomes tiny droplets — that’s how clouds form." },
      { q: "Which of these is a form of precipitation?", options: ["Fog on a mirror", "Snow", "Steam from a kettle", "Dew on grass"], answer: 1, explanation: "Rain, snow, sleet and hail are precipitation — water falling from clouds." },
      { q: "What is transpiration?", options: ["Water released by plants’ leaves", "Rain soaking into soil", "Rivers flowing to the sea", "Ice melting"], answer: 0, explanation: "Plants release water vapour from their leaves; this is transpiration." },
      { q: "Where does water collect after it falls?", options: ["Only in clouds", "Only underground", "Oceans, rivers, lakes and underground", "Nowhere — it disappears"], answer: 2, explanation: "Water collects in oceans, rivers, lakes and underground, then the cycle repeats." },
    ],
  },
  {
    id: "shapes",
    title: "2D Shapes",
    lessonId: "shapes",
    questions: [
      { q: "How many sides does a triangle have?", options: ["2", "3", "4", "5"], answer: 1, explanation: "A triangle has 3 sides and 3 angles." },
      { q: "A right angle measures…", options: ["45°", "60°", "90°", "180°"], answer: 2, explanation: "A right angle is exactly 90°." },
      { q: "The angles in a triangle add up to…", options: ["90°", "180°", "270°", "360°"], answer: 1, explanation: "The three angles of any triangle always add up to 180°." },
      { q: "Which shape has 4 equal sides and 4 right angles?", options: ["Rectangle", "Rhombus", "Square", "Trapezium"], answer: 2, explanation: "A square has 4 equal sides and 4 right angles." },
      { q: "An angle of 120° is…", options: ["Acute", "Right", "Obtuse", "Straight"], answer: 2, explanation: "Angles between 90° and 180° are obtuse." },
    ],
  },
];

/** Presentation mode uses lesson decks. */
export const presentationDeckIds = ["energy", "water-cycle", "shapes"];

export const aiPrompts: { prompt: string; response: string }[] = [
  {
    prompt: "Explain the water cycle simply",
    response:
      "The Sun warms water so it rises into the air as vapour (evaporation). High up it cools and forms clouds (condensation). When the droplets get heavy they fall as rain or snow (precipitation). The water collects in rivers, lakes and seas — and the cycle starts again.",
  },
  {
    prompt: "Create five questions about plants",
    response:
      "1. Which part of a plant takes in water from the soil?\n2. What do leaves make using sunlight?\n3. What does the stem carry around the plant?\n4. Why are flowers important to a plant?\n5. What protects the seeds inside a fruit?",
  },
  {
    prompt: "Summarise this lesson",
    response:
      "Summary — 2D Shapes and Angles: 2D shapes are flat. Angles form where two sides meet; a right angle is 90°. Triangles have 3 sides with angles adding to 180°. Quadrilaterals have 4 sides with angles adding to 360°.",
  },
  {
    prompt: "Give an example of 2D shapes",
    response:
      "Look around the classroom: the whiteboard is a rectangle, a clock face is a circle, a set-square is a triangle and a floor tile is often a square. Ask students to find one more of each!",
  },
];

export const aiFallback =
  "This demo can only show predefined sample responses. Try one of the suggested prompts above — live AI services are not connected.";

export const contentPreviews = [
  {
    id: "lesson-plan",
    title: "Lesson plan preview",
    blurb: "A ready-to-teach outline for a 30-minute lesson.",
    body: [
      "Topic: The Water Cycle (sample)",
      "Objective: Describe how water moves between land, sea and sky.",
      "Warm-up (5 min): Show a glass of cold water ‘sweating’ — ask why.",
      "Teach (12 min): Evaporation → condensation → precipitation → collection, with the diagram.",
      "Activity (8 min): Students label the cycle on the board.",
      "Check (5 min): Five-question quiz.",
    ],
  },
  {
    id: "quiz-preview",
    title: "Quiz preview",
    blurb: "Five multiple-choice questions with answers.",
    body: [
      "Q1. What makes water evaporate? — Heat from the Sun",
      "Q2. Vapour cooling into droplets is… — Condensation",
      "Q3. A form of precipitation is… — Snow",
      "Q4. Water released by leaves is… — Transpiration",
      "Q5. Where does water collect? — Oceans, rivers, lakes and underground",
    ],
  },
  {
    id: "summary-preview",
    title: "Content summary preview",
    blurb: "A short recap students can copy into notes.",
    body: [
      "Renewable energy comes from sources that are naturally replaced: sun, wind, water and biomass.",
      "Non-renewable energy comes from coal, oil and gas, formed over millions of years.",
      "Non-renewable sources will run out and release more carbon dioxide.",
      "Saving energy at home and school helps everyone.",
    ],
  },
];

export const libraryItems: { id: string; title: string; kind: "image" | "video"; tags: string[]; diagram: DiagramKey }[] = [
  { id: "img-water", title: "Water cycle diagram", kind: "image", tags: ["water", "cycle", "rain", "science"], diagram: "water-cycle" },
  { id: "img-plant", title: "Parts of a plant", kind: "image", tags: ["plant", "leaf", "root", "science"], diagram: "plant" },
  { id: "img-shapes", title: "Common 2D shapes", kind: "image", tags: ["shapes", "maths", "triangle", "square"], diagram: "shapes" },
  { id: "img-angles", title: "Types of angles", kind: "image", tags: ["angle", "maths", "right", "acute"], diagram: "angles" },
  { id: "img-energy", title: "Energy sources", kind: "image", tags: ["energy", "solar", "wind", "coal"], diagram: "energy" },
  { id: "vid-water", title: "Water cycle explainer (sample video card)", kind: "video", tags: ["water", "cycle", "video"], diagram: "water-cycle" },
  { id: "vid-area", title: "Area & perimeter walkthrough (sample video card)", kind: "video", tags: ["area", "perimeter", "maths", "video"], diagram: "area" },
];
