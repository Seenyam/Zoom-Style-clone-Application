import mongoose from "mongoose";

const participantSchema = new mongoose.Schema(
  {
    meeting: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Meeting",
      required: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    role: {
      type: String,
      enum: ["host", "guest"],
      default: "guest"
    },
    socketId: {
      type: String
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    leftAt: {
      type: Date
    },
    isMuted: {
      type: Boolean,
      default: false
    },
    isCameraOff: {
      type: Boolean,
      default: false
    },
    hasRaisedHand: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

participantSchema.index({ meeting: 1, user: 1, joinedAt: -1 });

export const Participant = mongoose.model("Participant", participantSchema);
