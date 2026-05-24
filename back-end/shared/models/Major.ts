import mongoose, { Schema, Document, Model } from "mongoose";

export interface IMajor extends Document {
    name: string;
    createdAt: Date;
    updatedAt: Date;
}

const majorSchema = new Schema<IMajor>(
    {
        name: { type: String, required: true, unique: true },
    },
    { timestamps: true }
);

const Major: Model<IMajor> = mongoose.models.Major || mongoose.model<IMajor>("Major", majorSchema);
export default Major;

