import {
  CareerOSState,
  InternshipJob,
  ReadinessBreakdown,
  StudentSkill,
} from "../types/career";

export const STUDENT_AVATAR_URL =
  "/src/assets/images/avatar_student_profile_1796276104075.jpg";
export const STUDIO_HERO_URL =
  "/src/assets/images/career_studio_hero_1796276104808.jpg";

export const INITIAL_CAREER_STATE: CareerOSState = {
  profile: {
    name: "Alex Chen",
    university: "State University of Technology",
    major: "B.S. Computer Science",
    gradYear: "2027",
    targetRole: "Full-Stack AI Engineer",
    weeklyHours: 12,
    interests: [
      "Web Applications",
      "Applied AI & LLMs",
      "Developer Productivity",
      "Open Source",
    ],
    streakDays: 6,
    skills: [
      { id: "sk-1", name: "TypeScript", level: 4, category: "Language" },
      { id: "sk-2", name: "React", level: 4, category: "Framework" },
      { id: "sk-3", name: "Python", level: 3, category: "Language" },
      { id: "sk-4", name: "SQL & PostgreSQL", level: 3, category: "Data & AI" },
      { id: "sk-5", name: "Git & GitHub", level: 4, category: "Tools" },
      { id: "sk-6", name: "REST APIs", level: 3, category: "Core CS" },
      { id: "sk-7", name: "System Design", level: 2, category: "Core CS" },
      { id: "sk-8", name: "Docker & CI/CD", level: 1, category: "Tools" },
    ],
  },
  discoveredCareers: [
    {
      id: "car-1",
      title: "Full-Stack AI Engineer",
      domain: "Software & Applied AI",
      matchScore: 88,
      summary:
        "Builds interactive web applications powered by language models, vector retrieval, and resilient backend APIs.",
      whyItFits:
        "Strong alignment with your React/TypeScript foundation and Python familiarity while letting you build user-facing AI tools.",
      entrySalaryRange: "$95,000 - $130,000",
      demandOutlook: "High demand across startups & product teams",
      coreSkills: [
        "TypeScript",
        "React",
        "Node.js",
        "Python",
        "Prompt Engineering",
        "PostgreSQL",
        "Docker",
      ],
    },
    {
      id: "car-2",
      title: "Product-Focused Frontend Engineer",
      domain: "Web Platform & Design Systems",
      matchScore: 84,
      summary:
        "Crafts accessible, fast, interactive interfaces, design systems, and real-time client architectures.",
      whyItFits:
        "Leverages your high React and TypeScript proficiency with immediate internship readiness.",
      entrySalaryRange: "$85,000 - $118,000",
      demandOutlook: "Steady demand for accessible UI & performance specialists",
      coreSkills: [
        "TypeScript",
        "React",
        "Tailwind CSS",
        "Web Accessibility",
        "Testing (Playwright/Vitest)",
        "REST APIs",
      ],
    },
    {
      id: "car-3",
      title: "Data & ML Platform Engineer",
      domain: "Data Engineering & MLOps",
      matchScore: 73,
      summary:
        "Designs reliable data pipelines, evaluation harnesses, and model serving infrastructure.",
      whyItFits:
        "Good fit if you want to deepen Python, SQL, and cloud containerization over visual UI work.",
      entrySalaryRange: "$98,000 - $135,000",
      demandOutlook: "Rapidly expanding in enterprise AI teams",
      coreSkills: [
        "Python",
        "SQL & PostgreSQL",
        "Docker & CI/CD",
        "FastAPI",
        "Model Evaluation",
        "Cloud Storage",
      ],
    },
    {
      id: "car-4",
      title: "Developer Advocate / Solutions Engineer",
      domain: "Technical Ecosystem & Developer Tools",
      matchScore: 79,
      summary:
        "Builds reference apps, writes technical guides, and helps external engineers adopt APIs and SDKs.",
      whyItFits:
        "Combines full-stack prototyping with communication and hackathon mentorship.",
      entrySalaryRange: "$88,000 - $120,000",
      demandOutlook: "Growing in AI infrastructure and API-first companies",
      coreSkills: [
        "TypeScript",
        "Python",
        "Technical Writing",
        "REST APIs",
        "Demo Prototyping",
        "Public Speaking",
      ],
    },
  ],
  skillGap: {
    targetRole: "Full-Stack AI Engineer",
    lastAnalyzedAt: "Updated today",
    summary:
      "You already have a solid frontend and core programming base in TypeScript, React, and Python. Closing gaps in Docker containerization, automated testing, and AI evaluation workflows will push your internship readiness above 85%.",
    estimatedWeeksToReady: 6,
    matchedSkills: ["TypeScript", "React", "Python", "Git & GitHub", "SQL & PostgreSQL"],
    gaps: [
      {
        id: "gap-1",
        skill: "Docker & CI/CD",
        currentLevel: 1,
        targetLevel: 3,
        priority: "High",
        reason: "Internship teams expect reproducible local containers and GitHub Actions test pipelines.",
        actionStep: "Containerize an Express + React app with a multi-stage Dockerfile and GitHub Actions lint check.",
        freeResource: "Docker Official Getting Started Guide & GitHub Skills",
      },
      {
        id: "gap-2",
        skill: "Automated API & UI Testing",
        currentLevel: 1,
        targetLevel: 3,
        priority: "High",
        reason: "Verifying LLM outputs and API contracts prevents silent regressions in production apps.",
        actionStep: "Write integration tests using Vitest and end-to-end smoke checks for your API endpoints.",
        freeResource: "Vitest Docs & Testing JavaScript Free Guides",
      },
      {
        id: "gap-3",
        skill: "Structured LLM Workflows & Eval",
        currentLevel: 2,
        targetLevel: 4,
        priority: "Medium",
        reason: "Modern AI roles test schema reliability, tool calling, and latency budgets rather than basic chat prompts.",
        actionStep: "Implement JSON schema validation and side-by-side prompt evaluation on 20 test cases.",
        freeResource: "Google AI Studio Docs & DeepLearning.AI Short Courses",
      },
      {
        id: "gap-4",
        skill: "System Design Fundamentals",
        currentLevel: 2,
        targetLevel: 3,
        priority: "Medium",
        reason: "Early-career interviews frequently include caching, rate limiting, and database indexing questions.",
        actionStep: "Diagram a rate-limited job board API with Redis-style caching and SQL indexing.",
        freeResource: "System Design Primer (GitHub Open Source)",
      },
    ],
  },
  roadmap: [
    {
      id: "ph-1",
      phaseNumber: 1,
      title: "Backend & Data Foundations",
      durationWeeks: 2,
      focus: "Strengthen API reliability, PostgreSQL indexing, and clean TypeScript server architecture.",
      milestones: [
        {
          id: "ms-1",
          title: "Build a typed REST API with input validation and structured error codes",
          skillTag: "REST APIs",
          estimatedHours: 6,
          freeResourceName: "MDN Express / Node Guide",
          completed: true,
        },
        {
          id: "ms-2",
          title: "Write parameterized SQL queries and analyze EXPLAIN query plans",
          skillTag: "SQL & PostgreSQL",
          estimatedHours: 5,
          freeResourceName: "PostgreSQL Tutorial & PGExercises",
          completed: true,
        },
        {
          id: "ms-3",
          title: "Add Vitest unit and route tests with automated pass/fail assertions",
          skillTag: "Automated Testing",
          estimatedHours: 5,
          freeResourceName: "Vitest Official Guide",
          completed: false,
        },
      ],
    },
    {
      id: "ph-2",
      phaseNumber: 2,
      title: "Applied AI & Structured Outputs",
      durationWeeks: 2,
      focus: "Master schema-constrained generation, streaming responses, and evaluation harnesses.",
      milestones: [
        {
          id: "ms-4",
          title: "Implement server-side Gemini structured JSON extraction with schema validation",
          skillTag: "LLM Workflows",
          estimatedHours: 6,
          freeResourceName: "Google AI for Developers Docs",
          completed: true,
        },
        {
          id: "ms-5",
          title: "Create a 20-prompt evaluation dataset to measure output accuracy and latency",
          skillTag: "AI Evaluation",
          estimatedHours: 5,
          freeResourceName: "DeepLearning.AI Free Short Courses",
          completed: false,
        },
        {
          id: "ms-6",
          title: "Add streaming server-sent events for responsive conversational UX",
          skillTag: "Streaming APIs",
          estimatedHours: 4,
          freeResourceName: "Web.dev Streams & SSE Guide",
          completed: false,
        },
      ],
    },
    {
      id: "ph-3",
      phaseNumber: 3,
      title: "Containers, Deployment & Portfolio Proof",
      durationWeeks: 2,
      focus: "Ship reproducible full-stack projects with CI/CD and crisp technical documentation.",
      milestones: [
        {
          id: "ms-7",
          title: "Write a clean Dockerfile and GitHub Actions workflow for lint + build",
          skillTag: "Docker & CI/CD",
          estimatedHours: 6,
          freeResourceName: "GitHub Skills: Continuous Integration",
          completed: false,
        },
        {
          id: "ms-8",
          title: "Deploy your flagship portfolio app with architecture diagram in README",
          skillTag: "System Design",
          estimatedHours: 6,
          freeResourceName: "System Design Primer (GitHub)",
          completed: false,
        },
      ],
    },
    {
      id: "ph-4",
      phaseNumber: 4,
      title: "Technical Interview & Application Sprint",
      durationWeeks: 2,
      focus: "Translate shipped work into ATS-ready bullets, mock interviews, and targeted applications.",
      milestones: [
        {
          id: "ms-9",
          title: "Complete 15 medium coding patterns (trees, graphs, sliding window, hashmaps)",
          skillTag: "Core CS",
          estimatedHours: 10,
          freeResourceName: "NeetCode Free Roadmap",
          completed: false,
        },
        {
          id: "ms-10",
          title: "Tailor resume bullets and apply to 10 curated internships with custom notes",
          skillTag: "Career Readiness",
          estimatedHours: 4,
          freeResourceName: "Tech Interview Handbook (Free)",
          completed: false,
        },
      ],
    },
  ],
  resources: [
    {
      id: "res-1",
      title: "Full Stack Open: Testing & Containers",
      provider: "University of Helsinki",
      format: "Course",
      skillTag: "Docker & CI/CD",
      durationHours: 14,
      url: "https://fullstackopen.com/en/",
      cost: "Free",
      completed: false,
      progressPercent: 35,
    },
    {
      id: "res-2",
      title: "CS50's Introduction to Artificial Intelligence with Python",
      provider: "Harvard OpenCourseWare",
      format: "Course",
      skillTag: "Python & AI",
      durationHours: 18,
      url: "https://cs50.harvard.edu/ai/",
      cost: "Free",
      completed: false,
      progressPercent: 60,
    },
    {
      id: "res-3",
      title: "PostgreSQL Interactive Exercises",
      provider: "PGExercises",
      format: "Interactive Lab",
      skillTag: "SQL & PostgreSQL",
      durationHours: 6,
      url: "https://pgexercises.com/",
      cost: "Free",
      completed: true,
      progressPercent: 100,
    },
    {
      id: "res-4",
      title: "The System Design Primer",
      provider: "Open Source Community",
      format: "Documentation",
      skillTag: "System Design",
      durationHours: 10,
      url: "https://github.com/donnemartin/system-design-primer",
      cost: "Free",
      completed: false,
      progressPercent: 20,
    },
    {
      id: "res-5",
      title: "Automated Testing with GitHub Actions",
      provider: "GitHub Skills",
      format: "Interactive Lab",
      skillTag: "Automated Testing",
      durationHours: 3,
      url: "https://skills.github.com/",
      cost: "Free",
      completed: false,
      progressPercent: 0,
    },
    {
      id: "res-6",
      title: "Web Accessibility Fundamentals",
      provider: "web.dev by Google",
      format: "Documentation",
      skillTag: "React & UI",
      durationHours: 4,
      url: "https://web.dev/learn/accessibility",
      cost: "Free",
      completed: true,
      progressPercent: 100,
    },
  ],
  projects: [
    {
      id: "proj-1",
      title: "Syllabus-to-Study-Plan AI Parser",
      difficulty: "Intermediate",
      estimatedHours: 18,
      summary:
        "Upload course syllabi and automatically extract exam dates, weekly topics, and spaced-repetition checklists with calendar export.",
      whyRecommended:
        "Directly closes your Structured LLM Workflows and Automated Testing gaps while giving recruiters a relatable, live demo.",
      skillsClosed: ["Structured LLM Workflows", "Vitest Testing", "TypeScript"],
      techStack: ["React", "TypeScript", "Express", "Gemini API", "Vitest"],
      deliverables: [
        "Schema-validated syllabus parser endpoint returning structured weekly modules",
        "Interactive calendar preview and .ics export file generator",
        "Automated test suite covering 10 sample syllabi formats",
      ],
      completedDeliverables: [true, true, false],
      status: "In Progress",
      repoUrl: "https://github.com/alexchen-dev/syllabus-planner",
    },
    {
      id: "proj-2",
      title: "Containerized Code Review & PR Readiness Bot",
      difficulty: "Intermediate",
      estimatedHours: 22,
      summary:
        "A GitHub Actions webhook service running inside Docker that checks pull requests for missing tests, large bundle deltas, and accessibility regressions.",
      whyRecommended:
        "Targets your highest-priority gap (Docker & CI/CD) and demonstrates engineering maturity beyond CRUD apps.",
      skillsClosed: ["Docker & CI/CD", "REST APIs", "System Design"],
      techStack: ["Node.js", "Docker", "GitHub Actions", "PostgreSQL"],
      deliverables: [
        "Multi-stage Dockerfile reducing container image size below 150MB",
        "Webhook signature verifier and rate-limited PR queue",
        "GitHub Action workflow posting structured review summaries",
      ],
      completedDeliverables: [false, false, false],
      status: "Recommended",
    },
    {
      id: "proj-3",
      title: "Campus Peer Study Matchmaker",
      difficulty: "Beginner",
      estimatedHours: 12,
      summary:
        "Matches students in the same courses by study style, schedule overlap, and shared learning goals with zero paid infrastructure.",
      whyRecommended:
        "Strengthens relational SQL querying and clean responsive UX with measurable campus adoption.",
      skillsClosed: ["SQL & PostgreSQL", "React", "REST APIs"],
      techStack: ["React", "Tailwind CSS", "PostgreSQL", "Express"],
      deliverables: [
        "Normalized SQL schema for courses, availability windows, and study groups",
        "Filterable match dashboard with conflict-free time slot scoring",
        "Deployed live demo with seed dataset and README",
      ],
      completedDeliverables: [true, true, true],
      status: "Completed",
      repoUrl: "https://github.com/alexchen-dev/campus-study-match",
    },
  ],
  opportunities: [
    {
      id: "opp-1",
      title: "Google Summer of Code (GSoC)",
      organizer: "Google Open Source",
      type: "Open Source",
      deadline: "March 2027",
      location: "Remote Worldwide",
      prizeOrBenefit: "$1,500 - $3,000+ stipend & open-source mentorship",
      tags: ["Python", "TypeScript", "Open Source"],
      url: "https://summerofcode.withgoogle.com/",
      saved: true,
    },
    {
      id: "opp-2",
      title: "MLH Global Hack Week: AI & Cloud",
      organizer: "Major League Hacking",
      type: "Hackathon",
      deadline: "January 2027",
      location: "Online · 7 Days",
      prizeOrBenefit: "Swag, portfolio showcase & sponsor mentorship",
      tags: ["Full-Stack", "AI", "Rapid Prototyping"],
      url: "https://ghw.mlh.io/",
      saved: false,
    },
    {
      id: "opp-3",
      title: "GitHub Campus Experts Program",
      organizer: "GitHub Education",
      type: "Fellowship",
      deadline: "February 2027",
      location: "Campus + Remote",
      prizeOrBenefit: "Leadership training, event funding & technical mentorship",
      tags: ["Community", "Git", "Developer Advocacy"],
      url: "https://education.github.com/experts",
      saved: true,
    },
    {
      id: "opp-4",
      title: "Generation Google Scholarship",
      organizer: "Google",
      type: "Scholarship",
      deadline: "April 2027",
      location: "University Students",
      prizeOrBenefit: "$10,000 USD tuition support & scholars retreat",
      tags: ["Computer Science", "Leadership"],
      url: "https://buildyourfuture.withgoogle.com/scholarships",
      saved: false,
    },
    {
      id: "opp-5",
      title: "Outreachy Open Source Internship",
      organizer: "Software Freedom Conservancy",
      type: "Open Source",
      deadline: "February 2027",
      location: "Remote Worldwide",
      prizeOrBenefit: "$7,000 stipend for 3 months full-time",
      tags: ["Open Source", "Web", "Documentation"],
      url: "https://www.outreachy.org/",
      saved: false,
    },
    {
      id: "opp-6",
      title: "ICPC Collegiate Programming Contest",
      organizer: "ICPC Foundation",
      type: "Competition",
      deadline: "Ongoing Regional Qualifiers",
      location: "University Regionals",
      prizeOrBenefit: "Algorithmic mastery & top recruiter visibility",
      tags: ["Algorithms", "C++ / Python", "Problem Solving"],
      url: "https://icpc.global/",
      saved: false,
    },
  ],
  internships: [
    {
      id: "job-1",
      roleTitle: "Software Engineering Intern (Frontend & AI UX)",
      company: "Linearity Labs",
      location: "San Francisco, CA",
      workMode: "Hybrid",
      type: "Internship",
      compensation: "$44/hr + housing stipend",
      postedAgo: "2 days ago",
      requiredSkills: ["TypeScript", "React", "REST APIs", "Git & GitHub"],
      description:
        "Build responsive productivity interfaces and streaming AI workspace features alongside senior product engineers.",
      applyStatus: "Saved",
    },
    {
      id: "job-2",
      roleTitle: "Full-Stack Developer Intern",
      company: "Northstar EdTech",
      location: "Remote (US/Canada)",
      workMode: "Remote",
      type: "Internship",
      compensation: "$36/hr",
      postedAgo: "4 days ago",
      requiredSkills: ["TypeScript", "React", "SQL & PostgreSQL", "REST APIs"],
      description:
        "Develop student analytics dashboards, classroom assignment workflows, and accessible UI components.",
      applyStatus: "Applied",
    },
    {
      id: "job-3",
      roleTitle: "Applied AI Engineering Intern",
      company: "Vellum Cloud",
      location: "New York, NY",
      workMode: "Hybrid",
      type: "Internship",
      compensation: "$48/hr",
      postedAgo: "1 day ago",
      requiredSkills: ["Python", "TypeScript", "Docker & CI/CD", "System Design"],
      description:
        "Prototype document extraction pipelines, build evaluation dashboards, and ship containerized inference services.",
      applyStatus: "None",
    },
    {
      id: "job-4",
      roleTitle: "Platform & DevTools Co-op",
      company: "Arcane Systems",
      location: "Seattle, WA",
      workMode: "On-site",
      type: "Co-op",
      compensation: "$42/hr",
      postedAgo: "6 days ago",
      requiredSkills: ["Python", "Docker & CI/CD", "Git & GitHub", "SQL & PostgreSQL"],
      description:
        "Automate developer build pipelines, maintain internal observability dashboards, and optimize CI runtime.",
      applyStatus: "None",
    },
    {
      id: "job-5",
      roleTitle: "Junior Solutions & Integrations Intern",
      company: "Beacon API",
      location: "Remote",
      workMode: "Remote",
      type: "Internship",
      compensation: "$34/hr",
      postedAgo: "3 days ago",
      requiredSkills: ["TypeScript", "REST APIs", "Python", "Git & GitHub"],
      description:
        "Create starter templates, debug partner webhook integrations, and publish developer quickstart guides.",
      applyStatus: "None",
    },
  ],
  dailyGoals: [
    {
      id: "dg-1",
      title: "Complete 1 Vitest integration test for Syllabus Parser API",
      category: "Project",
      durationMins: 35,
      completed: true,
    },
    {
      id: "dg-2",
      title: "Finish Docker multi-stage build module in Full Stack Open",
      category: "Skill",
      durationMins: 40,
      completed: false,
    },
    {
      id: "dg-3",
      title: "Refine 2 quantified project bullets in Resume Builder",
      category: "Career",
      durationMins: 20,
      completed: false,
    },
    {
      id: "dg-4",
      title: "Review 2 System Design Primer caching patterns",
      category: "Roadmap",
      durationMins: 25,
      completed: false,
    },
  ],
  resume: {
    headline: "CS Junior · Full-Stack TypeScript & Applied AI Builder",
    summary:
      "Computer Science undergraduate (Class of 2027) building accessible React/TypeScript web applications and schema-reliable AI workflows. Shipped campus peer tools used by 180+ students and seeking a Summer 2027 Software Engineering Internship.",
    email: "alex.chen@university.edu",
    location: "Austin, TX (Open to Relocate)",
    github: "github.com/alexchen-dev",
    linkedin: "linkedin.com/in/alexchen-cs",
    portfolio: "alexchen.dev",
    gpa: "3.82 / 4.00",
    template: "Modern Navy",
    experiences: [
      {
        id: "exp-1",
        role: "Undergraduate Software Engineering Researcher",
        organization: "Campus Digital Learning Lab",
        timeframe: "May 2026 - Present",
        bullets: [
          "Built a React and TypeScript study dashboard serving 180+ undergraduate peers with conflict-free schedule matching.",
          "Reduced PostgreSQL search latency by 38% by adding composite indexes and pagination on course query endpoints.",
        ],
      },
      {
        id: "exp-2",
        role: "Web Developer (Student Team)",
        organization: "University ACM Chapter",
        timeframe: "Sep 2025 - Apr 2026",
        bullets: [
          "Maintained event registration portal and automated Discord/email reminders for 400+ hackathon attendees.",
          "Collaborated with 4 student designers using Git feature branches and pull-request code reviews.",
        ],
      },
    ],
    atsFeedback: [
      "Include Docker or CI/CD keywords once you complete the containerized PR bot milestone.",
      "Keep all project bullets starting with strong action verbs and measurable metrics.",
    ],
  },
  agentMessages: [
    {
      id: "msg-1",
      role: "assistant",
      content:
        "Welcome to CareerOS. Your profile is aligned with Full-Stack AI Engineer roles—your React and TypeScript base is strong, and closing your Docker and automated testing gaps over the next few weeks will unlock higher internship match rates. What would you like to work on first?",
      timestamp: "Just now",
    },
  ],
};

