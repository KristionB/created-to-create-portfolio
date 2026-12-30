/**
 * Site-wide identity and links.
 * Edit here; every component reads from this file.
 */
export const site = {
  name: "Kristion Bivens",
  headline: "Created to create.",
  role: "Information Systems · AI · Business Technology",
  tagline: "Inspired by the Creator. Building with purpose.",
  motto: "Faith. Technology. Purpose.",
  // Recruiter fast-path: shown in the hero so role/school/goal are clear in seconds.
  fastPath:
    "Information Systems student at Kennesaw State University seeking Spring/Summer 2027 internships and co-ops in IT, automation, data, AI/ML, cybersecurity, and software.",
  email: "kristionbivens2006@gmail.com",
  resumePath: "/kristion-bivens-resume.pdf",
  portraitPath: "/portrait.webp",
  links: {
    linkedin: "https://www.linkedin.com/in/kristionbivens/",
    github: "https://github.com/KristionB",
    instagram: "https://www.instagram.com/kristionbivens/reels/",
    tiktok: "https://www.tiktok.com/@theekristionbivens",
  },
  verse: {
    text: "For we are his workmanship, created in Christ Jesus unto good works.",
    reference: "Ephesians 2:10 (KJV)",
  },
} as const;

export const nav = [
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Faith", href: "#faith" },
  { label: "Contact", href: "#contact" },
] as const;
