import { useState } from "react";
import type { AssessmentContext } from "../../gemini";

interface SetupScreenProps {
  onStart: (ctx: AssessmentContext, initialAnswer: string) => void;
}

export function SetupScreen({ onStart }: SetupScreenProps) {
  const [question, setQuestion] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [learningObjective, setLearningObjective] = useState("");
  const [initialAnswer, setInitialAnswer] = useState("");
  const [error, setError] = useState("");

  function handleSubmit() {
    if (!question.trim()) {
      setError("Please enter the question.");
      return;
    }
    if (!initialAnswer.trim()) {
      setError("Please write your initial answer before starting.");
      return;
    }
    setError("");
    onStart(
      {
        question: question.trim(),
        correctAnswer: correctAnswer.trim() || "Not provided",
        learningObjective: learningObjective.trim() || "Understand the concept",
      },
      initialAnswer.trim(),
    );
  }

  return (
    <div className="setup-screen">
      <div className="setup-header">
        <div className="logo-mark">W</div>
        <h1>WarmUp AI</h1>
        <p className="tagline">
          Your Socratic tutor — it won't give you the answer,
          <br />
          but it will help you find it.
        </p>
      </div>

      <div className="setup-form">
        <div className="field">
          <label htmlFor="question">
            <span className="field-num">01</span>
            The question
          </label>
          <textarea
            id="question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Paste or type the question your teacher gave you..."
            rows={3}
          />
        </div>

        <div className="field field-optional">
          <label htmlFor="correct-answer">
            <span className="field-num">02</span>
            Correct answer or key concepts
            <span className="optional-tag">
              optional — helps the AI guide you better
            </span>
          </label>
          <textarea
            id="correct-answer"
            value={correctAnswer}
            onChange={(e) => setCorrectAnswer(e.target.value)}
            placeholder="If your teacher shared the answer key or rubric, paste it here..."
            rows={2}
          />
        </div>

        <div className="field field-optional">
          <label htmlFor="objective">
            <span className="field-num">03</span>
            Learning objective
            <span className="optional-tag">optional</span>
          </label>
          <p className="field-hint">
            If your teacher provided a learning objective, paste it here — the
            AI will use it to calibrate feedback.{" "}
            <strong>You don't need to evaluate yourself against it.</strong>{" "}
            Focus on answering the question as best you can.
          </p>
          <input
            id="objective"
            type="text"
            value={learningObjective}
            onChange={(e) => setLearningObjective(e.target.value)}
            placeholder="e.g. Understand how photosynthesis converts light into energy"
          />
        </div>

        <div className="field field-answer">
          <label htmlFor="initial-answer">
            <span className="field-num">04</span>
            Your initial answer
            <span className="required-tag">required</span>
          </label>
          <p className="field-hint">
            Give it your best shot before the tutor starts. Even a partial
            attempt helps the AI know where you are.
          </p>
          <textarea
            id="initial-answer"
            value={initialAnswer}
            onChange={(e) => setInitialAnswer(e.target.value)}
            placeholder="Write your answer here..."
            rows={4}
          />
        </div>

        {error && <p className="form-error">{error}</p>}

        <button
          className="start-btn"
          onClick={handleSubmit}
          disabled={!question.trim() || !initialAnswer.trim()}
        >
          Start session
          <span className="btn-arrow">→</span>
        </button>
      </div>
    </div>
  );
}
