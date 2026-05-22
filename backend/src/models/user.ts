import mongoose, { Schema, InferSchemaType, model } from "mongoose";

const userSchema = new Schema(
  {
    uname: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 20,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Invalid email format",
      ],
    },

    password: {
      type: String,
      required: true,
      minlength: 8,
    },

    wins: {
        type: Number,
        default: 0
    },

    loses: {
        type: Number,
        default: 0
    },

    draws: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true,
  }
);

export type userType = InferSchemaType<typeof userSchema>;

export const User = model("User", userSchema);