import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = "gemini-4-hydrogen";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in the server environment.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function handleAiError(res: express.Response, err: unknown) {
  const message = err instanceof Error ? err.message : "Unexpected AI service error.";
  console.error("CareerOS AI route error:", message);

  if (message.includes("GEMINI_API_KEY is not configured")) {
    return res.status(503).json({
      error: "AI service key is missing. Add GEMINI_API_KEY in Settings > Secrets to enable live AI generation.",
    });
  }
  if (message.includes("PERMISSION_DENIED") || message.includes("API_KEY_INVALID")) {
    return res.status(403).json({
      error: "Gemini API key was rejected. Please verify your key in Settings > Secrets.",
    });
  }
  if (message.includes("RESOURCE_EXHAUSTED") || message.includes("429")) {
    return res.status(429).json({
      error: "AI rate limit reached temporarily. Please wait a moment and try again.",
    });
  }
  return res.status(500).json({ error: message });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // 1. Career Discovery AI Recommendations
  app.post("/api/ai/discover", async (req, res) => {
    try {
      const { major, interests, skills, workStyle, goal } = req.body ?? {};
      const ai = getGeminiClient();

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Recommend 3 realistic, high-growth tech or adjacent career paths for a student with:
- Major / Background: ${major || "Computer Science"}
- Interests: ${(interests || []).join(", ") || "Software engineering, data, product"}
- Current Skills: ${(skills || []).map((s: { name: string; level: number }) => `${s.name} (${s.level}/5)`).join(", ") || "Python, HTML/CSS"}
- Preferred Work Style: ${workStyle || "Hands-on building & collaborative"}
- Career Goal: ${goal || "Land a strong summer internship and grow into a full-time specialist"}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            "You are a concise, practical university career advisor. Return realistic career paths with clear entry-level pathways and concrete skill requirements.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              careers: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    domain: { type: Type.STRING },
                    matchScore: { type: Type.INTEGER },
                    summary: { type: Type.STRING },
                    whyItFits: { type: Type.STRING },
                    entrySalaryRange: { type: Type.STRING },
                    demandOutlook: { type: Type.STRING },
                    coreSkills: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                  },
                  required: [
                    "title",
                    "domain",
                    "matchScore",
                    "summary",
                    "whyItFits",
                    "entrySalaryRange",
                    "demandOutlook",
                    "coreSkills",
                  ],
                },
              },
            },
            required: ["careers"],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{"careers":[]}');
      res.json(parsed);
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 2. AI Skill Gap Detection & Daily Goals
  app.post("/api/ai/skill-gap", async (req, res) => {
    try {
      const { targetRole, currentSkills, weeklyHours } = req.body ?? {};
      const ai = getGeminiClient();

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Analyze skill gaps for a student aiming for: "${targetRole || "Full-Stack Software Engineer"}".
Weekly study hours available: ${weeklyHours || 10}.
Current skills (1-5 scale): ${(currentSkills || [])
          .map((s: { name: string; level: number }) => `${s.name}: ${s.level}/5`)
          .join(", ") || "None listed yet"}.
Identify matched strengths, concrete missing or underdeveloped skills with priority and free learning actions, and 4 realistic personalized daily goals for today.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            "Be specific, actionable, and honest. Recommend free, widely trusted resources (freeCodeCamp, MDN, official docs, CS50, Kaggle, GitHub Skills).",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              estimatedWeeksToReady: { type: Type.INTEGER },
              matchedSkills: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              gaps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    skill: { type: Type.STRING },
                    currentLevel: { type: Type.INTEGER },
                    targetLevel: { type: Type.INTEGER },
                    priority: { type: Type.STRING },
                    reason: { type: Type.STRING },
                    actionStep: { type: Type.STRING },
                    freeResource: { type: Type.STRING },
                  },
                  required: [
                    "skill",
                    "currentLevel",
                    "targetLevel",
                    "priority",
                    "reason",
                    "actionStep",
                    "freeResource",
                  ],
                },
              },
              dailyGoals: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    category: { type: Type.STRING },
                    durationMins: { type: Type.INTEGER },
                  },
                  required: ["title", "category", "durationMins"],
                },
              },
            },
            required: ["summary", "estimatedWeeksToReady", "matchedSkills", "gaps", "dailyGoals"],
          },
        },
      });

      const parsed = JSON.parse(response.text || "{}");
      res.json(parsed);
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 3. Personalized Learning Roadmap Generator
  app.post("/api/ai/roadmap", async (req, res) => {
    try {
      const { targetRole, currentSkills, gaps, weeklyHours } = req.body ?? {};
      const ai = getGeminiClient();

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Create a structured 4-phase learning roadmap for a student pursuing "${targetRole || "Full-Stack Software Engineer"}".
Weekly availability: ${weeklyHours || 10} hours/week.
Current skills: ${(currentSkills || []).map((s: { name: string; level: number }) => `${s.name} (${s.level}/5)`).join(", ")}.
Priority skill gaps: ${(gaps || []).map((g: { skill: string }) => g.skill).join(", ") || "System design, testing, deployment"}.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            "Build 4 sequential phases from Foundations to Interview Readiness, each with 3 concrete milestones and free study materials.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              phases: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    phaseNumber: { type: Type.INTEGER },
                    title: { type: Type.STRING },
                    durationWeeks: { type: Type.INTEGER },
                    focus: { type: Type.STRING },
                    milestones: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          title: { type: Type.STRING },
                          skillTag: { type: Type.STRING },
                          estimatedHours: { type: Type.INTEGER },
                          freeResourceName: { type: Type.STRING },
                        },
                        required: ["title", "skillTag", "estimatedHours", "freeResourceName"],
                      },
                    },
                  },
                  required: ["phaseNumber", "title", "durationWeeks", "focus", "milestones"],
                },
              },
            },
            required: ["phases"],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{"phases":[]}');
      res.json(parsed);
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 4. Smart Project Recommendations
  app.post("/api/ai/projects", async (req, res) => {
    try {
      const { targetRole, gaps, interests } = req.body ?? {};
      const ai = getGeminiClient();

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Suggest 3 standout, resume-worthy portfolio projects for a student targeting "${targetRole || "Software Engineer"}".
Skill gaps to close: ${(gaps || []).map((g: { skill: string }) => g.skill).join(", ") || "APIs, testing, cloud deployment"}.
Interests: ${(interests || []).join(", ") || "Productivity, education, developer tools"}.
Make sure each project uses free/open-source tooling and includes 3 concrete deliverables.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              projects: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    difficulty: { type: Type.STRING },
                    estimatedHours: { type: Type.INTEGER },
                    summary: { type: Type.STRING },
                    whyRecommended: { type: Type.STRING },
                    skillsClosed: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    techStack: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    deliverables: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                  },
                  required: [
                    "title",
                    "difficulty",
                    "estimatedHours",
                    "summary",
                    "whyRecommended",
                    "skillsClosed",
                    "techStack",
                    "deliverables",
                  ],
                },
              },
            },
            required: ["projects"],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{"projects":[]}');
      res.json(parsed);
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 5. Resume & Identity Optimizer
  app.post("/api/ai/resume-improve", async (req, res) => {
    try {
      const { targetRole, summary, bullets, skills } = req.body ?? {};
      const ai = getGeminiClient();

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Optimize a student's resume content for "${targetRole || "Software Engineering Intern"}".
Current Summary: ${summary || ""}
Current Experience / Project Bullets:
${(bullets || []).join("\n")}
Skills: ${(skills || []).join(", ")}

Rewrite the summary to be crisp and recruiter-ready, strengthen each bullet with strong action verbs and measurable impact placeholders where helpful, craft a crisp LinkedIn headline, and provide 3 specific ATS improvements.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              improvedSummary: { type: Type.STRING },
              linkedinHeadline: { type: Type.STRING },
              improvedBullets: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              atsFeedback: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ["improvedSummary", "linkedinHeadline", "improvedBullets", "atsFeedback"],
          },
        },
      });

      const parsed = JSON.parse(response.text || "{}");
      res.json(parsed);
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 6. Internship / Job Application Pitch Generator
  app.post("/api/ai/cover-letter", async (req, res) => {
    try {
      const { studentName, university, major, targetRole, company, roleTitle, skills, projects } =
        req.body ?? {};
      const ai = getGeminiClient();

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Write a concise, genuine, 150-word application note / cover letter for ${studentName || "a student"} (${major || "CS"} at ${university || "University"}) applying for "${roleTitle || targetRole}" at "${company}".
Key skills: ${(skills || []).join(", ")}.
Notable projects: ${(projects || []).join(", ")}.
Avoid clichés and keep it direct, enthusiastic, and specific.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              subjectLine: { type: Type.STRING },
              pitch: { type: Type.STRING },
              interviewTalkingPoints: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ["subjectLine", "pitch", "interviewTalkingPoints"],
          },
        },
      });

      const parsed = JSON.parse(response.text || "{}");
      res.json(parsed);
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 7. AI Career Agent (Multi-turn conversational guidance)
  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { messages, context } = req.body ?? {};
      const ai = getGeminiClient();

      const systemContext = `You are CareerOS Agent, a sharp, encouraging career strategist for university students.
Student Profile Context:
- Name: ${context?.name || "Student"}
- Major: ${context?.major || "Computer Science"} (${context?.gradYear || "2027"})
- Target Role: ${context?.targetRole || "Not chosen yet"}
- Career Readiness Score: ${context?.readinessScore ?? 0}/100
- Current Skills: ${(context?.skills || []).join(", ") || "None"}
- Top Skill Gaps: ${(context?.topGaps || []).join(", ") || "None identified yet"}
- Active Projects: ${(context?.activeProjects || []).join(", ") || "None"}

Give direct, practical, step-by-step advice tailored to this student's exact state. Recommend free tools and concrete weekly actions.`;

      const history = Array.isArray(messages) ? messages : [];
      const latestMessage = history[history.length - 1]?.content || "How can I prepare for internships?";
      const priorHistory = history.slice(0, -1).map((m: { role: string; content: string }) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

      const chat = ai.chats.create({
        model: MODEL_NAME,
        history: priorHistory,
        config: {
          systemInstruction: systemContext,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const result = await chat.sendMessage({ message: latestMessage });
      res.json({ reply: result.text || "I could not generate a response. Please try again." });
    } catch (err) {
      handleAiError(res, err);
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CareerOS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start CareerOS server:", err);
  process.exit(1);
});
