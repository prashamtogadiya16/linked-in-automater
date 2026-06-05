import mongoose, { Document, Schema } from 'mongoose';

export interface IToken extends Document {
  platform: string;
  accessToken: string;
  refreshToken: string;
  linkedInPersonUrn: string;
  createdAt: Date;
  updatedAt: Date;
}

const TokenSchema = new Schema<IToken>(
  {
    platform: {
      type: String,
      default: 'linkedin',
    },
    accessToken: {
      type: String,
      required: true,
    },
    refreshToken: {
      type: String,
      required: true,
    },
    linkedInPersonUrn: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Token = mongoose.model<IToken>('Token', TokenSchema);
