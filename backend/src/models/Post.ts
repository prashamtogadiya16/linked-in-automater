import mongoose, { Document, Schema } from 'mongoose';

export type PostStatus = 'DRAFT' | 'SCHEDULED' | 'PUBLISHED' | 'FAILED';

export interface IPost extends Document {
  topic: string;
  rawResearch: string;
  content: string;
  status: PostStatus;
  linkedinPostId: string;
  errorMessage: string;
  createdAt: Date;
  updatedAt: Date;
}

const PostSchema = new Schema<IPost>(
  {
    topic: {
      type: String,
      required: true,
    },
    rawResearch: {
      type: String,
    },
    content: {
      type: String,
    },
    status: {
      type: String,
      enum: ['DRAFT', 'SCHEDULED', 'PUBLISHED', 'FAILED'],
      default: 'DRAFT',
    },
    linkedinPostId: {
      type: String,
    },
    errorMessage: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

export const Post = mongoose.model<IPost>('Post', PostSchema);
