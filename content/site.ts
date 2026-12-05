import { draft, type Copy } from "@/lib/draft";

/*
 * All homepage content, following spec v5.1 section E.
 * Facts come from the resume (and the user's own decisions, for HMIS).
 * Wording that hasn't been approved is wrapped in draft(), so it stays out of
 * production builds.
 */

export const person = {
  name: "Sudeep Bijapur",
  role: "Software Engineer",
  location: "Bangalore, Karnataka",
  email: "sudeepbijapur38@gmail.com",
  github: "https://github.com/Sudeepbijapur",
  linkedin: "https://www.linkedin.com/in/sudeep-bijapur",
} as const;

export const hero = {
  eyebrow: `${person.name} · ${person.role}`,
  /** Lines of the H1. If it isn't visible, the H1 falls back to the name. */
  headline: [
    draft("Building Reliable"),
    draft("Full-Stack & Cloud"),
    draft("Applications."),
  ],
  lead: draft(
    "I'm Sudeep, a software engineer designing, developing, and deploying production applications across backend and full-stack environments.",
  ),
  primaryCta: { label: "View Work ↓", href: "#work" },
  secondaryCta: { label: "Get in Touch →", href: "#contact" },
  ticker: [
    draft("Backend Engineering"),
    draft("REST APIs"),
    draft("React.js"),
    draft("OCR & Document Processing"),
    draft("Cloud & DevOps"),
  ],
};

export const about = {
  eyebrow: "01 · About",
  title: draft("Production Software, End to End."),
  lead: draft(
    "I'm a Software Engineer at InVibes in Bangalore, building and maintaining production applications across backend and full-stack environments.",
  ),
  statement: draft(
    "I work with Python, Django, Django REST Framework, React.js, and MySQL, with hands-on experience in OCR-based document processing, enterprise integrations, and cloud deployment using AWS, Docker, Terraform, and GitHub Actions.",
  ),
  portraitCaption: "Abstract · Portrait",
  /** Right-hand caption for each rendering mode; clicking the portrait cycles them. */
  portraitModes: {
    bayer: "1-Bit Bayer · Click",
    halftone: "Halftone · Click",
    raw: "Raw · Click",
  },
  /** How each mode is announced to screen readers. */
  portraitModeNames: {
    bayer: "1-bit Bayer dithering",
    halftone: "halftone dots",
    raw: "plain grayscale",
  },
};

export type PlateVariant = "bands" | "rings" | "grid" | "diagonal";

export type Project = {
  slug: string;
  index: string;
  /** Index-tag label shown after the number. Draft. */
  tag: Copy;
  title: string;
  /** Year slot. Approved as factual timeline labels. */
  timeline: string;
  summary: Copy;
  category: Copy;
  /** Resume tech stack. Kept for later phases; the reference cards don't show it. */
  stack: readonly string[];
  plate: PlateVariant;
  link?: { label: string; href: string };
};

export const work = {
  eyebrow: "02 · Selected Work",
  title: draft("Selected Work."),
  lead: draft(
    "Production applications and an academic project, from backend services and document processing to frontend workflows.",
  ),
  projects: [
    {
      slug: "mukand-sap-automation-portal",
      index: "01",
      tag: draft("Backend & OCR"),
      title: "Mukand SAP Automation Portal",
      timeline: "Feb–Aug 2026",
      summary: draft(
        "Backend services and REST APIs for document-processing and enterprise workflows, with OCR-based invoice extraction, React.js features, and Docker/AWS EC2 deployment using Terraform and GitHub Actions.",
      ),
      category: draft("Backend · Document Processing"),
      stack: [
        "Python", "Django", "Django REST Framework", "React.js", "MySQL", "OCR",
        "Docker", "AWS EC2", "Terraform", "GitHub Actions", "SAP",
      ],
      plate: "bands",
    },
    {
      slug: "healthnexus-digital-health-platform",
      index: "02",
      tag: draft("Healthcare UI"),
      title: "HealthNexus — Digital Health Platform",
      timeline: "Current",
      summary: draft(
        "React.js interfaces for patient and healthcare-facility workflows in the ABDM ecosystem, including ABHA registration, health-record access, consent-based data exchange, HIP/HIU interfaces, and HMIS-related work.",
      ),
      category: draft("Frontend · Healthcare"),
      stack: [
        "React.js", "JavaScript", "HTML", "CSS", "REST APIs", "Git", "GitHub",
        "Docker", "AWS", "Terraform", "GitHub Actions", "CI/CD",
      ],
      plate: "rings",
    },
    {
      slug: "mcss-claim-settlement-system",
      index: "03",
      tag: draft("Production Support"),
      title: "MCSS — Claim Settlement System",
      timeline: "Current",
      summary: draft(
        "Maintaining and enhancing a production claim-settlement application built with PHP and CodeIgniter 4, including AWS EC2 deployment, troubleshooting, and MySQL data management.",
      ),
      category: draft("Maintenance · Cloud Ops"),
      stack: ["Python", "PHP", "CodeIgniter 4", "MySQL", "AWS EC2", "Linux/Ubuntu"],
      plate: "grid",
    },
    {
      slug: "exam-hall-allotment",
      index: "04",
      tag: draft("Academic"),
      title: "Automation of Exam Hall Allotment and Seating Arrangement",
      timeline: "Academic",
      summary: draft(
        "A web-based system that automates exam hall allotment and student seating, with student and hall management, automatic seating generation, and seating-detail search.",
      ),
      category: draft("Web Application"),
      stack: ["HTML5", "CSS3", "JavaScript", "Git & GitHub"],
      plate: "diagonal",
      link: {
        label: "View on GitHub →",
        href: "https://github.com/Sudeepbijapur/Automation-of-Exam-Hall-Allotment-and-Seating-Arrangement",
      },
    },
  ] satisfies Project[],
};

