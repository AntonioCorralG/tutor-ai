import { useState, useEffect, useRef } from "react";
import { sendMessage } from "../../gemini";
import type { Message } from "../../types";
import type { ChatSession } from "@google/generative-ai";

interface ChatScreenProps {
  chat: ChatSession;
  question: string;
  initialTutorMessage: string;
  onReset: () => void;
}

export function ChatScreen({
  chat,
  question,
  initialTutorMessage,
  onReset,
}: ChatScreenProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "tutor-0",
      role: "tutor",
      content: initialTutorMessage,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 160)}px`;
  }, [input]);

  async function handleSend() {
    const text = input.trim();
    if (!text || loading) return;

    const studentMsg: Message = {
      id: `student-${Date.now()}`,
      role: "student",
      content: text,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, studentMsg]);
    setInput("");
    setLoading(true);

    try {
      const reply = await sendMessage(chat, text);
      const tutorMsg: Message = {
        id: `tutor-${Date.now()}`,
        role: "tutor",
        content: reply,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, tutorMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: "tutor",
          content:
            "Sorry, something went wrong connecting to the tutor. Please check your API key and try again.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  const exchangeCount = messages.filter((m) => m.role === "student").length;

  return (
    <div className="chat-screen">
      {/* Header */}
      <div className="chat-header">
        <button className="back-btn" onClick={onReset} title="Start over">
          ← New question
        </button>
        <div className="chat-header-center">
          <span className="chat-logo">W</span>
          <span className="chat-title">WarmUp AI</span>
        </div>
        <div className="exchange-counter" title="Exchanges so far">
          {exchangeCount} / 3
        </div>
      </div>

      {/* Question context bar */}
      <div className="question-bar">
        <span className="question-label">Q</span>
        <p className="question-text">{question}</p>
      </div>

      {/* Messages */}
      <div className="messages-area">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`message message-${msg.role}`}
          >
            <div className="message-avatar">
              {msg.role === "tutor" ? "W" : "You"}
            </div>
            <div className="message-bubble">
              {msg.content.split("\n").map((line, i) => {
                if (line.startsWith("\u{1F4CA} Mastery:") || line.startsWith("📊 Mastery:")) {
                  const level = line.replace("📊 Mastery:", "").trim();
                  const cls = "mastery-" + level.toLowerCase().replace(/\s+/g, "-");
                  return (
                    <p key={i} className={`mastery-label ${cls}`}>
                      Mastery: <strong>{level}</strong>
                    </p>
                  );
                }
                return <p key={i}>{line}</p>;
              })}
            </div>
          </div>
        ))}

        {loading && (
          <div className="message message-tutor">
            <div className="message-avatar">W</div>
            <div className="message-bubble message-loading">
              <span className="dot" />
              <span className="dot" />
              <span className="dot" />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="input-area">
        <textarea
          ref={textareaRef}
          className="chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your response or question… (Enter to send, Shift+Enter for new line)"
          rows={1}
          disabled={loading}
        />
        <button
          className="send-btn"
          onClick={handleSend}
          disabled={!input.trim() || loading}
        >
          Send
        </button>
      </div>
    </div>
  );
}