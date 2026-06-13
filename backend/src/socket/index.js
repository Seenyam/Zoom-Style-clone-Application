import { Server } from "socket.io";
import { env } from "../config/env.js";
import { ChatMessage } from "../models/ChatMessage.js";
import { Meeting } from "../models/Meeting.js";
import { Participant } from "../models/Participant.js";
import { User } from "../models/User.js";
import { verifyToken } from "../utils/jwt.js";
import { normalizeRoomId } from "../utils/room.js";
import { addParticipant, getParticipants, removeParticipant, updateParticipant } from "./roomStore.js";

const getUserFromToken = async (token) => {
  if (!token) {
    return null;
  }

  try {
    const payload = verifyToken(token);
    return User.findById(payload.sub).select("name email avatarUrl");
  } catch {
    return null;
  }
};

export const configureSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: env.corsOrigins,
      credentials: true
    }
  });

  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    socket.user = await getUserFromToken(token);
    next();
  });

  io.on("connection", (socket) => {
    socket.on("room:join", async ({ roomId }) => {
      const normalizedRoomId = normalizeRoomId(roomId);
      const user = socket.user;

      if (!user) {
        socket.emit("room:error", { message: "Authentication is required to join a meeting." });
        return;
      }

      const meeting = await Meeting.findOne({ roomId: normalizedRoomId, status: "live" });
      if (!meeting) {
        socket.emit("room:error", { message: "Meeting room was not found or has ended." });
        return;
      }

      socket.data.roomId = normalizedRoomId;
      socket.join(normalizedRoomId);

      const participant = {
        socketId: socket.id,
        userId: user._id.toString(),
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
        role: meeting.host.equals(user._id) ? "host" : "guest",
        isMuted: false,
        isCameraOff: false,
        isScreenSharing: false,
        hasRaisedHand: false,
        joinedAt: new Date().toISOString()
      };

      const previousParticipants = getParticipants(normalizedRoomId);
      addParticipant(normalizedRoomId, participant);

      await Participant.create({
        meeting: meeting._id,
        user: user._id,
        name: user.name,
        role: participant.role,
        socketId: socket.id
      });

      socket.emit("room:users", {
        participants: previousParticipants,
        self: participant
      });

      socket.to(normalizedRoomId).emit("room:user-joined", participant);
      io.to(normalizedRoomId).emit("room:participants", getParticipants(normalizedRoomId));
    });

    socket.on("webrtc:offer", ({ targetSocketId, offer }) => {
      io.to(targetSocketId).emit("webrtc:offer", {
        fromSocketId: socket.id,
        offer
      });
    });

    socket.on("webrtc:answer", ({ targetSocketId, answer }) => {
      io.to(targetSocketId).emit("webrtc:answer", {
        fromSocketId: socket.id,
        answer
      });
    });

    socket.on("webrtc:ice-candidate", ({ targetSocketId, candidate }) => {
      io.to(targetSocketId).emit("webrtc:ice-candidate", {
        fromSocketId: socket.id,
        candidate
      });
    });

    socket.on("media:toggle", async (payload) => {
      const roomId = socket.data.roomId;
      if (!roomId) {
        return;
      }

      const participant = updateParticipant(roomId, socket.id, payload);
      await Participant.updateOne(
        { socketId: socket.id, leftAt: { $exists: false } },
        {
          $set: {
            isMuted: Boolean(payload.isMuted),
            isCameraOff: Boolean(payload.isCameraOff)
          }
        }
      );

      io.to(roomId).emit("media:changed", participant);
      io.to(roomId).emit("room:participants", getParticipants(roomId));
    });

    socket.on("hand:raise", async ({ hasRaisedHand }) => {
      const roomId = socket.data.roomId;
      if (!roomId) {
        return;
      }

      const participant = updateParticipant(roomId, socket.id, { hasRaisedHand: Boolean(hasRaisedHand) });
      await Participant.updateOne(
        { socketId: socket.id, leftAt: { $exists: false } },
        { $set: { hasRaisedHand: Boolean(hasRaisedHand) } }
      );

      io.to(roomId).emit("hand:changed", participant);
      io.to(roomId).emit("room:participants", getParticipants(roomId));
    });

    socket.on("screen:share", ({ isScreenSharing }) => {
      const roomId = socket.data.roomId;
      if (!roomId) {
        return;
      }

      const participant = updateParticipant(roomId, socket.id, { isScreenSharing: Boolean(isScreenSharing) });
      io.to(roomId).emit("screen:changed", participant);
      io.to(roomId).emit("room:participants", getParticipants(roomId));
    });

    socket.on("chat:message", async ({ message }) => {
      const roomId = socket.data.roomId;
      const user = socket.user;
      const cleanMessage = String(message ?? "").trim();

      if (!roomId || !user || cleanMessage.length === 0 || cleanMessage.length > 1000) {
        return;
      }

      const meeting = await Meeting.findOne({ roomId });
      if (!meeting || !meeting.settings.allowChat) {
        return;
      }

      const savedMessage = await ChatMessage.create({
        meeting: meeting._id,
        sender: user._id,
        senderName: user.name,
        message: cleanMessage
      });

      io.to(roomId).emit("chat:message", {
        id: savedMessage._id,
        sender: {
          id: user._id,
          name: user.name,
          email: user.email
        },
        message: cleanMessage,
        createdAt: savedMessage.createdAt
      });
    });

    const leaveRoom = async () => {
      const roomId = socket.data.roomId;
      if (!roomId) {
        return;
      }

      const participants = removeParticipant(roomId, socket.id);
      await Participant.updateOne({ socketId: socket.id, leftAt: { $exists: false } }, { $set: { leftAt: new Date() } });
      socket.to(roomId).emit("room:user-left", { socketId: socket.id });
      io.to(roomId).emit("room:participants", participants);
      socket.leave(roomId);
      socket.data.roomId = null;
    };

    socket.on("room:leave", leaveRoom);
    socket.on("disconnect", leaveRoom);
  });

  return io;
};