export type AccordionItem = {
  index: string;
  title: string;
  meta: string;
  body?: Copy;
};

export const skills = {
  eyebrow: "03 · Skills & Stack",
  title: draft("What I Work With."),
  lead: draft(
    "The languages, frameworks, and tools I use across backend, frontend, and cloud work.",
  ),
  items: [
    {
      index: "01",
      title: "Backend & APIs",
      meta: "Python · Django · DRF · REST APIs · MySQL",
      body: draft(
        "Backend services and REST APIs built with Python, Django, and Django REST Framework, backed by MySQL.",
      ),
    },
    {
      index: "02",
      title: "Frontend",
      meta: "React.js · JavaScript · HTML · CSS",
      body: draft(
        "React.js interfaces for business and healthcare workflows, integrated with existing backend APIs.",
      ),
    },
    {
      index: "03",
      title: "AI & Document Processing",
      meta: "OCR · Document Extraction · LLMs · RAG",
      body: draft("OCR-based document extraction for invoice-processing workflows."),
    },
    {
      index: "04",
      title: "Cloud & DevOps",
      meta: "AWS · Docker · Terraform · GitHub Actions · CI/CD",
      body: draft(
        "Docker containers deployed on AWS EC2, infrastructure provisioned with Terraform, and CI/CD with GitHub Actions.",
      ),
    },
  ] satisfies AccordionItem[],
  tools: "Tools · Git · GitHub · Postman · Linux · Ubuntu",
};

export const approach = {
  eyebrow: "04 · Approach",
  title: draft("How I Work."),
  lead: draft(
    "Three stages that run through my projects, from writing services to running them in production.",
  ),
  meta: draft("Build · Integrate · Deploy"),
  steps: [
    {
      eyebrow: draft("01 · Build"),
      title: draft("Backend & Interfaces"),
      body: draft(
        "Developing backend services and REST APIs with Python, Django, and Django REST Framework, alongside React.js interfaces for business workflows.",
      ),
      points: [
        draft("REST API development"),
        draft("React.js features"),
        draft("MySQL data management"),
      ],
    },
    {
      eyebrow: draft("02 · Integrate"),
      title: draft("Connect the Workflow"),
      body: draft(
        "Integrating OCR-based document extraction, enterprise and healthcare-ecosystem workflows, authentication, and role-based access into existing systems.",
      ),
      points: [
        draft("OCR document extraction"),
        draft("SAP and ABDM integrations"),
        draft("Authentication and role-based access"),
      ],
    },
    {
      eyebrow: draft("03 · Deploy"),
      title: draft("Ship & Support"),
      body: draft(
        "Containerizing with Docker, provisioning infrastructure with Terraform, deploying on AWS EC2, automating CI/CD with GitHub Actions, and troubleshooting production issues.",
      ),
      points: [
        draft("Docker and AWS EC2"),
        draft("Terraform and GitHub Actions"),
        draft("Production troubleshooting"),
      ],
    },
  ],
};

export const experience = {
  eyebrow: "05 · Experience",
  title: draft("Experience & Education."),
  lead: draft("Software engineering roles at InVibes and my Computer Science degree."),
  items: [
    {
      index: "01",
      title: "Software Engineer · InVibes",
      meta: "Sep 2026 – Present · Bangalore, Karnataka",
      facts: [
        "Projects: MCSS — Claim Settlement System; HealthNexus — Digital Health Platform.",
      ],
    },
    {
      index: "02",
      title: "Software Engineering Intern · InVibes",
      meta: "Feb 2026 – Aug 2026 · Bangalore, Karnataka",
      facts: ["Project: Mukand SAP Automation Portal."],
    },
    {
      index: "03",
      title: "B.E. in Computer Science Engineering · CGPA 8.3 / 10",
      meta: "2022 – 2026",
      facts: [
        "Smt Kamala And Sri Venkappa M. Agadi College of Engineering & Technology.",
      ],
    },
  ],
};

export const contact = {
  tag: "Bangalore · Karnataka",
  title: draft("Let's Work Together."),
  lead: draft(
    "Reach me by email for software engineering opportunities and collaborations.",
  ),
  inboxLabel: "Direct Inbox",
  links: [
    { index: "01", label: "Email", value: person.email, href: `mailto:${person.email}` },
    { index: "02", label: "GitHub", value: "github.com/Sudeepbijapur", href: person.github },
    { index: "03", label: "LinkedIn", value: "linkedin.com/in/sudeep-bijapur", href: person.linkedin },
  ],
  cta: { label: "Send an Email →", href: `mailto:${person.email}` },
};

export const footer = {
  tagline: draft(
    "Software engineer building backend, full-stack, and cloud applications.",
  ),
  copyright: `© 2026 ${person.name}`,
};

/** Section anchors used by the footer index (and the menu later). */
export const sectionLinks = [
  { label: "Work", href: "#work" },
  { label: "Skills", href: "#skills" },
  { label: "Approach", href: "#approach" },
  { label: "Experience", href: "#experience" },
  { label: "Contact", href: "#contact" },
] as const;
