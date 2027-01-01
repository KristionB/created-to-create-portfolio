/**
 * Projects, experience, and toolkit.
 * Only verified facts belong here — no invented projects, metrics, or links.
 */

export const project = {
  title: "FaithRace",
  category: "Bible-Study Game · Product Design",
  tool: "HTML · CSS · JavaScript · Cloudflare Pages",
  summary:
    "A live pixel-art Bible-study game that turns Scripture questions into a guided ascent toward the cross.",
  liveUrl: "https://faithrace.pages.dev/",
  repoUrl: "https://github.com/KristionB/faithrace",
  caseStudy: [
    {
      heading: "The problem",
      body: "People can become bored, confused without direction, or so busy that they struggle to make time to spend in the Word.",
    },
    {
      heading: "The design",
      body: "A pixel shepherd ascends through layered sky and golden hills as players answer rare-answer Bible questions. Correct answers clear the clouds and reveal the next step, while wrong or empty answers leave him in place. The climb leads into guided study, a Scripture quiz, and reflection, keeping the focus on the Lord.",
    },
    {
      heading: "The solution",
      body: "FaithRace challenges and engages players in a way that makes them want to search the Scriptures for themselves, turning curiosity into time in the Word.",
    },
  ],
} as const;

export const experience = {
  role: "Model Validation Expert",
  company: "Handshake AI",
  period: "Nov 2025 – May 2026",
  bullets: [
    "Compared AI-generated responses to evaluate accuracy, relevance, and overall quality.",
    "Transcribed audio recordings into written text to support AI training.",
    "Applied project-specific guidelines when evaluating responses and transcribing audio.",
  ],
} as const;

/** Each skill names its evidence so the toolkit is proof, not a keyword cloud. */
export const toolkitCategories = [
  {
    title: "AI & Evaluation",
    description: "Judging model output and learning how AI systems behave.",
    skills: [
      { skill: "AI response evaluation", evidence: "Handshake AI" },
      { skill: "Model validation", evidence: "Handshake AI" },
      { skill: "Audio transcription", evidence: "Handshake AI" },
      { skill: "Google Teachable Machine", evidence: "Image classification project" },
      { skill: "Ollama local models", evidence: "Local model setup" },
    ],
  },
  {
    title: "Code & Data",
    description: "Building the logic, structure, and data behind the product.",
    skills: [
      { skill: "Python", evidence: "Coursework & projects" },
      { skill: "SQL", evidence: "Information Systems coursework" },
      { skill: "JavaScript", evidence: "FaithRace" },
      { skill: "HTML & CSS", evidence: "FaithRace & portfolio" },
    ],
  },
  {
    title: "Product & Design",
    description: "Turning a real problem into a clear, usable experience.",
    skills: [
      { skill: "UX design", evidence: "Portfolio & FaithRace" },
      { skill: "System design", evidence: "FaithRace" },
      { skill: "Product thinking & PRDs", evidence: "Portfolio & FaithRace" },
    ],
  },
] as const;
