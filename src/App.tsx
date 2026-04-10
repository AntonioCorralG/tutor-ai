import { useState } from "react";
import { SetupScreen } from "./components/SetupScreen";
import { ChatScreen } from "./components/ChatScreen";
import type { AssessmentContext } from "../gemini";
import { createChatSession, sendMessage } from "../gemini";
import { ChatSession } from "@google/generative-ai";
import type { AppPhase } from "../types";

export default function App() {
  const [phase, setPhase] = useState<AppPhase>("setup");
  const [chat, setChat] = useState<ChatSession | null>(null);
  const [question, setQuestion] = useState("");
  const [initialTutorMessage, setInitialTutorMessage] = useState("");
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState("");

  async function handleStart(ctx: AssessmentContext, initialAnswer: string) {
    setStarting(true);
    setStartError("");
    try {
      const session = createChatSession(ctx);
      const firstReply = await sendMessage(session, initialAnswer);
      setChat(session);
      setQuestion(ctx.question);
      setInitialTutorMessage(firstReply);
      setPhase("chat");
    } catch (err) {
      console.error("AI tutor error:", err);
      setStartError(
        "Could not connect to the AI tutor. Please check your API key in your .env file."
      );
    } finally {
      setStarting(false);
    }
  }

  function handleReset() {
    setPhase("setup");
    setChat(null);
    setQuestion("");
    setInitialTutorMessage("");
    setStartError("");
  }

  if (starting) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
        <p>Starting your session…</p>
      </div>
    );
  }

  return (
    <div className="app">
      {startError && (
        <div className="global-error">
          {startError}
          <button onClick={() => setStartError("")}>✕</button>
        </div>
      )}
      {phase === "setup" && <SetupScreen onStart={handleStart} />}
      {phase === "chat" && chat && (
        <ChatScreen
          chat={chat}
          question={question}
          initialTutorMessage={initialTutorMessage}
          onReset={handleReset}
        />
      )}
    </div>
  );
}