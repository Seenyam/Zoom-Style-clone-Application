import mongoose from "mongoose";
import { ChatMessage } from "../models/ChatMessage.js";
import { Meeting } from "../models/Meeting.js";
import { Participant } from "../models/Participant.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateUniqueRoomId, normalizeRoomId } from "../utils/room.js";
import { env } from "../config/env.js";

const meetingPayload = (meeting) => ({
  id: meeting._id,
  title: meeting.title,
  roomId: meeting.roomId,
  link: meeting.link,
  status: meeting.status,
  host: meeting.host,
  startedAt: meeting.startedAt,
  endedAt: meeting.endedAt,
  createdAt: meeting.createdAt,
  settings: meeting.settings
});

const findMeetingByIdOrRoom = async (id) => {
  const normalized = normalizeRoomId(id);
  const query = mongoose.Types.ObjectId.isValid(id)
    ? { $or: [{ _id: id }, { roomId: normalized }] }
    : { roomId: normalized };

  return Meeting.findOne(query).populate("host", "name email avatarUrl");
};

export const createMeeting = asyncHandler(async (req, res) => {
  const { title = "Quick Meeting", settings = {} } = req.body;
  const roomId = await generateUniqueRoomId();
  const link = `${env.clientUrl.replace(/\/$/, "")}/meeting/${roomId}`;

  const meeting = await Meeting.create({
    title,
    roomId,
    link,
    host: req.user._id,
    settings: {
      allowChat: settings.allowChat ?? true,
      allowScreenShare: settings.allowScreenShare ?? true,
      waitingRoom: settings.waitingRoom ?? false
    }
  });

  await Participant.create({
    meeting: meeting._id,
    user: req.user._id,
    name: req.user.name,
    role: "host"
  });

  res.status(201).json({
    success: true,
    meeting: meetingPayload(meeting)
  });
});

export const joinMeeting = asyncHandler(async (req, res) => {
  const roomId = normalizeRoomId(req.body.roomId);
  const meeting = await Meeting.findOne({ roomId }).populate("host", "name email avatarUrl");

  if (!meeting || meeting.status === "ended") {
    throw new ApiError(404, "Meeting room was not found or has already ended.");
  }

  await Participant.create({
    meeting: meeting._id,
    user: req.user._id,
    name: req.user.name,
    role: meeting.host._id.equals(req.user._id) ? "host" : "guest"
  });

  res.json({
    success: true,
    meeting: meetingPayload(meeting)
  });
});

export const getMeeting = asyncHandler(async (req, res) => {
  const meeting = await findMeetingByIdOrRoom(req.params.id);

  if (!meeting) {
    throw new ApiError(404, "Meeting not found.");
  }

  const [participants, messages] = await Promise.all([
    Participant.find({ meeting: meeting._id })
      .sort({ joinedAt: -1 })
      .limit(50)
      .populate("user", "name email avatarUrl"),
    ChatMessage.find({ meeting: meeting._id })
      .sort({ createdAt: 1 })
      .limit(100)
      .populate("sender", "name email avatarUrl")
  ]);

  res.json({
    success: true,
    meeting: meetingPayload(meeting),
    participants,
    messages
  });
});

export const endMeeting = asyncHandler(async (req, res) => {
  const meeting = await Meeting.findOne({
    roomId: normalizeRoomId(req.params.id),
    host: req.user._id
  });

  if (!meeting) {
    throw new ApiError(404, "Meeting not found or you are not the host.");
  }

  meeting.status = "ended";
  meeting.endedAt = new Date();
  await meeting.save();

  res.json({
    success: true,
    meeting: meetingPayload(meeting)
  });
});
