export interface Enigma2Event {
  id: string;
  title: string;
  tagline?: string;
  day: string;
  date: string;
  duration?: string;
  category: "Coding" | "Treasure Hunt" | "Gaming" | "Innovation";
  badge: "Solo" | "Team" | "Solo / Team";
  fee: string;
  feeNote?: string;
  prizePool: string;
  prizeBreakdown?: Array<{ position: string; amount: string }>;
  shortDescription: string;
  fullDescription: string;
  cyberTheme: string;
  accentColor: "cyan" | "magenta" | "blue" | "green" | "violet";
  rules: string[];
  participantNotes?: string[];
  judgingCriteria?: Array<{ criterion: string; marks: number }>;
  winnerBasis?: string;
  eventFlow?: Array<{ activity: string; duration: string }>;
  videoUrl?: string;
  venue: string;
  schedule: string;
  maxTeamSize: number;
  minTeamSize: number;
  coordinators: Array<{ name: string; phone: string; role: string }>;
}

export const ENIGMA2_EVENTS: Enigma2Event[] = [
  {
    id: "blind-dates",
    title: "Enigtron",
    tagline: "Think Fast. Code Smart. Win Big!",
    day: "16 Jan 2027",
    date: "16 January 2027",
    duration: "180 Minutes (3 Hours)",
    category: "Coding",
    badge: "Solo / Team",
    fee: "₹149",
    feeNote: "₹149 entry (1–3 team members).",
    prizePool: "₹8,000",
    prizeBreakdown: [
      { position: "1st Place", amount: "₹4,000" },
      { position: "2nd Place", amount: "₹2,500" },
      { position: "3rd Place", amount: "₹1,500" },
    ],
    shortDescription: "Four exciting rounds in 180 minutes—IT Quiz, Bug Bounty, Logic Codes, and Algo Arena. Think fast, code smart, win big!",
    fullDescription: "Think you can crack tricky questions, hunt down hidden bugs, beat mind-bending challenges, and conquer coding battles? ENIGTRON is your chance to put your tech skills to the test! Four exciting rounds, unexpected challenges, and one ultimate winner. Bring your A-game and get ready to compete. Are you up for it?",
    videoUrl: "/videos/events/enigtron.mp4",
    cyberTheme: "OPTICAL_BLACKOUT_ZERO",
    accentColor: "magenta",
    rules: [
      "Eligibility: Participants must be students and carry a valid Student ID card. It is mandatory.",
      "Team Size: Participants may compete individually or in teams of 1–3 members.",
      "Time Limit: All four phases (IT Quiz, Bug Bounty, Logical Storm, and Algo Arena) must be completed within the total time limit of 180 minutes.",
      "Punctuality: Participants must be present before the event briefing and follow all instructions given by the organisers.",
      "Internet Access: Internet access is allowed during the competition. However, the use of any AI tools or AI-powered platforms is strictly prohibited.",
      "Fair Play: Copying another team's work, sharing answers, or interfering with another participant's system is strictly prohibited.",
      "Independent Work: All solutions and submissions must be created by participants themselves without using AI assistance.",
      "Submission & Judgement: Submit each answer or project before the deadline. Late submissions may not be considered. The judges' and organisers' decisions will be final."
    ],
    participantNotes: [
      "Phase 1 – Test your technical knowledge with questions covering computers, programming, technology, and IT-related concepts.",
      "Phase 2 – Put your observation and problem-solving skills to the test by identifying and fixing errors in the given task.",
      "Phase 3 – Challenge your mind with tricky logical problems, puzzles, and reasoning-based questions.",
      "Phase 4 – Enter the final coding challenge where you'll solve programming problems using your logic, coding skills, and efficient approaches."
    ],
    winnerBasis: "Cumulative performance across all four phases (IT Quiz, Bug Bounty, Logic Codes, and Algo Arena). The judges' and organisers' decisions on scoring, tie-breakers, and results are final.",
    eventFlow: [
      { activity: "Opening Briefing", duration: "10 min" },
      { activity: "Phase 1 — Quiz", duration: "20 min" },
      { activity: "Phase 2 — Bug Bounty", duration: "40 min + 5 min" },
      { activity: "Phase 3 — Logic Codes", duration: "40 min + 5 min" },
      { activity: "Phase 4 — Algo Arena", duration: "45 min" },
      { activity: "Evaluation & Results", duration: "15 min" }
    ],
    venue: "Department of Computer Science, University of Mumbai",
    schedule: "3 Hours (180 min)",
    minTeamSize: 1,
    maxTeamSize: 3,
    coordinators: [
      { name: "Sairaj Patil", phone: "+91 80102 33295", role: "Event Coordinator" },
      { name: "Vivek Aghera", phone: "+91 93214 45584", role: "Event Coordinator" }
    ]
  },
  {
    id: "compile-vibes",
    title: "Prompt & Play",
    tagline: "Dream it. Prompt it. Build it!",
    day: "16 Jan 2027",
    date: "16 January 2027",
    duration: "3 Hours",
    category: "Coding",
    badge: "Solo / Team",
    fee: "₹149",
    feeNote: "₹149 entry (1–3 team members).",
    prizePool: "₹6,000",
    prizeBreakdown: [
      { position: "1st Place", amount: "₹3,000" },
      { position: "2nd Place", amount: "₹2,000" },
      { position: "3rd Place", amount: "₹1,000" },
    ],
    shortDescription: "Prompt & Play is a 3-hour AI Vibe Coding Challenge where you use AI tools to turn your ideas into working prototypes and showcase a live demo.",
    fullDescription: "Got an idea? Bring it to life! Prompt & Play is a 3-hour AI Vibe Coding Challenge where you use AI tools to turn your ideas into working prototypes. Get creative, build something exciting, and showcase your innovation through a live demo. Let your prompts do the magic!",
    videoUrl: "/videos/events/prompt-and-play.mp4",
    cyberTheme: "NEURAL_SYNTHESIS_V2",
    accentColor: "cyan",
    rules: [
      "Eligibility: Must be a student — carrying a valid Student ID card is mandatory.",
      "Participants must bring their own laptops.",
      "AI tools such as ChatGPT, Gemini, Claude, and other AI coding tools are allowed.",
      "Participants must complete their prototype within the given time (3 hours).",
      "The prototype must be presented to the judge.",
      "Copying existing projects and presenting them as original work is not allowed.",
      "Participants must follow the instructions given by the organisers."
    ],
    participantNotes: [
      "Participants will receive the problem statement on the event day.",
      "Participants can use AI tools to build their prototypes.",
      "A working prototype and live demonstration are expected.",
      "Participants should ensure they have internet access."
    ],
    winnerBasis: "Judges will evaluate all participants on overall creativity, features, design, presentation, and effective use of AI tools. In case of a tie, Creativity and Features & Functionality scores will be considered.",
    eventFlow: [
      { activity: "Welcome and Introduction", duration: "10 min" },
      { activity: "Problem Statement Announcement", duration: "10 min" },
      { activity: "Building / Development Round", duration: "110 min" },
      { activity: "Submission and Preparation", duration: "10 min" },
      { activity: "Project Demonstrations", duration: "40 min" },
      { activity: "Judging and Results", duration: "10 min" }
    ],
    venue: "Department of Computer Science, University of Mumbai",
    schedule: "3 Hours",
    minTeamSize: 1,
    maxTeamSize: 3,
    coordinators: [
      { name: "Ankita Goyal", phone: "+91 93233 88342", role: "Event Coordinator" },
      { name: "Sejal Singh", phone: "+91 93211 62218", role: "Event Coordinator" }
    ]
  },
  {
    id: "fifa-addicts",
    title: "Battlegrounds ENIGMA Series",
    tagline: "Drop in, Gear Up, and Conquer! 🎮🔥",
    day: "16 Jan 2027",
    date: "16 January 2027",
    duration: "2 Hours",
    category: "Gaming",
    badge: "Solo / Team",
    fee: "₹149",
    feeNote: "₹149 entry (1–3 team members).",
    prizePool: "₹5,000",
    prizeBreakdown: [
      { position: "1st Place", amount: "₹2,500" },
      { position: "2nd Place", amount: "₹1,500" },
      { position: "3rd Place", amount: "₹1,000" },
    ],
    shortDescription: "Drop in, gear up, and conquer! Build your squad, survive the BGMI battleground, and claim the chicken dinner.",
    fullDescription: "Get ready for an intense BGMI showdown! Build your squad, plan your strategy, survive the battleground, and take down your opponents. Only the best team will claim the chicken dinner and rise to the top. Are you ready for the ultimate battle?",
    videoUrl: "/videos/events/bges.mp4",
    cyberTheme: "CYBER_ARENA_KNOCKOUT",
    accentColor: "green",
    rules: [
      "Eligibility: Must be a student — carrying a valid Student ID card is mandatory.",
      "Chicken Dinner doesn't count.",
      "Snake gameplay will not be appreciated.",
      "Overall gameplay matters.",
      "Team-up is not allowed.",
      "Cheating is not allowed.",
      "One player can play only once.",
      "Play respectfully with other gamers."
    ],
    participantNotes: [
      "Award Category: Tournament Champions",
      "Award Category: MVP of the Tournament",
      "Award Category: Most Eliminations",
      "Special Bonus: Lucky Draw"
    ],
    winnerBasis: "Points from overall gameplay and judging points will collectively determine the winner based on best of 3. Chicken Dinner will not be considered as winning.",
    eventFlow: [
      { activity: "First Match / Erangel", duration: "45–50 min" },
      { activity: "Second Match / Miramar", duration: "45–50 min" },
      { activity: "Judging and Results", duration: "20 min" }
    ],
    venue: "Department of Computer Science, University of Mumbai",
    schedule: "2 Hours",
    minTeamSize: 1,
    maxTeamSize: 3,
    coordinators: [
      { name: "Aditya Pawar", phone: "+91 93217 53152", role: "Event Coordinator" },
      { name: "Deeksha Singh", phone: "+91 92054 93710", role: "Event Coordinator" }
    ]
  },
  {
    id: "decode-hunt",
    title: "The Last Key",
    tagline: "Something is hidden on campus… and not everyone will find it.",
    day: "16 Jan 2027",
    date: "16 January 2027",
    duration: "2 Hours",
    category: "Treasure Hunt",
    badge: "Solo / Team",
    fee: "₹149",
    feeNote: "₹149 entry (1–3 team members).",
    prizePool: "₹6,000",
    prizeBreakdown: [
      { position: "1st Place", amount: "₹3,000" },
      { position: "2nd Place", amount: "₹2,000" },
      { position: "3rd Place", amount: "₹1,000" },
    ],
    shortDescription: "Follow the mysterious trail of Dr. Evan Cross across UDCS Kalina, scan QR codes, discover hidden clues, and solve puzzles before the others!",
    fullDescription: "A treasure hunt is a game where players follow clues, solve riddles, and complete challenges to find a hidden treasure. In this hunt, follow the mysterious trail of Dr. Evan Cross across UDCS Kalina, scan QR codes, discover hidden clues, and solve puzzles to uncover the next clue. Every clue brings you one step closer to solving the mystery!",
    cyberTheme: "CRYPTIC_MATRIX_RECON",
    accentColor: "violet",
    rules: [
      "Eligibility: Must be a student — carrying a valid Student ID card is mandatory.",
      "Team Size: 1–3 players per entry (2–3 students per team recommended).",
      "Clue Trail: Solve riddles, decode hidden messages, and follow QR checkpoints across permitted campus areas.",
      "Challenges: Expect cryptic puzzles, 3 hidden image fragments to uncover the password, observation tasks, and twists.",
      "Campus Rules: Stay within permitted UDCS Kalina areas; do not enter restricted rooms or disturb classes and staff.",
      "Fair Play: Never damage, remove, or tamper with QR codes; do not share answers or run unsafe shortcuts.",
      "Official Submission: Use only the official QR scanner and event website for clues and final challenge submission."
    ],
    videoUrl: "/videos/events/last-key.mp4",
    venue: "Department of Computer Science, University of Mumbai",
    schedule: "2 Hours",
    minTeamSize: 1,
    maxTeamSize: 3,
    coordinators: [
      { name: "Aryan Palekar", phone: "+91 89282 21297", role: "Event Coordinator" },
      { name: "Siddhi Gadkar", phone: "+91 96533 29921", role: "Event Coordinator" }
    ]
  },
  {
    id: "the-arcade",
    title: "The Arcade: Innovation Nexus",
    day: "16 Jan 2027",
    date: "16 January 2027",
    category: "Innovation",
    badge: "Solo / Team",
    fee: "Free Entry",
    prizePool: "₹25,000+ Total Rewards",
    shortDescription: "The exhibition floor of Enigma 2.0. Cutting-edge hardware/software project showcases, research posters, and interactive stalls.",
    fullDescription: "The open creative pavilion of Enigma 2.0 featuring three dynamic tracks: Project Showcase (AI/ML, IoT, Web3, robotics), Visual Poster Presentations, and energetic Food & Fun student-run stalls.",
    cyberTheme: "QUANTUM_EXPO_PAVILION",
    accentColor: "blue",
    rules: [
      "Eligibility: Must be a student — carrying a valid Student ID card is mandatory.",
      "Project booths must complete electrical and hardware setup 1 hour prior to gate opening.",
      "Working live demos and prototypes are given highest judging weights.",
      "Standard academic and technical integrity guidelines apply.",
      "Stall allotments are managed on first-come-first-approved protocol."
    ],
    venue: "UDCS Campus Ground & Exhibition Halls",
    schedule: "Full Day Exhibition",
    minTeamSize: 1,
    maxTeamSize: 3,
    coordinators: [
      { name: "Pranav More", phone: "+91 81085 44239", role: "Expo Lead" },
      { name: "Mayur Shewale", phone: "+91 88280 69553", role: "Operations Lead" }
    ]
  }
];

export const ARCADE_TRACKS = [
  {
    id: "project-showcase",
    title: "Project Showcase",
    tagline: "Deploy & Demo",
    description: "Display your cutting-edge technical projects. From IoT innovations and robotics to AI/ML neural models and SaaS platforms.",
    highlights: ["Live Hardware Demos", "Industry Jury Critique", "Networking with Founders"],
    color: "neon-cyan"
  },
  {
    id: "poster-presentation",
    title: "Poster Presentation",
    tagline: "Visual Research",
    description: "Present your novel academic research or disruptive ideas visually. A high-visibility stage for sharing breakthroughs.",
    highlights: ["Academic Peer Review", "Printed & Digital Displays", "Certificate of Merit"],
    color: "neon-magenta"
  },
  {
    id: "food-fun-stalls",
    title: "Food & Fun Stalls",
    tagline: "Campus Carnival",
    description: "Run your own booth. Energize the crowd with gourmet delights, carnival mini-games, retro arcade setups, or merch.",
    highlights: ["High Footfall Zone", "Student Entrepreneur Hub", "Best Stall Accolades"],
    color: "neon-green"
  }
];
