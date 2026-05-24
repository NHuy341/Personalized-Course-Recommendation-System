import mongoose, { Schema, Document, Model } from "mongoose";

export type Role = "student" | "instructor" | "admin";

export interface IUser extends Document {
    name: string;
    email: string;
    password: string;
    role: Role;
    avatarUrl?: string;
    major?: string;
    careerGoal?: string;
    skills?: string[];
    enrolledCourses?: mongoose.Types.ObjectId[];
    bio?: string;
    lastLogin?: Date;
    emailVerified?: boolean;
    emailVerificationToken?: string;
    emailVerificationExpires?: Date;
    resetPasswordToken?: string;
    resetPasswordExpires?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const userSchema = new Schema<IUser>(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        password: { type: String, required: true },
        role: { type: String, enum: ["student", "instructor", "admin"], default: "student" },
        avatarUrl: { type: String },
        major: { type: String },
        careerGoal: { type: String },
        skills: { type: [String], default: [] },
        bio: { type: String },
        enrolledCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: "Course" }],
        lastLogin: { type: Date },
        emailVerified: { type: Boolean, default: false },
        emailVerificationToken: { type: String },
        emailVerificationExpires: { type: Date },
        resetPasswordToken: { type: String },
        resetPasswordExpires: { type: Date },
    },
    { timestamps: true }
);

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>("User", userSchema);
export default User;

