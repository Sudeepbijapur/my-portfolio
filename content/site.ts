import { approved, type Copy } from "@/lib/draft";

/*
 * All homepage content, following spec v5.1 section E.
 * Facts come from the resume (and the user's own decisions, for HMIS).
 * Wording is wrapped in approved() (all approved by the user on 2026-12-06).
 * New wording that still needs approval goes in draft() from lib/draft, which
 * keeps it out of production builds.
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
  /** Lines of the H1. If it isn't visible, the H1 falls back to the name. */
  headline: [
    approved("Building Reliable"),
    approved("Full-Stack & Cloud"),
    approved("Applications."),
  ],
  lead: approved(
    "I'm Sudeep, a software engineer designing, developing, and deploying production applications across backend and full-stack environments.",
  ),
  primaryCta: { label: "View Work ↓", href: "#work" },
  secondaryCta: { label: "Get in Touch →", href: "#contact" },
  /** Skills from the resume, one run of the loop. Labels must be unique (they're used as keys). */
  ticker: [
    approved("Python"),
    approved("JavaScript"),
    approved("React.js"),
    approved("Django REST Framework"),
    approved("REST APIs"),
    approved("MySQL"),
    approved("OCR"),
    approved("Document Extraction"),
    approved("LLMs"),
    approved("RAG"),
    approved("AWS"),
    approved("AWS EC2"),
    approved("Docker"),
    approved("Terraform"),
    approved("GitHub Actions"),
    approved("CI/CD"),
    approved("Git"),
    approved("GitHub"),
    approved("Linux"),
    approved("Ubuntu"),
    approved("SAP Integration"),
  ],
};

