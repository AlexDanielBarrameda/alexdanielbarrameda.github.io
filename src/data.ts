import siklabImage from "./assets/projects/siklab-kumpas.webp";
import fraudImage from "./assets/projects/fraud-risk-analyzer.webp";
import bookGardenImage from "./assets/projects/book-garden/book-garden.webp";
import resumePdf from "./assets/resume/Resume - Alex Daniel Barrameda.pdf";

// Bundled by Vite (fingerprinted URL, works under any base path). Downloads save under resumeFileName.
export const resumeUrl = resumePdf;
export const resumeFileName = "Alex-Daniel-Barrameda-Resume.pdf";
export interface HeroTitle {
  /** Rendered in --text-light. */
  lead: string;
  /** Rendered in --gold-light. */
  accent?: string;
}

export const heroTitles: HeroTitle[] = [{ lead: "Hi! I'm ", accent: "Dan" }, { lead: "whoami.py" }];

export const profileImageUrl: string | null = "/profile.webp";
export const profileImageAlt = "Portrait of Dan";

// about.webp is a 768×1040 crop of PORTFOLIO_PIC.png (17 KB vs 4.9 MB), shaped to the About frame.
export const aboutImageUrl = "/about.webp";
export const aboutImageAlt = "Dan in a white shirt, black-and-white portrait";

export const contactEmail = "danielbarrameda2021@gmail.com";
// Replace with your profile URLs; the hero icons and the Contact list both read these.
export const githubUrl = "https://github.com/AlexDanielBarrameda";
export const linkedinUrl = "https://www.linkedin.com/in/alex-daniel-barrameda/";

/** "https://www.github.com/user/" -> "github.com/user" */
export const displayUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

export interface NavItem {
  label: string;
  href: `#${string}`;
}

export const navItems: NavItem[] = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
];

export const aboutParagraphs: string[] = [
  "Hey, I’m an aspiring Software and Machine Learning Engineer currently based in the Philippines. I’m a 4th year Computer Science student at the University of Rizal System - Morong.",
  "I focus on the space where software engineering meets applied AI, building end-to-end projects across computer vision, predictive modeling, and full-stack web apps. My interest in ML started with a simple idea: pointing a camera at something and teaching a computer to understand it. Since then, my work has focused on applied machine learning and full-stack development, automating manual processes inside apps and turning complex data into tools that help people improve their performance. I even let my hobbies bleed into my code, like breaking down competitive gameplay mechanics with data instead of relying on guesswork.",
];

export interface SkillGroup {
  title: string;
  items: string[];
}

export const skillGroups: SkillGroup[] = [
  {
    title: "Machine Learning & Data",
    items: [
      "Python",
      "TensorFlow",
      "PyTorch",
      "Scikit-Learn",
      "MediaPipe",
      "Pandas",
      "NumPy",
      "Matplotlib",
      "Computer Vision",
      "Time-Series Analysis",
      "LLM Integration",
    ],
  },
  {
    title: "Software & Web Development",
    items: [
      "TypeScript", 
      "JavaScript",
      "PHP", 
      "Laravel", 
      "HTML/CSS",
      "React", 
      "Vite", 
      "Flutter", 
      "Dart",  
      "Java", 
      "Visual Basic .NET", 
      ],
  },
];

export interface Project {
  category: string;
  title: string;
  /** Where the project came from, e.g. "Undergraduate Thesis". */
  context: string;
  description: string;
  href: string;
  /** Deployed site, if there is one; shows a "Live site" link next to the repo button. */
  liveUrl?: string;
  image: string;
  imageAlt: string;
  /** Screens shown in the gallery when the card's image is clicked. */
  screens: ProjectScreen[];
}

export interface ProjectScreen {
  caption: string;
  dark: string;
  /** Shown instead of `dark` when the visitor's device is in light mode. */
  light?: string;
}

// Gallery images live in src/assets/gallery/<project>/NN-name-dark.webp (and -light.webp when the
// app has a light theme). Add a screen by adding the file(s) and one [name, caption] line below.
const galleryFiles = import.meta.glob<string>("./assets/gallery/*/*.webp", { eager: true, import: "default" });

function screens(project: string, list: [name: string, caption: string][]): ProjectScreen[] {
  return list.map(([name, caption]) => {
    const base = `./assets/gallery/${project}/${name}`;
    const dark = galleryFiles[`${base}-dark.webp`];
    if (!dark) throw new Error(`Missing gallery image ${base}-dark.webp`);
    return { caption, dark, light: galleryFiles[`${base}-light.webp`] };
  });
}

// Add a project by appending to this list; the looping Projects track picks it up automatically.
export const projects: Project[] = [
  {
    category: "Computer Vision / ML",
    title: "Siklab-Kumpas: a Bidirectional Sign Language Framework",
    context: "Undergraduate Thesis",
    description:
      "An offline Android app that turns Filipino and American Sign Language into text and speech, then signs spoken replies back through a 3D avatar.",
    href: "https://github.com/AlexDanielBarrameda/Siklab-kumpas/tree/main",
    image: siklabImage,
    imageAlt: "Three Siklab-Kumpas app screens: profile picker, sign recognition camera, and the avatar translation hub",
    screens: screens("siklab-kumpas", [
      ["01-home", "Home: pick a profile"],
      ["02-recognition", "Initiator Mode: recognising ASL words"],
      ["03-letters", "Fingerspelling with FSL letters"],
      ["04-signal", "Signal for attention"],
      ["05-hub-camera", "Translation Hub: FSL words"],
      ["06-hub-voice", "Voice to text and the signing avatar"],
      ["07-hub-text", "Text to speech and the signing avatar"],
      ["08-settings", "Settings"],
    ]),
  },
  {
    category: "AI / Web App",
    title: "Fraud Risk Analyzer",
    context: "College Hackathon Project",
    description:
      "Paste a suspicious SMS, chat, or email and get a 0–100 risk score from a rules engine, Google Safe Browsing, domain-age checks, and Gemini.",
    href: "https://github.com/AlexDanielBarrameda/fraud-detector-hackathon",
    liveUrl: "https://fraud-detector-hackathon.vercel.app/",
    image: fraudImage,
    imageAlt: "Fraud Analyzer dashboard in dark mode with the message input, sample scams, and recent scans",
    screens: screens("fraud-risk-analyzer", [
      ["01-home", "Paste a suspicious message, or try a sample"],
      ["02-analyzing", "Running the rules engine, link checks and Gemini"],
      ["03-result", "Risk score with the red flags found"],
      ["04-result-details", "Rule hits, link intelligence and next steps"],
      ["05-recent-scans", "History of recent scans"],
      ["06-how-it-works", "How the four detection layers work"],
    ]),
  },
  {
    category: "Full-Stack / Laravel",
    title: "Book Garden Online Library Management System",
    context: "Solo Project",
    description:
      "A Laravel and Filament library system where students borrow books and pay fees through GCash, and librarians approve requests, returns, and refunds.",
    href: "https://github.com/AlexDanielBarrameda/OLMS-LARAVEL",
    image: bookGardenImage,
    imageAlt: "Book Garden admin dashboard with library stats and a books-by-category chart",
    screens: screens("book-garden", [
      ["01-admin-dashboard", "Admin dashboard with live stats and charts"],
      ["02-borrow-payment", "Borrowing a book and paying the fee through GCash"],
      ["03-my-books", "A student's borrowed books and the catalog"],
      ["04-transaction-receipt", "Verifying a payment receipt"],
    ]),
  },
];

export const pad = (n: number) => String(n).padStart(2, "0");
