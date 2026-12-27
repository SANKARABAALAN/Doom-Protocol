export const EVENT_CONFIG = {
  title: "VALKYRIE",
  subtitle: "THE DOOM PROTOCOL",
  tagline: "THE CHALLENGE HAS BEEN ISSUED.",
  date: "4 JANUARY 2027",
  teamSize: 4,
  maxTeams: 20,
  entryFee: "FREE REGISTRATION",
  footerEntry: "FREE ENTRY",
  credit: "ENGINEERED BY THE MINDS BEHIND THE EXPERIENCE",
  /**
   * Configurable Google Form URL.
   * Leave empty in local/trial mode to open the built-in `/register` Trial Form
   * (mirroring the Google Form schema & syncing live to the 20-seat Arena Theatre).
   * Once you deploy `google-apps-script/Code.gs`, set NEXT_PUBLIC_GOOGLE_FORM_URL
   * in `.env.local` to your generated Google Form URL.
   */
  googleFormUrl: process.env.NEXT_PUBLIC_GOOGLE_FORM_URL || "",
  coordinators: [
    {
      id: "01",
      label: "COORDINATOR 01",
      name: "V SANJAY SABARISH",
      phone: "8838174445",
    },
    {
      id: "02",
      label: "COORDINATOR 02",
      name: "LASYA",
      phone: "96525 70796",
    },
  ],
} as const;

export interface RoundSpec {
  id: string;
  number: string;
  title: string;
  description: string;
  bullets: string[];
  challenge: string;
  theme: "marvel" | "code" | "creation";
  accentNote: string;
  branchAngle: number;
}

export const ROUNDS: RoundSpec[] = [
  {
    id: "round-01",
    number: "ROUND 01",
    title: "MARVEL QUIZ",
    description: "Test your command over the Marvel Cinematic Universe.",
    bullets: [
      "Answer high-stakes questions on Marvel heroes, films, and lore.",
      "Conducted through an official written question paper.",
      "Prove your memory under pressure before the Sovereign.",
    ],
    challenge: "FORMAT: WRITTEN QUESTION PAPER",
    theme: "marvel",
    accentNote: "TRIAL CHAMBER // INTELLIGENCE",
    branchAngle: -135,
  },
  {
    id: "round-02",
    number: "ROUND 02",
    title: "CODE, SOLVE & CONQUER",
    description: "Decode logic, predict outputs, and forge real solutions.",
    bullets: [
      "Solve programming challenges and predict execution outputs.",
      "Use any programming language of your choice.",
      "Conducted through a written question paper.",
      "Test your coding precision, logic, and discipline.",
    ],
    challenge: "FORMAT: WRITTEN QUESTION PAPER",
    theme: "code",
    accentNote: "LOGIC CORE // EXECUTION",
    branchAngle: -90,
  },
  {
    id: "round-03",
    number: "ROUND 03",
    title: "WEBSITE RECREATION",
    description: "Rebuild the vision. Match every pixel with precision.",
    bullets: [
      "Recreate the given reference website faithfully.",
      "Build an interface matching the provided design.",
      "Command creativity, frontend craft, and attention to detail.",
    ],
    challenge: "FORMAT: FRONTEND RECREATION",
    theme: "creation",
    accentNote: "SYNTHESIS FOUNDRY // ARCHITECTURE",
    branchAngle: -45,
  },
];

export interface TeamRegistrationRecord {
  slot: number;
  teamId: string;
  teamName: string;
  leaderEmail: string;
  members: [string, string, string, string];
  collegeOrDept?: string;
  submittedAt: string;
  source: "google-sheets" | "trial-sheet";
}

export interface CapacityResponse {
  registeredCount: number;
  maxTeams: number;
  isFull: boolean;
  lastUpdated: string;
  source: "google-sheets" | "trial-sheet";
  slots: Array<{
    slot: number;
    occupied: boolean;
    teamId?: string;
    teamLabel?: string;
    submittedAt?: string;
  }>;
  error?: string;
}
