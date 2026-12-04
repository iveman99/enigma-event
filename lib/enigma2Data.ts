export interface Enigma2Event {
  id: string;
  title: string;
  tagline?: string;
  day: string;
  date: string;
  duration?: string;
  category: "Coding" | "Problem Solving" | "Gaming" | "Innovation";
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
    tagline: "The AI Vibe Coding Experience — Dream It. Prompt It. Make It Happen.",
    day: "16 Jan 2027",
    date: "Date & Time TBA",
    duration: "3 Hours",
    category: "Coding",
    badge: "Solo / Team",
    fee: "₹149 / participant",
    feeNote: "₹149 per participant (whether participating individually or in a team of up to 3).",
    prizePool: "₹6,000",
    prizeBreakdown: [
      { position: "1st Place", amount: "₹3,000" },
      { position: "2nd Place", amount: "₹2,000" },
      { position: "3rd Place", amount: "₹1,000" },
    ],
    shortDescription: "From your first prompt to a working prototype, use AI tools to code, create and innovate!",
    fullDescription: "Dream It. Prompt It. Make It Happen. Prompt & Play is a 3-hour AI vibe coding challenge where solo creators and teams (up to 3 members) turn a surprise problem statement into a working prototype and live demo.",
    cyberTheme: "NEURAL_SYNTHESIS_V2",
    accentColor: "cyan",
    rules: [
      "Participants must bring their own laptops.",
      "Free AI tools such as ChatGPT, Gemini, and other AI coding tools are allowed.",
      "Participants must complete their prototype within the given time (3 hours).",
      "The prototype must be presented to the judge.",
      "Copying existing projects and presenting them as original work is not allowed.",
      "Participants must follow the instructions given by the organisers."
    ],
    participantNotes: [
      "Participants will receive the problem statement on the event day.",
      "Participants can use free AI tools to build their prototypes.",
      "A working prototype and live demonstration are expected.",
      "Participants should ensure they have internet access."
    ],
    judgingCriteria: [
      { criterion: "Creativity", marks: 25 },
      { criterion: "Features & Functionality", marks: 25 },
      { criterion: "Design & UI/UX", marks: 20 },
      { criterion: "Presentation", marks: 15 },
      { criterion: "Effective Use of AI Tools", marks: 15 }
    ],
    winnerBasis: "Judges will evaluate all participants on the 100-point scoring system above. The participant or team with the highest total score wins; in case of a tie, Creativity and Features & Functionality scores will be considered.",
    eventFlow: [
      { activity: "Welcome and Introduction", duration: "10 min" },
      { activity: "Problem Statement Announcement", duration: "10 min" },
      { activity: "Building / Development Round", duration: "110 min" },
      { activity: "Submission and Preparation", duration: "10 min" },
      { activity: "Project Demonstrations", duration: "40 min" },
      { activity: "Judging and Results", duration: "10 min" }
    ],
    venue: "Department of Computer Science, University of Mumbai",
    schedule: "3 Hours · Time TBA",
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
    tagline: "THE ULTIMATE 3-HOUR CODING GAUNTLET — Think Fast. Code Smart. Conquer the Levels.",
    day: "16 Jan 2027",
    date: "16 January 2027",
    duration: "3 Hours (180 min)",
    category: "Coding",
    badge: "Team",
    fee: "₹149",
    feeNote: "₹149 entry (teams of 2 to 3 members).",
    prizePool: "₹8,000",
    prizeBreakdown: [
      { position: "1st Place", amount: "₹4,000" },
      { position: "2nd Place", amount: "₹2,500" },
      { position: "3rd Place", amount: "₹1,500" },
    ],
    shortDescription: "Four escalating technical challenges in 180 minutes—test your speed, logic, debugging, and web development skills to emerge as the ultimate tech champion!",
    fullDescription: "Enigtron is the flagship 3-hour coding gauntlet of ENIGMA 2.0. Teams of 2 to 3 compete across four escalating rounds—IT Quiz, Bug Bounty, Logic Codes, and Web Development—to claim the title.",
    cyberTheme: "OPTICAL_BLACKOUT_ZERO",
    accentColor: "magenta",
    rules: [
      "Teams must bring at least one working laptop with necessary coding environments/IDEs pre-installed.",
      "Every level is time-bound; teams must submit their answers/code before the timer for that stage runs out.",
      "Use of external AI code-generation tools (such as ChatGPT, Gemini, or GitHub Copilot) is strictly prohibited unless explicitly permitted for a specific round.",
      "Plagiarism, copying code from other teams, or using pre-built templates/repositories will lead to immediate disqualification.",
      "Internet access is allowed only for standard documentation or during the Web Development level as specified by the organizers.",
      "Decisions made by the judges and event coordinators are final and binding."
    ],
    judgingCriteria: [
      { criterion: "Level 1 — IT Quiz (Accuracy & Speed)", marks: 20 },
      { criterion: "Level 2 — Bug Bounty (Debugging Precision)", marks: 25 },
      { criterion: "Level 3 — Logic Codes (Algorithmic Efficiency)", marks: 25 },
      { criterion: "Level 4 — Web Development (UI/UX, Functionality & Presentation)", marks: 30 }
    ],
    winnerBasis: "Judges and evaluators will score all teams across the 4 levels on the 100-point system. The highest cumulative score wins. In case of a tie, higher combined scores in Level 3 (Logic Codes) and Level 4 (Web Development)—followed by earlier submission timestamps—will decide the winner.",
    venue: "Department of Computer Science, University of Mumbai",
    schedule: "3 Hours (180 min)",
    minTeamSize: 2,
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
    category: "Problem Solving",
    badge: "Solo / Team",
    fee: "₹149",
    feeNote: "₹149 entry (individual participation or teams of up to 3 members).",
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
      "Team Size: 1–3 players per entry (2–3 students per team recommended).",
      "Clue Trail: Solve riddles, decode hidden messages, and follow QR checkpoints across permitted campus areas.",
      "Challenges: Expect cryptic puzzles, 3 hidden image fragments to uncover the password, observation tasks, and twists.",
      "Campus Rules: Stay within permitted UDCS Kalina areas; do not enter restricted rooms or disturb classes and staff.",
      "Fair Play: Never damage, remove, or tamper with QR codes; do not share answers or run unsafe shortcuts.",
      "Official Submission: Use only the official QR scanner and event website for clues and final challenge submission."
    ],
    participantNotes: [
      "Welcome & Dr. Evan Cross storyline briefing begins at one common gathering point.",
      "Scan QR 1–5 to uncover a username and assemble 3 broken image fragments into the password.",
      "Use the recovered credentials on the final website login to solve the closing case.",
      "Fastest valid database completion timestamp wins."
    ],
    winnerBasis: "Teams are ranked using official database completion timestamps for the final website challenge: 1st Place goes to the fastest team, followed by 2nd and 3rd fastest eligible teams. Ties are resolved via tiebreaker question or judge verification.",
    eventFlow: [
      { activity: "Welcome & Storyline Briefing", duration: "10 min" },
      { activity: "Rules Briefing & Hunt Start", duration: "5 min" },
      { activity: "QR Hunt, Riddles & Image Puzzle", duration: "75 min" },
      { activity: "Website Login & Final Challenge", duration: "20 min" },
      { activity: "Verify Winners & Announce Results", duration: "10 min" }
    ],
    videoUrl: "/videos/events/last-key.mp4",
    venue: "Department of Computer Science, University of Mumbai",
    schedule: "2 Hours · Time Will Be Displayed Soon",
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
    feeNote: "₹149 entry (individual participation or teams of maximum 4 members).",
    prizePool: "₹5,000",
    prizeBreakdown: [
      { position: "1st Place", amount: "₹2,500" },
      { position: "2nd Place", amount: "₹1,500" },
      { position: "3rd Place", amount: "₹1,000" },
    ],
    shortDescription: "Ready to dominate, gamers?! Show off your skills, crush the competition, and fight your way to the top.",
    fullDescription: "Ready to dominate, gamers?! Show off your skills, crush the competition, and fight your way to the top. It's time to play, compete, and claim victory at our Tech Fest!",
    cyberTheme: "CYBER_ARENA_KNOCKOUT",
    accentColor: "green",
    rules: [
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
    schedule: "2 Hours · 02:00 PM Onwards",
    minTeamSize: 1,
    maxTeamSize: 4,
    coordinators: [
      { name: "Rawket (Om)", phone: "+91 99677 03018", role: "Tournament Admin" },
      { name: "Vansh Lad", phone: "+91 90282 80757", role: "Bracket Marshall" }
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
      "Project booths must complete electrical and hardware setup 1 hour prior to gate opening.",
      "Working live demos and prototypes are given highest judging weights.",
      "Standard academic and technical integrity guidelines apply.",
      "Stall allotments are managed on first-come-first-approved protocol."
    ],
    venue: "UDCS Campus Ground & Exhibition Halls",
    schedule: "Full Day Exhibition",
    minTeamSize: 1,
    maxTeamSize: 4,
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
