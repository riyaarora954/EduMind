import mongoose, { Schema, Document, models } from "mongoose";

// ── Subtopic ──────────────────────────────────────────────────────────────────
export interface ISubtopic {
  title: string;
  difficulty: "Quick" | "Medium" | "Deep Dive";
  skipped: boolean; // "I already know this"
  completed: boolean;
}

// ── Week ──────────────────────────────────────────────────────────────────────
export interface IWeek {
  weekNumber: number;
  dateRange: string;       // e.g. "May 13 – May 19"
  title: string;
  whyItMatters: string;
  outcome: string;         // "What you'll be able to do"
  subtopics: ISubtopic[];
  completed: boolean;
  progress: number;        // 0-100
}

// ── StudyPlan ─────────────────────────────────────────────────────────────────
export interface IStudyPlan extends Document {
  userId: string;
  topic: string;
  level: "Beginner" | "Some experience" | "Advanced";
  examDate: string;
  hoursPerWeek: number;
  confusingTopics: string;
  weeks: IWeek[];
  createdAt: Date;
  updatedAt: Date;
}

const SubtopicSchema = new Schema<ISubtopic>({
  title: { type: String, required: true },
  difficulty: { type: String, enum: ["Quick", "Medium", "Deep Dive"], default: "Medium" },
  skipped: { type: Boolean, default: false },
  completed: { type: Boolean, default: false },
});

const WeekSchema = new Schema<IWeek>({
  weekNumber: { type: Number, required: true },
  dateRange: { type: String, required: true },
  title: { type: String, required: true },
  whyItMatters: { type: String, default: "" },
  outcome: { type: String, default: "" },
  subtopics: { type: [SubtopicSchema], default: [] },
  completed: { type: Boolean, default: false },
  progress: { type: Number, default: 0 },
});

const StudyPlanSchema = new Schema<IStudyPlan>(
  {
    userId: { type: String, required: true, index: true },
    topic: { type: String, required: true },
    level: { type: String, enum: ["Beginner", "Some experience", "Advanced"], required: true },
    examDate: { type: String, required: true },
    hoursPerWeek: { type: Number, required: true },
    confusingTopics: { type: String, default: "" },
    weeks: { type: [WeekSchema], default: [] },
  },
  { timestamps: true }
);

export const StudyPlan =
  (models.StudyPlan as mongoose.Model<IStudyPlan>) ||
  mongoose.model<IStudyPlan>("StudyPlan", StudyPlanSchema);
