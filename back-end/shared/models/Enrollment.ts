import mongoose, { Schema, Document, Model } from "mongoose";

export type PaymentStatus = "pending" | "paid" | "refunded";
export type EnrollmentStatus = "pending" | "active" | "completed" | "dropped";

export interface IEnrollment extends Document {
  userId: mongoose.Types.ObjectId;
  courseId: mongoose.Types.ObjectId;
  enrolledAt: Date;
  completedAt?: Date;
  paymentStatus: PaymentStatus;
  score?: number;
  certificateUrl?: string;
  status: EnrollmentStatus;
  createdAt: Date;
  updatedAt: Date;
  completedLessons: mongoose.Types.ObjectId[];
  progressPercent: number;
}

const enrollmentSchema = new Schema<IEnrollment>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    enrolledAt: { type: Date, default: Date.now },
    completedAt: { type: Date },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "refunded"],
      default: "pending",
    },
    score: { type: Number, min: 0, max: 100 },
    certificateUrl: { type: String },
    status: {
      type: String,
      enum: ["pending", "active", "completed", "dropped"],
      default: "pending",
    },
    completedLessons: [{ type: Schema.Types.ObjectId, ref: "Lesson" }],
    progressPercent: { type: Number, default: 0, min: 0, max: 100 },
  },
  { timestamps: true }
);

enrollmentSchema.index({ userId: 1, courseId: 1 }, { unique: true });

const Enrollment: Model<IEnrollment> =
  mongoose.models.Enrollment ||
  mongoose.model<IEnrollment>("Enrollment", enrollmentSchema);

export default Enrollment;
