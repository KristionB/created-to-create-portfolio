/**
 * Selected work, experience, and toolkit.
 * Only verified facts belong here — no invented projects, metrics, or links.
 */

export const project = {
  title: "Image Classification Project",
  category: "Machine Learning · Computer Vision",
  tool: "Google Teachable Machine",
  summary:
    "A trained image classification model that distinguishes between three objects in real time through a webcam.",
  caseStudy: [
    {
      heading: "The problem",
      body: "Teach a model to recognize three different objects reliably, even as their position and angle change.",
    },
    {
      heading: "The data",
      body: "Collected training images of the three objects in a variety of positions so the model would not memorize a single pose.",
    },
    {
      heading: "The method",
      body: "Trained the image classification model using Google Teachable Machine, with guidance on class setup and training.",
    },
    {
      heading: "The test",
      body: "Tested the trained model live using a webcam, confirming it could distinguish between the three objects.",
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
export const toolkit = [
  { skill: "Python", evidence: "Programming coursework & projects" },
  { skill: "SQL", evidence: "Information Systems coursework" },
  { skill: "JavaScript", evidence: "Web & programming coursework" },
  { skill: "AI Response Evaluation", evidence: "Handshake AI" },
  { skill: "Audio Transcription", evidence: "Handshake AI" },
  { skill: "Google Teachable Machine", evidence: "Image Classification Project" },
  { skill: "Image Classification", evidence: "Image Classification Project" },
] as const;
