import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISkill extends Document {
    name: string;
    category: string;
    createdAt: Date;
    updatedAt: Date;
}

const skillSchema = new Schema<ISkill>(
    {
        name: { type: String, required: true },
        category: { type: String, required: true },
    },
    { timestamps: true }
);

skillSchema.index({ name: 1, category: 1 }, { unique: true });

const Skill: Model<ISkill> = mongoose.models.Skill || mongoose.model<ISkill>("Skill", skillSchema);
export default Skill;

