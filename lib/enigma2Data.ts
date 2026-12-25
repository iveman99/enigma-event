export interface Enigma2Event {
  id: string;
  title: string;
  tagline?: string;
  day: string;
  date: string;
  duration?: string;
  category: "Coding" | "Treasure Hunt" | "Gaming" | "Innovation";
  badge: "Solo" | "Team" | "Solo / Team" | "Solo / Squad";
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
    tagline: "Think Fast. Code Smart. Claim the Victory!",
    day: "16 Jan 2027",
    date: "16 January 2027",
    duration: "180 Minutes (3 Hours)",
    category: "Coding",
    badge: "Solo / Team",
    fee: "₹199",
    feeNote: "₹199 entry (1–3 team members).",
    prizePool: "₹8,000",
    prizeBreakdown: [
      { position: "1st Place", amount: "₹4,000" },
      { position: "2nd Place", amount: "₹2,500" },
      { position: "3rd Place", amount: "₹1,500" },
    ],
    shortDescription: "Four thrilling rounds in 180 minutes—Quiz.exe, Bug Bounty, Logic Storm, and Algo Arena. Three winners, one ultimate challenge!",
    fullDescription: "Ready to test your technical skills? ENIGTRON brings you exciting challenges, brain-teasing questions, bug hunts, and coding battles across four thrilling rounds. Compete, conquer, and prove your skills! Three Winners. One Ultimate Challenge. Are you ready to take on ENIGTRON?",
    videoUrl: "/videos/events/enigtron.mp4",
    cyberTheme: "OPTICAL_BLACKOUT_ZERO",
    accentColor: "magenta",
    rules: [
      "Participation is open exclusively to students. Carrying a valid College/Student ID card is mandatory for verification.",
      "Participants may compete individually or in teams of 1–3 members.",
      "All four phases — QUIZ.EXE, BUG BOUNTY, LOGICAL STORM, and ALGO ARENA — must be completed within the total allotted time of 180 minutes (3 hours).",
      "Participants must report before the event briefing and strictly follow all instructions and guidelines issued by the organisers.",
      "Internet access is permitted; however, AI tools, including ChatGPT, Gemini, Claude, GitHub Copilot and similar platforms, are strictly prohibited.",
      "Plagiarism, sharing answers, copying work or interfering with another participant's system or submissions are strictly prohibited.",
      "All solutions, code and submissions must be independently developed without external assistance or AI-generated content.",
      "All submissions must meet the specified deadlines. Late submissions may be disqualified. Judges' and organisers' decisions regarding evaluation and results shall be final.",
      "IMPORTANT: Any violation of the rules may lead to disqualification from the competition."
    ],
    participantNotes: [
      "Phase 1 – Test your technical knowledge with questions covering computers, programming, technology, and IT-related concepts.",
      "Phase 2 – Put your observation and problem-solving skills to the test by identifying and fixing errors in the given task.",
      "Phase 3 – Challenge your mind with tricky logical problems, puzzles, and reasoning-based questions.",
      "Phase 4 – Enter the final coding challenge where you'll solve programming problems using your logic, coding skills, and efficient approaches."
    ],
    winnerBasis: "Winners will be determined based on their cumulative scores across all four phases — Quiz.exe, Bug Bounty, Logic Storm, and Algo Arena. In case of a tie, the judges/organisers will apply appropriate tie-breaker criteria. The decisions of the judges and organisers regarding scoring, tie-breakers, and final results shall be final and binding.",
    eventFlow: [
      { activity: "Opening Briefing", duration: "10 min" },
      { activity: "Phase 1 — Quiz.exe", duration: "20 min" },
      { activity: "Phase 2 — Bug Bounty", duration: "40 min + 5 min" },
      { activity: "Phase 3 — Logic Storm", duration: "40 min + 5 min" },
      { activity: "Phase 4 — Algo Arena", duration: "45 min" }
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
    duration: "2½ Hours",
    category: "Coding",
    badge: "Solo / Team",
    fee: "₹199",
    feeNote: "₹199 entry (1–3 team members).",
    prizePool: "₹6,000",
    prizeBreakdown: [
      { position: "1st Place", amount: "₹3,000" },
      { position: "2nd Place", amount: "₹2,000" },
      { position: "3rd Place", amount: "₹1,000" },
    ],
    shortDescription: "Prompt & Play is a 2½-hour AI Vibe Coding Challenge where you use AI tools to turn your ideas into working prototypes and showcase a live demo.",
    fullDescription: "Got an idea? Bring it to life! Prompt & Play is a 2½-hour AI Vibe Coding Challenge where you use AI tools to turn your ideas into working prototypes. Get creative, build something exciting, and showcase your innovation through a live demo. Let your prompts do the magic!",
    videoUrl: "/videos/events/prompt-and-play.mp4",
    cyberTheme: "NEURAL_SYNTHESIS_V2",
    accentColor: "cyan",
    rules: [
      "Participation is restricted to bonafide students. A valid College/Student ID card is mandatory for verification.",
      "Participants must bring their own fully charged laptops.",
      "AI-powered tools, including ChatGPT, Google Gemini, Claude, GitHub Copilot and other AI-assisted development tools, are permitted.",
      "Participants must complete their working prototype within the allotted 2½ hours duration. No extra time will be provided.",
      "Each participant/team must present and demonstrate a functional prototype with a clear explanation to the judging panel.",
      "Plagiarism, copied projects or presenting pre-existing work as original development are strictly prohibited.",
      "Participants must follow all instructions, technical guidelines and event protocols issued by the organisers. Their decisions regarding event conduct and rule violations will be final.",
      "IMPORTANT: Participants must understand their AI-assisted implementation and be able to explain the code, functionality and technical decisions during evaluation."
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
      { activity: "Building / Development Round", duration: "90 min" },
      { activity: "Submission and Preparation", duration: "10 min" },
      { activity: "Project Demonstrations", duration: "30 min" }
    ],
    venue: "Department of Computer Science, University of Mumbai",
    schedule: "2½ Hours",
    minTeamSize: 1,
    maxTeamSize: 3,
    coordinators: [
      { name: "Ankita Goyal", phone: "+91 93233 88342", role: "Event Coordinator" },
      { name: "Sejal Singh", phone: "+91 93211 62218", role: "Event Coordinator" }
    ]
  },
  {
    id: "fifa-addicts",
    title: "Battleground ENIGMA Series",
    tagline: "Drop in, Gear Up, and Conquer!",
    day: "16 Jan 2027",
    date: "16 January 2027",
    duration: "2 Hours",
    category: "Gaming",
    badge: "Solo / Squad",
    fee: "₹149",
    feeNote: "₹149 entry (1–4 team members).",
    prizePool: "₹5,000",
    prizeBreakdown: [
      { position: "1st Place", amount: "₹2,500" },
      { position: "2nd Place", amount: "₹1,500" },
      { position: "3rd Place", amount: "₹1,000" },
    ],
    shortDescription: "Drop in, gear up, and conquer! Build your squad, plan your strategy, and dominate across Erangel, Miramar & Rondo.",
    fullDescription: "Get ready for an intense BGMI showdown! Build your squad, plan your strategy, survive the battleground, and take down your opponents. Are you ready for the ultimate battle?",
    videoUrl: "/videos/events/bges.mp4",
    cyberTheme: "CYBER_ARENA_KNOCKOUT",
    accentColor: "green",
    rules: [
      "Participation is restricted to students. A valid College Student ID Card is mandatory for verification.",
      "A Chicken Dinner (Winner Winner Chicken Dinner) alone will not determine the winner or guarantee extra points.",
      "Alliances or coordinated gameplay between opposing players/teams are strictly prohibited and will lead to disqualification.",
      "Hacks, exploits, unauthorised tools, third-party applications or unfair means will result in immediate disqualification.",
      "All players should be physically present during the matches.",
      "In case of tie breaker — team with most WWCDs, followed by total placement points, total finish (kill) points, and finally placement in the most recent match.",
      "Players have to bring their own power banks and chargers; there will be a break of only 10 mins per match.",
      "Strictly smartphones only. No iPads/tablets and no emulators are allowed."
    ],
    participantNotes: [
      "Award Category: Tournament Champions",
      "Award Category: Most Eliminations"
    ],
    winnerBasis: "Winners will be decided on the basis of Position and kill points: Accumulated placement points (10 for 1st, 6 for 2nd, 5 for 3rd, 4 for 4th, 3 for 5th, 2 for 6th, 1 for 7th–8th, 0 for 9th+ under the 10-point scale) and Accumulated finish points (1 point per elimination).",
    eventFlow: [
      { activity: "First Match / Erangel", duration: "30 min" },
      { activity: "Second Match / Miramar", duration: "30 min" },
      { activity: "Third Match / Rondo", duration: "30 min" }
    ],
    venue: "Department of Computer Science, University of Mumbai",
    schedule: "2 Hours",
    minTeamSize: 1,
    maxTeamSize: 4,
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
    duration: "1.5 Hours",
    category: "Treasure Hunt",
    badge: "Solo / Team",
    fee: "₹199",
    feeNote: "₹199 entry (1–3 team members).",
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
    schedule: "1.5 Hours",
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
