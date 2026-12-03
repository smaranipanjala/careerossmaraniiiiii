import React, { useRef, useState } from "react";
import { RotateCcw, Send } from "lucide-react";
import {
  AgentMessage,
  CareerOSState,
  ReadinessBreakdown,
} from "../types/career";
import { chatWithAgentAi } from "../services/aiClient";

interface AgentModuleProps {
  state: CareerOSState;
  readiness: ReadinessBreakdown;
  onAddMessage: (msg: AgentMessage) => void;
  onResetChat: () => void;
}

const QUICK_PROMPTS = [
  "What is the highest-leverage thing I should study this week?",
  "Run a 3-question technical & behavioral mock interview for my target role.",
  "How can I turn my current projects into stronger resume bullets?",
  "Give me a realistic 30-day internship application schedule.",
];

export function AgentModule({
  state,
  readiness,
  onAddMessage,
  onResetChat,
}: AgentModuleProps) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: AgentMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    onAddMessage(userMsg);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      const historyPayload = [...state.agentMessages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await chatWithAgentAi({
        messages: historyPayload,
        context: {
          name: state.profile.name,
          major: state.profile.major,
          gradYear: state.profile.gradYear,
          targetRole: state.profile.targetRole,
          readinessScore: readiness.overall,
          skills: state.profile.skills.map((s) => `${s.name} (${s.level}/5)`),
          topGaps: state.skillGap.gaps.map((g) => g.skill),
          activeProjects: state.projects
            .filter((p) => p.status !== "Recommended")
            .map((p) => p.title),
        },
      });

      const assistantMsg: AgentMessage = {
        id: `msg-${Date.now() + 1}`,
        role: "assistant",
        content: res.reply,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      onAddMessage(assistantMsg);
      setTimeout(() => {
        scrollRef.current?.scrollTo({
          top: scrollRef.current.scrollHeight,
          behavior: "smooth",
        });
      }, 60);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to reach AI Career Agent."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-violet-700">
            Module 08 · Context-Aware Career Mentor
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0B1530]">
            AI Career Agent
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Ask for interview practice, study plans, or resume critiques—aware
            of your live skills, gaps, and readiness score (
            <span className="font-mono tabular-nums">{readiness.overall}%</span>
            ).
          </p>
        </div>

        <button
          type="button"
          onClick={onResetChat}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          New Session
        </button>
      </div>

      {/* Quick Coaching Prompts */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => sendMessage(prompt)}
            disabled={loading}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-left text-xs font-medium text-[#0B1530] transition-colors hover:border-violet-400 hover:bg-violet-50/40 disabled:opacity-60"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Workspace */}
      <div className="rounded-xl border border-slate-200 bg-white flex flex-col h-[520px]">
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-5"
        >
          {state.agentMessages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  isUser ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-2xl rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    isUser
                      ? "bg-[#0B1530] text-white"
                      : "bg-slate-100 text-slate-800"
                  }`}
                >
                  {msg.content}
                </div>
                <span className="mt-1 font-mono text-[11px] text-slate-400 tabular-nums">
                  {isUser ? state.profile.name : "CareerOS Agent"} ·{" "}
                  {msg.timestamp}
                </span>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-start">
              <div className="rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-500">
                Thinking through your profile and crafting guidance...
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="border-t border-red-200 bg-red-50 px-6 py-2.5 text-xs text-red-700">
            {error}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="border-t border-slate-200 p-4 flex items-center gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask about ${state.profile.targetRole} prep, interviews, or projects...`}
            className="flex-1 rounded-lg border border-slate-200 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-700 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Send className="h-4 w-4" />
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