export const about = {
  eyebrow: "01 · About",
  title: approved("Production Software, End to End."),
  lead: approved(
    "At InVibes in Bangalore, I build and maintain production applications, from enterprise document processing to claim settlement and digital health.",
  ),
  statement: approved(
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

/**
 * Grayscale project photo in public/images/projects, cropped to fill the
 * plate. focusX/focusY anchor the crop (0 to 1, default 0.5). Sources and
 * licences are listed in public/images/projects/CREDITS.md.
 */
export type ProjectPhoto = { src: string; focusX?: number; focusY?: number };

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
  photo: ProjectPhoto;
  link?: { label: string; href: string };
};

export const work = {
  eyebrow: "02 · Selected Work",
  title: approved("Selected Work."),
  lead: approved(
    "Production applications and an academic project, from backend services and document processing to frontend workflows.",
  ),
  projects: [
    {
      slug: "mukand-sap-automation-portal",
      index: "01",
      tag: approved("Backend & OCR"),
      title: "Mukand SAP Automation Portal",
      timeline: "Feb–Aug 2026",
      summary: approved(
        "Backend services and REST APIs for document-processing and enterprise workflows, with OCR-based invoice extraction, React.js features, and Docker/AWS EC2 deployment using Terraform and GitHub Actions.",
      ),
      category: approved("Backend · Document Processing"),
      stack: [
        "Python", "Django", "Django REST Framework", "React.js", "MySQL", "OCR",
        "Docker", "AWS EC2", "Terraform", "GitHub Actions", "SAP",
      ],
      photo: { src: "/images/projects/mukand-sap.jpg", focusY: 0.7 },
    },
    {
      slug: "healthnexus-digital-health-platform",
      index: "02",
      tag: approved("Healthcare UI"),
      title: "HealthNexus — Digital Health Platform",
      timeline: "Current",
      summary: approved(
        "Healthcare workflows developed in an ABDM sandbox (mimic) environment, with React.js interfaces for patients and healthcare facilities: ABHA registration, health-record access, consent-based data exchange, HIP/HIU interfaces, and HMIS-related work.",
      ),
      category: approved("Frontend · Healthcare"),
      stack: [
        "React.js", "JavaScript", "HTML", "CSS", "REST APIs", "Git", "GitHub",
        "Docker", "AWS", "Terraform", "GitHub Actions", "CI/CD",
      ],
      photo: { src: "/images/projects/healthnexus.jpg" },
    },
    {
      slug: "mcss-claim-settlement-system",
      index: "03",
      tag: approved("Production Support"),
      title: "MCSS — Claim Settlement System",
      timeline: "Current",
      summary: approved(
        "Maintaining and enhancing a production claim-settlement application built with PHP and CodeIgniter 4, including AWS EC2 deployment, troubleshooting, and MySQL data management.",
      ),
      category: approved("Maintenance · Cloud Ops"),
      stack: ["Python", "PHP", "CodeIgniter 4", "MySQL", "AWS EC2", "Linux/Ubuntu"],
      photo: { src: "/images/projects/mcss.jpg" },
    },
    {
      slug: "exam-hall-allotment",
      index: "04",
      tag: approved("Academic"),
      title: "Automation of Exam Hall Allotment and Seating Arrangement",
      timeline: "Academic",
      summary: approved(
        "A web-based system that automates exam hall allotment and student seating, with student and hall management, automatic seating generation, and seating-detail search.",
      ),
      category: approved("Web Application"),
      stack: ["HTML5", "CSS3", "JavaScript", "Git & GitHub"],
      photo: { src: "/images/projects/exam-hall.jpg", focusY: 0.65 },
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
  title: approved("What I Work With."),
  lead: approved(
    "The languages, frameworks, and tools I use across backend, frontend, and cloud work.",
  ),
  items: [
    {
      index: "01",
      title: "Backend & APIs",
      meta: "Python · Django · DRF · REST APIs · MySQL",
      body: approved(
        "Services and APIs for document-processing and enterprise workflows.",
      ),
    },
    {
      index: "02",
      title: "Frontend",
      meta: "React.js · JavaScript · HTML · CSS",
      body: approved(
        "Interfaces for business and healthcare workflows, connected to existing backend APIs.",
      ),
    },
    {
      index: "03",
      title: "AI & Document Processing",
      meta: "OCR · Document Extraction · LLMs · RAG",
      body: approved("Invoice extraction for automated document-processing workflows."),
    },
    {
      index: "04",
      title: "Cloud & DevOps",
      meta: "AWS · Docker · Terraform · GitHub Actions · CI/CD",
      body: approved(
        "Containerized deployments, infrastructure as code, and automated release pipelines.",
      ),
    },
  ] satisfies AccordionItem[],
  tools: "Tools · Git · GitHub · Postman · Linux · Ubuntu",
};

export const approach = {
  eyebrow: "04 · Approach",
  title: approved("How I Work."),
  lead: approved(
    "Three stages that run through my projects, from writing services to running them in production.",
  ),
  meta: approved("Build · Integrate · Deploy"),
  steps: [
    {
      eyebrow: approved("01 · Build"),
      title: approved("Backend & Interfaces"),
      body: approved(
        "Turning business workflows into backend services, APIs, and the interfaces people use, with the data models underneath.",
      ),
      points: [
        approved("REST API development"),
        approved("React.js features"),
        approved("MySQL data management"),
      ],
    },
    {
      eyebrow: approved("02 · Integrate"),
      title: approved("Connect the Workflow"),
      body: approved(
        "Connecting new features to the systems around them: document extraction, enterprise and healthcare platforms, and access control.",
      ),
      points: [
        approved("OCR document extraction"),
        approved("SAP workflows and ABDM sandbox integration"),
        approved("Authentication and role-based access"),
      ],
    },
    {
      eyebrow: approved("03 · Deploy"),
      title: approved("Ship & Support"),
      body: approved(
        "Packaging, provisioning, and releasing applications through automated pipelines, then keeping them running in production.",
      ),
      points: [
        approved("Docker and AWS EC2"),
        approved("Terraform and GitHub Actions"),
        approved("Production troubleshooting"),
      ],
    },
  ],
};

export const experience = {
  eyebrow: "05 · Experience",
  title: approved("Experience & Education."),
  lead: approved("Software engineering roles at InVibes and my Computer Science degree."),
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
  title: approved("Let's Work Together."),
  lead: approved(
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
  /** Year only: the name is already the footer's signature just above. */
  copyright: "",
};

/** Section anchors used by the footer index (and the menu later). */
export const sectionLinks = [
  { label: "Work", href: "#work" },
  { label: "Skills", href: "#skills" },
  { label: "Approach", href: "#approach" },
  { label: "Experience", href: "#experience" },
  { label: "Contact", href: "#contact" },
] as const;