export function calculateReadiness(state: CareerOSState): ReadinessBreakdown {
  // 1. Skills coverage (40 pts): average skill level & count relative to target
  const skills = state.profile.skills;
  const avgLevel =
    skills.length > 0
      ? skills.reduce((sum, s) => sum + s.level, 0) / skills.length
      : 0;
  const countFactor = Math.min(skills.length / 8, 1);
  const gapPenalty =
    state.skillGap.gaps.filter((g) => g.priority === "High").length * 5;
  const skillsScore = Math.max(
    15,
    Math.min(100, Math.round((avgLevel / 5) * 80 + countFactor * 25 - gapPenalty))
  );

  // 2. Roadmap progress (25 pts)
  const allMilestones = state.roadmap.flatMap((p) => p.milestones);
  const completedMilestones = allMilestones.filter((m) => m.completed).length;
  const roadmapScore =
    allMilestones.length > 0
      ? Math.round((completedMilestones / allMilestones.length) * 100)
      : 0;

  // 3. Projects proof (20 pts)
  const completedProjects = state.projects.filter(
    (p) => p.status === "Completed"
  ).length;
  const inProgressProjects = state.projects.filter(
    (p) => p.status === "In Progress"
  ).length;
  const projectsScore = Math.min(
    100,
    completedProjects * 45 + inProgressProjects * 25
  );

  // 4. Professional Identity & Resume completeness (15 pts)
  let identityPts = 0;
  if (state.resume.summary.trim().length > 40) identityPts += 30;
  if (state.resume.headline.trim().length > 10) identityPts += 15;
  if (state.resume.github.trim()) identityPts += 15;
  if (state.resume.linkedin.trim()) identityPts += 15;
  if (state.resume.experiences.length >= 1) identityPts += 25;
  const identityScore = Math.min(100, identityPts);

  const overall = Math.round(
    skillsScore * 0.4 +
      roadmapScore * 0.25 +
      projectsScore * 0.2 +
      identityScore * 0.15
  );

  return {
    overall,
    skillsScore,
    roadmapScore,
    projectsScore,
    identityScore,
  };
}

export function computeJobMatch(
  job: InternshipJob,
  skills: StudentSkill[]
): { score: number; matched: string[]; missing: string[] } {
  const normalizedSkills = new Map(
    skills.map((s) => [s.name.toLowerCase(), s.level])
  );
  const matched: string[] = [];
  const missing: string[] = [];

  for (const req of job.requiredSkills) {
    const reqLower = req.toLowerCase();
    let foundLevel = 0;
    for (const [skillName, lvl] of normalizedSkills.entries()) {
      if (skillName.includes(reqLower) || reqLower.includes(skillName)) {
        foundLevel = Math.max(foundLevel, lvl);
      }
    }
    if (foundLevel >= 2) {
      matched.push(req);
    } else {
      missing.push(req);
    }
  }

  const score =
    job.requiredSkills.length > 0
      ? Math.round((matched.length / job.requiredSkills.length) * 100)
      : 50;

  return { score, matched, missing };
}
