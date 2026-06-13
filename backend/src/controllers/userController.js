import { Meeting } from "../models/Meeting.js";
import { Participant } from "../models/Participant.js";
import { User } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().select("name email avatarUrl createdAt").sort({ createdAt: -1 }).limit(100);

  res.json({
    success: true,
    users
  });
});

export const getHistory = asyncHandler(async (req, res) => {
  const hostedMeetings = await Meeting.find({ host: req.user._id })
    .sort({ createdAt: -1 })
    .limit(20)
    .select("title roomId link status startedAt endedAt createdAt");

  const participantRows = await Participant.find({ user: req.user._id })
    .sort({ joinedAt: -1 })
    .limit(40)
    .populate("meeting", "title roomId link status startedAt endedAt createdAt");

  const byRoom = new Map();

  for (const meeting of hostedMeetings) {
    byRoom.set(meeting.roomId, {
      ...meeting.toObject(),
      role: "host"
    });
  }

  for (const participant of participantRows) {
    if (!participant.meeting) {
      continue;
    }

    const meeting = participant.meeting.toObject();
    if (!byRoom.has(meeting.roomId)) {
      byRoom.set(meeting.roomId, {
        ...meeting,
        role: participant.role,
        joinedAt: participant.joinedAt,
        leftAt: participant.leftAt
      });
    }
  }

  res.json({
    success: true,
    meetings: [...byRoom.values()].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  });
});
