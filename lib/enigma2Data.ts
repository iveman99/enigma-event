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
    id: "compile-vibes",
    title: "Prompt & Play",
    tagline: "Dream it. Prompt it. Make it happen!",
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
    shortDescription: "From your first prompt to a working prototype, use AI tools to code, create and innovate!",
    fullDescription: "Prompt & Play is a 3-hour AI Vibe Coding Challenge where ideas meet innovation! Use AI tools to build creative prototypes and bring them to life through a live demo.",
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
    id: "blind-dates",
    title: "Enigtron",
    tagline: "A Hackathon Beyond Limits · Think. Solve. Win.",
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
    shortDescription: "A fast-paced four-phase hackathon in 180 minutes—Quiz, Big Bounty, Logic Codes, and AI Automation. Think. Solve. Win.",
    fullDescription: "ENIGTRON is a fast-paced, four-phase hackathon designed to test participants’ technical knowledge, problem-solving ability, logic, and creativity across 180 minutes: Phase 1 – Quiz, Phase 2 – Big Bounty, Phase 3 – Logic Codes, and Phase 4 – AI Automation.",
    videoUrl: "/videos/events/enigtron.mp4",
    cyberTheme: "OPTICAL_BLACKOUT_ZERO",
    accentColor: "magenta",
    rules: [
      "Eligibility: Must be a student — carrying a valid Student ID card is mandatory.",
      "Participants may compete individually or in teams of 1–3 members.",
      "All four phases (Quiz, Big Bounty, Logic Codes, and AI Automation) must be completed within the total time limit of 180 minutes.",
      "Be present before the event briefing and follow the instructions announced by the organisers.",
      "Use only permitted tools, websites, software, and AI platforms for each round.",
      "Do not copy another team's work, share answers, or interfere with another participant's system.",
      "For the AI Automation round, teams should be ready to explain their workflow, prompts, tools, and final output.",
      "Submit each answer or project before the deadline; late submissions may not be considered. The judges' and organisers' decisions are final."
    ],
    participantNotes: [
      "Phase 1 – Quiz: A quick knowledge round covering technology and related concepts.",
      "Phase 2 – Big Bounty: A challenge round where participants investigate and solve the assigned task.",
      "Phase 3 – Logic Codes: A coding and logical-reasoning round focused on accuracy and efficient solutions.",
      "Phase 4 – AI Automation: A final round where teams use AI and automation to build or demonstrate a practical solution."
    ],
    winnerBasis: "Cumulative performance across all four phases (Quiz, Big Bounty, Logic Codes, and AI Automation). The judges' and organisers' decisions on scoring, tie-breakers, and results are final.",
    eventFlow: [
      { activity: "Opening Briefing", duration: "10 min" },
      { activity: "Phase 1 — Quiz", duration: "25 min" },
      { activity: "Phase 2 — Big Bounty", duration: "35 min" },
      { activity: "Phase 3 — Logic Codes", duration: "40 min" },
      { activity: "Phase 4 — AI Automation", duration: "55 min" },
      { activity: "Evaluation & Results", duration: "15 min" }
    ],
    venue: "Department of Computer Science, University of Mumbai",
    schedule: "3 Hours (180 min)",
    minTeamSize: 1,
    maxTeamSize: 3,
    coordinators: [
      { name: "Pranay Kokane", phone: "+91 88508 43581", role: "Event Coordinator" },
      { name: "Vivek Aghera", phone: "+91 93214 45584", role: "Event Coordinator" }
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
    shortDescription: "Something is hidden on campus… Follow the clues, beat the twists, and race your way to the finish before the others.",
    fullDescription: "Everyone loves a mystery. But not everyone can solve one. Follow the trail of Dr. Evan Cross across UDCS Kalina — solve cryptic riddles, scan QR checkpoints, uncover three hidden image fragments, and unlock the final online challenge before anyone else.",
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
    id: "fifa-addicts",
    title: "Battlegrounds ENIGMA Series",
    tagline: "BGES · THE ENIGMATIC WAY — Ready to dominate, gamers?!",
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
    shortDescription: "Ready to dominate, gamers?! Show off your skills, crush the competition, and fight your way to the top.",
    fullDescription: "Ready to dominate, gamers?! Show off your skills, crush the competition, and fight your way to the top. It's time to play, compete, and claim victory at our Tech Fest!",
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
