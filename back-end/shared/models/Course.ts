import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICourse extends Document {
  title: string;
  description: string;
  topics: string[];
  level: string;
  durationHours: number;
  price: number;
  instructorId: mongoose.Types.ObjectId;
  prerequisites?: mongoose.Types.ObjectId[];
  ratingAvg?: number;
  totalEnrollments?: number;
  tags?: string[];
  category: string;
  thumbnailUrl?: string;
  language?: string;
  createdAt: Date;
  updatedAt: Date;
}

const courseSchema = new Schema<ICourse>(
  {
    title: { type: String, required: true },
    description: { type: String },
    level: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner",
    },
    durationHours: { type: Number, required: true },
    price: { type: Number, required: true },
    instructorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    ratingAvg: { type: Number, default: 0 },
    totalEnrollments: { type: Number, default: 0 },
    category: { type: String },
    thumbnailUrl: { type: String },
    language: { type: String, default: "English" },
  },
  { timestamps: true }
);

const Course: Model<ICourse> =
  mongoose.models.Course || mongoose.model<ICourse>("Course", courseSchema);
export default Course;
