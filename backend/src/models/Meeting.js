import mongoose from "mongoose";

const meetingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      trim: true,
      maxlength: [120, "Meeting title cannot exceed 120 characters."],
      default: "Quick Meeting"
    },
    roomId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      index: true
    },
    link: {
      type: String,
      required: true
    },
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    status: {
      type: String,
      enum: ["live", "ended"],
      default: "live"
    },
    startedAt: {
      type: Date,
      default: Date.now
    },
    endedAt: {
      type: Date
    },
    settings: {
      allowChat: {
        type: Boolean,
        default: true
      },
      allowScreenShare: {
        type: Boolean,
        default: true
      },
      waitingRoom: {
        type: Boolean,
        default: false
      }
    }
  },
  { timestamps: true }
);

export const Meeting = mongoose.model("Meeting", meetingSchema);
