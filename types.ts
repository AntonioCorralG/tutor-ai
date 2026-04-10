export type AppPhase = "setup" | "chat";

export interface Message {
  id: string;
  role: "student" | "tutor";
  content: string;
  timestamp: Date;
}