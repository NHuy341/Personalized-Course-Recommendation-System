import mongoose, { Schema, Document } from "mongoose";

export interface Resource {
    name: string;
    url: string;
}

export interface ILesson extends Document {
    courseId: mongoose.Types.ObjectId;
    title: string;

    description: string;

    contentUrl?: string;
    videoName?: string;

    orderIndex?: number;
    durationMinutes?: number;

    resources?: Resource[];

    createdAt: Date;
    updatedAt: Date;
}

const resourceSchema = new Schema<Resource>(
    {
        name: { type: String, required: true },
        url: { type: String, required: true },
    },
    { _id: false }
);

const lessonSchema = new Schema<ILesson>(
    {
        courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
        title: { type: String, required: true },
        description: { type: String },
        contentUrl: { type: String },
        videoName: { type: String },

        orderIndex: { type: Number },
        durationMinutes: { type: Number },

        resources: { type: [resourceSchema], default: [] },
    },
    { timestamps: true }
);

export default mongoose.model<ILesson>("Lesson", lessonSchema);

